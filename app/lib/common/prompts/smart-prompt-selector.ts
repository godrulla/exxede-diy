import type { Message } from 'ai';
import type { ProviderInfo } from '~/types/model';
import { getSystemPrompt } from './prompts';
import { getFineTunedPrompt } from './new-prompt';
import optimizedPrompt from './optimized';
import { discussPrompt } from './discuss-prompt';
import type { PromptOptions } from '../prompt-library';
import { logContextActivity } from '~/lib/stores/session';

export interface ConversationMetrics {
  messageCount: number;
  totalTokens: number;
  conversationAge: number; // in minutes
  lastResponseQuality: 'good' | 'degraded' | 'poor';
  modelType: string;
  isDiscussMode: boolean;
}

export interface PromptSelection {
  promptFunction: (options: PromptOptions) => string;
  reason: string;
  type: 'original' | 'fine-tuned' | 'optimized' | 'discuss';
  contextInjection?: {
    shouldInject: boolean;
    reason: string;
    contextType: 'project' | 'task' | 'full';
  };
}

// Model-specific thresholds for prompt switching
const MODEL_THRESHOLDS = {
  'deepseek-chat': { 
    messageLimit: 15, 
    tokenLimit: 6000,
    qualityDegradationPoint: 12 
  },
  'deepseek-coder': { 
    messageLimit: 18, 
    tokenLimit: 8000,
    qualityDegradationPoint: 15 
  },
  'claude-3-haiku': { 
    messageLimit: 25, 
    tokenLimit: 10000,
    qualityDegradationPoint: 20 
  },
  'claude-3-sonnet': { 
    messageLimit: 30, 
    tokenLimit: 12000,
    qualityDegradationPoint: 25 
  },
  'gpt-3.5-turbo': { 
    messageLimit: 20, 
    tokenLimit: 8000,
    qualityDegradationPoint: 16 
  },
  'gpt-4': { 
    messageLimit: 35, 
    tokenLimit: 15000,
    qualityDegradationPoint: 30 
  },
  'gpt-4o': { 
    messageLimit: 40, 
    tokenLimit: 18000,
    qualityDegradationPoint: 35 
  },
  default: { 
    messageLimit: 25, 
    tokenLimit: 10000,
    qualityDegradationPoint: 20 
  },
};

export class SmartPromptSelector {
  static calculateConversationMetrics(
    messages: Message[], 
    model: string = 'default',
    chatMode: 'discuss' | 'build' = 'build'
  ): ConversationMetrics {
    const messageCount = messages.length;
    const totalTokens = this.estimateTokens(messages);
    const conversationAge = this.calculateConversationAge(messages);
    const lastResponseQuality = this.assessResponseQuality(messages);
    
    return {
      messageCount,
      totalTokens,
      conversationAge,
      lastResponseQuality,
      modelType: model,
      isDiscussMode: chatMode === 'discuss',
    };
  }

  static selectOptimalPrompt(
    metrics: ConversationMetrics,
    userPreference?: 'auto' | 'original' | 'fine-tuned' | 'optimized'
  ): PromptSelection {
    // Honor user preference if set
    if (userPreference && userPreference !== 'auto') {
      return this.getPromptByType(userPreference, 'User preference');
    }

    // Use discuss prompt for discuss mode
    if (metrics.isDiscussMode) {
      return this.getPromptByType('discuss', 'Discussion mode active');
    }

    const thresholds = MODEL_THRESHOLDS[metrics.modelType as keyof typeof MODEL_THRESHOLDS] || MODEL_THRESHOLDS.default;

    // For very short conversations, use fine-tuned prompt
    if (metrics.messageCount <= 5) {
      return this.getPromptByType('fine-tuned', 'Early conversation - using detailed prompt');
    }

    // Switch to optimized prompt for longer conversations or quality degradation
    if (
      metrics.messageCount >= thresholds.qualityDegradationPoint ||
      metrics.totalTokens >= thresholds.tokenLimit ||
      metrics.lastResponseQuality === 'poor'
    ) {
      return this.getPromptByType('optimized', 
        `Quality optimization - ${metrics.messageCount} messages, ${metrics.totalTokens} tokens`);
    }

    // Use optimized for medium-length conversations to maintain efficiency
    if (metrics.messageCount >= 12) {
      return this.getPromptByType('optimized', 'Medium conversation - using efficient prompt');
    }

    // Default to fine-tuned for normal conversations
    return this.getPromptByType('fine-tuned', 'Standard conversation - using detailed prompt');
  }

