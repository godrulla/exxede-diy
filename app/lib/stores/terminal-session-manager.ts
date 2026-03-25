import { createScopedLogger } from '~/utils/logger';
import type { CommandSession } from './enhanced-terminal';

const logger = createScopedLogger('TerminalSessionManager');

export interface TerminalSession {
  id: string;
  name: string;
  workingDirectory: string;
  environment: Record<string, string>;
  history: CommandSession[];
  createdAt: Date;
  lastAccessedAt: Date;
  isActive: boolean;
}

export interface SessionSnapshot {
  id: string;
  name: string;
  workingDirectory: string;
  environment: Record<string, string>;
  history: CommandSession[];
  createdAt: string; // ISO string for serialization
  lastAccessedAt: string; // ISO string for serialization
}

export class TerminalSessionManager {
  private sessions = new Map<string, TerminalSession>();
  private activeSessionId: string | null = null;
  private sessionCounter = 0;

  constructor() {
    this.loadSessions();
  }

  /**
   * Create a new terminal session
   */
  createSession(name?: string, workingDirectory: string = '/'): TerminalSession {
    const sessionId = `session_${++this.sessionCounter}_${Date.now()}`;
    const session: TerminalSession = {
      id: sessionId,
      name: name || `Session ${this.sessionCounter}`,
      workingDirectory,
      environment: { ...process.env } as Record<string, string>,
      history: [],
      createdAt: new Date(),
      lastAccessedAt: new Date(),
      isActive: false
    };

    this.sessions.set(sessionId, session);
    this.persistSessions();
    
    logger.info(`Created new terminal session: ${session.name} (${sessionId})`);
    return session;
  }

  /**
   * Get a session by ID
   */
  getSession(sessionId: string): TerminalSession | undefined {
    return this.sessions.get(sessionId);
  }

  /**
   * Get all sessions
   */
  getAllSessions(): TerminalSession[] {
    return Array.from(this.sessions.values());
  }

  /**
   * Get active session
   */
  getActiveSession(): TerminalSession | null {
    if (!this.activeSessionId) {
      return null;
    }
    return this.sessions.get(this.activeSessionId) || null;
  }

  /**
   * Set active session
   */
  setActiveSession(sessionId: string): boolean {
    const session = this.sessions.get(sessionId);
    if (session) {
      // Deactivate previous session
      if (this.activeSessionId) {
        const prevSession = this.sessions.get(this.activeSessionId);
        if (prevSession) {
          prevSession.isActive = false;
        }
      }

      // Activate new session
      session.isActive = true;
      session.lastAccessedAt = new Date();
      this.activeSessionId = sessionId;
      this.persistSessions();
      
      logger.info(`Switched to session: ${session.name} (${sessionId})`);
      return true;
    }
    return false;
  }

