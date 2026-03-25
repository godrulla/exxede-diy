import { 
  hasFeature, 
  hasAIModel, 
  checkLimit, 
  subscriptionStore, 
  PLAN_FEATURES, 
  type PlanType 
} from '~/lib/stores/subscription';
import { isAdmin, isAuthenticated } from '~/lib/stores/auth';

// Permission checking utilities
export class PermissionManager {
  static getCurrentPlan(): PlanType {
    return subscriptionStore.get().planType;
  }

  static isFeatureAllowed(feature: keyof typeof PLAN_FEATURES.free.features): boolean {
    return hasFeature(feature);
  }

  static isAIModelAllowed(model: keyof typeof PLAN_FEATURES.free.aiModels): boolean {
    return hasAIModel(model);
  }

  static checkUsageLimit(limit: keyof typeof PLAN_FEATURES.free.limits) {
    return checkLimit(limit);
  }

  static canCreateProject(): { allowed: boolean; reason?: string } {
    const projectLimit = this.checkUsageLimit('projectsCount');
    
    if (projectLimit.limit === -1) {
      return { allowed: true };
    }
    
    if (!projectLimit.canUse) {
      return { 
        allowed: false, 
        reason: `You've reached your project limit (${projectLimit.limit}). Upgrade to create more projects.` 
      };
    }
    
    return { allowed: true };
  }

  static canUploadFile(fileSize: number): { allowed: boolean; reason?: string } {
    const plan = this.getCurrentPlan();
    const maxSize = PLAN_FEATURES[plan].limits.fileUploadSize;
    const fileSizeMB = fileSize / (1024 * 1024);
    
    if (fileSizeMB > maxSize) {
      return { 
        allowed: false, 
        reason: `File size (${fileSizeMB.toFixed(1)}MB) exceeds your plan limit (${maxSize}MB). Upgrade for larger file uploads.` 
      };
    }
    
    return { allowed: true };
  }

  static canUseAI(creditsCost: number = 1): { allowed: boolean; reason?: string; remaining?: number } {
    const creditLimit = this.checkUsageLimit('monthlyCredits');
    
    // Unlimited plan
    if (creditLimit.limit === -1) {
      return { allowed: true, remaining: -1 };
    }
    
    // Check if enough credits remaining
    const remaining = creditLimit.limit - creditLimit.used;
    
    if (remaining < creditsCost) {
      return { 
        allowed: false, 
        reason: `Not enough credits remaining (${remaining}/${creditLimit.limit}). Upgrade for more credits.`,
        remaining 
      };
    }
    
    return { allowed: true, remaining };
  }

  static canAccessFeature(feature: keyof typeof PLAN_FEATURES.free.features): { allowed: boolean; reason?: string } {
    const hasAccess = this.isFeatureAllowed(feature);
    
    if (!hasAccess) {
      const plan = this.getCurrentPlan();
      let requiredPlan = 'Pro';
      
      // Check which plan has this feature
      if (PLAN_FEATURES.pro.features[feature]) {
        requiredPlan = 'Pro';
      } else if (PLAN_FEATURES.enterprise.features[feature]) {
        requiredPlan = 'Enterprise';
      }
      
      return { 
        allowed: false, 
        reason: `This feature requires a ${requiredPlan} plan. Upgrade to access ${feature}.` 
      };
    }
    
    return { allowed: true };
  }

  static getUpgradeReason(targetPlan: PlanType): string[] {
    const currentPlan = this.getCurrentPlan();
    const currentFeatures = PLAN_FEATURES[currentPlan];
    const targetFeatures = PLAN_FEATURES[targetPlan];
    const benefits: string[] = [];

    // Compare features
    Object.entries(targetFeatures.features).forEach(([key, value]) => {
      if (value && !currentFeatures.features[key as keyof typeof currentFeatures.features]) {
        benefits.push(formatFeatureName(key));
      }
    });

    // Compare limits
    Object.entries(targetFeatures.limits).forEach(([key, value]) => {
      const currentValue = currentFeatures.limits[key as keyof typeof currentFeatures.limits];
      if (value > currentValue || value === -1) {
        benefits.push(formatLimitName(key, value));
      }
    });

    // Compare AI models
    Object.entries(targetFeatures.aiModels).forEach(([key, value]) => {
      if (value && !currentFeatures.aiModels[key as keyof typeof currentFeatures.aiModels]) {
        benefits.push(formatAIModelName(key));
      }
    });

    return benefits;
  }

  static canAccessAdminDashboard(): { allowed: boolean; reason?: string } {
    if (!isAuthenticated()) {
      return { 
        allowed: false, 
        reason: 'Authentication required to access admin dashboard' 
      };
    }

    if (!isAdmin()) {
      return { 
        allowed: false, 
        reason: 'Admin privileges required to access this dashboard' 
      };
    }

    return { allowed: true };
  }
}