  private static getPromptByType(type: string, reason: string): PromptSelection {
    switch (type) {
      case 'original':
        return {
          promptFunction: (options: PromptOptions) => getSystemPrompt(options.cwd, options.supabase),
          reason,
          type: 'original',
        };
      case 'fine-tuned':
        return {
          promptFunction: (options: PromptOptions) => getFineTunedPrompt(options.cwd, options.supabase),
          reason,
          type: 'fine-tuned',
        };
      case 'optimized':
        return {
          promptFunction: (options: PromptOptions) => optimizedPrompt(options.cwd, options.supabase),
          reason,
          type: 'optimized',
        };
      case 'discuss':
        return {
          promptFunction: () => discussPrompt(),
          reason,
          type: 'discuss',
        };
      default:
        return {
          promptFunction: getFineTunedPrompt,
          reason: 'Fallback to fine-tuned prompt',
          type: 'fine-tuned',
        };
    }
  }

  private static estimateTokens(messages: Message[]): number {
    // Rough estimation: ~4 characters per token
    return messages.reduce((total, msg) => {
      return total + Math.ceil(msg.content.length / 4);
    }, 0);
  }

  private static calculateConversationAge(messages: Message[]): number {
    if (messages.length === 0) return 0;
    
    // This would need actual timestamps in a real implementation
    // For now, estimate based on message count (assuming ~2 minutes per message exchange)
    return messages.length * 2;
  }

  private static assessResponseQuality(messages: Message[]): 'good' | 'degraded' | 'poor' {
    if (messages.length < 4) return 'good';
    
    const recentAssistantMessages = messages
      .filter(m => m.role === 'assistant')
      .slice(-3); // Last 3 assistant messages
    
    if (recentAssistantMessages.length < 2) return 'good';
    
    // Check for very short responses (potential quality degradation)
    const avgLength = recentAssistantMessages.reduce(
      (sum, msg) => sum + msg.content.length, 0
    ) / recentAssistantMessages.length;
    
    if (avgLength < 50) return 'poor';
    if (avgLength < 150) return 'degraded';
    
    // Check for repetitive content
    const lastTwo = recentAssistantMessages.slice(-2);
    if (this.calculateSimilarity(lastTwo[0].content, lastTwo[1].content) > 0.8) {
      return 'poor';
    }
    
    return 'good';
  }

  private static calculateSimilarity(str1: string, str2: string): number {
    const words1 = str1.toLowerCase().split(/\s+/);
    const words2 = str2.toLowerCase().split(/\s+/);
    
    const commonWords = words1.filter(word => words2.includes(word));
    const totalUniqueWords = new Set([...words1, ...words2]).size;
    
    return totalUniqueWords > 0 ? commonWords.length / totalUniqueWords : 0;
  }

  // Public method to get recommended prompt type for display
  static getPromptRecommendation(metrics: ConversationMetrics): {
    recommended: string;
    reason: string;
    shouldSwitch: boolean;
  } {
    const selection = this.selectOptimalPrompt(metrics);
    const thresholds = MODEL_THRESHOLDS[metrics.modelType as keyof typeof MODEL_THRESHOLDS] || MODEL_THRESHOLDS.default;
    
    const shouldSwitch = 
      metrics.messageCount >= thresholds.qualityDegradationPoint ||
      metrics.lastResponseQuality === 'poor';
    
    return {
      recommended: selection.type,
      reason: selection.reason,
      shouldSwitch,
    };
  }

  // Context injection methods
  static shouldInjectContext(messages: Message[], conversationAge: number): {
    shouldInject: boolean;
    reason: string;
    contextType: 'project' | 'task' | 'full';
  } {
    // Always inject context for new conversations
    if (messages.length <= 2) {
      return {
        shouldInject: true,
        reason: 'New conversation - providing full project context',
        contextType: 'full'
      };
    }

    // Check if context was already injected recently
    const recentContextInjection = messages.slice(-5).some(msg => 
      msg.annotations?.some(ann => 
        typeof ann === 'object' && ann !== null && 'type' in ann && ann.type === 'projectContext'
      )
    );

    if (recentContextInjection) {
      return {
        shouldInject: false,
        reason: 'Context recently injected',
        contextType: 'project'
      };
    }

    // Inject task context for medium conversations
    if (messages.length >= 10 && messages.length <= 20) {
      return {
        shouldInject: true,
        reason: 'Medium conversation - injecting task context',
        contextType: 'task'
      };
    }

    // Inject full context for long conversations or degraded quality
    const metrics = this.calculateConversationMetrics(messages);
    if (metrics.lastResponseQuality === 'poor' || messages.length >= 25) {
      return {
        shouldInject: true,
        reason: 'Long conversation or quality degradation - refreshing context',
        contextType: 'full'
      };
    }

    return {
      shouldInject: false,
      reason: 'Context injection not needed',
      contextType: 'project'
    };
  }

