import { atom } from 'nanostores';
import { logActivity, type DevelopmentChange } from '~/lib/stores/session';

export interface ProjectTask {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'blocked';
  priority: 'high' | 'medium' | 'low';
  files: string[];
  dependencies: string[];
  blockers?: string[];
  startedDate?: string;
  completedDate?: string;
  conversationId?: string;
}

export interface ProjectContext {
  project: {
    name: string;
    status: string;
    branch: string;
    lastConversation: string;
  };
  activeTasks: ProjectTask[];
  completedTasks: ProjectTask[];
  timeline: {
    date: string;
    event: string;
    description: string;
    type: 'decision' | 'implementation' | 'milestone';
  }[];
  architectureDecisions: {
    title: string;
    decision: string;
    alternatives: string[];
    reasoning: string;
    implementation?: string;
  }[];
  fileDependencies: {
    [key: string]: string[];
  };
  contextHealth: {
    freshness: 'current' | 'stale' | 'outdated';
    completeness: 'complete' | 'in_progress' | 'incomplete';
    lastUpdate: string;
    nextUpdateTriggers: string[];
  };
}

export const contextStore = atom<ProjectContext | null>(null);
export const contextLoadingStore = atom<boolean>(false);
export const contextErrorStore = atom<string | null>(null);

class ContextManager {
  private static instance: ContextManager;
  private context: ProjectContext | null = null;
  
  private constructor() {}
  
  static getInstance(): ContextManager {
    if (!ContextManager.instance) {
      ContextManager.instance = new ContextManager();
    }
    return ContextManager.instance;
  }

  /**
   * Load and parse the CHANGES.md file to extract project context
   */
  async loadProjectContext(): Promise<ProjectContext | null> {
    try {
      contextLoadingStore.set(true);
      contextErrorStore.set(null);
      
      // In a real implementation, we would fetch the CHANGES.md file
      // For now, we'll simulate loading from the file system
      const contextData = await this.fetchChangesFile();
      
      if (!contextData) {
        throw new Error('Could not load CHANGES.md file');
      }
      
      const parsedContext = this.parseChangesFile(contextData);
      this.context = parsedContext;
      contextStore.set(parsedContext);
      
      logActivity(
        'Context Loaded',
        `Project context loaded successfully. Active tasks: ${parsedContext.activeTasks.length}, Completed: ${parsedContext.completedTasks.length}`,
        'system',
        'info'
      );
      
      return parsedContext;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error loading context';
      contextErrorStore.set(errorMessage);
      logActivity(
        'Context Load Error',
        `Failed to load project context: ${errorMessage}`,
        'system',
        'error'
      );
      return null;
    } finally {
      contextLoadingStore.set(false);
    }
  }

  /**
   * Fetch the CHANGES.md file content
   * In a real implementation, this would read from the file system
   */
  private async fetchChangesFile(): Promise<string | null> {
    try {
      // In browser environment, we can't directly read files
      // This would need to be implemented as an API endpoint
      // For now, return null to indicate file reading is not available in browser
      console.log('Context Manager: File reading not available in browser environment');
      return null;
    } catch (error) {
      console.error('Error fetching CHANGES.md:', error);
      return null;
    }
  }

  /**
   * Parse the CHANGES.md file content and extract structured context
   */
  private parseChangesFile(content: string): ProjectContext {
    const lines = content.split('\n');
    const context: ProjectContext = {
      project: {
        name: 'Exxede.diy',
        status: 'Active Development',
        branch: 'main',
        lastConversation: 'Context Engineering Initiative'
      },
      activeTasks: [],
      completedTasks: [],
      timeline: [],
      architectureDecisions: [],
      fileDependencies: {},
      contextHealth: {
        freshness: 'current',
        completeness: 'in_progress',
        lastUpdate: new Date().toISOString().split('T')[0],
        nextUpdateTriggers: []
      }
    };

    let currentSection = '';
    let currentTask: Partial<ProjectTask> | null = null;
    
    for (const line of lines) {
      const trimmedLine = line.trim();
      
      // Track sections
      if (trimmedLine.startsWith('## 🎯 Active Tasks')) {
        currentSection = 'activeTasks';
        continue;
      }
      
      if (trimmedLine.startsWith('## ✅ Completed Tasks')) {
        currentSection = 'completedTasks';
        continue;
      }
      
      if (trimmedLine.startsWith('## 🔄 Project Timeline')) {
        currentSection = 'timeline';
        continue;
      }
      
      if (trimmedLine.startsWith('## 🏗️ Architecture Decisions')) {
        currentSection = 'architectureDecisions';
        continue;
      }
      
      // Parse active tasks
      if (currentSection === 'activeTasks' && trimmedLine.startsWith('- [ ]')) {
        if (currentTask) {
          context.activeTasks.push(currentTask as ProjectTask);
        }
        
        const taskMatch = trimmedLine.match(/- \[ \] \*\*(.*?)\*\*(?:\s*\((.*?)\))?/);
        if (taskMatch) {
          currentTask = {
            id: this.generateTaskId(taskMatch[1]),
            title: taskMatch[1],
            description: '',
            status: taskMatch[2]?.toLowerCase().includes('progress') ? 'in_progress' : 'pending',
            priority: 'medium',
            files: [],
            dependencies: []
          };
        }
      }
      
      // Parse completed tasks
      if (currentSection === 'completedTasks' && trimmedLine.startsWith('- [x]')) {
        const taskMatch = trimmedLine.match(/- \[x\] \*\*(.*?)\*\*/);
        if (taskMatch) {
          const completedTask: ProjectTask = {
            id: this.generateTaskId(taskMatch[1]),
            title: taskMatch[1],
            description: '',
            status: 'completed',
            priority: 'medium',
            files: [],
            dependencies: [],
            completedDate: new Date().toISOString().split('T')[0]
          };
          context.completedTasks.push(completedTask);
        }
      }
      
      // Parse task details
      if (currentTask && trimmedLine.startsWith('  - ')) {
        const detailMatch = trimmedLine.match(/\s*-\s*(.*?):\s*(.*)/);
        if (detailMatch) {
          const [, key, value] = detailMatch;
          switch (key.toLowerCase()) {
            case 'description':
              currentTask.description = value;
              break;
            case 'files':
              currentTask.files = value.split(',').map(f => f.trim());
              break;
            case 'dependencies':
              currentTask.dependencies = value.split(',').map(d => d.trim());
              break;
            case 'started':
              currentTask.startedDate = value;
              break;
          }
        }
      }
    }
    
    // Add the last task if it exists
    if (currentTask) {
      context.activeTasks.push(currentTask as ProjectTask);
    }
    
    return context;
  }

