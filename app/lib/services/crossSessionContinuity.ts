import { generateId, type Message } from 'ai';
import { contextManager, type ProjectContext } from './contextManager';
import { SmartPromptSelector } from '~/lib/common/prompts/smart-prompt-selector';
import { logContextActivity } from '~/lib/stores/session';
import type { ContextAnnotation } from '~/types/context';

export interface SessionHandoffData {
  previousSessionId?: string;
  contextSummary: string;
  activeTasks: string[];
  completedSinceLastSession: string[];
  architecturalDecisions: string[];
  fileChanges: string[];
  conversationQuality: 'good' | 'degraded' | 'poor';
  handoffReason: 'session_timeout' | 'context_reset' | 'new_session' | 'quality_degradation';
}

export interface ContinuityOptions {
  injectContextAutomatically: boolean;
  contextType: 'minimal' | 'standard' | 'comprehensive';
  includeTaskStatus: boolean;
  includeFileChanges: boolean;
  includeDecisionHistory: boolean;
}

class CrossSessionContinuityManager {
  private static instance: CrossSessionContinuityManager;
  private handoffData: SessionHandoffData | null = null;
  
  private constructor() {}
  
  static getInstance(): CrossSessionContinuityManager {
    if (!CrossSessionContinuityManager.instance) {
      CrossSessionContinuityManager.instance = new CrossSessionContinuityManager();
    }
    return CrossSessionContinuityManager.instance;
  }