  static async enhancePromptWithContext(
    basePrompt: string,
    contextType: 'project' | 'task' | 'full' = 'project'
  ): Promise<string> {
    try {
      const { contextManager } = await import('~/lib/services/contextManager');
      const context = contextManager.getCurrentContext();

      if (!context) {
        logContextActivity(
          'Context Enhancement Skipped',
          'No project context available for prompt enhancement',
          { contextType, hasContext: false }
        );
        return basePrompt;
      }

      let contextSection = '';

      switch (contextType) {
        case 'task':
          contextSection = this.buildTaskContext(context);
          break;
        case 'project':
          contextSection = this.buildProjectContext(context);
          break;
        case 'full':
        default:
          contextSection = this.buildFullContext(context);
          break;
      }

      logContextActivity(
        'Prompt Enhanced with Context',
        `${contextType} context injected into system prompt`,
        { 
          contextType, 
          activeTasks: context.activeTasks.length,
          completedTasks: context.completedTasks.length
        }
      );

      return `${basePrompt}

# 📋 CURRENT PROJECT CONTEXT

${contextSection}

---

IMPORTANT: You now have the current project context. Use this information to:
1. Continue work on active tasks
2. Reference completed implementations
3. Make informed decisions based on project history
4. Maintain consistency with architectural decisions

Please acknowledge this context and continue with the conversation.`;

    } catch (error) {
      console.error('Failed to enhance prompt with context:', error);
      logContextActivity(
        'Context Enhancement Failed',
        `Error enhancing prompt: ${error instanceof Error ? error.message : 'Unknown error'}`,
        { contextType, error: true }
      );
      return basePrompt;
    }
  }

  private static buildTaskContext(context: any): string {
    const activeTasks = context.activeTasks.slice(0, 5);
    const recentCompleted = context.completedTasks.slice(0, 3);

    return `
## 🎯 Active Tasks
${activeTasks.map((task: any) => `- **${task.title}** (${task.status}, ${task.priority} priority)
  ${task.description ? `  ${task.description}` : ''}
  ${task.files?.length > 0 ? `  Files: ${task.files.join(', ')}` : ''}`).join('\n')}

## ✅ Recently Completed
${recentCompleted.map((task: any) => `- **${task.title}**`).join('\n')}

## 📊 Context Health
- Active Tasks: ${context.activeTasks.length}
- Completed Tasks: ${context.completedTasks.length}
- Last Update: ${context.contextHealth.lastUpdate}
    `.trim();
  }

  private static buildProjectContext(context: any): string {
    return `
## 📋 Project Status
- **Name**: ${context.project.name}
- **Status**: ${context.project.status}
- **Branch**: ${context.project.branch}
- **Last Conversation**: ${context.project.lastConversation}

## 🎯 Current Focus
${context.activeTasks.slice(0, 3).map((task: any) => `- ${task.title} (${task.status})`).join('\n')}
    `.trim();
  }

  private static buildFullContext(context: any): string {
    const activeTasks = context.activeTasks.slice(0, 5);
    const recentCompleted = context.completedTasks.slice(0, 3);
    const recentDecisions = context.architectureDecisions.slice(0, 2);

    return `
## 📋 Project Overview
- **Name**: ${context.project.name}
- **Status**: ${context.project.status}
- **Branch**: ${context.project.branch}
- **Last Conversation**: ${context.project.lastConversation}

## 🎯 Active Tasks (${context.activeTasks.length} total)
${activeTasks.map((task: any) => `- **${task.title}** (${task.status}, ${task.priority} priority)
  ${task.description ? `  ${task.description}` : ''}
  ${task.files?.length > 0 ? `  Files: ${task.files.join(', ')}` : ''}
  ${task.dependencies?.length > 0 ? `  Dependencies: ${task.dependencies.join(', ')}` : ''}`).join('\n')}

## ✅ Recently Completed (${context.completedTasks.length} total)
${recentCompleted.map((task: any) => `- **${task.title}**
  ${task.completedDate ? `  Completed: ${task.completedDate}` : ''}`).join('\n')}

${recentDecisions.length > 0 ? `## 🏗️ Recent Architecture Decisions
${recentDecisions.map((decision: any) => `- **${decision.title}**
  Decision: ${decision.decision}
  Reasoning: ${decision.reasoning}`).join('\n')}` : ''}

## 📊 Context Health
- Freshness: ${context.contextHealth.freshness}
- Completeness: ${context.contextHealth.completeness}
- Last Update: ${context.contextHealth.lastUpdate}
    `.trim();
  }
}