  /**
   * Generate a unique task ID from the task title
   */
  private generateTaskId(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '-')
      .substring(0, 50);
  }

  /**
   * Get the current project context
   */
  getCurrentContext(): ProjectContext | null {
    return this.context;
  }

  /**
   * Update a task status and sync to CHANGES.md
   */
  async updateTaskStatus(taskId: string, status: ProjectTask['status'], notes?: string): Promise<void> {
    if (!this.context) {
      throw new Error('Project context not loaded');
    }
    
    const task = this.context.activeTasks.find(t => t.id === taskId);
    if (!task) {
      throw new Error(`Task with ID ${taskId} not found`);
    }
    
    task.status = status;
    if (status === 'completed') {
      task.completedDate = new Date().toISOString().split('T')[0];
      // Move to completed tasks
      this.context.completedTasks.unshift(task);
      this.context.activeTasks = this.context.activeTasks.filter(t => t.id !== taskId);
    }
    
    // Update the store
    contextStore.set(this.context);
    
    // Log the activity
    logActivity(
      'Task Updated',
      `Task "${task.title}" status changed to ${status}${notes ? `: ${notes}` : ''}`,
      'user',
      'info'
    );
    
    // In a real implementation, we would update the CHANGES.md file here
    console.log(`Task ${taskId} status updated to ${status}`);
  }

  /**
   * Add a new task to the active tasks list
   */
  async addTask(task: Omit<ProjectTask, 'id'>): Promise<string> {
    if (!this.context) {
      throw new Error('Project context not loaded');
    }
    
    const newTask: ProjectTask = {
      ...task,
      id: this.generateTaskId(task.title)
    };
    
    this.context.activeTasks.push(newTask);
    contextStore.set(this.context);
    
    logActivity(
      'Task Added',
      `New task created: "${task.title}" (Priority: ${task.priority})`,
      'user',
      'info'
    );
    
    return newTask.id;
  }

  /**
   * Get context summary for prompt injection
   */
  getContextSummary(): string {
    if (!this.context) {
      return 'No project context available';
    }
    
    const activeTasks = this.context.activeTasks
      .filter(t => t.status !== 'completed')
      .slice(0, 5) // Limit to top 5 active tasks
      .map(t => `- ${t.title} (${t.status}, ${t.priority} priority)`)
      .join('\n');
    
    const recentCompleted = this.context.completedTasks
      .slice(0, 3) // Last 3 completed
      .map(t => `- ${t.title}`)
      .join('\n');
    
    return `
# Project Context Summary

**Project**: ${this.context.project.name}
**Status**: ${this.context.project.status}
**Last Conversation**: ${this.context.project.lastConversation}

## Active Tasks (${this.context.activeTasks.length} total)
${activeTasks || 'No active tasks'}

## Recently Completed
${recentCompleted || 'No recent completions'}

## Context Health
- Freshness: ${this.context.contextHealth.freshness}
- Completeness: ${this.context.contextHealth.completeness}
- Last Update: ${this.context.contextHealth.lastUpdate}
    `.trim();
  }

  /**
   * Initialize the context manager on app start
   */
  async initialize(): Promise<void> {
    try {
      await this.loadProjectContext();
      logActivity(
        'Context Manager Initialized',
        'Context manager service started successfully',
        'system',
        'info'
      );
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown initialization error';
      logActivity(
        'Context Manager Error',
        `Failed to initialize context manager: ${errorMessage}`,
        'system',
        'error'
      );
    }
  }
}

// Export singleton instance
export const contextManager = ContextManager.getInstance();

// Export utility functions
export const useProjectContext = () => {
  return {
    context: contextStore,
    loading: contextLoadingStore,
    error: contextErrorStore,
    loadContext: () => contextManager.loadProjectContext(),
    updateTask: (taskId: string, status: ProjectTask['status'], notes?: string) =>
      contextManager.updateTaskStatus(taskId, status, notes),
    addTask: (task: Omit<ProjectTask, 'id'>) => contextManager.addTask(task),
    getContextSummary: () => contextManager.getContextSummary(),
  };
};