// React hook for permissions
export function usePermissions() {
  return {
    isFeatureAllowed: PermissionManager.isFeatureAllowed,
    isAIModelAllowed: PermissionManager.isAIModelAllowed,
    checkUsageLimit: PermissionManager.checkUsageLimit,
    canCreateProject: PermissionManager.canCreateProject,
    canUploadFile: PermissionManager.canUploadFile,
    canUseAI: PermissionManager.canUseAI,
    canAccessFeature: PermissionManager.canAccessFeature,
    getCurrentPlan: PermissionManager.getCurrentPlan,
    getUpgradeReason: PermissionManager.getUpgradeReason,
    canAccessAdminDashboard: PermissionManager.canAccessAdminDashboard,
  };
}

// Feature gate component
interface FeatureGateProps {
  feature: keyof typeof PLAN_FEATURES.free.features;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  showUpgrade?: boolean;
  upgradeComponent?: React.ReactNode;
}

export function FeatureGate({ feature, children, fallback, showUpgrade = true, upgradeComponent }: FeatureGateProps) {
  const { allowed, reason } = PermissionManager.canAccessFeature(feature);
  
  if (allowed) {
    return <>{children}</>;
  }
  
  if (fallback) {
    return <>{fallback}</>;
  }
  
  if (upgradeComponent) {
    return <>{upgradeComponent}</>;
  }
  
  if (showUpgrade) {
    // Import here to avoid circular dependencies
    const FeatureBlockedCard = require('~/components/@settings/shared/FeatureBlockedCard').FeatureBlockedCard;
    return (
      <FeatureBlockedCard
        feature={formatFeatureName(feature)}
        description={reason || `This feature requires a higher plan.`}
        size="sm"
      />
    );
  }
  
  return null;
}

// Usage limit component
interface UsageLimitProps {
  limit: keyof typeof PLAN_FEATURES.free.limits;
  children: React.ReactNode;
  showWarningAt?: number; // Percentage to show warning (default 80%)
}

export function UsageLimit({ limit, children, showWarningAt = 80 }: UsageLimitProps) {
  const { canUse, used, limit: maxLimit } = PermissionManager.checkUsageLimit(limit);
  
  if (!canUse) {
    return (
      <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800/50">
        <div className="flex items-center gap-3">
          <div className="i-ph:warning w-5 h-5 text-red-500" />
          <div>
            <h4 className="font-medium text-gray-900 dark:text-white">Limit Reached</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              You've used {used} of {maxLimit} {formatLimitName(limit)}. Upgrade for higher limits.
            </p>
          </div>
          <button className="ml-auto px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors">
            Upgrade
          </button>
        </div>
      </div>
    );
  }
  
  const percentage = maxLimit > 0 ? (used / maxLimit) * 100 : 0;
  
  if (percentage >= showWarningAt) {
    return (
      <div className="space-y-3">
        <div className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800/50">
          <div className="flex items-center gap-2">
            <div className="i-ph:warning-triangle w-4 h-4 text-amber-500" />
            <p className="text-sm text-amber-700 dark:text-amber-400">
              {percentage.toFixed(0)}% of your {formatLimitName(limit)} used ({used}/{maxLimit})
            </p>
          </div>
        </div>
        {children}
      </div>
    );
  }
  
  return <>{children}</>;
}

// Utility functions for formatting
function formatFeatureName(feature: string): string {
  const featureNames: Record<string, string> = {
    codeGeneration: 'Code Generation',
    imageGeneration: 'Image Generation',
    fileAnalysis: 'File Analysis',
    realTimePreview: 'Real-time Preview',
    versionControl: 'Version Control',
    cloudSync: 'Cloud Sync',
    customBranding: 'Custom Branding',
    prioritySupport: 'Priority Support',
    analyticsAndInsights: 'Analytics & Insights',
    advancedSecurity: 'Advanced Security',
    ssoIntegration: 'SSO Integration',
    apiAccess: 'API Access',
    webhooks: 'Webhooks',
    customIntegrations: 'Custom Integrations',
  };
  
  return featureNames[feature] || feature;
}

function formatLimitName(limit: string, value?: number): string {
  const limitNames: Record<string, string> = {
    monthlyCredits: 'monthly credits',
    projectsCount: 'projects',
    fileUploadSize: 'file upload size (MB)',
    storageSize: 'storage (GB)',
    teamMembers: 'team members',
    apiCalls: 'API calls',
  };
  
  const name = limitNames[limit] || limit;
  
  if (value !== undefined) {
    if (value === -1) {
      return `Unlimited ${name}`;
    }
    return `${value} ${name}`;
  }
  
  return name;
}

function formatAIModelName(model: string): string {
  const modelNames: Record<string, string> = {
    basic: 'Basic AI Models (GPT-3.5, Claude-3 Haiku)',
    advanced: 'Advanced AI Models (GPT-4, Claude-3 Sonnet)',
    premium: 'Premium AI Models (GPT-4 Turbo, Claude-3 Opus)',
    customModels: 'Custom Fine-tuned Models',
  };
  
  return modelNames[model] || model;
}

export default PermissionManager;