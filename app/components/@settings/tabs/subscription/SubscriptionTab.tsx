import { useState, useEffect } from 'react';
import { useStore } from '@nanostores/react';
import { motion, AnimatePresence } from 'framer-motion';
import { classNames } from '~/utils/classNames';
import { 
  subscriptionStore, 
  getSubscriptionSummary, 
  PLAN_FEATURES, 
  PLAN_PRICING,
  changePlan,
  type PlanType,
  type BillingInterval 
} from '~/lib/stores/subscription';
import { stripeService, openBillingPortal } from '~/lib/services/stripe';
import { usePermissions } from '~/lib/utils/permissions';
import { toast } from 'react-toastify';

export default function SubscriptionTab() {
  const subscription = useStore(subscriptionStore);
  const permissions = usePermissions();
  const [selectedInterval, setSelectedInterval] = useState<BillingInterval>('monthly');
  const [isChangingPlan, setIsChangingPlan] = useState(false);
  const [summary, setSummary] = useState(getSubscriptionSummary());

  useEffect(() => {
    setSummary(getSubscriptionSummary());
  }, [subscription]);

  const handlePlanChange = async (newPlan: PlanType) => {
    if (newPlan === subscription.planType) return;
    
    setIsChangingPlan(true);
    try {
      if (newPlan === 'free') {
        // Handle downgrade - open billing portal for cancellation
        await openBillingPortal();
      } else {
        // Handle upgrade - create Stripe checkout session
        await stripeService.createCheckoutSession(newPlan, selectedInterval);
      }
    } catch (error) {
      console.error('Plan change error:', error);
      toast.error('Failed to change plan. Please try again.');
    } finally {
      setIsChangingPlan(false);
    }
  };

  const handleManageBilling = async () => {
    try {
      await openBillingPortal();
    } catch (error) {
      toast.error('Failed to open billing portal');
    }
  };

  const formatUsagePercentage = (percentage: number) => {
    return Math.min(Math.round(percentage), 100);
  };

  const getUsageColor = (percentage: number) => {
    if (percentage >= 90) return 'text-red-500';
    if (percentage >= 75) return 'text-amber-500';
    return 'text-green-500';
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 90) return 'bg-red-500';
    if (percentage >= 75) return 'bg-amber-500';
    return 'bg-green-500';
  };

  const getPlanBadgeColor = (plan: PlanType) => {
    switch (plan) {
      case 'free':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
      case 'pro':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300';
      case 'enterprise':
        return 'bg-gradient-to-r from-purple-100 to-blue-100 text-purple-800 dark:from-purple-900/30 dark:to-blue-900/30 dark:text-purple-300';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Current Plan Status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-xl p-6 border border-purple-200 dark:border-purple-800/50"
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center shadow-lg">
              <div className={`i-ph:${subscription.planType === 'enterprise' ? 'crown' : subscription.planType === 'pro' ? 'star' : 'user'} w-8 h-8 text-purple-500`} />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white capitalize">
                  {subscription.planType} Plan
                </h2>
                <span className={classNames(
                  'px-3 py-1 rounded-full text-xs font-semibold',
                  getPlanBadgeColor(subscription.planType)
                )}>
                  {subscription.status === 'trialing' ? 'Trial' : subscription.status.toUpperCase()}
                </span>
              </div>
              <p className="text-gray-600 dark:text-gray-400">
                {subscription.planType === 'free' 
                  ? 'Get started with basic features'
                  : subscription.planType === 'pro'
                  ? 'Advanced features for professionals'
                  : 'Enterprise-grade features for teams'
                }
              </p>
              {subscription.planType !== 'free' && (
                <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                  {summary.isTrialing 
                    ? `Trial ends in ${summary.daysUntilRenewal} days`
                    : `Next billing: ${summary.daysUntilRenewal} days`
                  }
                </p>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {subscription.planType !== 'free' && (
              <button
                onClick={handleManageBilling}
                className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors font-medium flex items-center gap-2"
              >
                <div className="i-ph:gear w-4 h-4" />
                Manage Billing
              </button>
            )}
            
            {subscription.planType === 'free' && (
              <button
                onClick={() => handlePlanChange('pro')}
                disabled={isChangingPlan}
                className="px-6 py-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors font-medium"
              >
                Upgrade Now
              </button>
            )}
          </div>
        </div>
      </motion.div>

      {/* Usage Dashboard */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        {/* Credits Usage */}
        <div className="bg-white dark:bg-gray-800/50 rounded-xl p-6 border border-gray-200 dark:border-gray-700/50">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                <div className="i-ph:lightning w-5 h-5 text-purple-500" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Credits</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">Monthly usage</p>
              </div>
            </div>
            <span className={classNames(
              'text-lg font-bold',
              getUsageColor(summary.usagePercentages.credits)
            )}>
              {formatUsagePercentage(summary.usagePercentages.credits)}%
            </span>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">
                {subscription.usage.credits.used} / {subscription.usage.credits.limit === -1 ? '∞' : subscription.usage.credits.limit}
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div 
                className={classNames(
                  'h-2 rounded-full transition-all duration-300',
                  getProgressColor(summary.usagePercentages.credits)
                )}
                style={{ width: `${Math.min(summary.usagePercentages.credits, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Storage Usage */}
        <div className="bg-white dark:bg-gray-800/50 rounded-xl p-6 border border-gray-200 dark:border-gray-700/50">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <div className="i-ph:database w-5 h-5 text-blue-500" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Storage</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">Files & data</p>
              </div>
            </div>
            <span className={classNames(
              'text-lg font-bold',
              getUsageColor(summary.usagePercentages.storage)
            )}>
              {formatUsagePercentage(summary.usagePercentages.storage)}%
            </span>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">
                {(subscription.usage.storage.used / 1024).toFixed(1)} GB / {subscription.usage.storage.limit === -1 ? '∞' : (subscription.usage.storage.limit / 1024).toFixed(0)} GB
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div 
                className={classNames(
                  'h-2 rounded-full transition-all duration-300',
                  getProgressColor(summary.usagePercentages.storage)
                )}
                style={{ width: `${Math.min(summary.usagePercentages.storage, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Projects Usage */}
        <div className="bg-white dark:bg-gray-800/50 rounded-xl p-6 border border-gray-200 dark:border-gray-700/50">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <div className="i-ph:folder w-5 h-5 text-green-500" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Projects</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">Active projects</p>
              </div>
            </div>
            <span className="text-lg font-bold text-gray-900 dark:text-white">
              {subscription.usage.projects.count} / {subscription.usage.projects.limit === -1 ? '∞' : subscription.usage.projects.limit}
            </span>
          </div>
          
          <div className="space-y-2">
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div 
                className="bg-green-500 h-2 rounded-full transition-all duration-300"
                style={{ 
                  width: `${subscription.usage.projects.limit === -1 ? 30 : Math.min((subscription.usage.projects.count / subscription.usage.projects.limit) * 100, 100)}%` 
                }}
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Plan Comparison */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-6"
      >
        <div className="text-center">
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Choose Your Plan</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Upgrade or downgrade your plan anytime. Changes take effect immediately.
          </p>
          
          {/* Billing Toggle */}
          <div className="flex items-center justify-center gap-4 mb-8">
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
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Free Plan */}
          <div className={classNames(
            'relative rounded-2xl p-6 border-2 transition-all duration-200',
            subscription.planType === 'free' 
              ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20' 
              : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/50 hover:border-purple-300 dark:hover:border-purple-700'
          )}>
            {subscription.planType === 'free' && (
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <span className="px-3 py-1 bg-purple-500 text-white text-sm font-medium rounded-full">
                  Current Plan
                </span>
              </div>
            )}
            
            <div className="text-center mb-6">
              <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Free Forever</h4>
              <div className="text-3xl font-bold text-gray-900 dark:text-white">
                $0
                <span className="text-lg font-normal text-gray-500 dark:text-gray-400">/month</span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                Perfect for getting started
              </p>
            </div>

            <ul className="space-y-3 mb-6">
              <li className="flex items-center gap-2">
                <div className="i-ph:check w-4 h-4 text-green-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">100 monthly credits</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="i-ph:check w-4 h-4 text-green-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Up to 3 projects</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="i-ph:check w-4 h-4 text-green-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Basic AI models</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="i-ph:check w-4 h-4 text-green-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">1GB storage</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="i-ph:check w-4 h-4 text-green-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Community support</span>
              </li>
            </ul>

            <button
              disabled={subscription.planType === 'free' || isChangingPlan}
              onClick={() => handlePlanChange('free')}
              className={classNames(
                'w-full py-3 px-4 rounded-lg font-medium transition-colors',
                subscription.planType === 'free'
                  ? 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-600'
              )}
            >
              {subscription.planType === 'free' ? 'Current Plan' : 'Downgrade'}
            </button>
          </div>

          {/* Pro Plan */}
          <div className={classNames(
            'relative rounded-2xl p-6 border-2 transition-all duration-200',
            subscription.planType === 'pro' 
              ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20' 
              : 'border-purple-300 dark:border-purple-700 bg-white dark:bg-gray-800/50 hover:border-purple-400 dark:hover:border-purple-600'
          )}>
            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
              <span className="px-3 py-1 bg-gradient-to-r from-purple-500 to-blue-500 text-white text-sm font-medium rounded-full">
                {subscription.planType === 'pro' ? 'Current Plan' : 'Most Popular'}
              </span>
            </div>
            
            <div className="text-center mb-6">
              <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Pro</h4>
              <div className="text-3xl font-bold text-gray-900 dark:text-white">
                ${selectedInterval === 'yearly' ? '17' : '20'}
                <span className="text-lg font-normal text-gray-500 dark:text-gray-400">/month</span>
              </div>
              {selectedInterval === 'yearly' && (
                <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                  $200/year (2 months free!)
                </p>
              )}
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                For professional developers
              </p>
            </div>

            <ul className="space-y-3 mb-6">
              <li className="flex items-center gap-2">
                <div className="i-ph:check w-4 h-4 text-green-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">2,000 monthly credits</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="i-ph:check w-4 h-4 text-green-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Up to 25 projects</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="i-ph:check w-4 h-4 text-green-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Advanced AI models</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="i-ph:check w-4 h-4 text-green-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">50GB storage</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="i-ph:check w-4 h-4 text-green-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Priority support</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="i-ph:check w-4 h-4 text-green-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">API access</span>
              </li>
            </ul>

            <button
              disabled={subscription.planType === 'pro' || isChangingPlan}
              onClick={() => handlePlanChange('pro')}
              className={classNames(
                'w-full py-3 px-4 rounded-lg font-medium transition-colors',
                subscription.planType === 'pro'
                  ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-purple-500 to-blue-500 text-white hover:from-purple-600 hover:to-blue-600'
              )}
            >
              {subscription.planType === 'pro' ? 'Current Plan' : 'Upgrade to Pro'}
            </button>
          </div>

          {/* Enterprise Plan */}
          <div className={classNames(
            'relative rounded-2xl p-6 border-2 transition-all duration-200',
            subscription.planType === 'enterprise' 
              ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20' 
              : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/50 hover:border-purple-300 dark:hover:border-purple-700'
          )}>
            {subscription.planType === 'enterprise' && (
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <span className="px-3 py-1 bg-purple-500 text-white text-sm font-medium rounded-full">
                  Current Plan
                </span>
              </div>
            )}
            
            <div className="text-center mb-6">
              <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Enterprise</h4>
              <div className="text-3xl font-bold text-gray-900 dark:text-white">
                Custom
                <span className="text-lg font-normal text-gray-500 dark:text-gray-400">/pricing</span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                For teams and organizations
              </p>
            </div>

            <ul className="space-y-3 mb-6">
              <li className="flex items-center gap-2">
                <div className="i-ph:check w-4 h-4 text-green-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Unlimited credits</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="i-ph:check w-4 h-4 text-green-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Unlimited projects</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="i-ph:check w-4 h-4 text-green-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Premium AI models</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="i-ph:check w-4 h-4 text-green-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Unlimited storage</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="i-ph:check w-4 h-4 text-green-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Dedicated support</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="i-ph:check w-4 h-4 text-green-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Custom integrations</span>
              </li>
            </ul>

            <button
              disabled={subscription.planType === 'enterprise'}
              className={classNames(
                'w-full py-3 px-4 rounded-lg font-medium transition-colors',
                subscription.planType === 'enterprise'
                  ? 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                  : 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-gray-100'
              )}
            >
              {subscription.planType === 'enterprise' ? 'Current Plan' : 'Contact Sales'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}