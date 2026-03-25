import { useState, useEffect } from 'react';
import { useStore } from '@nanostores/react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Message } from 'ai';
import { classNames } from '~/utils/classNames';
import { currentSessionStore, logActivity } from '~/lib/stores/session';
import { Button } from '~/components/ui/Button';
import { ContextResetButton } from './ContextResetButton';

interface ConversationHealthProps {
  messages: Message[];
  isStreaming?: boolean;
  currentModel?: string;
  className?: string;
}

interface HealthMetrics {
  conversationLength: number;
  lastResponseQuality: 'good' | 'degraded' | 'poor';
  tokenEstimate: number;
  recommendsReset: boolean;
  healthScore: number; // 0-100
}

const QUALITY_THRESHOLDS = {
  excellent: 90,
  good: 70,
  fair: 50,
  poor: 30,
};

const MODEL_SPECIFIC_LIMITS = {
  'deepseek-chat': { maxMessages: 20, tokenLimit: 8000 },
  'deepseek-coder': { maxMessages: 25, tokenLimit: 10000 },
  'claude-3-haiku': { maxMessages: 30, tokenLimit: 12000 },
  'gpt-3.5-turbo': { maxMessages: 25, tokenLimit: 8000 },
  'gpt-4': { maxMessages: 40, tokenLimit: 15000 },
  default: { maxMessages: 30, tokenLimit: 10000 },
};

