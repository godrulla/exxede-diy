import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as RadixDialog from '@radix-ui/react-dialog';
import { useStore } from '@nanostores/react';
import { classNames } from '~/utils/classNames';
import { 
  subscriptionStore, 
  changePlan, 
  PLAN_FEATURES, 
  PLAN_PRICING,
  type PlanType,
  type BillingInterval 
} from '~/lib/stores/subscription';
import { usePermissions } from '~/lib/utils/permissions';
import { toast } from 'react-toastify';

interface UpgradeModalProps {
  open: boolean;
  onClose: () => void;
  targetPlan?: PlanType;
  featureBlocked?: string;
  reason?: string;
}

export const UpgradeModal = ({ 
  open, 
  onClose, 
  targetPlan = 'pro', 
  featureBlocked,
  reason 
}: UpgradeModalProps) => {
  const subscription = useStore(subscriptionStore);
  const permissions = usePermissions();
  const [selectedInterval, setSelectedInterval] = useState<BillingInterval>('monthly');
  const [isUpgrading, setIsUpgrading] = useState(false);

  const currentFeatures = PLAN_FEATURES[subscription.planType];
  const targetFeatures = PLAN_FEATURES[targetPlan];
  const targetPricing = PLAN_PRICING[targetPlan];

  const handleUpgrade = async () => {
    setIsUpgrading(true);
    try {
      // In a real app, this would involve Stripe API calls
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
      changePlan(targetPlan, selectedInterval);
      toast.success(`Successfully upgraded to ${targetPlan.charAt(0).toUpperCase() + targetPlan.slice(1)} plan!`);
      onClose();
    } catch (error) {
      toast.error('Failed to upgrade. Please try again.');
    } finally {
      setIsUpgrading(false);
    }
  };

  const getUpgradeFeatures = () => {
    const features: string[] = [];
    
    // Compare features
    Object.entries(targetFeatures.features).forEach(([key, value]) => {
      if (value && !currentFeatures.features[key as keyof typeof currentFeatures.features]) {
        features.push(formatFeatureName(key));
      }
    });

    // Compare limits
    Object.entries(targetFeatures.limits).forEach(([key, value]) => {
      const currentValue = currentFeatures.limits[key as keyof typeof currentFeatures.limits];
      if (value > currentValue || value === -1) {
        features.push(formatLimitUpgrade(key, currentValue, value));
      }
    });

    // Compare AI models
    Object.entries(targetFeatures.aiModels).forEach(([key, value]) => {
      if (value && !currentFeatures.aiModels[key as keyof typeof currentFeatures.aiModels]) {
        features.push(formatAIModelName(key));
      }
    });

    return features;
  };

  const formatFeatureName = (feature: string): string => {
    const featureNames: Record<string, string> = {
      codeGeneration: 'Advanced Code Generation',
      imageGeneration: 'AI Image Generation',
      fileAnalysis: 'Enhanced File Analysis',
      realTimePreview: 'Real-time Preview',
      versionControl: 'Version Control Integration',
      cloudSync: 'Cloud Synchronization',
      customBranding: 'Custom Branding',
      prioritySupport: 'Priority Support',
      analyticsAndInsights: 'Analytics & Insights',
      advancedSecurity: 'Advanced Security Features',
      ssoIntegration: 'SSO Integration',
      apiAccess: 'API Access',
      webhooks: 'Webhooks',
      customIntegrations: 'Custom Integrations',
    };
    return featureNames[feature] || feature;
  };

  const formatLimitUpgrade = (limit: string, current: number, target: number): string => {
    const limitNames: Record<string, string> = {
      monthlyCredits: 'Monthly Credits',
      projectsCount: 'Projects',
      fileUploadSize: 'File Upload Size',
      storageSize: 'Storage',
      teamMembers: 'Team Members',
      apiCalls: 'API Calls',
    };
    
    const name = limitNames[limit] || limit;
    if (target === -1) {
      return `Unlimited ${name}`;
    }
    
    const formatValue = (value: number, limit: string) => {
      if (limit === 'storageSize') return `${value}GB`;
      if (limit === 'fileUploadSize') return `${value}MB`;
      return value.toString();
    };
    
    return `${formatValue(target, limit)} ${name} (from ${formatValue(current, limit)})`;
  };

  const formatAIModelName = (model: string): string => {
    const modelNames: Record<string, string> = {
      basic: 'Basic AI Models',
      advanced: 'Advanced AI Models (GPT-4, Claude-3 Sonnet)',
      premium: 'Premium AI Models (GPT-4 Turbo, Claude-3 Opus)',
      customModels: 'Custom Fine-tuned Models',
    };
    return modelNames[model] || model;
  };

  const upgradeFeatures = getUpgradeFeatures();

  return (
    <RadixDialog.Root open={open}>
      <RadixDialog.Portal>
        <div className="fixed inset-0 flex items-center justify-center z-[200]">
          <RadixDialog.Overlay asChild>
            <motion.div
              className="absolute inset-0 bg-black/70 dark:bg-black/80 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            />
          </RadixDialog.Overlay>

          <RadixDialog.Content
            aria-describedby={undefined}
            onEscapeKeyDown={onClose}
            onPointerDownOutside={onClose}
            className="relative z-[201]"
          >
            <motion.div
              className="w-[600px] max-h-[90vh] bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2 }}
            >
              {/* Header */}
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                      Upgrade to {targetPlan.charAt(0).toUpperCase() + targetPlan.slice(1)}
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {featureBlocked 
                        ? `Unlock ${featureBlocked} and more premium features`
                        : 'Unlock powerful features and higher limits'
                      }
                    </p>
                  </div>
                  <button
                    onClick={onClose}
                    className="w-8 h-8 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className="i-ph:x w-4 h-4 text-gray-500 dark:text-gray-400" />
                  </button>
                </div>
              </div>

              <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                {/* Blocked Feature Alert */}
                {featureBlocked && reason && (
                  <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800/50">
                    <div className="flex items-start gap-3">
                      <div className="i-ph:lock w-5 h-5 text-amber-500 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-amber-800 dark:text-amber-300">Feature Locked</h4>
                        <p className="text-sm text-amber-700 dark:text-amber-400 mt-1">{reason}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Pricing */}
                <div className="mb-6">
                  <div className="flex items-center justify-center gap-4 mb-4">
                    <span className={classNames(
                      'text-sm font-medium',
                      selectedInterval === 'monthly' ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'
                    )}>
                      Monthly
                    </span>
                    <button
                      onClick={() => setSelectedInterval(selectedInterval === 'monthly' ? 'yearly' : 'monthly')}
                      className="relative inline-flex h-6 w-11 items-center rounded-full bg-gray-200 dark:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                    >
                      <span
                        className={classNames(
                          'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                          selectedInterval === 'yearly' ? 'translate-x-6' : 'translate-x-1'
                        )}
                      />
                    </button>
                    <span className={classNames(
                      'text-sm font-medium',
                      selectedInterval === 'yearly' ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'
                    )}>
                      Yearly
                      <span className="ml-1 px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full text-xs font-semibold">
                        Save 17%
                      </span>
                    </span>
                  </div>

                  <div className="text-center">
                    <div className="text-4xl font-bold text-gray-900 dark:text-white">
                      ${selectedInterval === 'yearly' ? '17' : '20'}
                      <span className="text-lg font-normal text-gray-500 dark:text-gray-400">/month</span>
                    </div>
                    {selectedInterval === 'yearly' && (
                      <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                        Billed $200 annually (2 months free!)
                      </p>
                    )}
                  </div>
                </div>

                {/* What You'll Get */}
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">What you'll get:</h3>
                  <div className="space-y-3">
                    {upgradeFeatures.slice(0, 8).map((feature, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div className="w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                          <div className="i-ph:check w-3 h-3 text-green-600 dark:text-green-400" />
                        </div>
                        <span className="text-sm text-gray-700 dark:text-gray-300">{feature}</span>
                      </div>
                    ))}
                    {upgradeFeatures.length > 8 && (
                      <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                        <div className="w-5 h-5" />
                        <span>And {upgradeFeatures.length - 8} more features...</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Trial Information */}
                {targetPlan === 'pro' && (
                  <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800/50">
                    <div className="flex items-center gap-3">
                      <div className="i-ph:gift w-5 h-5 text-blue-500" />
                      <div>
                        <h4 className="font-medium text-blue-800 dark:text-blue-300">14-Day Free Trial</h4>
                        <p className="text-sm text-blue-700 dark:text-blue-400">
                          Try Pro free for 14 days. Cancel anytime.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={onClose}
                    className="flex-1 px-4 py-3 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors font-medium"
                  >
                    Maybe Later
                  </button>
                  <button
                    onClick={handleUpgrade}
                    disabled={isUpgrading}
                    className={classNames(
                      'flex-1 px-4 py-3 rounded-lg font-medium transition-colors',
                      'bg-gradient-to-r from-purple-500 to-blue-500 text-white',
                      'hover:from-purple-600 hover:to-blue-600',
                      'disabled:opacity-50 disabled:cursor-not-allowed',
                      'flex items-center justify-center gap-2'
                    )}
                  >
                    {isUpgrading ? (
                      <>
                        <div className="i-ph:spinner-gap w-4 h-4 animate-spin" />
                        Upgrading...
                      </>
                    ) : (
                      <>
                        <div className="i-ph:crown w-4 h-4" />
                        {targetPlan === 'pro' ? 'Start Free Trial' : 'Upgrade Now'}
                      </>
                    )}
                  </button>
                </div>

                {/* Fine Print */}
                <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-4">
                  {targetPlan === 'pro' 
                    ? 'Free trial for 14 days, then $20/month. Cancel anytime.'
                    : 'Billing starts immediately. Cancel anytime from your account settings.'
                  }
                </p>
              </div>
            </motion.div>
          </RadixDialog.Content>
        </div>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
};