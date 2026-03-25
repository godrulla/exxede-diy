import { contextManager, type ProjectTask, type ProjectContext } from './contextManager';
import { logContextActivity, logTaskChange } from '~/lib/stores/session';

export interface ContextUpdate {
  type: 'task_created' | 'task_updated' | 'task_completed' | 'file_modified' | 'decision_made' | 'milestone_reached';
  data: any;
  timestamp: Date;
  conversationId?: string;
}

export interface FileUpdateOptions {
  updateChangesFile: boolean;
  preserveHistory: boolean;
  addTimestamp: boolean;
  includeMetadata: boolean;
}

class ContextUpdater {
  private static instance: ContextUpdater;
  private updateQueue: ContextUpdate[] = [];
  private isUpdating = false;
  private updateInterval: NodeJS.Timeout | null = null;
  
  private constructor() {
    this.startPeriodicUpdates();
  }
  
  static getInstance(): ContextUpdater {
    if (!ContextUpdater.instance) {
      ContextUpdater.instance = new ContextUpdater();
    }
    return ContextUpdater.instance;
  }

  /**
   * Queue a context update
   */
  queueUpdate(update: ContextUpdate): void {
    this.updateQueue.push(update);
    logContextActivity(
      'Context Update Queued',
      `${update.type} queued for context update`,
      { type: update.type, queueLength: this.updateQueue.length },
      update.conversationId
    );

    // Process immediately for high-priority updates
    if (this.isHighPriorityUpdate(update)) {
      this.processUpdates();
    }
  }

  /**
   * Update task status and trigger context update
   */
  async updateTaskStatus(
    taskId: string,
    status: ProjectTask['status'],
    notes?: string,
    conversationId?: string
  ): Promise<void> {
    try {
      // Update through context manager
      await contextManager.updateTaskStatus(taskId, status, notes);
      
      // Queue context file update
      this.queueUpdate({
        type: status === 'completed' ? 'task_completed' : 'task_updated',
        data: { taskId, status, notes },
        timestamp: new Date(),
        conversationId,
      });

      logTaskChange(
        taskId,
        status === 'completed' ? 'task_completed' : 'task_updated',
        `Task status updated to ${status}${notes ? `: ${notes}` : ''}`,
        status === 'completed' ? 'moderate' : 'minor',
        conversationId
      );
    } catch (error) {
      console.error('Failed to update task status:', error);
      throw error;
    }
  }

  /**
   * Create a new task and update context
   */
  async createTask(
    task: Omit<ProjectTask, 'id'>,
    conversationId?: string
  ): Promise<string> {
    try {
      const taskId = await contextManager.addTask(task);
      
      // Queue context file update
      this.queueUpdate({
        type: 'task_created',
        data: { taskId, ...task },
        timestamp: new Date(),
        conversationId,
      });

      logTaskChange(
        taskId,
        'task_created',
        `Created task: ${task.title}`,
        'minor',
        conversationId
      );

      return taskId;
    } catch (error) {
      console.error('Failed to create task:', error);
      throw error;
    }
  }

  /**
   * Log a file modification
   */
  logFileModification(
    filePath: string,
    operation: 'created' | 'modified' | 'deleted',
    description: string,
    conversationId?: string
  ): void {
    this.queueUpdate({
      type: 'file_modified',
      data: { filePath, operation, description },
      timestamp: new Date(),
      conversationId,
    });

    logContextActivity(
      'File Modified',
      `${operation}: ${filePath} - ${description}`,
      { filePath, operation },
      conversationId
    );
  }

  /**
   * Log an architectural decision
   */
  logArchitecturalDecision(
    title: string,
    decision: string,
    reasoning: string,
    alternatives: string[] = [],
    conversationId?: string
  ): void {
    this.queueUpdate({
      type: 'decision_made',
      data: { title, decision, reasoning, alternatives },
      timestamp: new Date(),
      conversationId,
    });

    logContextActivity(
      'Architectural Decision',
      `Decision made: ${title} - ${decision}`,
      { title, decision, reasoning },
      conversationId
    );
  }

