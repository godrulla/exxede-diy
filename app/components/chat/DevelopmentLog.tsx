import { useState, useEffect } from 'react';
import { useStore } from '@nanostores/react';
import { motion, AnimatePresence } from 'framer-motion';
import { classNames } from '~/utils/classNames';
import { 
  developmentChangesStore, 
  conversationSegmentsStore,
  clearDevelopmentHistory,
  clearConversationHistory,
  type DevelopmentChange,
  type ConversationSegment 
} from '~/lib/stores/session';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/Card';
import { Button } from '~/components/ui/Button';
import { Dialog, DialogRoot, DialogTitle, DialogDescription } from '~/components/ui/Dialog';
import { Badge } from '~/components/ui/Badge';
import { ChangelogGenerator } from './ChangelogGenerator';

interface DevelopmentLogProps {
  className?: string;
  maxItems?: number;
  showConversationHistory?: boolean;
}

type FilterType = 'all' | 'files' | 'commands' | 'errors' | 'conversations';
type TimeRange = 'hour' | 'day' | 'week' | 'all';

export function DevelopmentLog({ 
  className, 
  maxItems = 50,
  showConversationHistory = true 
}: DevelopmentLogProps) {
  const developmentChanges = useStore(developmentChangesStore);
  const conversationSegments = useStore(conversationSegmentsStore);
  
  const [isExpanded, setIsExpanded] = useState(false);
  const [filter, setFilter] = useState<FilterType>('all');
  const [timeRange, setTimeRange] = useState<TimeRange>('day');
  const [showChangelogDialog, setShowChangelogDialog] = useState(false);

  const filterOptions = [
    { id: 'all' as const, label: 'All Changes', icon: 'i-ph-list' },
    { id: 'files' as const, label: 'File Changes', icon: 'i-ph-file' },
    { id: 'commands' as const, label: 'Commands', icon: 'i-ph-terminal-window' },
    { id: 'errors' as const, label: 'Error Fixes', icon: 'i-ph-bug' },
    { id: 'conversations' as const, label: 'Conversations', icon: 'i-ph-chat-circle' },
  ];

  const timeRangeOptions = [
    { id: 'hour' as const, label: 'Last Hour' },
    { id: 'day' as const, label: 'Today' },
    { id: 'week' as const, label: 'This Week' },
    { id: 'all' as const, label: 'All Time' },
  ];

  const getTimeThreshold = (range: TimeRange): Date => {
    const now = new Date();
    switch (range) {
      case 'hour':
        return new Date(now.getTime() - 60 * 60 * 1000);
      case 'day':
        return new Date(now.getTime() - 24 * 60 * 60 * 1000);
      case 'week':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      case 'all':
      default:
        return new Date(0);
    }
  };

  const filteredChanges = developmentChanges
    .filter(change => {
      if (timeRange !== 'all') {
        const threshold = getTimeThreshold(timeRange);
        if (change.timestamp < threshold) return false;
      }

      switch (filter) {
        case 'files':
          return ['file_created', 'file_modified', 'file_deleted'].includes(change.type);
        case 'commands':
          return change.type === 'command_executed';
        case 'errors':
          return change.type === 'error_resolved';
        case 'all':
        default:
          return true;
      }
    })
    .slice(0, maxItems);

  const filteredConversations = showConversationHistory 
    ? conversationSegments
        .filter(segment => {
          if (timeRange !== 'all') {
            const threshold = getTimeThreshold(timeRange);
            if (segment.startTime < threshold) return false;
          }
          return filter === 'all' || filter === 'conversations';
        })
        .slice(0, 10)
    : [];

  const getChangeIcon = (type: DevelopmentChange['type']) => {
    switch (type) {
      case 'file_created': return 'i-ph-file-plus text-green-500';
      case 'file_modified': return 'i-ph-file-text text-blue-500';
      case 'file_deleted': return 'i-ph-file-minus text-red-500';
      case 'command_executed': return 'i-ph-terminal-window text-purple-500';
      case 'error_resolved': return 'i-ph-check-circle text-green-500';
      default: return 'i-ph-info text-gray-500';
    }
  };

  const getImpactColor = (impact: DevelopmentChange['impact']) => {
    switch (impact) {
      case 'major': return 'text-red-500 bg-red-50 dark:bg-red-900/20';
      case 'moderate': return 'text-yellow-500 bg-yellow-50 dark:bg-yellow-900/20';
      case 'minor': return 'text-green-500 bg-green-50 dark:bg-green-900/20';
      default: return 'text-gray-500 bg-gray-50 dark:bg-gray-900/20';
    }
  };

  const getQualityColor = (quality: ConversationSegment['quality']) => {
    switch (quality) {
      case 'good': return 'text-green-500';
      case 'degraded': return 'text-yellow-500';
      case 'poor': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const formatDuration = (start: Date, end?: Date) => {
    const endTime = end || new Date();
    const duration = Math.floor((endTime.getTime() - start.getTime()) / 1000 / 60);
    if (duration < 1) return '< 1m';
    if (duration < 60) return `${duration}m`;
    return `${Math.floor(duration / 60)}h ${duration % 60}m`;
  };

  const totalChanges = filteredChanges.length + filteredConversations.length;

  if (totalChanges === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div className="i-ph-clock-clockwise w-5 h-5" />
            Development Log
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="i-ph-file-text w-12 h-12 mx-auto mb-4 text-exxede-elements-textTertiary opacity-50" />
            <p className="text-exxede-elements-textSecondary">No development activity recorded yet.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className={className}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <div className="i-ph-clock-clockwise w-5 h-5" />
              Development Log
              <Badge variant="secondary">{totalChanges}</Badge>
            </CardTitle>
            
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowChangelogDialog(true)}
                disabled={totalChanges === 0}
              >
                <div className="i-ph-file-text w-4 h-4 mr-2" />
                Generate Changelog
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsExpanded(!isExpanded)}
              >
                <div className={classNames(
                  'w-4 h-4 transition-transform',
                  isExpanded ? 'i-ph-caret-up' : 'i-ph-caret-down'
                )} />
              </Button>
            </div>
          </div>

          {isExpanded && (
            <div className="mt-4 space-y-3">
              {/* Filter Controls */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-exxede-elements-textSecondary">Filter:</span>
                {filterOptions.map(option => (
                  <button
                    key={option.id}
                    onClick={() => setFilter(option.id)}
                    className={classNames(
                      'flex items-center gap-1 px-3 py-1 text-sm rounded-lg transition-colors',
                      filter === option.id
                        ? 'bg-exxede-elements-button-primary-background text-exxede-elements-button-primary-text'
                        : 'text-exxede-elements-textSecondary hover:text-exxede-elements-textPrimary hover:bg-exxede-elements-bg-depth-2'
                    )}
                  >
                    <div className={classNames('w-3 h-3', option.icon)} />
                    {option.label}
                  </button>
                ))}
              </div>

              {/* Time Range Controls */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-exxede-elements-textSecondary">Time:</span>
                {timeRangeOptions.map(option => (
                  <button
                    key={option.id}
                    onClick={() => setTimeRange(option.id)}
                    className={classNames(
                      'px-3 py-1 text-sm rounded-lg transition-colors',
                      timeRange === option.id
                        ? 'bg-exxede-elements-button-primary-background text-exxede-elements-button-primary-text'
                        : 'text-exxede-elements-textSecondary hover:text-exxede-elements-textPrimary hover:bg-exxede-elements-bg-depth-2'
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              {/* Clear Options */}
              <div className="flex items-center gap-2 pt-2 border-t border-exxede-elements-borderColor">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearDevelopmentHistory}
                  disabled={developmentChanges.length === 0}
                >
                  <div className="i-ph-trash w-4 h-4 mr-2" />
                  Clear Development Log
                </Button>
                
                {showConversationHistory && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearConversationHistory}
                    disabled={conversationSegments.length === 0}
                  >
                    <div className="i-ph-chat-x w-4 h-4 mr-2" />
                    Clear Conversations
                  </Button>
                )}
              </div>
            </div>
          )}
        </CardHeader>

        <CardContent>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            <AnimatePresence>
              {/* Conversation Segments */}
              {filteredConversations.map((segment, index) => (
                <motion.div
                  key={`conversation-${segment.id}`}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-start gap-3 p-3 bg-exxede-elements-bg-depth-2 rounded-lg"
                >
                  <div className="i-ph-chat-circle w-5 h-5 text-blue-500 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-exxede-elements-textPrimary">
                        Conversation with {segment.model}
                      </span>
                      <Badge className={getQualityColor(segment.quality)}>
                        {segment.quality}
                      </Badge>
                      {segment.resetReason && (
                        <Badge variant="secondary">
                          {segment.resetReason.replace('_', ' ')}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-exxede-elements-textSecondary mt-1">
                      {segment.messageCount} messages • ~{segment.tokenCount} tokens • {formatDuration(segment.startTime, segment.endTime)}
                    </p>
                    <p className="text-xs text-exxede-elements-textTertiary">
                      {segment.startTime.toLocaleString()}
                    </p>
                  </div>
                </motion.div>
              ))}

              {/* Development Changes */}
              {filteredChanges.map((change, index) => (
                <motion.div
                  key={change.id}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ delay: (filteredConversations.length + index) * 0.05 }}
                  className="flex items-start gap-3 p-3 bg-exxede-elements-bg-depth-2 rounded-lg"
                >
                  <div className={classNames('w-5 h-5 mt-0.5', getChangeIcon(change.type))} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-exxede-elements-textPrimary">
                        {change.description}
                      </span>
                      <Badge className={getImpactColor(change.impact)}>
                        {change.impact}
                      </Badge>
                    </div>
                    {change.filePath && (
                      <p className="text-sm text-exxede-elements-textSecondary mt-1 font-mono">
                        {change.filePath}
                      </p>
                    )}
                    <p className="text-xs text-exxede-elements-textTertiary">
                      {change.timestamp.toLocaleString()}
                    </p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {totalChanges > maxItems && (
              <div className="text-center py-2">
                <p className="text-sm text-exxede-elements-textSecondary">
                  Showing {Math.min(maxItems, totalChanges)} of {totalChanges} items
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Changelog Generator Dialog */}
      <DialogRoot open={showChangelogDialog} onOpenChange={setShowChangelogDialog}>
        <Dialog>
          <DialogTitle>Generate Changelog</DialogTitle>
          <DialogDescription>
            Create a markdown changelog from your development activity.
          </DialogDescription>
          
          <div className="mt-4">
            <ChangelogGenerator
              changes={filteredChanges}
              conversations={filteredConversations}
              onClose={() => setShowChangelogDialog(false)}
            />
          </div>
        </Dialog>
      </DialogRoot>
    </>
  );
}