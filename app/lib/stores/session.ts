import { atom, map } from 'nanostores';

export interface SessionInfo {
  id: string;
  startTime: Date;
  lastActivity: Date;
  device: {
    type: 'desktop' | 'mobile' | 'tablet' | 'web';
    browser: string;
    os: string;
    ip?: string;
  };
  location?: {
    city: string;
    country: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  isActive: boolean;
  duration: number; // in minutes
}

export interface ActivityLog {
  id: string;
  timestamp: Date;
  action: string;
  details: string;
  category: 'user' | 'system' | 'security' | 'performance';
  severity: 'info' | 'warning' | 'error';
}

export interface ConversationSegment {
  id: string;
  startTime: Date;
  endTime?: Date;
  messageCount: number;
  tokenCount: number;
  model: string;
  quality: 'good' | 'degraded' | 'poor';
  resetReason?: 'user_initiated' | 'quality_degradation' | 'token_limit' | 'export_and_reset';
}

export interface DevelopmentChange {
  id: string;
  timestamp: Date;
  type: 'file_created' | 'file_modified' | 'file_deleted' | 'command_executed' | 'error_resolved' | 'task_created' | 'task_updated' | 'task_completed' | 'context_loaded';
  description: string;
  filePath?: string;
  impact: 'minor' | 'moderate' | 'major';
  conversationId?: string;
  taskId?: string;
  contextData?: any;
}

export interface SystemStats {
  memoryUsage: number; // percentage
  cpuUsage: number; // percentage
  storageUsed: number; // in MB
  activeConnections: number;
  responseTime: number; // in ms
  lastUpdate: Date;
}

// Session Management
const currentSessionId = typeof window !== 'undefined' ? 
  localStorage.getItem('exxede_session_id') || crypto.randomUUID() : 
  crypto.randomUUID();

if (typeof window !== 'undefined') {
  localStorage.setItem('exxede_session_id', currentSessionId);
}

const getCurrentSession = (): SessionInfo => ({
  id: currentSessionId,
  startTime: new Date(),
  lastActivity: new Date(),
  device: {
    type: 'web',
    browser: typeof navigator !== 'undefined' ? navigator.userAgent.split(' ').pop() || 'Unknown' : 'Unknown',
    os: typeof navigator !== 'undefined' ? navigator.platform : 'Unknown',
  },
  isActive: true,
  duration: 0,
});

export const currentSessionStore = atom<SessionInfo>(getCurrentSession());
export const sessionListStore = map<SessionInfo[]>([getCurrentSession()]);
export const activityLogStore = map<ActivityLog[]>([]);
export const conversationSegmentsStore = map<ConversationSegment[]>([]);
export const developmentChangesStore = map<DevelopmentChange[]>([]);
export const systemStatsStore = atom<SystemStats>({
  memoryUsage: 45,
  cpuUsage: 23,
  storageUsed: 1240,
  activeConnections: 3,
  responseTime: 150,
  lastUpdate: new Date(),
});

// Helper functions
export const updateLastActivity = () => {
  const current = currentSessionStore.get();
  currentSessionStore.set({
    ...current,
    lastActivity: new Date(),
    duration: Math.floor((Date.now() - current.startTime.getTime()) / 1000 / 60),
  });
};

export const logActivity = (action: string, details: string, category: ActivityLog['category'] = 'user', severity: ActivityLog['severity'] = 'info') => {
  const activity: ActivityLog = {
    id: crypto.randomUUID(),
    timestamp: new Date(),
    action,
    details,
    category,
    severity,
  };
  
  const currentLogs = activityLogStore.get();
  activityLogStore.set([activity, ...currentLogs].slice(0, 100)); // Keep last 100 activities
  updateLastActivity();
};

export const endSession = (sessionId: string) => {
  const sessions = sessionListStore.get();
  const updatedSessions = sessions.map(session => 
    session.id === sessionId 
      ? { ...session, isActive: false }
      : session
  );
  sessionListStore.set(updatedSessions);
  logActivity('Session Ended', `Session ${sessionId} was terminated`, 'system');
};

export const clearActivityLog = () => {
  activityLogStore.set([]);
  logActivity('Activity Log Cleared', 'All activity logs have been cleared', 'system');
};

export const updateSystemStats = (stats: Partial<SystemStats>) => {
  systemStatsStore.set({
    ...systemStatsStore.get(),
    ...stats,
    lastUpdate: new Date(),
  });
};

export const startConversationSegment = (model: string): string => {
  const segmentId = crypto.randomUUID();
  const segment: ConversationSegment = {
    id: segmentId,
    startTime: new Date(),
    messageCount: 0,
    tokenCount: 0,
    model,
    quality: 'good',
  };
  
  const segments = conversationSegmentsStore.get();
  conversationSegmentsStore.set([segment, ...segments]);
  
  logActivity('Conversation Started', `New conversation segment started with ${model}`, 'system');
  return segmentId;
};

export const endConversationSegment = (
  segmentId: string, 
  finalMetrics: { messageCount: number; tokenCount: number; quality: ConversationSegment['quality'] },
  resetReason?: ConversationSegment['resetReason']
) => {
  const segments = conversationSegmentsStore.get();
  const updatedSegments = segments.map(segment => 
    segment.id === segmentId 
      ? { 
          ...segment, 
          endTime: new Date(),
          messageCount: finalMetrics.messageCount,
          tokenCount: finalMetrics.tokenCount,
          quality: finalMetrics.quality,
          resetReason 
        }
      : segment
  );
  
  conversationSegmentsStore.set(updatedSegments);
  logActivity(
    'Conversation Ended', 
    `Segment ended: ${finalMetrics.messageCount} messages, quality: ${finalMetrics.quality}${resetReason ? `, reason: ${resetReason}` : ''}`, 
    'system'
  );
};

export const logDevelopmentChange = (
  type: DevelopmentChange['type'],
  description: string,
  filePath?: string,
  impact: DevelopmentChange['impact'] = 'minor',
  conversationId?: string
) => {
  const change: DevelopmentChange = {
    id: crypto.randomUUID(),
    timestamp: new Date(),
    type,
    description,
    filePath,
    impact,
    conversationId,
  };
  
  const changes = developmentChangesStore.get();
  developmentChangesStore.set([change, ...changes].slice(0, 200)); // Keep last 200 changes
  
  logActivity(
    'Development Change',
    `${type}: ${description}${filePath ? ` (${filePath})` : ''}`,
    'user',
    impact === 'major' ? 'warning' : 'info'
  );
};

export const getConversationHistory = () => {
  return conversationSegmentsStore.get();
};

export const getDevelopmentHistory = () => {
  return developmentChangesStore.get();
};

export const clearConversationHistory = () => {
  conversationSegmentsStore.set([]);
  logActivity('Conversation History Cleared', 'All conversation segments have been cleared', 'system');
};

export const clearDevelopmentHistory = () => {
  developmentChangesStore.set([]);
  logActivity('Development History Cleared', 'All development changes have been cleared', 'system');
};

// Initialize activity logging with proper cleanup
if (typeof window !== 'undefined') {
  logActivity('Session Started', 'User session initialized', 'system');
  
  // Track page visibility changes
  const visibilityHandler = () => {
    if (document.hidden) {
      logActivity('Page Hidden', 'User switched away from the application', 'user');
    } else {
      logActivity('Page Visible', 'User returned to the application', 'user');
      updateLastActivity();
    }
  };
  
  document.addEventListener('visibilitychange', visibilityHandler);

  // Update activity every 2 minutes instead of 1 minute to reduce overhead
  const activityInterval = setInterval(updateLastActivity, 120000);
  
  // Update system stats every 10 seconds instead of 5 to reduce CPU usage
  const statsInterval = setInterval(() => {
    // Only update stats if page is visible
    if (!document.hidden) {
      updateSystemStats({
        memoryUsage: Math.random() * 80 + 10,
        cpuUsage: Math.random() * 60 + 5,
        responseTime: Math.random() * 300 + 50,
      });
    }
  }, 10000);

  // Cleanup intervals on page unload
  window.addEventListener('beforeunload', () => {
    clearInterval(activityInterval);
    clearInterval(statsInterval);
    document.removeEventListener('visibilitychange', visibilityHandler);
    logActivity('Session Ending', 'User session is being terminated', 'system');
  });
}

// Context Management Integration
export const logTaskChange = (
  taskId: string,
  type: 'task_created' | 'task_updated' | 'task_completed',
  description: string,
  impact: DevelopmentChange['impact'] = 'minor',
  conversationId?: string
) => {
  const change: DevelopmentChange = {
    id: crypto.randomUUID(),
    timestamp: new Date(),
    type,
    description,
    impact,
    conversationId,
    taskId,
  };
  
  const changes = developmentChangesStore.get();
  developmentChangesStore.set([change, ...changes].slice(0, 200)); // Keep last 200 changes
  
  logActivity(
    'Task Change',
    `${type}: ${description}`,
    'user',
    impact === 'major' ? 'warning' : 'info'
  );
};

export const logContextActivity = (
  action: string,
  details: string,
  contextData?: any,
  conversationId?: string
) => {
  const change: DevelopmentChange = {
    id: crypto.randomUUID(),
    timestamp: new Date(),
    type: 'context_loaded',
    description: `Context: ${action}`,
    impact: 'minor',
    conversationId,
    contextData,
  };
  
  const changes = developmentChangesStore.get();
  developmentChangesStore.set([change, ...changes].slice(0, 200));
  
  logActivity(action, details, 'system', 'info');
};

export const getTaskHistory = (taskId?: string) => {
  const changes = developmentChangesStore.get();
  return changes.filter(change => 
    ['task_created', 'task_updated', 'task_completed'].includes(change.type) &&
    (!taskId || change.taskId === taskId)
  );
};

export const getContextHistory = () => {
  const changes = developmentChangesStore.get();
  return changes.filter(change => change.type === 'context_loaded');
};

// Initialize context manager on app start
if (typeof window !== 'undefined') {
  // Import and initialize context manager after window is available
  import('~/lib/services/contextManager').then(({ contextManager }) => {
    contextManager.initialize().catch((error) => {
      console.error('Failed to initialize context manager:', error);
      logActivity('Context Manager Error', `Initialization failed: ${error.message}`, 'system', 'error');
    });
  });
}