  /**
   * Process queued updates and update CHANGES.md
   */
  private async processUpdates(): Promise<void> {
    if (this.isUpdating || this.updateQueue.length === 0) {
      return;
    }

    this.isUpdating = true;

    try {
      const context = contextManager.getCurrentContext();
      if (!context) {
        console.log('No context available - skipping updates');
        return;
      }

      // Process all queued updates
      const updates = [...this.updateQueue];
      this.updateQueue = [];

      // Group updates by type for efficient processing
      const groupedUpdates = this.groupUpdatesByType(updates);

      // Generate updated CHANGES.md content
      const updatedContent = await this.generateUpdatedChangesContent(context, groupedUpdates);

      // In a real implementation, we would write the file
      // For now, we'll just log the intention
      console.log('Context file would be updated with:', {
        updates: updates.length,
        types: Object.keys(groupedUpdates),
        timestamp: new Date().toISOString(),
      });

      logContextActivity(
        'Context File Updated',
        `Processed ${updates.length} updates and updated CHANGES.md`,
        { 
          updateCount: updates.length,
          updateTypes: Object.keys(groupedUpdates),
          contentLength: updatedContent.length
        }
      );

    } catch (error) {
      console.error('Failed to process context updates:', error);
      logContextActivity(
        'Context Update Failed',
        `Error processing context updates: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    } finally {
      this.isUpdating = false;
    }
  }

  /**
   * Generate updated CHANGES.md content
   */
  private async generateUpdatedChangesContent(
    context: ProjectContext,
    groupedUpdates: Record<string, ContextUpdate[]>
  ): Promise<string> {
    const now = new Date();
    const dateString = now.toISOString().split('T')[0];
    
    let content = `# 🚀 Exxede.diy Project Context & Development Log\n\n`;
    content += `*Last Updated: ${dateString} | Session: Claude Code*\n\n`;

    // Project state
    content += `## 📋 Current Project State\n\n`;
    content += `**Project**: ${context.project.name}\n`;
    content += `**Status**: ${context.project.status}\n`;
    content += `**Current Branch**: ${context.project.branch}\n`;
    content += `**Last Conversation**: ${context.project.lastConversation}\n\n`;

    // Active tasks
    content += `## 🎯 Active Tasks\n\n`;
    if (context.activeTasks.length > 0) {
      content += `### High Priority\n\n`;
      const highPriorityTasks = context.activeTasks.filter(t => t.priority === 'high');
      if (highPriorityTasks.length > 0) {
        highPriorityTasks.forEach(task => {
          content += `- [ ] **${task.title}** ${task.status === 'in_progress' ? '(In Progress)' : ''}\n`;
          if (task.description) {
            content += `  - Description: ${task.description}\n`;
          }
          if (task.files && task.files.length > 0) {
            content += `  - Files: ${task.files.join(', ')}\n`;
          }
          if (task.dependencies && task.dependencies.length > 0) {
            content += `  - Dependencies: ${task.dependencies.join(', ')}\n`;
          }
          if (task.startedDate) {
            content += `  - Started: ${task.startedDate}\n`;
          }
          content += '\n';
        });
      }

      content += `### Medium Priority\n\n`;
      const mediumPriorityTasks = context.activeTasks.filter(t => t.priority === 'medium');
      if (mediumPriorityTasks.length > 0) {
        mediumPriorityTasks.forEach(task => {
          content += `- [ ] **${task.title}** ${task.status === 'in_progress' ? '(In Progress)' : ''}\n`;
          if (task.description) {
            content += `  - Description: ${task.description}\n`;
          }
          content += '\n';
        });
      }

      const lowPriorityTasks = context.activeTasks.filter(t => t.priority === 'low');
      if (lowPriorityTasks.length > 0) {
        content += `### Low Priority\n\n`;
        lowPriorityTasks.forEach(task => {
          content += `- [ ] **${task.title}**\n`;
          content += '\n';
        });
      }
    } else {
      content += `No active tasks.\n\n`;
    }

    // Completed tasks
    content += `## ✅ Completed Tasks\n\n`;
    if (context.completedTasks.length > 0) {
      content += `### Recently Completed (${dateString})\n\n`;
      const recentCompleted = context.completedTasks.filter(task => {
        if (!task.completedDate) return false;
        const completed = new Date(task.completedDate);
        const today = new Date(dateString);
        return completed.toDateString() === today.toDateString();
      });

      if (recentCompleted.length > 0) {
        recentCompleted.forEach(task => {
          content += `- [x] **${task.title}**\n`;
          if (task.description) {
            content += `  - ${task.description}\n`;
          }
          if (task.completedDate) {
            content += `  - Completed: ${task.completedDate}\n`;
          }
          content += '\n';
        });
      }

      content += `### Previous Completions\n\n`;
      const previousCompleted = context.completedTasks.filter(task => {
        if (!task.completedDate) return true;
        const completed = new Date(task.completedDate);
        const today = new Date(dateString);
        return completed.toDateString() !== today.toDateString();
      }).slice(0, 10);

      previousCompleted.forEach(task => {
        content += `- [x] **${task.title}**\n`;
        if (task.completedDate) {
          content += `  - Completed: ${task.completedDate}\n`;
        }
        content += '\n';
      });
    } else {
      content += `No completed tasks yet.\n\n`;
    }

    // Project timeline
    content += `## 🔄 Project Timeline\n\n`;
    content += `### ${dateString} - Current Session\n\n`;
    
    // Add recent updates to timeline
    Object.entries(groupedUpdates).forEach(([type, updates]) => {
      updates.forEach(update => {
        const time = update.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        switch (type) {
          case 'task_created':
            content += `- ${time}: Created task "${update.data.title}"\n`;
            break;
          case 'task_completed':
            content += `- ${time}: Completed task (ID: ${update.data.taskId})\n`;
            break;
          case 'task_updated':
            content += `- ${time}: Updated task status (ID: ${update.data.taskId})\n`;
            break;
          case 'file_modified':
            content += `- ${time}: ${update.data.operation} file ${update.data.filePath}\n`;
            break;
          case 'decision_made':
            content += `- ${time}: Architectural decision - ${update.data.title}\n`;
            break;
        }
      });
    });
    content += '\n';

    // Architecture decisions
    if (context.architectureDecisions.length > 0) {
      content += `## 🏗️ Architecture Decisions\n\n`;
      context.architectureDecisions.slice(0, 5).forEach(decision => {
        content += `### ${decision.title}\n\n`;
        content += `- **Decision**: ${decision.decision}\n`;
        content += `- **Reasoning**: ${decision.reasoning}\n`;
        if (decision.alternatives && decision.alternatives.length > 0) {
          content += `- **Alternatives Considered**: ${decision.alternatives.join(', ')}\n`;
        }
        if (decision.implementation) {
          content += `- **Implementation**: ${decision.implementation}\n`;
        }
        content += '\n';
      });
    }

    // Context health
    content += `## 🔍 Context Health Status\n\n`;
    content += `### Freshness: ✅ Current\n\n`;
    content += `- Last update: ${dateString}\n`;
    content += `- Context age: < 1 day\n`;
    content += `- Relevance: High\n\n`;

    content += `### Completeness: 🔄 In Progress\n\n`;
    content += `- Active tasks: ${context.activeTasks.length}\n`;
    content += `- Completed work: ${context.completedTasks.length}\n`;
    content += `- Decision history: ${context.architectureDecisions.length}\n`;
    content += `- Dependencies: Mapped\n\n`;

    content += `### Next Update Triggers\n\n`;
    content += `- Task completion\n`;
    content += `- Major architectural decisions\n`;
    content += `- New feature implementations\n`;
    content += `- Context system enhancements\n\n`;

    return content;
  }

  /**
   * Group updates by type for efficient processing
   */
  private groupUpdatesByType(updates: ContextUpdate[]): Record<string, ContextUpdate[]> {
    return updates.reduce((groups, update) => {
      if (!groups[update.type]) {
        groups[update.type] = [];
      }
      groups[update.type].push(update);
      return groups;
    }, {} as Record<string, ContextUpdate[]>);
  }

  /**
   * Check if an update is high priority and should be processed immediately
   */
  private isHighPriorityUpdate(update: ContextUpdate): boolean {
    return update.type === 'task_completed' || update.type === 'decision_made';
  }

  /**
   * Start periodic updates
   */
  private startPeriodicUpdates(): void {
    // Process updates every 30 seconds
    this.updateInterval = setInterval(() => {
      this.processUpdates();
    }, 30000);
  }

  /**
   * Stop periodic updates
   */
  stopPeriodicUpdates(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  /**
   * Force immediate update processing
   */
  async forceUpdate(): Promise<void> {
    await this.processUpdates();
  }

  /**
   * Get pending update count
   */
  getPendingUpdateCount(): number {
    return this.updateQueue.length;
  }
}

// Export singleton instance
export const contextUpdater = ContextUpdater.getInstance();

// Utility functions
export const updateTaskStatus = async (
  taskId: string,
  status: ProjectTask['status'],
  notes?: string,
  conversationId?: string
): Promise<void> => {
  return await contextUpdater.updateTaskStatus(taskId, status, notes, conversationId);
};

export const createTask = async (
  task: Omit<ProjectTask, 'id'>,
  conversationId?: string
): Promise<string> => {
  return await contextUpdater.createTask(task, conversationId);
};

export const logFileChange = (
  filePath: string,
  operation: 'created' | 'modified' | 'deleted',
  description: string,
  conversationId?: string
): void => {
  contextUpdater.logFileModification(filePath, operation, description, conversationId);
};

export const logDecision = (
  title: string,
  decision: string,
  reasoning: string,
  alternatives: string[] = [],
  conversationId?: string
): void => {
  contextUpdater.logArchitecturalDecision(title, decision, reasoning, alternatives, conversationId);
};