export function ConversationHealthMonitor({ 
  messages, 
  isStreaming = false, 
  currentModel = 'default',
  className 
}: ConversationHealthProps) {
  const [healthMetrics, setHealthMetrics] = useState<HealthMetrics>({
    conversationLength: 0,
    lastResponseQuality: 'good',
    tokenEstimate: 0,
    recommendsReset: false,
    healthScore: 100,
  });

  const [isVisible, setIsVisible] = useState(false);
  const [hasShownWarning, setHasShownWarning] = useState(false);
  const session = useStore(currentSessionStore);

  useEffect(() => {
    const metrics = calculateHealthMetrics(messages, currentModel);
    setHealthMetrics(metrics);

    // Show warning if conversation quality is degrading
    if (metrics.healthScore < QUALITY_THRESHOLDS.fair && !hasShownWarning && messages.length > 10) {
      setIsVisible(true);
      setHasShownWarning(true);
      logActivity(
        'Conversation Health Warning',
        `Health score dropped to ${metrics.healthScore}% after ${messages.length} messages`,
        'system',
        'warning'
      );
    }

    // Auto-hide after showing for a while
    if (isVisible && metrics.healthScore > QUALITY_THRESHOLDS.good) {
      setTimeout(() => setIsVisible(false), 3000);
    }
  }, [messages, currentModel, hasShownWarning, isVisible]);

  const calculateHealthMetrics = (messages: Message[], model: string): HealthMetrics => {
    const modelLimits = MODEL_SPECIFIC_LIMITS[model as keyof typeof MODEL_SPECIFIC_LIMITS] || MODEL_SPECIFIC_LIMITS.default;
    
    const conversationLength = messages.length;
    const tokenEstimate = estimateTokens(messages);
    
    // Calculate health score based on multiple factors
    let healthScore = 100;
    
    // Penalize long conversations
    if (conversationLength > modelLimits.maxMessages) {
      const excess = conversationLength - modelLimits.maxMessages;
      healthScore -= Math.min(excess * 3, 40); // Max 40 point penalty
    }
    
    // Penalize high token count
    if (tokenEstimate > modelLimits.tokenLimit) {
      const excessRatio = (tokenEstimate - modelLimits.tokenLimit) / modelLimits.tokenLimit;
      healthScore -= Math.min(excessRatio * 30, 30); // Max 30 point penalty
    }
    
    // Analyze response quality pattern
    const qualityPenalty = analyzeResponseQuality(messages);
    healthScore -= qualityPenalty;
    
    healthScore = Math.max(0, Math.min(100, healthScore));
    
    const lastResponseQuality = getQualityLevel(healthScore);
    const recommendsReset = healthScore < QUALITY_THRESHOLDS.fair;
    
    return {
      conversationLength,
      lastResponseQuality,
      tokenEstimate,
      recommendsReset,
      healthScore: Math.round(healthScore),
    };
  };

  const estimateTokens = (messages: Message[]): number => {
    // Rough estimation: ~4 characters per token
    return messages.reduce((total, msg) => {
      return total + Math.ceil(msg.content.length / 4);
    }, 0);
  };

  const analyzeResponseQuality = (messages: Message[]): number => {
    if (messages.length < 4) return 0;
    
    const recentMessages = messages.slice(-6); // Analyze last 6 messages
    let qualityPenalty = 0;
    
    // Check for repetitive responses
    const assistantMessages = recentMessages.filter(m => m.role === 'assistant');
    if (assistantMessages.length >= 2) {
      const lastTwo = assistantMessages.slice(-2);
      const similarity = calculateSimilarity(lastTwo[0].content, lastTwo[1].content);
      if (similarity > 0.7) {
        qualityPenalty += 15; // High repetition penalty
      }
    }
    
    // Check for very short responses (potential degradation)
    const avgLength = assistantMessages.reduce((sum, msg) => sum + msg.content.length, 0) / assistantMessages.length;
    if (avgLength < 100) {
      qualityPenalty += 10; // Short response penalty
    }
    
    return qualityPenalty;
  };

  const calculateSimilarity = (str1: string, str2: string): number => {
    const len1 = str1.length;
    const len2 = str2.length;
    const maxLen = Math.max(len1, len2);
    
    if (maxLen === 0) return 1.0;
    
    // Simple similarity check - count common substrings
    const commonChars = str1.split('').filter(char => str2.includes(char)).length;
    return commonChars / maxLen;
  };

  const getQualityLevel = (score: number): HealthMetrics['lastResponseQuality'] => {
    if (score >= QUALITY_THRESHOLDS.good) return 'good';
    if (score >= QUALITY_THRESHOLDS.poor) return 'degraded';
    return 'poor';
  };

  const getHealthColor = (score: number) => {
    if (score >= QUALITY_THRESHOLDS.good) return 'text-green-500';
    if (score >= QUALITY_THRESHOLDS.fair) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getHealthIcon = (score: number) => {
    if (score >= QUALITY_THRESHOLDS.good) return 'i-ph-check-circle';
    if (score >= QUALITY_THRESHOLDS.fair) return 'i-ph-warning-circle';
    return 'i-ph-x-circle';
  };

  // Don't show for very short conversations
  if (messages.length < 8) return null;

  return (
    <AnimatePresence>
      {(isVisible || healthMetrics.recommendsReset) && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className={classNames(
            'mb-4 p-4 rounded-lg border',
            healthMetrics.healthScore >= QUALITY_THRESHOLDS.good
              ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800/50'
              : healthMetrics.healthScore >= QUALITY_THRESHOLDS.fair
              ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800/50'
              : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800/50',
            className
          )}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className={classNames('w-5 h-5', getHealthIcon(healthMetrics.healthScore), getHealthColor(healthMetrics.healthScore))} />
              <div>
                <h4 className="font-medium text-exxede-elements-textPrimary">
                  Conversation Health: {healthMetrics.healthScore}%
                </h4>
                <div className="text-sm text-exxede-elements-textSecondary mt-1">
                  {healthMetrics.conversationLength} messages • ~{healthMetrics.tokenEstimate.toLocaleString()} tokens
                  {currentModel !== 'default' && (
                    <span className="ml-2 px-2 py-1 bg-exxede-elements-bg-depth-2 rounded text-xs">
                      {currentModel}
                    </span>
                  )}
                </div>
                
                {healthMetrics.recommendsReset && (
                  <p className="text-sm text-exxede-elements-textSecondary mt-2">
                    💡 Consider starting a new task to improve response quality and maintain context clarity.
                  </p>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {healthMetrics.recommendsReset && (
                <ContextResetButton variant="small" />
              )}
              <button
                onClick={() => setIsVisible(false)}
                className="p-1 rounded hover:bg-exxede-elements-bg-depth-2 text-exxede-elements-textSecondary hover:text-exxede-elements-textPrimary transition-colors"
                title="Hide"
              >
                <div className="i-ph-x w-4 h-4" />
              </button>
            </div>
          </div>
          
          {/* Health score bar */}
          <div className="mt-3">
            <div className="w-full bg-exxede-elements-bg-depth-2 rounded-full h-2">
              <motion.div
                className={classNames(
                  'h-2 rounded-full transition-colors',
                  healthMetrics.healthScore >= QUALITY_THRESHOLDS.good ? 'bg-green-500' :
                  healthMetrics.healthScore >= QUALITY_THRESHOLDS.fair ? 'bg-yellow-500' : 'bg-red-500'
                )}
                initial={{ width: 0 }}
                animate={{ width: `${healthMetrics.healthScore}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}