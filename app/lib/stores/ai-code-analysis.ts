import type { WebContainer } from '@webcontainer/api';
import { createScopedLogger } from '~/utils/logger';
import type { FilesStore } from './files';

const logger = createScopedLogger('AICodeAnalysis');

export interface CodeSymbol {
  name: string;
  type: 'function' | 'class' | 'interface' | 'variable' | 'constant' | 'enum' | 'type';
  location: {
    file: string;
    line: number;
    column: number;
  };
  scope: 'global' | 'local' | 'export' | 'private' | 'protected' | 'public';
  dependencies: string[];
  description?: string;
  parameters?: Array<{
    name: string;
    type: string;
    optional: boolean;
  }>;
  returnType?: string;
}

export interface FileAnalysis {
  filePath: string;
  language: string;
  symbols: CodeSymbol[];
  imports: Array<{
    module: string;
    imports: string[];
    isDefault: boolean;
    isNamespace: boolean;
  }>;
  exports: Array<{
    name: string;
    type: string;
    isDefault: boolean;
  }>;
  dependencies: string[];
  complexityScore: number;
  maintainabilityIndex: number;
  linesOfCode: number;
  cyclomaticComplexity: number;
  issues: Array<{
    type: 'error' | 'warning' | 'info';
    message: string;
    line: number;
    column: number;
    rule?: string;
  }>;
}

export interface ProjectAnalysis {
  files: Map<string, FileAnalysis>;
  dependencyGraph: Map<string, string[]>;
  entryPoints: string[];
  circularDependencies: Array<string[]>;
  unusedExports: Array<{
    file: string;
    export: string;
  }>;
  duplicatedCode: Array<{
    files: string[];
    similarity: number;
    lines: number;
  }>;
  techStack: {
    frameworks: string[];
    libraries: string[];
    buildTools: string[];
    languages: string[];
  };
  metrics: {
    totalFiles: number;
    totalLines: number;
    averageComplexity: number;
    testCoverage?: number;
  };
}

export interface CodeSuggestion {
  type: 'refactor' | 'optimize' | 'fix' | 'enhance' | 'security';
  priority: 'low' | 'medium' | 'high' | 'critical';
  file: string;
  line?: number;
  column?: number;
  title: string;
  description: string;
  before?: string;
  after?: string;
  reasoning: string;
  tags: string[];
}

export class AICodeAnalysis {
  private webcontainer: Promise<WebContainer>;
  private filesStore: FilesStore;
  private analysisCache = new Map<string, FileAnalysis>();
  private projectAnalysisCache: ProjectAnalysis | null = null;
  private lastAnalysisTime = 0;

  constructor(webcontainerPromise: Promise<WebContainer>, filesStore: FilesStore) {
    this.webcontainer = webcontainerPromise;
    this.filesStore = filesStore;
  }