  /**
   * Prepare handoff data for the next session
   */
  async prepareSessionHandoff(
    currentMessages: Message[],
    reason: SessionHandoffData['handoffReason'] = 'session_timeout'
  ): Promise<SessionHandoffData> {
    try {
      const context = contextManager.getCurrentContext();
      
      if (!context) {
        throw new Error('No project context available for session handoff');
      }

      // Analyze current conversation
      const metrics = SmartPromptSelector.calculateConversationMetrics(currentMessages);
      
      // Extract recent activities
      const recentTasks = context.activeTasks.slice(0, 5).map(task => 
        `${task.title} (${task.status}, ${task.priority} priority)`
      );
      
      const recentCompletions = context.completedTasks
        .filter(task => {
          // Tasks completed in the last 24 hours
          if (!task.completedDate) return false;
          const completed = new Date(task.completedDate);
          const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
          return completed > dayAgo;
        })
        .slice(0, 3)
        .map(task => task.title);

      // Get recent architectural decisions
      const recentDecisions = context.architectureDecisions
        .slice(0, 2)
        .map(decision => `${decision.title}: ${decision.decision}`);

      // Create context summary
      const contextSummary = this.buildHandoffSummary(context, metrics, currentMessages);

      const handoffData: SessionHandoffData = {
        previousSessionId: this.generateSessionId(),
        contextSummary,
        activeTasks: recentTasks,
        completedSinceLastSession: recentCompletions,
        architecturalDecisions: recentDecisions,
        fileChanges: [], // Would be populated from file tracking
        conversationQuality: metrics.lastResponseQuality,
        handoffReason: reason,
      };

      this.handoffData = handoffData;
      
      // Store handoff data in localStorage for persistence
      localStorage.setItem('exxede_session_handoff', JSON.stringify(handoffData));
      
      logContextActivity(
        'Session Handoff Prepared',
        `Session handoff prepared for next Claude instance`,
        { 
          reason,
          activeTasks: recentTasks.length,
          completedTasks: recentCompletions.length,
          conversationLength: currentMessages.length
        }
      );

      return handoffData;
    } catch (error) {
      console.error('Failed to prepare session handoff:', error);
      logContextActivity(
        'Session Handoff Failed',
        `Error preparing session handoff: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
      throw error;
    }
  }

  /**
   * Initialize a new session with context from previous session
   */
  async initializeNewSession(options: ContinuityOptions = {
    injectContextAutomatically: true,
    contextType: 'standard',
    includeTaskStatus: true,
    includeFileChanges: false,
    includeDecisionHistory: true,
  }): Promise<Message[]> {
    try {
      // Load handoff data from storage
      const storedHandoff = localStorage.getItem('exxede_session_handoff');
      if (storedHandoff) {
        this.handoffData = JSON.parse(storedHandoff);
      }

      // Load current context
      await contextManager.loadProjectContext();
      const context = contextManager.getCurrentContext();

      if (!context && !this.handoffData) {
        logContextActivity(
          'New Session Started',
          'No previous context available - starting fresh session'
        );
        return [];
      }

      if (!options.injectContextAutomatically) {
        return [];
      }

      // Create session continuity message
      const continuityMessage = this.buildContinuityMessage(context, this.handoffData, options);
      
      logContextActivity(
        'Cross-Session Continuity Activated',
        'Context from previous session injected into new conversation',
        {
          hasHandoffData: !!this.handoffData,
          hasCurrentContext: !!context,
          contextType: options.contextType
        }
      );

      return [continuityMessage];
    } catch (error) {
      console.error('Failed to initialize new session:', error);
      logContextActivity(
        'Session Initialization Failed',
        `Error initializing new session: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
      return [];
    }
  }

  /**
   * Create a seamless handoff message for Claude
   */
  private buildContinuityMessage(
    context: ProjectContext | null,
    handoffData: SessionHandoffData | null,
    options: ContinuityOptions
  ): Message {
    let content = '# 🔄 Claude Session Continuity\n\n';
    
    if (handoffData) {
      content += `**Previous Session**: ${handoffData.previousSessionId}\n`;
      content += `**Handoff Reason**: ${handoffData.handoffReason.replace('_', ' ')}\n`;
      content += `**Conversation Quality**: ${handoffData.conversationQuality}\n\n`;
    }

    content += `**Current Session**: ${this.generateSessionId()}\n`;
    content += `**Timestamp**: ${new Date().toISOString()}\n\n`;

    // Add context based on options
    if (context) {
      content += `## 📋 Current Project State\n\n`;
      content += `**Project**: ${context.project.name}\n`;
      content += `**Status**: ${context.project.status}\n`;
      content += `**Branch**: ${context.project.branch}\n\n`;

      if (options.includeTaskStatus && context.activeTasks.length > 0) {
        content += `## 🎯 Active Tasks\n\n`;
        const tasksToShow = options.contextType === 'minimal' ? 3 : 
                          options.contextType === 'standard' ? 5 : 10;
        
        context.activeTasks.slice(0, tasksToShow).forEach(task => {
          content += `- **${task.title}** (${task.status}, ${task.priority} priority)\n`;
          if (task.description && options.contextType !== 'minimal') {
            content += `  ${task.description}\n`;
          }
          if (task.files && task.files.length > 0 && options.contextType === 'comprehensive') {
            content += `  Files: ${task.files.join(', ')}\n`;
          }
        });
        content += '\n';
      }

      // Recent completions
      if (context.completedTasks.length > 0) {
        content += `## ✅ Recently Completed\n\n`;
        const recentCount = options.contextType === 'minimal' ? 2 : 
                           options.contextType === 'standard' ? 3 : 5;
        
        context.completedTasks.slice(0, recentCount).forEach(task => {
          content += `- ${task.title}`;
          if (task.completedDate) {
            content += ` (${task.completedDate})`;
          }
          content += '\n';
        });
        content += '\n';
      }

      // Architecture decisions
      if (options.includeDecisionHistory && context.architectureDecisions.length > 0) {
        content += `## 🏗️ Recent Decisions\n\n`;
        context.architectureDecisions.slice(0, 2).forEach(decision => {
          content += `- **${decision.title}**\n`;
          content += `  Decision: ${decision.decision}\n`;
          if (options.contextType === 'comprehensive') {
            content += `  Reasoning: ${decision.reasoning}\n`;
          }
        });
        content += '\n';
      }
    }

    // Handoff data from previous session
    if (handoffData && handoffData.activeTasks.length > 0) {
      content += `## 🔄 Previous Session Context\n\n`;
      content += `### Tasks from Previous Session\n`;
      handoffData.activeTasks.forEach(task => {
        content += `- ${task}\n`;
      });
      
      if (handoffData.completedSinceLastSession.length > 0) {
        content += `\n### Completed Since Last Session\n`;
        handoffData.completedSinceLastSession.forEach(task => {
          content += `- ${task}\n`;
        });
      }
      content += '\n';
    }

    content += `## 🚀 Session Instructions\n\n`;
    content += `As the new Claude instance, you should:\n\n`;
    content += `1. **Acknowledge this context** - Confirm you understand the current project state\n`;
    content += `2. **Continue active tasks** - Pick up where the previous session left off\n`;
    content += `3. **Maintain consistency** - Follow established patterns and decisions\n`;
    content += `4. **Update progress** - Mark tasks as completed and create new ones as needed\n`;
    content += `5. **Preserve context** - Keep the CHANGES.md file updated throughout the session\n\n`;
    content += `You now have full project context and can continue development seamlessly. How can I help you today?`;

    return {
      id: generateId(),
      role: 'system',
      content,
      annotations: [
        'no-store',
        {
          type: 'crossSessionContinuity',
          previousSessionId: handoffData?.previousSessionId,
          contextType: options.contextType,
          activeTasks: context?.activeTasks.length || 0,
          completedTasks: context?.completedTasks.length || 0,
          handoffReason: handoffData?.handoffReason || 'new_session',
          injectedAt: new Date().toISOString(),
        } as ContextAnnotation,
      ],
    };
  }

  /**
   * Build a summary for session handoff
   */
  private buildHandoffSummary(
    context: ProjectContext,
    metrics: any,
    messages: Message[]
  ): string {
    return `
Session Summary:
- Project: ${context.project.name} (${context.project.status})
- Conversation: ${messages.length} messages, quality: ${metrics.lastResponseQuality}
- Active Tasks: ${context.activeTasks.length}
- Completed Tasks: ${context.completedTasks.length}
- Last Activity: ${context.contextHealth.lastUpdate}

Key Focus Areas:
${context.activeTasks.slice(0, 3).map(task => `- ${task.title} (${task.status})`).join('\n')}

This session should continue with the active tasks and maintain project consistency.
    `.trim();
  }

  /**
   * Generate a unique session ID
   */
  private generateSessionId(): string {
    const timestamp = new Date().toISOString().slice(0, 19).replace(/[-:]/g, '');
    const random = Math.random().toString(36).substring(2, 8);
    return `claude-${timestamp}-${random}`;
  }

  /**
   * Clear handoff data (call when session is successfully continued)
   */
  clearHandoffData(): void {
    this.handoffData = null;
    localStorage.removeItem('exxede_session_handoff');
    logContextActivity(
      'Handoff Data Cleared',
      'Session handoff completed successfully - cleared handoff data'
    );
  }

  /**
   * Get current handoff data
   */
  getHandoffData(): SessionHandoffData | null {
    return this.handoffData;
  }

  /**
   * Check if there's pending handoff data from a previous session
   */
  hasPendingHandoff(): boolean {
    return !!localStorage.getItem('exxede_session_handoff') || !!this.handoffData;
  }
}

// Export singleton instance
export const crossSessionContinuity = CrossSessionContinuityManager.getInstance();

// Utility functions
export const initializeSessionContinuity = async (options?: ContinuityOptions): Promise<Message[]> => {
  return await crossSessionContinuity.initializeNewSession(options);
};

export const prepareSessionHandoff = async (
  messages: Message[],
  reason?: SessionHandoffData['handoffReason']
): Promise<SessionHandoffData> => {
  return await crossSessionContinuity.prepareSessionHandoff(messages, reason);
};

export const hasSessionHandoff = (): boolean => {
  return crossSessionContinuity.hasPendingHandoff();
};