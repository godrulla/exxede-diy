import type { WebContainer } from '@webcontainer/api';
import { createScopedLogger } from '~/utils/logger';
import type { FilesStore } from './files';
import type { AICodeAnalysis } from './ai-code-analysis';

const logger = createScopedLogger('IntelligentErrorDiagnosis');

export interface ErrorContext {
  file: string;
  line: number;
  column: number;
  code: string;
  message: string;
  stack?: string;
  type: 'syntax' | 'runtime' | 'type' | 'lint' | 'build' | 'test';
  severity: 'error' | 'warning' | 'info';
  source: 'typescript' | 'eslint' | 'runtime' | 'build' | 'test' | 'manual';
}

export interface ErrorDiagnosis {
  id: string;
  error: ErrorContext;
  rootCause: {
    type: 'missing_import' | 'typo' | 'wrong_type' | 'missing_dependency' | 'config_issue' | 'logic_error' | 'async_issue' | 'unknown';
    description: string;
    confidence: number; // 0-100
  };
  suggestedFixes: ErrorFix[];
  relatedFiles: string[];
  documentation: {
    title: string;
    description: string;
    exampleCode?: string;
    links: string[];
  };
  timestamp: Date;
}

export interface ErrorFix {
  id: string;
  title: string;
  description: string;
  type: 'code_change' | 'file_create' | 'file_delete' | 'dependency_install' | 'config_update';
  confidence: number; // 0-100
  automatic: boolean; // Can be applied automatically
  changes: Array<{
    file: string;
    action: 'create' | 'update' | 'delete';
    content?: string;
    originalContent?: string;
    line?: number;
    column?: number;
  }>;
  validation?: {
    command: string;
    expectedOutput?: string;
  };
}

export interface ErrorPattern {
  id: string;
  name: string;
  patterns: RegExp[];
  rootCauseType: ErrorDiagnosis['rootCause']['type'];
  fixTemplates: Array<{
    title: string;
    description: string;
    type: ErrorFix['type'];
    template: string;
    variables: string[];
  }>;
  documentation: {
    title: string;
    description: string;
    commonCauses: string[];
    solutions: string[];
    examples: Array<{
      before: string;
      after: string;
      explanation: string;
    }>;
  };
}

export class IntelligentErrorDiagnosis {
  private webcontainer: Promise<WebContainer>;
  private filesStore: FilesStore;
  private aiCodeAnalysis: AICodeAnalysis;
  private errorHistory = new Map<string, ErrorDiagnosis>();
  private errorPatterns: ErrorPattern[] = [];
  private diagnosisCounter = 0;

  constructor(
    webcontainerPromise: Promise<WebContainer>,
    filesStore: FilesStore,
    aiCodeAnalysis: AICodeAnalysis
  ) {
    this.webcontainer = webcontainerPromise;
    this.filesStore = filesStore;
    this.aiCodeAnalysis = aiCodeAnalysis;
    this.initializeErrorPatterns();
  }

  /**
   * Diagnose an error and provide intelligent suggestions
   */
  async diagnoseError(error: ErrorContext): Promise<ErrorDiagnosis> {
    const diagnosisId = `diagnosis_${++this.diagnosisCounter}_${Date.now()}`;
    
    logger.info(`Diagnosing error: ${error.message} in ${error.file}:${error.line}`);

    // Find matching error patterns
    const matchingPatterns = this.findMatchingPatterns(error);
    
    // Analyze the error context
    const contextAnalysis = await this.analyzeErrorContext(error);
    
    // Determine root cause
    const rootCause = this.determineRootCause(error, matchingPatterns, contextAnalysis);
    
    // Generate suggested fixes
    const suggestedFixes = await this.generateSuggestedFixes(error, rootCause, matchingPatterns);
    
    // Find related files
    const relatedFiles = await this.findRelatedFiles(error);
    
    // Generate documentation
    const documentation = this.generateDocumentation(error, matchingPatterns, rootCause);

    const diagnosis: ErrorDiagnosis = {
      id: diagnosisId,
      error,
      rootCause,
      suggestedFixes,
      relatedFiles,
      documentation,
      timestamp: new Date()
    };

    // Cache the diagnosis
    this.errorHistory.set(diagnosisId, diagnosis);
    
    logger.info(`Error diagnosis completed: ${rootCause.type} (confidence: ${rootCause.confidence}%)`);
    
    return diagnosis;
  }

