import { useState } from 'react';
import { motion } from 'framer-motion';
import { classNames } from '~/utils/classNames';
import { UpgradeModal } from './UpgradeModal';
import type { PlanType } from '~/lib/stores/subscription';

interface FeatureBlockedCardProps {
  feature: string;
  description: string;
  requiredPlan?: PlanType;
  icon?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const FeatureBlockedCard = ({
  feature,
  description,
  requiredPlan = 'pro',
  icon = 'i-ph:lock',
  className,
  size = 'md'
}: FeatureBlockedCardProps) => {
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const sizeClasses = {
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6'
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  const textSizes = {
    sm: {
      title: 'text-sm',
      description: 'text-xs',
      button: 'text-xs px-3 py-1.5'
    },
    md: {
      title: 'text-base',
      description: 'text-sm',
      button: 'text-sm px-4 py-2'
    },
    lg: {
      title: 'text-lg',
      description: 'text-base',
      button: 'text-sm px-6 py-3'
    }
  };

  return (
    <>
      <motion.div
        className={classNames(
          'bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20',
          'rounded-xl border border-purple-200 dark:border-purple-800/50',
          'relative overflow-hidden group',
          sizeClasses[size],
          className
        )}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        whileHover={{ scale: 1.01 }}
      >
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-purple-400 to-transparent rounded-full -translate-y-16 translate-x-16" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-blue-400 to-transparent rounded-full translate-y-12 -translate-x-12" />
        </div>

        <div className="relative z-10">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0">
              <div className={classNames(
                'rounded-lg bg-purple-100 dark:bg-purple-900/30 p-2 flex items-center justify-center',
                'group-hover:bg-purple-200 dark:group-hover:bg-purple-900/50 transition-colors'
              )}>
                <div className={classNames(icon, iconSizes[size], 'text-purple-600 dark:text-purple-400')} />
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <h3 className={classNames(
                'font-semibold text-gray-900 dark:text-white mb-1',
                textSizes[size].title
              )}>
                {feature}
              </h3>
              <p className={classNames(
                'text-gray-600 dark:text-gray-400 mb-3',
                textSizes[size].description
              )}>
                {description}
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowUpgradeModal(true)}
                  className={classNames(
                    'bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg font-medium',
                    'hover:from-purple-600 hover:to-blue-600 transition-all duration-200',
                    'flex items-center gap-2 group/button',
                    textSizes[size].button
                  )}
                >
                  <div className="i-ph:crown w-4 h-4 group-hover/button:scale-110 transition-transform" />
                  Upgrade to {requiredPlan.charAt(0).toUpperCase() + requiredPlan.slice(1)}
                </button>

                {requiredPlan === 'pro' && (
                  <span className="text-xs text-green-600 dark:text-green-400 font-medium px-2 py-1 bg-green-100 dark:bg-green-900/30 rounded-full">
                    14-day free trial
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      <UpgradeModal
        open={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        targetPlan={requiredPlan}
        featureBlocked={feature}
        reason={description}
      />
    </>
  );
};

// Quick usage components for common scenarios
export const CodeGenerationBlocked = (props: Partial<FeatureBlockedCardProps>) => (
  <FeatureBlockedCard
    feature="Advanced Code Generation"
    description="Generate complex code with AI assistance, custom templates, and multi-file projects."
    icon="i-ph:code"
    {...props}
  />
);

export const ImageGenerationBlocked = (props: Partial<FeatureBlockedCardProps>) => (
  <FeatureBlockedCard
    feature="AI Image Generation"
    description="Create images, diagrams, and visual assets with AI-powered generation tools."
    icon="i-ph:image"
    {...props}
  />
);

export const APIAccessBlocked = (props: Partial<FeatureBlockedCardProps>) => (
  <FeatureBlockedCard
    feature="API Access"
    description="Integrate Exxede.diy with your applications using our REST API and webhooks."
    icon="i-ph:api"
    {...props}
  />
);

export const PrioritySupport = (props: Partial<FeatureBlockedCardProps>) => (
  <FeatureBlockedCard
    feature="Priority Support"
    description="Get priority support with faster response times and dedicated assistance."
    icon="i-ph:headset"
    {...props}
  />
);

export const UnlimitedProjects = (props: Partial<FeatureBlockedCardProps>) => (
  <FeatureBlockedCard
    feature="Unlimited Projects"
    description="Create unlimited projects without restrictions. Perfect for power users and teams."
    icon="i-ph:folders"
    requiredPlan="enterprise"
    {...props}
  />
);