  /**
   * Analyze a single file
   */
  async analyzeFile(filePath: string): Promise<FileAnalysis> {
    const file = this.filesStore.getFile(filePath);
    if (!file || file.isBinary) {
      throw new Error(`File ${filePath} not found or is binary`);
    }

    // Check cache first
    const cached = this.analysisCache.get(filePath);
    if (cached) {
      return cached;
    }

    const language = this.detectLanguage(filePath);
    const analysis: FileAnalysis = {
      filePath,
      language,
      symbols: [],
      imports: [],
      exports: [],
      dependencies: [],
      complexityScore: 0,
      maintainabilityIndex: 0,
      linesOfCode: 0,
      cyclomaticComplexity: 0,
      issues: []
    };

    try {
      switch (language) {
        case 'typescript':
        case 'javascript':
          await this.analyzeJavaScriptFile(file.content, analysis);
          break;
        case 'python':
          await this.analyzePythonFile(file.content, analysis);
          break;
        case 'json':
          await this.analyzeJsonFile(file.content, analysis);
          break;
        case 'css':
        case 'scss':
          await this.analyzeCssFile(file.content, analysis);
          break;
        case 'html':
          await this.analyzeHtmlFile(file.content, analysis);
          break;
        default:
          await this.analyzeGenericFile(file.content, analysis);
      }

      // Cache the analysis
      this.analysisCache.set(filePath, analysis);
      
      logger.info(`Analyzed file: ${filePath} (${language})`);
    } catch (error) {
      logger.error(`Failed to analyze file ${filePath}:`, error);
      analysis.issues.push({
        type: 'error',
        message: `Analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        line: 1,
        column: 1
      });
    }

    return analysis;
  }

  /**
   * Analyze the entire project
   */
  async analyzeProject(): Promise<ProjectAnalysis> {
    const files = this.filesStore.files.get();
    const analysis: ProjectAnalysis = {
      files: new Map(),
      dependencyGraph: new Map(),
      entryPoints: [],
      circularDependencies: [],
      unusedExports: [],
      duplicatedCode: [],
      techStack: {
        frameworks: [],
        libraries: [],
        buildTools: [],
        languages: []
      },
      metrics: {
        totalFiles: 0,
        totalLines: 0,
        averageComplexity: 0
      }
    };

    // Analyze all files
    const fileAnalyses = await Promise.all(
      Object.entries(files)
        .filter(([, dirent]) => dirent?.type === 'file' && !dirent.isBinary)
        .map(async ([filePath]) => {
          try {
            return await this.analyzeFile(filePath);
          } catch (error) {
            logger.warn(`Skipped analysis for ${filePath}:`, error);
            return null;
          }
        })
    );

    // Process file analyses
    fileAnalyses.forEach(fileAnalysis => {
      if (fileAnalysis) {
        analysis.files.set(fileAnalysis.filePath, fileAnalysis);
        analysis.metrics.totalFiles++;
        analysis.metrics.totalLines += fileAnalysis.linesOfCode;
        
        // Collect languages
        if (!analysis.techStack.languages.includes(fileAnalysis.language)) {
          analysis.techStack.languages.push(fileAnalysis.language);
        }
      }
    });

    // Build dependency graph
    analysis.files.forEach((fileAnalysis, filePath) => {
      analysis.dependencyGraph.set(filePath, fileAnalysis.dependencies);
    });

    // Detect entry points
    analysis.entryPoints = this.detectEntryPoints(analysis.files);

    // Detect circular dependencies
    analysis.circularDependencies = this.detectCircularDependencies(analysis.dependencyGraph);

    // Detect unused exports
    analysis.unusedExports = this.detectUnusedExports(analysis.files);

    // Detect tech stack
    analysis.techStack = await this.detectTechStack(files);

    // Calculate metrics
    analysis.metrics.averageComplexity = analysis.metrics.totalFiles > 0
      ? Array.from(analysis.files.values()).reduce((sum, f) => sum + f.complexityScore, 0) / analysis.metrics.totalFiles
      : 0;

    this.projectAnalysisCache = analysis;
    this.lastAnalysisTime = Date.now();
    
    logger.info(`Project analysis completed: ${analysis.metrics.totalFiles} files, ${analysis.metrics.totalLines} lines`);
    
    return analysis;
  }

  /**
   * Get code suggestions for improvement
   */
  async getCodeSuggestions(filePath?: string): Promise<CodeSuggestion[]> {
    const suggestions: CodeSuggestion[] = [];

    if (filePath) {
      // Analyze specific file
      const analysis = await this.analyzeFile(filePath);
      suggestions.push(...this.generateFileSuggestions(analysis));
    } else {
      // Analyze entire project
      const projectAnalysis = await this.analyzeProject();
      suggestions.push(...this.generateProjectSuggestions(projectAnalysis));
    }

    return suggestions.sort((a, b) => {
      const priorityWeight = { critical: 4, high: 3, medium: 2, low: 1 };
      return priorityWeight[b.priority] - priorityWeight[a.priority];
    });
  }

  /**
   * Search for code patterns
   */
  searchCodePatterns(pattern: string, options?: {
    fileTypes?: string[];
    caseSensitive?: boolean;
    wholeWord?: boolean;
    regex?: boolean;
  }): Array<{
    file: string;
    line: number;
    column: number;
    match: string;
    context: string;
  }> {
    const results: Array<{
      file: string;
      line: number;
      column: number;
      match: string;
      context: string;
    }> = [];

    const files = this.filesStore.files.get();
    const caseSensitive = options?.caseSensitive ?? false;
    const wholeWord = options?.wholeWord ?? false;
    const isRegex = options?.regex ?? false;

    let searchPattern: RegExp;
    try {
      if (isRegex) {
        searchPattern = new RegExp(pattern, caseSensitive ? 'g' : 'gi');
      } else {
        const escapedPattern = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const wordBoundary = wholeWord ? '\\b' : '';
        searchPattern = new RegExp(`${wordBoundary}${escapedPattern}${wordBoundary}`, caseSensitive ? 'g' : 'gi');
      }
    } catch (error) {
      logger.error('Invalid search pattern:', error);
      return results;
    }

    Object.entries(files).forEach(([filePath, dirent]) => {
      if (dirent?.type !== 'file' || dirent.isBinary) {
        return;
      }

      // Filter by file type if specified
      if (options?.fileTypes && options.fileTypes.length > 0) {
        const extension = filePath.split('.').pop()?.toLowerCase();
        if (!extension || !options.fileTypes.includes(extension)) {
          return;
        }
      }

      const lines = dirent.content.split('\n');
      lines.forEach((line, lineIndex) => {
        let match;
        while ((match = searchPattern.exec(line)) !== null) {
          results.push({
            file: filePath,
            line: lineIndex + 1,
            column: match.index + 1,
            match: match[0],
            context: line.trim()
          });
        }
      });
    });

    return results;
  }

  /**
   * Get file dependencies
   */
  async getFileDependencies(filePath: string): Promise<{
    imports: string[];
    exports: string[];
    dependents: string[];
  }> {
    const analysis = await this.analyzeFile(filePath);
    const projectAnalysis = this.projectAnalysisCache || await this.analyzeProject();

    const dependents: string[] = [];
    projectAnalysis.dependencyGraph.forEach((deps, file) => {
      if (deps.includes(filePath)) {
        dependents.push(file);
      }
    });

    return {
      imports: analysis.dependencies,
      exports: analysis.exports.map(exp => exp.name),
      dependents
    };
  }

  /**
   * Detect programming language from file path
   */
  private detectLanguage(filePath: string): string {
    const extension = filePath.split('.').pop()?.toLowerCase();
    
    const languageMap: Record<string, string> = {
      'ts': 'typescript',
      'tsx': 'typescript',
      'js': 'javascript',
      'jsx': 'javascript',
      'mjs': 'javascript',
      'py': 'python',
      'json': 'json',
      'css': 'css',
      'scss': 'scss',
      'sass': 'scss',
      'html': 'html',
      'htm': 'html',
      'md': 'markdown',
      'yml': 'yaml',
      'yaml': 'yaml',
      'xml': 'xml',
      'svg': 'xml'
    };

    return languageMap[extension || ''] || 'text';
  }

  /**
   * Analyze JavaScript/TypeScript file
   */
  private async analyzeJavaScriptFile(content: string, analysis: FileAnalysis): Promise<void> {
    const lines = content.split('\n');
    analysis.linesOfCode = lines.filter(line => line.trim() && !line.trim().startsWith('//')).length;

    // Parse imports
    const importRegex = /import\s+(.+?)\s+from\s+['"](.+?)['"];?/g;
    let match;
    while ((match = importRegex.exec(content)) !== null) {
      const [, imports, module] = match;
      const isDefault = !imports.includes('{');
      const isNamespace = imports.includes('*');
      
      analysis.imports.push({
        module,
        imports: isDefault ? [imports.trim()] : imports.replace(/[{}]/g, '').split(',').map(i => i.trim()),
        isDefault,
        isNamespace
      });
      
      analysis.dependencies.push(module);
    }

    // Parse exports
    const exportRegex = /export\s+(?:default\s+)?(?:const|let|var|function|class|interface|type)\s+(\w+)/g;
    while ((match = exportRegex.exec(content)) !== null) {
      analysis.exports.push({
        name: match[1],
        type: 'unknown',
        isDefault: match[0].includes('default')
      });
    }

    // Basic complexity calculation
    const complexityIndicators = [
      /if\s*\(/g,
      /for\s*\(/g,
      /while\s*\(/g,
      /catch\s*\(/g,
      /case\s+/g,
      /&&|\|\|/g
    ];

    analysis.cyclomaticComplexity = complexityIndicators.reduce((total, regex) => {
      const matches = content.match(regex);
      return total + (matches ? matches.length : 0);
    }, 1);

    analysis.complexityScore = analysis.cyclomaticComplexity / analysis.linesOfCode * 100;
    analysis.maintainabilityIndex = Math.max(0, 171 - 5.2 * Math.log(analysis.linesOfCode) - 0.23 * analysis.cyclomaticComplexity);
  }

  /**
   * Analyze Python file
   */
  private async analyzePythonFile(content: string, analysis: FileAnalysis): Promise<void> {
    const lines = content.split('\n');
    analysis.linesOfCode = lines.filter(line => line.trim() && !line.trim().startsWith('#')).length;

    // Parse imports
    const importRegex = /(?:from\s+(\S+)\s+)?import\s+(.+)/g;
    let match;
    while ((match = importRegex.exec(content)) !== null) {
      const [, fromModule, imports] = match;
      const module = fromModule || imports.split(',')[0].trim();
      
      analysis.imports.push({
        module,
        imports: imports.split(',').map(i => i.trim()),
        isDefault: false,
        isNamespace: imports.includes('*')
      });
      
      analysis.dependencies.push(module);
    }

    // Basic complexity calculation for Python
    const complexityIndicators = [
      /if\s+/g,
      /for\s+/g,
      /while\s+/g,
      /except\s+/g,
      /elif\s+/g,
      /and\s+|or\s+/g
    ];

    analysis.cyclomaticComplexity = complexityIndicators.reduce((total, regex) => {
      const matches = content.match(regex);
      return total + (matches ? matches.length : 0);
    }, 1);

    analysis.complexityScore = analysis.cyclomaticComplexity / analysis.linesOfCode * 100;
  }

  /**
   * Analyze JSON file
   */
  private async analyzeJsonFile(content: string, analysis: FileAnalysis): Promise<void> {
    try {
      const json = JSON.parse(content);
      analysis.linesOfCode = content.split('\n').length;
      
      // Check for package.json specific analysis
      if (analysis.filePath.endsWith('package.json')) {
        if (json.dependencies) {
          Object.keys(json.dependencies).forEach(dep => {
            analysis.dependencies.push(dep);
          });
        }
        if (json.devDependencies) {
          Object.keys(json.devDependencies).forEach(dep => {
            analysis.dependencies.push(dep);
          });
        }
      }
    } catch (error) {
      analysis.issues.push({
        type: 'error',
        message: 'Invalid JSON syntax',
        line: 1,
        column: 1
      });
    }
  }

  /**
   * Analyze CSS/SCSS file
   */
  private async analyzeCssFile(content: string, analysis: FileAnalysis): Promise<void> {
    const lines = content.split('\n');
    analysis.linesOfCode = lines.filter(line => line.trim() && !line.trim().startsWith('//')).length;

    // Count selectors as a basic complexity measure
    const selectorMatches = content.match(/[^{}]+\{/g);
    analysis.complexityScore = selectorMatches ? selectorMatches.length : 0;
  }

  /**
   * Analyze HTML file
   */
  private async analyzeHtmlFile(content: string, analysis: FileAnalysis): Promise<void> {
    const lines = content.split('\n');
    analysis.linesOfCode = lines.filter(line => line.trim() && !line.trim().startsWith('<!--')).length;

    // Count elements as a basic complexity measure
    const elementMatches = content.match(/<[^/][^>]*>/g);
    analysis.complexityScore = elementMatches ? elementMatches.length : 0;
  }

  /**
   * Analyze generic file
   */
  private async analyzeGenericFile(content: string, analysis: FileAnalysis): Promise<void> {
    analysis.linesOfCode = content.split('\n').length;
    analysis.complexityScore = 0;
    analysis.maintainabilityIndex = 100;
  }

  /**
   * Detect entry points in the project
   */
  private detectEntryPoints(files: Map<string, FileAnalysis>): string[] {
    const entryPoints: string[] = [];
    
    // Common entry point patterns
    const entryPatterns = [
      'index.js', 'index.ts', 'main.js', 'main.ts',
      'app.js', 'app.ts', 'server.js', 'server.ts',
      'src/index.js', 'src/index.ts', 'src/main.js', 'src/main.ts'
    ];

    files.forEach((analysis, filePath) => {
      if (entryPatterns.some(pattern => filePath.endsWith(pattern))) {
        entryPoints.push(filePath);
      }
    });

    return entryPoints;
  }

  /**
   * Detect circular dependencies
   */
  private detectCircularDependencies(dependencyGraph: Map<string, string[]>): Array<string[]> {
    const visited = new Set<string>();
    const recursionStack = new Set<string>();
    const cycles: Array<string[]> = [];

    const dfs = (node: string, path: string[]): void => {
      if (recursionStack.has(node)) {
        // Found a cycle
        const cycleStart = path.indexOf(node);
        cycles.push(path.slice(cycleStart));
        return;
      }

      if (visited.has(node)) {
        return;
      }

      visited.add(node);
      recursionStack.add(node);
      path.push(node);

      const dependencies = dependencyGraph.get(node) || [];
      dependencies.forEach(dep => {
        dfs(dep, [...path]);
      });

      recursionStack.delete(node);
      path.pop();
    };

    dependencyGraph.forEach((_, node) => {
      if (!visited.has(node)) {
        dfs(node, []);
      }
    });

    return cycles;
  }

  /**
   * Detect unused exports
   */
  private detectUnusedExports(files: Map<string, FileAnalysis>): Array<{ file: string; export: string }> {
    const unusedExports: Array<{ file: string; export: string }> = [];
    const allImports = new Set<string>();

    // Collect all imports
    files.forEach(analysis => {
      analysis.imports.forEach(imp => {
        imp.imports.forEach(importName => {
          allImports.add(importName);
        });
      });
    });

    // Check exports against imports
    files.forEach((analysis, filePath) => {
      analysis.exports.forEach(exp => {
        if (!allImports.has(exp.name)) {
          unusedExports.push({
            file: filePath,
            export: exp.name
          });
        }
      });
    });

    return unusedExports;
  }

  /**
   * Detect technology stack
   */
  private async detectTechStack(files: Record<string, any>): Promise<ProjectAnalysis['techStack']> {
    const techStack: ProjectAnalysis['techStack'] = {
      frameworks: [],
      libraries: [],
      buildTools: [],
      languages: []
    };

    // Check for package.json
    const packageJsonPath = Object.keys(files).find(path => path.endsWith('package.json'));
    if (packageJsonPath) {
      try {
        const packageJson = JSON.parse(files[packageJsonPath].content);
        const allDeps = { ...packageJson.dependencies, ...packageJson.devDependencies };

        // Detect frameworks
        const frameworks = ['react', 'vue', 'angular', 'svelte', 'next', 'nuxt', 'gatsby', 'remix'];
        frameworks.forEach(framework => {
          if (allDeps[framework] || allDeps[`@${framework}/core`]) {
            techStack.frameworks.push(framework);
          }
        });

        // Detect build tools
        const buildTools = ['webpack', 'vite', 'parcel', 'rollup', 'esbuild', 'typescript'];
        buildTools.forEach(tool => {
          if (allDeps[tool]) {
            techStack.buildTools.push(tool);
          }
        });

        // All dependencies are potential libraries
        techStack.libraries = Object.keys(allDeps);
      } catch (error) {
        logger.warn('Failed to parse package.json for tech stack detection');
      }
    }

    // Detect languages from file extensions
    const languageMap: Record<string, string> = {
      'js': 'JavaScript',
      'ts': 'TypeScript',
      'py': 'Python',
      'java': 'Java',
      'cpp': 'C++',
      'c': 'C',
      'rs': 'Rust',
      'go': 'Go',
      'php': 'PHP'
    };

    Object.keys(files).forEach(filePath => {
      const extension = filePath.split('.').pop()?.toLowerCase();
      const language = languageMap[extension || ''];
      if (language && !techStack.languages.includes(language)) {
        techStack.languages.push(language);
      }
    });

    return techStack;
  }

  /**
   * Generate suggestions for a specific file
   */
  private generateFileSuggestions(analysis: FileAnalysis): CodeSuggestion[] {
    const suggestions: CodeSuggestion[] = [];

    // High complexity warning
    if (analysis.complexityScore > 50) {
      suggestions.push({
        type: 'refactor',
        priority: 'high',
        file: analysis.filePath,
        title: 'High Complexity Detected',
        description: `File has high complexity score (${analysis.complexityScore.toFixed(1)}). Consider breaking it into smaller functions.`,
        reasoning: 'High complexity makes code harder to understand and maintain.',
        tags: ['complexity', 'maintainability']
      });
    }

    // Low maintainability warning
    if (analysis.maintainabilityIndex < 50) {
      suggestions.push({
        type: 'refactor',
        priority: 'medium',
        file: analysis.filePath,
        title: 'Low Maintainability Index',
        description: `File has low maintainability index (${analysis.maintainabilityIndex.toFixed(1)}). Consider refactoring.`,
        reasoning: 'Low maintainability index indicates the code is hard to maintain.',
        tags: ['maintainability', 'refactor']
      });
    }

    // Too many lines
    if (analysis.linesOfCode > 500) {
      suggestions.push({
        type: 'refactor',
        priority: 'medium',
        file: analysis.filePath,
        title: 'Large File Detected',
        description: `File has ${analysis.linesOfCode} lines. Consider splitting into smaller modules.`,
        reasoning: 'Large files are harder to navigate and maintain.',
        tags: ['size', 'modularity']
      });
    }

    return suggestions;
  }

  /**
   * Generate suggestions for the entire project
   */
  private generateProjectSuggestions(analysis: ProjectAnalysis): CodeSuggestion[] {
    const suggestions: CodeSuggestion[] = [];

    // Circular dependencies
    analysis.circularDependencies.forEach(cycle => {
      suggestions.push({
        type: 'fix',
        priority: 'high',
        file: cycle[0],
        title: 'Circular Dependency Detected',
        description: `Circular dependency found: ${cycle.join(' → ')}`,
        reasoning: 'Circular dependencies can cause runtime errors and make code harder to understand.',
        tags: ['dependencies', 'architecture']
      });
    });

    // Unused exports
    if (analysis.unusedExports.length > 10) {
      suggestions.push({
        type: 'optimize',
        priority: 'low',
        file: '',
        title: 'Many Unused Exports',
        description: `Found ${analysis.unusedExports.length} unused exports. Consider removing them.`,
        reasoning: 'Unused exports clutter the codebase and may indicate dead code.',
        tags: ['cleanup', 'optimization']
      });
    }

    return suggestions;
  }

  /**
   * Clear analysis cache
   */
  clearCache(): void {
    this.analysisCache.clear();
    this.projectAnalysisCache = null;
    logger.info('Analysis cache cleared');
  }
}