  /**
   * Apply an error fix automatically
   */
  async applyFix(diagnosisId: string, fixId: string): Promise<{
    success: boolean;
    appliedChanges: number;
    errors: string[];
  }> {
    const diagnosis = this.errorHistory.get(diagnosisId);
    if (!diagnosis) {
      throw new Error(`Diagnosis ${diagnosisId} not found`);
    }

    const fix = diagnosis.suggestedFixes.find(f => f.id === fixId);
    if (!fix) {
      throw new Error(`Fix ${fixId} not found in diagnosis`);
    }

    if (!fix.automatic) {
      throw new Error(`Fix ${fixId} cannot be applied automatically`);
    }

    const result = {
      success: true,
      appliedChanges: 0,
      errors: [] as string[]
    };

    logger.info(`Applying fix: ${fix.title}`);

    // Apply each change
    for (const change of fix.changes) {
      try {
        switch (change.action) {
          case 'create':
            if (change.content) {
              await this.filesStore.createFile(change.file, change.content);
              result.appliedChanges++;
            }
            break;
          
          case 'update':
            if (change.content) {
              const file = this.filesStore.getFile(change.file);
              if (file) {
                // Update file content
                this.filesStore.files.setKey(change.file, {
                  ...file,
                  content: change.content
                });
                result.appliedChanges++;
              }
            }
            break;
          
          case 'delete':
            await this.filesStore.deleteFile(change.file);
            result.appliedChanges++;
            break;
        }
      } catch (error) {
        const errorMsg = `Failed to apply change to ${change.file}: ${error instanceof Error ? error.message : 'Unknown error'}`;
        result.errors.push(errorMsg);
        result.success = false;
        logger.error(errorMsg);
      }
    }

    // Run validation if specified
    if (fix.validation && result.success) {
      try {
        // Note: In a real implementation, you'd run the validation command
        logger.info(`Validation command: ${fix.validation.command}`);
      } catch (error) {
        result.errors.push(`Validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        result.success = false;
      }
    }

    logger.info(`Fix application completed: ${result.success ? 'success' : 'failed'} (${result.appliedChanges} changes)`);
    
    return result;
  }

  /**
   * Get error diagnosis history
   */
  getErrorHistory(): ErrorDiagnosis[] {
    return Array.from(this.errorHistory.values()).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  /**
   * Clear error history
   */
  clearErrorHistory(): void {
    this.errorHistory.clear();
    logger.info('Error history cleared');
  }

  /**
   * Get available error patterns
   */
  getErrorPatterns(): ErrorPattern[] {
    return [...this.errorPatterns];
  }

  /**
   * Initialize common error patterns
   */
  private initializeErrorPatterns(): void {
    this.errorPatterns = [
      {
        id: 'missing_import',
        name: 'Missing Import',
        patterns: [
          /Cannot find name '(.+?)'/,
          /'(.+?)' is not defined/,
          /Module not found: Error: Can't resolve '(.+?)'/,
          /Cannot resolve module '(.+?)'/
        ],
        rootCauseType: 'missing_import',
        fixTemplates: [
          {
            title: 'Add Import Statement',
            description: 'Add the missing import at the top of the file',
            type: 'code_change',
            template: 'import { {{name}} } from \'{{module}}\';',
            variables: ['name', 'module']
          }
        ],
        documentation: {
          title: 'Missing Import Error',
          description: 'This error occurs when trying to use a variable, function, or type that hasn\'t been imported.',
          commonCauses: [
            'Forgot to import a function or component',
            'Typo in import statement',
            'Module not installed',
            'Wrong import path'
          ],
          solutions: [
            'Add the correct import statement',
            'Check if the module is installed',
            'Verify the import path is correct',
            'Check for typos in names'
          ],
          examples: [
            {
              before: 'const result = lodash.map(array, fn);',
              after: 'import * as lodash from \'lodash\';\nconst result = lodash.map(array, fn);',
              explanation: 'Import lodash before using it'
            }
          ]
        }
      },
      {
        id: 'type_error',
        name: 'Type Error',
        patterns: [
          /Type '(.+?)' is not assignable to type '(.+?)'/,
          /Property '(.+?)' does not exist on type '(.+?)'/,
          /Argument of type '(.+?)' is not assignable to parameter of type '(.+?)'/
        ],
        rootCauseType: 'wrong_type',
        fixTemplates: [
          {
            title: 'Add Type Assertion',
            description: 'Add a type assertion to resolve the type mismatch',
            type: 'code_change',
            template: '{{expression}} as {{targetType}}',
            variables: ['expression', 'targetType']
          },
          {
            title: 'Update Type Definition',
            description: 'Update the type definition to match the actual usage',
            type: 'code_change',
            template: 'interface {{name}} {\n  {{properties}}\n}',
            variables: ['name', 'properties']
          }
        ],
        documentation: {
          title: 'TypeScript Type Error',
          description: 'Type errors occur when there\'s a mismatch between expected and actual types.',
          commonCauses: [
            'Incorrect type annotations',
            'Missing properties in interfaces',
            'Wrong function parameter types',
            'Incompatible return types'
          ],
          solutions: [
            'Add proper type assertions',
            'Update interface definitions',
            'Use union types for flexible typing',
            'Add optional properties with ?'
          ],
          examples: [
            {
              before: 'const user: User = { name: "John" }; // Error: missing email',
              after: 'const user: User = { name: "John", email: "john@example.com" };',
              explanation: 'Add the missing required property'
            }
          ]
        }
      },
      {
        id: 'missing_dependency',
        name: 'Missing Dependency',
        patterns: [
          /Cannot find module '(.+?)'/,
          /Module not found: (.+)/,
          /Package '(.+?)' not found/
        ],
        rootCauseType: 'missing_dependency',
        fixTemplates: [
          {
            title: 'Install Package',
            description: 'Install the missing package using the preferred package manager',
            type: 'dependency_install',
            template: '{{packageManager}} install {{packageName}}',
            variables: ['packageManager', 'packageName']
          }
        ],
        documentation: {
          title: 'Missing Dependency Error',
          description: 'This error occurs when trying to import a package that isn\'t installed.',
          commonCauses: [
            'Package not installed',
            'Wrong package name',
            'Package not in dependencies',
            'Node modules not installed'
          ],
          solutions: [
            'Install the package using npm/yarn/pnpm',
            'Check the correct package name',
            'Run npm install to install all dependencies',
            'Check if the package exists on npm'
          ],
          examples: [
            {
              before: 'import axios from \'axios\'; // Error: Module not found',
              after: '# Run: npm install axios\nimport axios from \'axios\';',
              explanation: 'Install axios first, then import it'
            }
          ]
        }
      }
    ];

    logger.info(`Initialized ${this.errorPatterns.length} error patterns`);
  }

  /**
   * Find matching error patterns
   */
  private findMatchingPatterns(error: ErrorContext): ErrorPattern[] {
    const matching: ErrorPattern[] = [];

    this.errorPatterns.forEach(pattern => {
      const isMatch = pattern.patterns.some(regex => 
        regex.test(error.message) || regex.test(error.code)
      );
      
      if (isMatch) {
        matching.push(pattern);
      }
    });

    return matching;
  }

  /**
   * Analyze error context by examining surrounding code
   */
  private async analyzeErrorContext(error: ErrorContext): Promise<{
    surroundingCode: string[];
    fileAnalysis?: any;
    imports: string[];
    exports: string[];
  }> {
    const file = this.filesStore.getFile(error.file);
    if (!file) {
      return { surroundingCode: [], imports: [], exports: [] };
    }

    const lines = file.content.split('\n');
    const startLine = Math.max(0, error.line - 5);
    const endLine = Math.min(lines.length - 1, error.line + 5);
    const surroundingCode = lines.slice(startLine, endLine + 1);

    let fileAnalysis;
    try {
      fileAnalysis = await this.aiCodeAnalysis.analyzeFile(error.file);
    } catch (analysisError) {
      logger.warn(`Failed to analyze file ${error.file}:`, analysisError);
    }

    const imports = fileAnalysis?.imports.map(imp => imp.module) || [];
    const exports = fileAnalysis?.exports.map(exp => exp.name) || [];

    return {
      surroundingCode,
      fileAnalysis,
      imports,
      exports
    };
  }

  /**
   * Determine the root cause of the error
   */
  private determineRootCause(
    error: ErrorContext,
    matchingPatterns: ErrorPattern[],
    contextAnalysis: any
  ): ErrorDiagnosis['rootCause'] {
    if (matchingPatterns.length > 0) {
      // Use the first matching pattern with highest confidence
      const pattern = matchingPatterns[0];
      return {
        type: pattern.rootCauseType,
        description: pattern.documentation.description,
        confidence: 85
      };
    }

    // Fallback analysis based on error type and content
    if (error.type === 'syntax') {
      return {
        type: 'typo',
        description: 'Syntax error likely caused by a typo or missing punctuation',
        confidence: 70
      };
    }

    if (error.type === 'type' || error.source === 'typescript') {
      return {
        type: 'wrong_type',
        description: 'Type mismatch or incorrect type annotation',
        confidence: 75
      };
    }

    if (error.message.includes('async') || error.message.includes('Promise')) {
      return {
        type: 'async_issue',
        description: 'Asynchronous operation not handled properly',
        confidence: 80
      };
    }

    return {
      type: 'unknown',
      description: 'Unable to determine the root cause automatically',
      confidence: 30
    };
  }

  /**
   * Generate suggested fixes based on the error and analysis
   */
  private async generateSuggestedFixes(
    error: ErrorContext,
    rootCause: ErrorDiagnosis['rootCause'],
    matchingPatterns: ErrorPattern[]
  ): Promise<ErrorFix[]> {
    const fixes: ErrorFix[] = [];

    // Generate fixes from matching patterns
    matchingPatterns.forEach((pattern, patternIndex) => {
      pattern.fixTemplates.forEach((template, templateIndex) => {
        const fixId = `fix_${patternIndex}_${templateIndex}_${Date.now()}`;
        
        const fix: ErrorFix = {
          id: fixId,
          title: template.title,
          description: template.description,
          type: template.type,
          confidence: 80,
          automatic: template.type === 'code_change' || template.type === 'dependency_install',
          changes: []
        };

        // Generate specific changes based on template type
        if (template.type === 'code_change') {
          fix.changes.push({
            file: error.file,
            action: 'update',
            line: error.line,
            column: error.column,
            content: this.processTemplate(template.template, error)
          });
        } else if (template.type === 'dependency_install') {
          // Extract package name from error message
          const packageMatch = error.message.match(/['"]([^'"]+)['"]/);
          if (packageMatch) {
            fix.validation = {
              command: `npm install ${packageMatch[1]}`
            };
          }
        }

        fixes.push(fix);
      });
    });

    // Generate additional contextual fixes
    if (rootCause.type === 'missing_import') {
      const missingName = this.extractMissingName(error.message);
      if (missingName) {
        fixes.push({
          id: `auto_import_${Date.now()}`,
          title: `Add import for ${missingName}`,
          description: `Automatically add import statement for ${missingName}`,
          type: 'code_change',
          confidence: 90,
          automatic: true,
          changes: [{
            file: error.file,
            action: 'update',
            content: await this.generateImportStatement(missingName, error.file)
          }]
        });
      }
    }

    return fixes.sort((a, b) => b.confidence - a.confidence);
  }

  /**
   * Find files related to the error
   */
  private async findRelatedFiles(error: ErrorContext): Promise<string[]> {
    const relatedFiles: string[] = [];

    try {
      // Get file dependencies
      const deps = await this.aiCodeAnalysis.getFileDependencies(error.file);
      relatedFiles.push(...deps.imports, ...deps.dependents);

      // Look for files that might contain the missing symbol
      if (error.message.includes('Cannot find name') || error.message.includes('is not defined')) {
        const missingName = this.extractMissingName(error.message);
        if (missingName) {
          const searchResults = this.aiCodeAnalysis.searchCodePatterns(
            `\\b${missingName}\\b`,
            { regex: true, fileTypes: ['ts', 'tsx', 'js', 'jsx'] }
          );
          
          relatedFiles.push(...searchResults.map(r => r.file));
        }
      }
    } catch (searchError) {
      logger.warn('Failed to find related files:', searchError);
    }

    // Remove duplicates and the current file
    return [...new Set(relatedFiles)].filter(f => f !== error.file);
  }

  /**
   * Generate documentation for the error
   */
  private generateDocumentation(
    error: ErrorContext,
    matchingPatterns: ErrorPattern[],
    rootCause: ErrorDiagnosis['rootCause']
  ): ErrorDiagnosis['documentation'] {
    if (matchingPatterns.length > 0) {
      const pattern = matchingPatterns[0];
      return {
        title: pattern.documentation.title,
        description: pattern.documentation.description,
        exampleCode: pattern.documentation.examples[0]?.after,
        links: [
          'https://www.typescriptlang.org/docs/',
          'https://developer.mozilla.org/en-US/docs/Web/JavaScript'
        ]
      };
    }

    return {
      title: `${rootCause.type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())} Error`,
      description: rootCause.description,
      links: [
        'https://www.typescriptlang.org/docs/',
        'https://developer.mozilla.org/en-US/docs/Web/JavaScript'
      ]
    };
  }

  /**
   * Process template with error context
   */
  private processTemplate(template: string, error: ErrorContext): string {
    // Simple template processing - in a real implementation, this would be more sophisticated
    return template
      .replace('{{name}}', this.extractMissingName(error.message) || 'unknown')
      .replace('{{module}}', 'unknown-module')
      .replace('{{expression}}', 'value')
      .replace('{{targetType}}', 'any');
  }

  /**
   * Extract missing name from error message
   */
  private extractMissingName(message: string): string | null {
    const patterns = [
      /Cannot find name '(.+?)'/,
      /'(.+?)' is not defined/,
      /Cannot find module '(.+?)'/
    ];

    for (const pattern of patterns) {
      const match = message.match(pattern);
      if (match) {
        return match[1];
      }
    }

    return null;
  }

  /**
   * Generate import statement for missing name
   */
  private async generateImportStatement(name: string, currentFile: string): Promise<string> {
    // Simple import generation - in a real implementation, this would analyze the codebase
    // to find where the symbol is exported from
    return `import { ${name} } from './${name.toLowerCase()}';`;
  }
}