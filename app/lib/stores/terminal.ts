import type { WebContainer, WebContainerProcess } from '@webcontainer/api';
import { atom, type WritableAtom } from 'nanostores';
import type { ITerminal } from '~/types/terminal';
import { newExxedeShellProcess, newShellProcess } from '~/utils/shell';
import { coloredText } from '~/utils/terminal';
import { EnhancedTerminal, type PackageManager, type CommandSession } from './enhanced-terminal';
import { TerminalSessionManager, type TerminalSession } from './terminal-session-manager';

export class TerminalStore {
  #webcontainer: Promise<WebContainer>;
  #terminals: Array<{ terminal: ITerminal; process: WebContainerProcess }> = [];
  #exxedeTerminal = newExxedeShellProcess();
  #enhancedTerminal: EnhancedTerminal;
  #sessionManager: TerminalSessionManager;

  showTerminal: WritableAtom<boolean> = import.meta.hot?.data.showTerminal ?? atom(true);

  constructor(webcontainerPromise: Promise<WebContainer>) {
    this.#webcontainer = webcontainerPromise;
    this.#enhancedTerminal = new EnhancedTerminal(webcontainerPromise);
    this.#sessionManager = new TerminalSessionManager();

    if (import.meta.hot) {
      import.meta.hot.data.showTerminal = this.showTerminal;
    }
  }
  get exxedeTerminal() {
    return this.#exxedeTerminal;
  }

  toggleTerminal(value?: boolean) {
    this.showTerminal.set(value !== undefined ? value : !this.showTerminal.get());
  }
  async attachExxedeTerminal(terminal: ITerminal) {
    try {
      const wc = await this.#webcontainer;
      await this.#exxedeTerminal.init(wc, terminal);
    } catch (error: any) {
      terminal.write(coloredText.red('Failed to spawn exxede shell\n\n') + error.message);
      return;
    }
  }

  async attachTerminal(terminal: ITerminal) {
    try {
      const shellProcess = await newShellProcess(await this.#webcontainer, terminal);
      this.#terminals.push({ terminal, process: shellProcess });
    } catch (error: any) {
      terminal.write(coloredText.red('Failed to spawn shell\n\n') + error.message);
      return;
    }
  }

  onTerminalResize(cols: number, rows: number) {
    for (const { process } of this.#terminals) {
      process.resize({ cols, rows });
    }
  }

  // Enhanced Terminal Methods

  /**
   * Get available package managers
   */
  async getAvailablePackageManagers(): Promise<PackageManager[]> {
    return this.#enhancedTerminal.getAvailablePackageManagers();
  }

  /**
   * Get preferred package manager
   */
  getPreferredPackageManager(): PackageManager | null {
    return this.#enhancedTerminal.getPreferredPackageManager();
  }

  /**
   * Set preferred package manager
   */
  setPreferredPackageManager(packageManagerId: string): boolean {
    return this.#enhancedTerminal.setPreferredPackageManager(packageManagerId);
  }

  /**
   * Install packages using the preferred package manager
   */
  async installPackages(packages: string[], options?: {
    dev?: boolean;
    global?: boolean;
    exact?: boolean;
  }): Promise<CommandSession> {
    return this.#enhancedTerminal.installPackages(packages, options);
  }

  /**
   * Execute a command with session tracking
   */
  async executeCommand(command: string, options?: {
    background?: boolean;
    timeout?: number;
  }): Promise<CommandSession> {
    return this.#enhancedTerminal.executeCommand(command, options);
  }

  /**
   * Run a script from package.json
   */
  async runScript(scriptName: string): Promise<CommandSession> {
    return this.#enhancedTerminal.runScript(scriptName);
  }

  /**
   * Get command history
   */
  getCommandHistory(): CommandSession[] {
    return this.#enhancedTerminal.getCommandHistory();
  }

  /**
   * Get command suggestions
   */
  getCommandSuggestions(partial: string): string[] {
    return this.#enhancedTerminal.getCommandSuggestions(partial);
  }

  /**
   * Get active background processes
   */
  getBackgroundProcesses() {
    return this.#enhancedTerminal.getBackgroundProcesses();
  }

  /**
   * Kill a background process
   */
  async killBackgroundProcess(processId: string): Promise<boolean> {
    return this.#enhancedTerminal.killBackgroundProcess(processId);
  }

  /**
   * Clear command history
   */
  clearHistory(): void {
    this.#enhancedTerminal.clearHistory();
  }

  // Session Management Methods

  /**
   * Create a new terminal session
   */
  createSession(name?: string, workingDirectory?: string): TerminalSession {
    return this.#sessionManager.createSession(name, workingDirectory);
  }

  /**
   * Get all terminal sessions
   */
  getAllSessions(): TerminalSession[] {
    return this.#sessionManager.getAllSessions();
  }

  /**
   * Get active session
   */
  getActiveSession(): TerminalSession | null {
    return this.#sessionManager.getActiveSession();
  }

  /**
   * Set active session
   */
  setActiveSession(sessionId: string): boolean {
    return this.#sessionManager.setActiveSession(sessionId);
  }

  /**
   * Get session by ID
   */
  getSession(sessionId: string): TerminalSession | undefined {
    return this.#sessionManager.getSession(sessionId);
  }

  /**
   * Rename a session
   */
  renameSession(sessionId: string, newName: string): boolean {
    return this.#sessionManager.renameSession(sessionId, newName);
  }

  /**
   * Delete a session
   */
  deleteSession(sessionId: string): boolean {
    return this.#sessionManager.deleteSession(sessionId);
  }

  /**
   * Update session working directory
   */
  updateSessionWorkingDirectory(sessionId: string, workingDirectory: string): boolean {
    return this.#sessionManager.updateWorkingDirectory(sessionId, workingDirectory);
  }

  /**
   * Get or create default session
   */
  getOrCreateDefaultSession(): TerminalSession {
    return this.#sessionManager.getOrCreateDefaultSession();
  }

  /**
   * Export sessions for backup
   */
  exportSessions(): string {
    return this.#sessionManager.exportSessions();
  }

  /**
   * Import sessions from backup
   */
  importSessions(jsonData: string): boolean {
    return this.#sessionManager.importSessions(jsonData);
  }

  /**
   * Clean up old sessions
   */
  cleanupOldSessions(maxAge?: number): number {
    return this.#sessionManager.cleanupOldSessions(maxAge);
  }

  /**
   * Execute command in specific session
   */
  async executeCommandInSession(sessionId: string, command: string, options?: {
    background?: boolean;
    timeout?: number;
  }): Promise<CommandSession> {
    const session = await this.executeCommand(command, options);
    
    // Add to session history
    this.#sessionManager.addCommandToHistory(sessionId, session);
    
    return session;
  }

  /**
   * Get session command history
   */
  getSessionHistory(sessionId: string): CommandSession[] {
    return this.#sessionManager.getSessionHistory(sessionId);
  }

  /**
   * Clear session history
   */
  clearSessionHistory(sessionId: string): boolean {
    return this.#sessionManager.clearSessionHistory(sessionId);
  }
}
