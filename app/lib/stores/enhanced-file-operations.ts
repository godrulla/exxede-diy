import type { WebContainer } from '@webcontainer/api';
import { path } from '~/utils/path';
import { createScopedLogger } from '~/utils/logger';
import type { FilesStore } from './files';

const logger = createScopedLogger('EnhancedFileOperations');

export interface BulkFileOperation {
  type: 'create' | 'update' | 'delete' | 'move' | 'copy';
  filePath: string;
  content?: string | Uint8Array;
  targetPath?: string; // For move/copy operations
}

export interface BulkOperationResult {
  success: boolean;
  operation: BulkFileOperation;
  error?: string;
}

export interface FileTemplate {
  id: string;
  name: string;
  description: string;
  files: Array<{
    path: string;
    content: string;
    template?: boolean; // Whether this file should be processed as a template
  }>;
  dependencies?: string[]; // npm packages to install
  scripts?: Record<string, string>; // package.json scripts to add
}

export interface ProjectScaffoldOptions {
  projectName: string;
  template: string;
  customVariables?: Record<string, string>;
  installDependencies?: boolean;
}

export class EnhancedFileOperations {
  private webcontainer: Promise<WebContainer>;
  private filesStore: FilesStore;
  private fileWatchers = new Map<string, () => void>();

  constructor(webcontainerPromise: Promise<WebContainer>, filesStore: FilesStore) {
    this.webcontainer = webcontainerPromise;
    this.filesStore = filesStore;
  }

  /**
   * Perform multiple file operations in batch for faster AI interactions
   */
  async bulkFileOperations(operations: BulkFileOperation[]): Promise<BulkOperationResult[]> {
    const results: BulkOperationResult[] = [];
    const webcontainer = await this.webcontainer;

    logger.info(`Starting bulk operation with ${operations.length} operations`);

    // Group operations by type for optimized execution
    const groupedOps = this.groupOperationsByType(operations);

    // Execute operations in optimal order
    for (const [type, ops] of groupedOps) {
      switch (type) {
        case 'create':
          results.push(...await this.bulkCreateFiles(ops));
          break;
        case 'update':
          results.push(...await this.bulkUpdateFiles(ops));
          break;
        case 'delete':
          results.push(...await this.bulkDeleteFiles(ops));
          break;
        case 'move':
          results.push(...await this.bulkMoveFiles(ops));
          break;
        case 'copy':
          results.push(...await this.bulkCopyFiles(ops));
          break;
      }
    }

    logger.info(`Bulk operation completed. ${results.filter(r => r.success).length}/${results.length} operations successful`);

    return results;
  }

  /**
   * Create multiple files efficiently
   */
  private async bulkCreateFiles(operations: BulkFileOperation[]): Promise<BulkOperationResult[]> {
    const results: BulkOperationResult[] = [];
    const webcontainer = await this.webcontainer;

    // Create all directories first
    const directories = new Set<string>();
    operations.forEach(op => {
      const dir = path.dirname(op.filePath);
      if (dir !== '.') {
        directories.add(dir);
      }
    });

    // Create directories in parallel
    await Promise.all(
      Array.from(directories).map(async (dir) => {
        try {
          const relativePath = path.relative(webcontainer.workdir, dir);
          if (relativePath) {
            await webcontainer.fs.mkdir(relativePath, { recursive: true });
          }
        } catch (error) {
          logger.error(`Failed to create directory ${dir}:`, error);
        }
      })
    );

    // Create files in parallel batches to avoid overwhelming the system
    const batchSize = 10;
    for (let i = 0; i < operations.length; i += batchSize) {
      const batch = operations.slice(i, i + batchSize);
      const batchResults = await Promise.all(
        batch.map(async (op) => {
          try {
            await this.filesStore.createFile(op.filePath, op.content || '');
            return { success: true, operation: op };
          } catch (error) {
            return { 
              success: false, 
              operation: op, 
              error: error instanceof Error ? error.message : 'Unknown error' 
            };
          }
        })
      );
      results.push(...batchResults);
    }

    return results;
  }

