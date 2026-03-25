import type { WebContainer, WebContainerProcess } from '@webcontainer/api';
import type { ITerminal } from '~/types/terminal';
import { createScopedLogger } from '~/utils/logger';
import { newShellProcess, newExxedeShellProcess } from '~/utils/shell';

const logger = createScopedLogger('EnhancedTerminal');

export interface PackageManager {
  name: string;
  id: string;
  installCommand: string;
  addCommand: string;
  removeCommand: string;
  updateCommand: string;
  listCommand: string;
  detectCommand: string; // Command to check if this package manager is available
  configFiles: string[]; // Config files that indicate this package manager is used
  priority: number; // Higher priority means preferred when multiple are available
}

export interface CommandSession {
  id: string;
  command: string;
  startTime: Date;
  endTime?: Date;
  exitCode?: number;
  output: string[];
  status: 'running' | 'completed' | 'failed' | 'cancelled';
}

export interface BackgroundProcess {
  id: string;
  command: string;
  process: WebContainerProcess;
  startTime: Date;
  status: 'running' | 'completed' | 'failed';
  output: string[];
}

export const PACKAGE_MANAGERS: PackageManager[] = [
  {
    name: 'npm',
    id: 'npm',
    installCommand: 'npm install',
    addCommand: 'npm install',
    removeCommand: 'npm uninstall',
    updateCommand: 'npm update',
    listCommand: 'npm list',
    detectCommand: 'npm --version',
    configFiles: ['package.json', 'package-lock.json'],
    priority: 1
  },
  {
    name: 'Yarn',
    id: 'yarn',
    installCommand: 'yarn install',
    addCommand: 'yarn add',
    removeCommand: 'yarn remove',
    updateCommand: 'yarn upgrade',
    listCommand: 'yarn list',
    detectCommand: 'yarn --version',
    configFiles: ['package.json', 'yarn.lock'],
    priority: 2
  },
  {
    name: 'pnpm',
    id: 'pnpm',
    installCommand: 'pnpm install',
    addCommand: 'pnpm add',
    removeCommand: 'pnpm remove',
    updateCommand: 'pnpm update',
    listCommand: 'pnpm list',
    detectCommand: 'pnpm --version',
    configFiles: ['package.json', 'pnpm-lock.yaml'],
    priority: 3
  },
  {
    name: 'Bun',
    id: 'bun',
    installCommand: 'bun install',
    addCommand: 'bun add',
    removeCommand: 'bun remove',
    updateCommand: 'bun update',
    listCommand: 'bun pm ls',
    detectCommand: 'bun --version',
    configFiles: ['package.json', 'bun.lockb'],
    priority: 4
  },
  {
    name: 'pip',
    id: 'pip',
    installCommand: 'pip install',
    addCommand: 'pip install',
    removeCommand: 'pip uninstall',
    updateCommand: 'pip install --upgrade',
    listCommand: 'pip list',
    detectCommand: 'pip --version',
    configFiles: ['requirements.txt', 'pyproject.toml', 'setup.py'],
    priority: 1
  },
  {
    name: 'Poetry',
    id: 'poetry',
    installCommand: 'poetry install',
    addCommand: 'poetry add',
    removeCommand: 'poetry remove',
    updateCommand: 'poetry update',
    listCommand: 'poetry show',
    detectCommand: 'poetry --version',
    configFiles: ['pyproject.toml', 'poetry.lock'],
    priority: 2
  },
  {
    name: 'Cargo',
    id: 'cargo',
    installCommand: 'cargo build',
    addCommand: 'cargo add',
    removeCommand: 'cargo remove',
    updateCommand: 'cargo update',
    listCommand: 'cargo tree',
    detectCommand: 'cargo --version',
    configFiles: ['Cargo.toml', 'Cargo.lock'],
    priority: 1
  }
];

export class EnhancedTerminal {
  private webcontainer: Promise<WebContainer>;
  private availablePackageManagers: PackageManager[] = [];
  private preferredPackageManager: PackageManager | null = null;
  private commandHistory: CommandSession[] = [];
  private backgroundProcesses = new Map<string, BackgroundProcess>();
  private sessionCounter = 0;

  constructor(webcontainerPromise: Promise<WebContainer>) {
    this.webcontainer = webcontainerPromise;
    this.detectAvailablePackageManagers();
  }