  /**
   * Update session working directory
   */
  updateWorkingDirectory(sessionId: string, workingDirectory: string): boolean {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.workingDirectory = workingDirectory;
      session.lastAccessedAt = new Date();
      this.persistSessions();
      return true;
    }
    return false;
  }

  /**
   * Update session environment variables
   */
  updateEnvironment(sessionId: string, environment: Record<string, string>): boolean {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.environment = { ...session.environment, ...environment };
      session.lastAccessedAt = new Date();
      this.persistSessions();
      return true;
    }
    return false;
  }

  /**
   * Add command to session history
   */
  addCommandToHistory(sessionId: string, commandSession: CommandSession): boolean {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.history.push(commandSession);
      session.lastAccessedAt = new Date();
      
      // Limit history size to prevent memory issues
      if (session.history.length > 1000) {
        session.history = session.history.slice(-500); // Keep last 500 commands
      }
      
      this.persistSessions();
      return true;
    }
    return false;
  }

  /**
   * Get session history
   */
  getSessionHistory(sessionId: string): CommandSession[] {
    const session = this.sessions.get(sessionId);
    return session ? [...session.history] : [];
  }

  /**
   * Clear session history
   */
  clearSessionHistory(sessionId: string): boolean {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.history = [];
      session.lastAccessedAt = new Date();
      this.persistSessions();
      return true;
    }
    return false;
  }

  /**
   * Rename a session
   */
  renameSession(sessionId: string, newName: string): boolean {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.name = newName;
      session.lastAccessedAt = new Date();
      this.persistSessions();
      
      logger.info(`Renamed session ${sessionId} to: ${newName}`);
      return true;
    }
    return false;
  }

  /**
   * Delete a session
   */
  deleteSession(sessionId: string): boolean {
    const session = this.sessions.get(sessionId);
    if (session) {
      this.sessions.delete(sessionId);
      
      // If this was the active session, clear active session
      if (this.activeSessionId === sessionId) {
        this.activeSessionId = null;
      }
      
      this.persistSessions();
      logger.info(`Deleted session: ${session.name} (${sessionId})`);
      return true;
    }
    return false;
  }

  /**
   * Get or create default session
   */
  getOrCreateDefaultSession(): TerminalSession {
    let defaultSession = Array.from(this.sessions.values()).find(s => s.name === 'Default');
    
    if (!defaultSession) {
      defaultSession = this.createSession('Default');
    }
    
    if (!this.activeSessionId) {
      this.setActiveSession(defaultSession.id);
    }
    
    return defaultSession;
  }

  /**
   * Save sessions to localStorage
   */
  private persistSessions(): void {
    try {
      if (typeof localStorage === 'undefined') {
        return;
      }

      const snapshots: SessionSnapshot[] = Array.from(this.sessions.values()).map(session => ({
        id: session.id,
        name: session.name,
        workingDirectory: session.workingDirectory,
        environment: session.environment,
        history: session.history,
        createdAt: session.createdAt.toISOString(),
        lastAccessedAt: session.lastAccessedAt.toISOString()
      }));

      localStorage.setItem('exxede_terminal_sessions', JSON.stringify({
        sessions: snapshots,
        activeSessionId: this.activeSessionId,
        sessionCounter: this.sessionCounter
      }));
    } catch (error) {
      logger.error('Failed to persist terminal sessions:', error);
    }
  }

  /**
   * Load sessions from localStorage
   */
  private loadSessions(): void {
    try {
      if (typeof localStorage === 'undefined') {
        return;
      }

      const stored = localStorage.getItem('exxede_terminal_sessions');
      if (!stored) {
        return;
      }

      const data = JSON.parse(stored);
      
      if (data.sessions && Array.isArray(data.sessions)) {
        data.sessions.forEach((snapshot: SessionSnapshot) => {
          const session: TerminalSession = {
            id: snapshot.id,
            name: snapshot.name,
            workingDirectory: snapshot.workingDirectory,
            environment: snapshot.environment,
            history: snapshot.history || [],
            createdAt: new Date(snapshot.createdAt),
            lastAccessedAt: new Date(snapshot.lastAccessedAt),
            isActive: false
          };
          
          this.sessions.set(session.id, session);
        });
      }

      if (data.activeSessionId) {
        this.setActiveSession(data.activeSessionId);
      }

      if (data.sessionCounter) {
        this.sessionCounter = data.sessionCounter;
      }

      logger.info(`Loaded ${this.sessions.size} terminal sessions from storage`);
    } catch (error) {
      logger.error('Failed to load terminal sessions:', error);
      // Clear corrupted data
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem('exxede_terminal_sessions');
      }
    }
  }

  /**
   * Export sessions for backup
   */
  exportSessions(): string {
    const snapshots: SessionSnapshot[] = Array.from(this.sessions.values()).map(session => ({
      id: session.id,
      name: session.name,
      workingDirectory: session.workingDirectory,
      environment: session.environment,
      history: session.history,
      createdAt: session.createdAt.toISOString(),
      lastAccessedAt: session.lastAccessedAt.toISOString()
    }));

    return JSON.stringify({
      sessions: snapshots,
      activeSessionId: this.activeSessionId,
      sessionCounter: this.sessionCounter,
      exportedAt: new Date().toISOString()
    }, null, 2);
  }

  /**
   * Import sessions from backup
   */
  importSessions(jsonData: string): boolean {
    try {
      const data = JSON.parse(jsonData);
      
      if (!data.sessions || !Array.isArray(data.sessions)) {
        throw new Error('Invalid session data format');
      }

      // Clear existing sessions
      this.sessions.clear();
      this.activeSessionId = null;

      // Import sessions
      data.sessions.forEach((snapshot: SessionSnapshot) => {
        const session: TerminalSession = {
          id: snapshot.id,
          name: snapshot.name,
          workingDirectory: snapshot.workingDirectory,
          environment: snapshot.environment,
          history: snapshot.history || [],
          createdAt: new Date(snapshot.createdAt),
          lastAccessedAt: new Date(snapshot.lastAccessedAt),
          isActive: false
        };
        
        this.sessions.set(session.id, session);
      });

      if (data.activeSessionId) {
        this.setActiveSession(data.activeSessionId);
      }

      if (data.sessionCounter) {
        this.sessionCounter = data.sessionCounter;
      }

      this.persistSessions();
      
      logger.info(`Imported ${this.sessions.size} terminal sessions`);
      return true;
    } catch (error) {
      logger.error('Failed to import terminal sessions:', error);
      return false;
    }
  }

  /**
   * Clean up old sessions
   */
  cleanupOldSessions(maxAge: number = 30 * 24 * 60 * 60 * 1000): number {
    const now = Date.now();
    const sessionsToDelete: string[] = [];

    this.sessions.forEach((session, id) => {
      const age = now - session.lastAccessedAt.getTime();
      if (age > maxAge && !session.isActive) {
        sessionsToDelete.push(id);
      }
    });

    sessionsToDelete.forEach(id => this.deleteSession(id));
    
    if (sessionsToDelete.length > 0) {
      logger.info(`Cleaned up ${sessionsToDelete.length} old terminal sessions`);
    }

    return sessionsToDelete.length;
  }
}