  /**
   * Update multiple files efficiently
   */
  private async bulkUpdateFiles(operations: BulkFileOperation[]): Promise<BulkOperationResult[]> {
    const results: BulkOperationResult[] = [];
    const webcontainer = await this.webcontainer;

    // Update files in parallel batches
    const batchSize = 15;
    for (let i = 0; i < operations.length; i += batchSize) {
      const batch = operations.slice(i, i + batchSize);
      const batchResults = await Promise.all(
        batch.map(async (op) => {
          try {
            const relativePath = path.relative(webcontainer.workdir, op.filePath);
            const content = op.content || '';
            
            if (content instanceof Uint8Array) {
              await webcontainer.fs.writeFile(relativePath, Buffer.from(content));
            } else {
              await webcontainer.fs.writeFile(relativePath, content);
            }
            
            // Update the files store
            this.filesStore.files.setKey(op.filePath, {
              type: 'file',
              content: content instanceof Uint8Array ? Buffer.from(content).toString('base64') : content,
              isBinary: content instanceof Uint8Array,
            });

            return { success: true, operation: op };
          } catch (error) {
            return { 
              success: false, 
              operation: op, 
              error: error instanceof Error ? error.message : 'Unknown error' 
            };
          }
        })
      );
      results.push(...batchResults);
    }

    return results;
  }

  /**
   * Delete multiple files efficiently
   */
  private async bulkDeleteFiles(operations: BulkFileOperation[]): Promise<BulkOperationResult[]> {
    const results: BulkOperationResult[] = [];

    // Delete files in parallel batches
    const batchSize = 20;
    for (let i = 0; i < operations.length; i += batchSize) {
      const batch = operations.slice(i, i + batchSize);
      const batchResults = await Promise.all(
        batch.map(async (op) => {
          try {
            await this.filesStore.deleteFile(op.filePath);
            return { success: true, operation: op };
          } catch (error) {
            return { 
              success: false, 
              operation: op, 
              error: error instanceof Error ? error.message : 'Unknown error' 
            };
          }
        })
      );
      results.push(...batchResults);
    }

    return results;
  }

  /**
   * Move multiple files efficiently
   */
  private async bulkMoveFiles(operations: BulkFileOperation[]): Promise<BulkOperationResult[]> {
    const results: BulkOperationResult[] = [];
    const webcontainer = await this.webcontainer;

    for (const op of operations) {
      try {
        if (!op.targetPath) {
          throw new Error('Target path is required for move operation');
        }

        const srcRelative = path.relative(webcontainer.workdir, op.filePath);
        const destRelative = path.relative(webcontainer.workdir, op.targetPath);

        // Create target directory if needed
        const targetDir = path.dirname(destRelative);
        if (targetDir !== '.') {
          await webcontainer.fs.mkdir(targetDir, { recursive: true });
        }

        // Perform the move
        await webcontainer.fs.rename(srcRelative, destRelative);

        // Update the files store
        const file = this.filesStore.files.get()[op.filePath];
        if (file) {
          this.filesStore.files.setKey(op.targetPath, file);
          this.filesStore.files.setKey(op.filePath, undefined);
        }

        results.push({ success: true, operation: op });
      } catch (error) {
        results.push({ 
          success: false, 
          operation: op, 
          error: error instanceof Error ? error.message : 'Unknown error' 
        });
      }
    }

    return results;
  }

  /**
   * Copy multiple files efficiently
   */
  private async bulkCopyFiles(operations: BulkFileOperation[]): Promise<BulkOperationResult[]> {
    const results: BulkOperationResult[] = [];
    const webcontainer = await this.webcontainer;

    for (const op of operations) {
      try {
        if (!op.targetPath) {
          throw new Error('Target path is required for copy operation');
        }

        const srcRelative = path.relative(webcontainer.workdir, op.filePath);
        const destRelative = path.relative(webcontainer.workdir, op.targetPath);

        // Create target directory if needed
        const targetDir = path.dirname(destRelative);
        if (targetDir !== '.') {
          await webcontainer.fs.mkdir(targetDir, { recursive: true });
        }

        // Read source file and write to destination
        const content = await webcontainer.fs.readFile(srcRelative);
        await webcontainer.fs.writeFile(destRelative, content);

        // Update the files store
        const sourceFile = this.filesStore.files.get()[op.filePath];
        if (sourceFile) {
          this.filesStore.files.setKey(op.targetPath, { ...sourceFile });
        }

        results.push({ success: true, operation: op });
      } catch (error) {
        results.push({ 
          success: false, 
          operation: op, 
          error: error instanceof Error ? error.message : 'Unknown error' 
        });
      }
    }

    return results;
  }

