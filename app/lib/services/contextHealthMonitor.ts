import { atom } from 'nanostores';
import { contextManager, type ProjectContext } from './contextManager';
import { logContextActivity } from '~/lib/stores/session';

export interface ContextHealthMetrics {
  freshness: {
    score: number; // 0-100
    status: 'current' | 'stale' | 'outdated';
    lastUpdate: Date;
    daysSinceUpdate: number;
  };
  completeness: {
    score: number; // 0-100
    status: 'complete' | 'in_progress' | 'incomplete';
    missingElements: string[];
    completedElements: string[];
  };
  relevance: {
    score: number; // 0-100
    status: 'high' | 'medium' | 'low';
    activeTaskRatio: number;
    recentActivityLevel: number;
  };
  consistency: {
    score: number; // 0-100
    status: 'consistent' | 'minor_issues' | 'major_issues';
    conflicts: string[];
    inconsistencies: string[];
  };
  overall: {
    score: number; // 0-100
    status: 'healthy' | 'needs_attention' | 'critical';
    recommendations: string[];
    nextUpdateTriggers: string[];
  };
}

export interface HealthCheckOptions {
  includeTaskAnalysis: boolean;
  includeFileAnalysis: boolean;
  includeDecisionAnalysis: boolean;
  checkForConflicts: boolean;
  generateRecommendations: boolean;
}

export const contextHealthStore = atom<ContextHealthMetrics | null>(null);
export const healthCheckInProgressStore = atom<boolean>(false);

class ContextHealthMonitor {
  private static instance: ContextHealthMonitor;
  private lastHealthCheck: Date | null = null;
  private healthCheckInterval: NodeJS.Timeout | null = null;
  
  private constructor() {
    this.startPeriodicHealthChecks();
  }
  
  static getInstance(): ContextHealthMonitor {
    if (!ContextHealthMonitor.instance) {
      ContextHealthMonitor.instance = new ContextHealthMonitor();
    }
    return ContextHealthMonitor.instance;
  }