  /**
   * Detect which package managers are available in the environment
   */
  async detectAvailablePackageManagers(): Promise<PackageManager[]> {
    const webcontainer = await this.webcontainer;
    const available: PackageManager[] = [];

    for (const pm of PACKAGE_MANAGERS) {
      try {
        // Check if the package manager command exists
        const process = await webcontainer.spawn('sh', ['-c', `command -v ${pm.id}`], {
          output: false
        });
        
        const exitCode = await process.exit;
        if (exitCode === 0) {
          available.push(pm);
          logger.info(`Detected package manager: ${pm.name}`);
        }
      } catch (error) {
        // Package manager not available
      }
    }

    this.availablePackageManagers = available.sort((a, b) => b.priority - a.priority);
    
    // Set preferred package manager based on project files and priority
    await this.detectPreferredPackageManager();
    
    return this.availablePackageManagers;
  }

  /**
   * Detect the preferred package manager based on project files
   */
  async detectPreferredPackageManager(): Promise<PackageManager | null> {
    const webcontainer = await this.webcontainer;

    // Check for lock files and config files to determine preference
    for (const pm of this.availablePackageManagers) {
      for (const configFile of pm.configFiles) {
        try {
          await webcontainer.fs.readFile(configFile);
          this.preferredPackageManager = pm;
          logger.info(`Detected preferred package manager: ${pm.name} (based on ${configFile})`);
          return pm;
        } catch (error) {
          // File doesn't exist
        }
      }
    }

    // If no specific lock file found, use the highest priority available manager
    if (this.availablePackageManagers.length > 0) {
      this.preferredPackageManager = this.availablePackageManagers[0];
      logger.info(`Using default package manager: ${this.preferredPackageManager.name}`);
    }

    return this.preferredPackageManager;
  }

  /**
   * Get the preferred package manager
   */
  getPreferredPackageManager(): PackageManager | null {
    return this.preferredPackageManager;
  }

  /**
   * Get all available package managers
   */
  getAvailablePackageManagers(): PackageManager[] {
    return this.availablePackageManagers;
  }

  /**
   * Set the preferred package manager
   */
  setPreferredPackageManager(packageManagerId: string): boolean {
    const pm = this.availablePackageManagers.find(pm => pm.id === packageManagerId);
    if (pm) {
      this.preferredPackageManager = pm;
      logger.info(`Switched to package manager: ${pm.name}`);
      return true;
    }
    return false;
  }

  /**
   * Install packages using the preferred package manager
   */
  async installPackages(packages: string[], options?: {
    dev?: boolean;
    global?: boolean;
    exact?: boolean;
  }): Promise<CommandSession> {
    const pm = this.preferredPackageManager;
    if (!pm) {
      throw new Error('No package manager available');
    }

    let command = pm.addCommand;
    
    // Add packages to command
    if (packages.length > 0) {
      command += ` ${packages.join(' ')}`;
    }

    // Add options
    if (options?.dev) {
      switch (pm.id) {
        case 'npm':
          command += ' --save-dev';
          break;
        case 'yarn':
          command += ' --dev';
          break;
        case 'pnpm':
          command += ' --save-dev';
          break;
        case 'bun':
          command += ' --development';
          break;
        case 'pip':
          // pip doesn't have dev dependencies in the same way
          break;
        case 'poetry':
          command += ' --group dev';
          break;
        case 'cargo':
          command += ' --dev';
          break;
      }
    }

    if (options?.global) {
      switch (pm.id) {
        case 'npm':
        case 'yarn':
        case 'pnpm':
          command += ' --global';
          break;
        case 'bun':
          command += ' --global';
          break;
        case 'pip':
          command += ' --user';
          break;
      }
    }

    if (options?.exact) {
      switch (pm.id) {
        case 'npm':
          command += ' --save-exact';
          break;
        case 'yarn':
          command += ' --exact';
          break;
        case 'pnpm':
          command += ' --save-exact';
          break;
      }
    }

    return this.executeCommand(command);
  }