  /**
   * Group operations by type for optimized execution
   */
  private groupOperationsByType(operations: BulkFileOperation[]): Map<string, BulkFileOperation[]> {
    const grouped = new Map<string, BulkFileOperation[]>();
    
    operations.forEach(op => {
      const existing = grouped.get(op.type) || [];
      existing.push(op);
      grouped.set(op.type, existing);
    });

    return grouped;
  }

  /**
   * Watch file changes for real-time updates
   */
  async watchFile(filePath: string, callback: (content: string) => void): Promise<() => void> {
    const webcontainer = await this.webcontainer;
    const relativePath = path.relative(webcontainer.workdir, filePath);

    // Create a watcher
    const watcher = webcontainer.fs.watchFile(relativePath, async () => {
      try {
        const content = await webcontainer.fs.readFile(relativePath, 'utf8');
        callback(content);
      } catch (error) {
        logger.error(`Error reading watched file ${filePath}:`, error);
      }
    });

    // Store cleanup function
    const cleanup = () => {
      if (typeof watcher === 'function') {
        watcher();
      }
      this.fileWatchers.delete(filePath);
    };

    this.fileWatchers.set(filePath, cleanup);
    return cleanup;
  }

  /**
   * Stop watching a specific file
   */
  unwatchFile(filePath: string): void {
    const cleanup = this.fileWatchers.get(filePath);
    if (cleanup) {
      cleanup();
    }
  }

  /**
   * Stop watching all files
   */
  unwatchAllFiles(): void {
    this.fileWatchers.forEach(cleanup => cleanup());
    this.fileWatchers.clear();
  }

  /**
   * Get file statistics for multiple files
   */
  async getFileStats(filePaths: string[]): Promise<Array<{
    path: string;
    size: number;
    modified: Date;
    isDirectory: boolean;
    exists: boolean;
  }>> {
    const webcontainer = await this.webcontainer;
    const stats = await Promise.all(
      filePaths.map(async (filePath) => {
        try {
          const relativePath = path.relative(webcontainer.workdir, filePath);
          const stat = await webcontainer.fs.stat(relativePath);
          return {
            path: filePath,
            size: stat.size,
            modified: new Date(stat.mtimeMs),
            isDirectory: stat.isDirectory(),
            exists: true,
          };
        } catch (error) {
          return {
            path: filePath,
            size: 0,
            modified: new Date(),
            isDirectory: false,
            exists: false,
          };
        }
      })
    );

    return stats;
  }

  /**
   * Search for files matching a pattern
   */
  async findFiles(pattern: string, options?: {
    maxResults?: number;
    includeContent?: boolean;
    excludePatterns?: string[];
  }): Promise<Array<{
    path: string;
    content?: string;
    size: number;
    modified: Date;
  }>> {
    const webcontainer = await this.webcontainer;
    const maxResults = options?.maxResults || 100;
    const includeContent = options?.includeContent || false;
    const excludePatterns = options?.excludePatterns || ['node_modules', '.git'];

    // Get all files from the files store
    const allFiles = this.filesStore.files.get();
    const results: Array<{
      path: string;
      content?: string;
      size: number;
      modified: Date;
    }> = [];

    for (const [filePath, dirent] of Object.entries(allFiles)) {
      if (dirent?.type !== 'file') continue;
      if (results.length >= maxResults) break;

      // Check if file matches pattern
      const fileName = path.basename(filePath);
      const isMatch = fileName.includes(pattern) || 
                     new RegExp(pattern.replace(/\*/g, '.*')).test(fileName);

      if (!isMatch) continue;

      // Check exclude patterns
      const shouldExclude = excludePatterns.some(exclude => 
        filePath.includes(exclude)
      );

      if (shouldExclude) continue;

      try {
        const relativePath = path.relative(webcontainer.workdir, filePath);
        const stat = await webcontainer.fs.stat(relativePath);
        
        const result: any = {
          path: filePath,
          size: stat.size,
          modified: new Date(stat.mtimeMs),
        };

        if (includeContent && !dirent.isBinary) {
          result.content = dirent.content;
        }

        results.push(result);
      } catch (error) {
        // File might not exist in webcontainer but exists in store
        logger.warn(`Could not stat file ${filePath}:`, error);
      }
    }

    return results;
  }
}