  /**
   * Perform a comprehensive health check of the project context
   */
  async performHealthCheck(options: HealthCheckOptions = {
    includeTaskAnalysis: true,
    includeFileAnalysis: false,
    includeDecisionAnalysis: true,
    checkForConflicts: true,
    generateRecommendations: true,
  }): Promise<ContextHealthMetrics> {
    try {
      healthCheckInProgressStore.set(true);
      
      const context = contextManager.getCurrentContext();
      if (!context) {
        throw new Error('No project context available for health check');
      }

      const metrics: ContextHealthMetrics = {
        freshness: this.analyzeFreshness(context),
        completeness: this.analyzeCompleteness(context, options),
        relevance: this.analyzeRelevance(context, options),
        consistency: this.analyzeConsistency(context, options),
        overall: { score: 0, status: 'healthy', recommendations: [], nextUpdateTriggers: [] }
      };

      // Calculate overall score and status
      metrics.overall = this.calculateOverallHealth(metrics, options);

      // Store results
      contextHealthStore.set(metrics);
      this.lastHealthCheck = new Date();

      logContextActivity(
        'Context Health Check Completed',
        `Health check completed. Overall score: ${metrics.overall.score}/100 (${metrics.overall.status})`,
        {
          overallScore: metrics.overall.score,
          overallStatus: metrics.overall.status,
          freshnessScore: metrics.freshness.score,
          completenessScore: metrics.completeness.score,
          relevanceScore: metrics.relevance.score,
          consistencyScore: metrics.consistency.score,
          recommendationCount: metrics.overall.recommendations.length
        }
      );

      return metrics;
    } catch (error) {
      console.error('Health check failed:', error);
      logContextActivity(
        'Context Health Check Failed',
        `Error performing health check: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
      throw error;
    } finally {
      healthCheckInProgressStore.set(false);
    }
  }

  /**
   * Analyze context freshness
   */
  private analyzeFreshness(context: ProjectContext): ContextHealthMetrics['freshness'] {
    const lastUpdate = new Date(context.contextHealth.lastUpdate);
    const now = new Date();
    const daysSinceUpdate = Math.floor((now.getTime() - lastUpdate.getTime()) / (1000 * 60 * 60 * 24));
    
    let score = 100;
    let status: 'current' | 'stale' | 'outdated' = 'current';

    if (daysSinceUpdate > 7) {
      score = Math.max(0, 100 - (daysSinceUpdate - 7) * 10);
      status = 'outdated';
    } else if (daysSinceUpdate > 3) {
      score = Math.max(60, 100 - daysSinceUpdate * 10);
      status = 'stale';
    } else if (daysSinceUpdate > 1) {
      score = Math.max(80, 100 - daysSinceUpdate * 5);
    }

    return {
      score,
      status,
      lastUpdate,
      daysSinceUpdate
    };
  }

  /**
   * Analyze context completeness
   */
  private analyzeCompleteness(context: ProjectContext, options: HealthCheckOptions): ContextHealthMetrics['completeness'] {
    const requiredElements = [
      'project_info',
      'active_tasks',
      'timeline_events',
      'file_dependencies'
    ];

    if (options.includeDecisionAnalysis) {
      requiredElements.push('architecture_decisions');
    }

    const completedElements: string[] = [];
    const missingElements: string[] = [];

    // Check project info
    if (context.project?.name && context.project?.status) {
      completedElements.push('project_info');
    } else {
      missingElements.push('project_info');
    }

    // Check active tasks
    if (context.activeTasks && context.activeTasks.length > 0) {
      completedElements.push('active_tasks');
    } else {
      missingElements.push('active_tasks');
    }

    // Check timeline
    if (context.timeline && context.timeline.length > 0) {
      completedElements.push('timeline_events');
    } else {
      missingElements.push('timeline_events');
    }

    // Check file dependencies
    if (context.fileDependencies && Object.keys(context.fileDependencies).length > 0) {
      completedElements.push('file_dependencies');
    } else {
      missingElements.push('file_dependencies');
    }

    // Check architecture decisions
    if (options.includeDecisionAnalysis) {
      if (context.architectureDecisions && context.architectureDecisions.length > 0) {
        completedElements.push('architecture_decisions');
      } else {
        missingElements.push('architecture_decisions');
      }
    }

    const completenessRatio = completedElements.length / requiredElements.length;
    const score = Math.round(completenessRatio * 100);
    
    let status: 'complete' | 'in_progress' | 'incomplete' = 'complete';
    if (score < 50) {
      status = 'incomplete';
    } else if (score < 85) {
      status = 'in_progress';
    }

    return {
      score,
      status,
      missingElements,
      completedElements
    };
  }

  /**
   * Analyze context relevance
   */
  private analyzeRelevance(context: ProjectContext, options: HealthCheckOptions): ContextHealthMetrics['relevance'] {
    const totalTasks = context.activeTasks.length + context.completedTasks.length;
    const activeTaskRatio = totalTasks > 0 ? context.activeTasks.length / totalTasks : 0;
    
    // Calculate recent activity level
    const recentCompletions = context.completedTasks.filter(task => {
      if (!task.completedDate) return false;
      const completed = new Date(task.completedDate);
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      return completed > weekAgo;
    }).length;

    const recentActivityLevel = Math.min(100, (recentCompletions * 20) + (context.activeTasks.length * 10));

    // Calculate relevance score
    let score = 0;
    score += activeTaskRatio * 40; // Active tasks are important
    score += Math.min(recentActivityLevel, 60); // Recent activity matters

    let status: 'high' | 'medium' | 'low' = 'high';
    if (score < 40) {
      status = 'low';
    } else if (score < 70) {
      status = 'medium';
    }

    return {
      score: Math.round(score),
      status,
      activeTaskRatio,
      recentActivityLevel
    };
  }

  /**
   * Analyze context consistency
   */
  private analyzeConsistency(context: ProjectContext, options: HealthCheckOptions): ContextHealthMetrics['consistency'] {
    const conflicts: string[] = [];
    const inconsistencies: string[] = [];

    // Check for task inconsistencies
    if (options.includeTaskAnalysis) {
      context.activeTasks.forEach(task => {
        // Check for tasks without descriptions
        if (!task.description || task.description.trim().length < 10) {
          inconsistencies.push(`Task "${task.title}" lacks detailed description`);
        }

        // Check for high priority tasks without recent activity
        if (task.priority === 'high' && task.status === 'pending') {
          inconsistencies.push(`High priority task "${task.title}" not started`);
        }

        // Check for tasks with missing dependencies
        if (task.dependencies && task.dependencies.length > 0) {
          task.dependencies.forEach(dep => {
            const depExists = context.activeTasks.some(t => t.title.includes(dep)) ||
                            context.completedTasks.some(t => t.title.includes(dep));
            if (!depExists) {
              conflicts.push(`Task "${task.title}" depends on missing task: ${dep}`);
            }
          });
        }
      });
    }

    // Check for decision conflicts
    if (options.includeDecisionAnalysis && options.checkForConflicts) {
      const decisionTitles = context.architectureDecisions.map(d => d.title);
      const duplicates = decisionTitles.filter((title, index) => 
        decisionTitles.indexOf(title) !== index
      );
      
      duplicates.forEach(title => {
        conflicts.push(`Duplicate architectural decision: ${title}`);
      });
    }

    // Check project status consistency
    if (context.activeTasks.length === 0 && context.project.status === 'Active Development') {
      inconsistencies.push('Project status is "Active Development" but no active tasks exist');
    }

    const totalIssues = conflicts.length + inconsistencies.length;
    const score = Math.max(0, 100 - (totalIssues * 15));
    
    let status: 'consistent' | 'minor_issues' | 'major_issues' = 'consistent';
    if (totalIssues > 5) {
      status = 'major_issues';
    } else if (totalIssues > 2) {
      status = 'minor_issues';
    }

    return {
      score,
      status,
      conflicts,
      inconsistencies
    };
  }

  /**
   * Calculate overall health score and generate recommendations
   */
  private calculateOverallHealth(
    metrics: Omit<ContextHealthMetrics, 'overall'>,
    options: HealthCheckOptions
  ): ContextHealthMetrics['overall'] {
    // Weighted average of all metrics
    const weights = {
      freshness: 0.25,
      completeness: 0.35,
      relevance: 0.25,
      consistency: 0.15
    };

    const overallScore = Math.round(
      metrics.freshness.score * weights.freshness +
      metrics.completeness.score * weights.completeness +
      metrics.relevance.score * weights.relevance +
      metrics.consistency.score * weights.consistency
    );

    let status: 'healthy' | 'needs_attention' | 'critical' = 'healthy';
    if (overallScore < 50) {
      status = 'critical';
    } else if (overallScore < 75) {
      status = 'needs_attention';
    }

    const recommendations: string[] = [];
    const nextUpdateTriggers: string[] = [];

    // Generate recommendations
    if (options.generateRecommendations) {
      if (metrics.freshness.status !== 'current') {
        recommendations.push('Update project context with recent changes');
        nextUpdateTriggers.push('Daily context refresh');
      }

      if (metrics.completeness.missingElements.length > 0) {
        recommendations.push(`Add missing elements: ${metrics.completeness.missingElements.join(', ')}`);
        nextUpdateTriggers.push('Complete missing context elements');
      }

      if (metrics.relevance.status === 'low') {
        recommendations.push('Review and update active tasks to reflect current priorities');
        nextUpdateTriggers.push('Task relevance review');
      }

      if (metrics.consistency.conflicts.length > 0) {
        recommendations.push('Resolve conflicts in task dependencies and decisions');
        nextUpdateTriggers.push('Conflict resolution');
      }

      if (metrics.consistency.inconsistencies.length > 0) {
        recommendations.push('Address inconsistencies in task descriptions and statuses');
        nextUpdateTriggers.push('Consistency check');
      }

      // General recommendations
      if (overallScore > 85) {
        recommendations.push('Context health is excellent - maintain current practices');
      } else if (status === 'critical') {
        recommendations.push('Immediate attention required - consider context reset and reorganization');
        nextUpdateTriggers.push('Emergency context update');
      }

      // Standard triggers
      nextUpdateTriggers.push('Task completion', 'New feature implementation', 'Weekly health check');
    }

    return {
      score: overallScore,
      status,
      recommendations,
      nextUpdateTriggers
    };
  }

  /**
   * Get health recommendations based on current metrics
   */
  getHealthRecommendations(): string[] {
    const metrics = contextHealthStore.get();
    return metrics?.overall.recommendations || [];
  }

  /**
   * Check if health check is needed
   */
  isHealthCheckNeeded(): boolean {
    if (!this.lastHealthCheck) return true;
    
    const hoursSinceLastCheck = (Date.now() - this.lastHealthCheck.getTime()) / (1000 * 60 * 60);
    return hoursSinceLastCheck >= 6; // Check every 6 hours
  }

  /**
   * Start periodic health checks
   */
  private startPeriodicHealthChecks(): void {
    // Run health check every 6 hours
    this.healthCheckInterval = setInterval(() => {
      if (this.isHealthCheckNeeded()) {
        this.performHealthCheck().catch(error => {
          console.error('Periodic health check failed:', error);
        });
      }
    }, 6 * 60 * 60 * 1000); // 6 hours
  }

  /**
   * Stop periodic health checks
   */
  stopPeriodicHealthChecks(): void {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
      this.healthCheckInterval = null;
    }
  }

  /**
   * Get current health metrics
   */
  getCurrentHealth(): ContextHealthMetrics | null {
    return contextHealthStore.get();
  }

  /**
   * Get last health check time
   */
  getLastHealthCheckTime(): Date | null {
    return this.lastHealthCheck;
  }
}

// Export singleton instance
export const contextHealthMonitor = ContextHealthMonitor.getInstance();

// Utility functions
export const performHealthCheck = async (options?: HealthCheckOptions): Promise<ContextHealthMetrics> => {
  return await contextHealthMonitor.performHealthCheck(options);
};

export const getCurrentContextHealth = (): ContextHealthMetrics | null => {
  return contextHealthMonitor.getCurrentHealth();
};

export const getHealthRecommendations = (): string[] => {
  return contextHealthMonitor.getHealthRecommendations();
};

export const isHealthCheckNeeded = (): boolean => {
  return contextHealthMonitor.isHealthCheckNeeded();
};

// React hook for context health
export const useContextHealth = () => {
  return {
    health: contextHealthStore,
    inProgress: healthCheckInProgressStore,
    performCheck: performHealthCheck,
    getCurrentHealth: getCurrentContextHealth,
    getRecommendations: getHealthRecommendations,
    isCheckNeeded: isHealthCheckNeeded,
  };
};