  /**
   * Execute a command and track its session
   */
  async executeCommand(command: string, options?: {
    background?: boolean;
    timeout?: number;
  }): Promise<CommandSession> {
    const sessionId = (++this.sessionCounter).toString();
    const session: CommandSession = {
      id: sessionId,
      command,
      startTime: new Date(),
      output: [],
      status: 'running'
    };

    this.commandHistory.push(session);

    try {
      const webcontainer = await this.webcontainer;
      
      if (options?.background) {
        // Run in background
        const process = await webcontainer.spawn('sh', ['-c', command]);
        
        const backgroundProcess: BackgroundProcess = {
          id: sessionId,
          command,
          process,
          startTime: new Date(),
          status: 'running',
          output: []
        };

        this.backgroundProcesses.set(sessionId, backgroundProcess);

        // Monitor the background process
        this.monitorBackgroundProcess(backgroundProcess, session);
      } else {
        // Run synchronously
        const process = await webcontainer.spawn('sh', ['-c', command], {
          output: true
        });

        // Collect output
        const reader = process.output.getReader();
        const decoder = new TextDecoder();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          const text = decoder.decode(value);
          session.output.push(text);
        }

        const exitCode = await process.exit;
        session.exitCode = exitCode;
        session.endTime = new Date();
        session.status = exitCode === 0 ? 'completed' : 'failed';
      }

      logger.info(`Command executed: ${command} (Session: ${sessionId})`);
    } catch (error) {
      session.endTime = new Date();
      session.status = 'failed';
      session.output.push(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      logger.error(`Command failed: ${command}`, error);
    }

    return session;
  }

  /**
   * Monitor a background process
   */
  private async monitorBackgroundProcess(backgroundProcess: BackgroundProcess, session: CommandSession) {
    try {
      const reader = backgroundProcess.process.output.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const text = decoder.decode(value);
        backgroundProcess.output.push(text);
        session.output.push(text);
      }

      const exitCode = await backgroundProcess.process.exit;
      session.exitCode = exitCode;
      session.endTime = new Date();
      session.status = exitCode === 0 ? 'completed' : 'failed';
      backgroundProcess.status = session.status;

      this.backgroundProcesses.delete(backgroundProcess.id);
    } catch (error) {
      session.endTime = new Date();
      session.status = 'failed';
      backgroundProcess.status = 'failed';
      session.output.push(`Background process error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      this.backgroundProcesses.delete(backgroundProcess.id);
    }
  }

  /**
   * Get command history
   */
  getCommandHistory(): CommandSession[] {
    return [...this.commandHistory];
  }

  /**
   * Get active background processes
   */
  getBackgroundProcesses(): BackgroundProcess[] {
    return Array.from(this.backgroundProcesses.values());
  }

  /**
   * Kill a background process
   */
  async killBackgroundProcess(processId: string): Promise<boolean> {
    const process = this.backgroundProcesses.get(processId);
    if (process) {
      try {
        process.process.kill();
        this.backgroundProcesses.delete(processId);
        
        // Update the corresponding session
        const session = this.commandHistory.find(s => s.id === processId);
        if (session) {
          session.status = 'cancelled';
          session.endTime = new Date();
        }
        
        return true;
      } catch (error) {
        logger.error(`Failed to kill process ${processId}:`, error);
        return false;
      }
    }
    return false;
  }

  /**
   * Get command suggestions based on history and context
   */
  getCommandSuggestions(partial: string): string[] {
    const suggestions = new Set<string>();

    // Add package manager commands
    if (this.preferredPackageManager) {
      const pm = this.preferredPackageManager;
      suggestions.add(pm.installCommand);
      suggestions.add(pm.addCommand);
      suggestions.add(pm.removeCommand);
      suggestions.add(pm.updateCommand);
      suggestions.add(pm.listCommand);
    }

    // Add common commands
    const commonCommands = [
      'ls', 'cd', 'pwd', 'mkdir', 'rm', 'cp', 'mv',
      'cat', 'grep', 'find', 'chmod', 'chown',
      'git status', 'git add', 'git commit', 'git push', 'git pull',
      'node --version', 'npm --version', 'yarn --version'
    ];

    commonCommands.forEach(cmd => suggestions.add(cmd));

    // Add from history
    this.commandHistory.forEach(session => {
      suggestions.add(session.command);
    });

    // Filter by partial match
    const filtered = Array.from(suggestions)
      .filter(cmd => cmd.toLowerCase().includes(partial.toLowerCase()))
      .sort();

    return filtered.slice(0, 10); // Limit to 10 suggestions
  }

  /**
   * Clear command history
   */
  clearHistory(): void {
    this.commandHistory = [];
  }

  /**
   * Run predefined scripts from package.json
   */
  async runScript(scriptName: string): Promise<CommandSession> {
    const pm = this.preferredPackageManager;
    if (!pm) {
      throw new Error('No package manager available');
    }

    let command: string;
    switch (pm.id) {
      case 'npm':
      case 'pnpm':
        command = `${pm.id} run ${scriptName}`;
        break;
      case 'yarn':
        command = `yarn ${scriptName}`;
        break;
      case 'bun':
        command = `bun run ${scriptName}`;
        break;
      default:
        command = `npm run ${scriptName}`;
    }

    return this.executeCommand(command);
  }
}