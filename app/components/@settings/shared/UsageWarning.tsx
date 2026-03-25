import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '@nanostores/react';
import { classNames } from '~/utils/classNames';
import { subscriptionStore, getSubscriptionSummary } from '~/lib/stores/subscription';
import { UpgradeModal } from './UpgradeModal';

interface UsageWarningProps {
  warningThreshold?: number; // Percentage to show warning (default 80%)
  criticalThreshold?: number; // Percentage to show critical warning (default 95%)
  className?: string;
}

export const UsageWarning = ({ 
  warningThreshold = 80, 
  criticalThreshold = 95,
  className 
}: UsageWarningProps) => {
  const subscription = useStore(subscriptionStore);
  const summary = getSubscriptionSummary();
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  // Find the highest usage percentage
  const usagePercentages = Object.values(summary.usagePercentages);
  const maxUsage = Math.max(...usagePercentages);
  const isAtWarning = maxUsage >= warningThreshold;
  const isAtCritical = maxUsage >= criticalThreshold;

  // Don't show for unlimited plans
  if (subscription.planType === 'enterprise' || !isAtWarning || dismissed) {
    return null;
  }

  const getWarningMessage = () => {
    if (summary.usagePercentages.credits >= warningThreshold) {
      return {
        type: 'credits',
        used: subscription.usage.credits.used,
        limit: subscription.usage.credits.limit,
        percentage: summary.usagePercentages.credits
      };
    }
    if (summary.usagePercentages.storage >= warningThreshold) {
      return {
        type: 'storage',
        used: (subscription.usage.storage.used / 1024).toFixed(1),
        limit: (subscription.usage.storage.limit / 1024).toFixed(0),
        percentage: summary.usagePercentages.storage
      };
    }
    if (summary.usagePercentages.apiCalls >= warningThreshold) {
      return {
        type: 'apiCalls',
        used: subscription.usage.apiCalls.used,
        limit: subscription.usage.apiCalls.limit,
        percentage: summary.usagePercentages.apiCalls
      };
    }
    return null;
  };

  const warning = getWarningMessage();
  if (!warning) return null;

  const getWarningColor = () => {
    if (isAtCritical) return 'border-red-200 dark:border-red-800/50 bg-red-50 dark:bg-red-900/20';
    return 'border-amber-200 dark:border-amber-800/50 bg-amber-50 dark:bg-amber-900/20';
  };

  const getIconColor = () => {
    if (isAtCritical) return 'text-red-500';
    return 'text-amber-500';
  };

  const getTextColor = () => {
    if (isAtCritical) return 'text-red-800 dark:text-red-300';
    return 'text-amber-800 dark:text-amber-300';
  };

  const formatUsageMessage = () => {
    const { type, used, limit, percentage } = warning;
    
    switch (type) {
      case 'credits':
        return `You've used ${used} of ${limit} monthly credits (${Math.round(percentage)}%)`;
      case 'storage':
        return `Storage usage: ${used}GB of ${limit}GB (${Math.round(percentage)}%)`;
      case 'apiCalls':
        return `API calls: ${used} of ${limit} this month (${Math.round(percentage)}%)`;
      default:
        return '';
    }
  };

  return (
    <>
      <AnimatePresence>
        <motion.div
          className={classNames(
            'border rounded-lg p-3',
            getWarningColor(),
            className
          )}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex items-center gap-3">
            <div className={classNames(
              isAtCritical ? 'i-ph:warning-circle' : 'i-ph:warning',
              'w-5 h-5',
              getIconColor()
            )} />
            
            <div className="flex-1 min-w-0">
              <p className={classNames('text-sm font-medium', getTextColor())}>
                {isAtCritical ? 'Usage Limit Almost Reached' : 'High Usage Warning'}
              </p>
              <p className={classNames('text-xs mt-0.5', getTextColor())}>
                {formatUsageMessage()}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowUpgradeModal(true)}
                className={classNames(
                  'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                  isAtCritical 
                    ? 'bg-red-500 text-white hover:bg-red-600' 
                    : 'bg-amber-500 text-white hover:bg-amber-600'
                )}
              >
                Upgrade
              </button>
              
              <button
                onClick={() => setDismissed(true)}
                className="w-6 h-6 rounded-full hover:bg-black/10 dark:hover:bg-white/10 flex items-center justify-center transition-colors"
              >
                <div className="i-ph:x w-3 h-3 text-gray-500 dark:text-gray-400" />
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-3">
            <div className="w-full bg-white/50 dark:bg-black/20 rounded-full h-1.5">
              <motion.div
                className={classNames(
                  'h-1.5 rounded-full transition-all duration-300',
                  isAtCritical ? 'bg-red-500' : 'bg-amber-500'
                )}
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(warning.percentage, 100)}%` }}
                transition={{ duration: 0.5, delay: 0.2 }}
              />
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      <UpgradeModal
        open={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        targetPlan="pro"
        featureBlocked={`${warning.type.charAt(0).toUpperCase() + warning.type.slice(1)} Limit`}
        reason={`You're approaching your ${warning.type} limit. Upgrade for higher limits.`}
      />
    </>
  );
};