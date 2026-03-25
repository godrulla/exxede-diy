import { atom, map } from 'nanostores';

// Subscription Plan Types
export type PlanType = 'free' | 'pro' | 'enterprise';

export type BillingInterval = 'monthly' | 'yearly';

export type SubscriptionStatus = 
  | 'active' 
  | 'trialing' 
  | 'past_due' 
  | 'canceled' 
  | 'unpaid' 
  | 'incomplete' 
  | 'incomplete_expired';

// Feature Definitions
export interface PlanFeatures {
  // AI & Model Access
  aiModels: {
    basic: boolean; // GPT-3.5, Claude-3 Haiku
    advanced: boolean; // GPT-4, Claude-3 Sonnet
    premium: boolean; // GPT-4 Turbo, Claude-3 Opus
    customModels: boolean; // Custom fine-tuned models
  };
  
  // Usage Limits
  limits: {
    monthlyCredits: number; // AI generation credits
    projectsCount: number; // Max simultaneous projects
    fileUploadSize: number; // Max file size in MB
    storageSize: number; // Total storage in GB
    teamMembers: number; // Max team members
    apiCalls: number; // API calls per month
  };
  
  // Features
  features: {
    codeGeneration: boolean;
    imageGeneration: boolean;
    fileAnalysis: boolean;
    realTimePreview: boolean;
    versionControl: boolean;
    cloudSync: boolean;
    customBranding: boolean;
    prioritySupport: boolean;
    analyticsAndInsights: boolean;
    advancedSecurity: boolean;
    ssoIntegration: boolean;
    apiAccess: boolean;
    webhooks: boolean;
    customIntegrations: boolean;
  };
  
  // Support & SLA
  support: {
    level: 'community' | 'standard' | 'priority' | 'dedicated';
    responseTime: string; // e.g., "24-48 hours", "4-8 hours", "1-2 hours"
    channels: ('email' | 'chat' | 'phone' | 'slack')[];
    sla: number; // uptime percentage (99.9, 99.95, 99.99)
  };
}

// Plan Definitions
export const PLAN_FEATURES: Record<PlanType, PlanFeatures> = {
  free: {
    aiModels: {
      basic: true,
      advanced: false,
      premium: false,
      customModels: false,
    },
    limits: {
      monthlyCredits: 100,
      projectsCount: 3,
      fileUploadSize: 10, // 10MB
      storageSize: 1, // 1GB
      teamMembers: 1,
      apiCalls: 1000,
    },
    features: {
      codeGeneration: true,
      imageGeneration: false,
      fileAnalysis: true,
      realTimePreview: true,
      versionControl: false,
      cloudSync: false,
      customBranding: false,
      prioritySupport: false,
      analyticsAndInsights: false,
      advancedSecurity: false,
      ssoIntegration: false,
      apiAccess: false,
      webhooks: false,
      customIntegrations: false,
    },
    support: {
      level: 'community',
      responseTime: 'Community forums',
      channels: ['email'],
      sla: 99.0,
    },
  },
  
  pro: {
    aiModels: {
      basic: true,
      advanced: true,
      premium: false,
      customModels: false,
    },
    limits: {
      monthlyCredits: 2000,
      projectsCount: 25,
      fileUploadSize: 100, // 100MB
      storageSize: 50, // 50GB
      teamMembers: 5,
      apiCalls: 50000,
    },
    features: {
      codeGeneration: true,
      imageGeneration: true,
      fileAnalysis: true,
      realTimePreview: true,
      versionControl: true,
      cloudSync: true,
      customBranding: false,
      prioritySupport: true,
      analyticsAndInsights: true,
      advancedSecurity: true,
      ssoIntegration: false,
      apiAccess: true,
      webhooks: false,
      customIntegrations: false,
    },
    support: {
      level: 'priority',
      responseTime: '4-8 hours',
      channels: ['email', 'chat'],
      sla: 99.9,
    },
  },
  
  enterprise: {
    aiModels: {
      basic: true,
      advanced: true,
      premium: true,
      customModels: true,
    },
    limits: {
      monthlyCredits: -1, // Unlimited
      projectsCount: -1, // Unlimited
      fileUploadSize: 1000, // 1GB
      storageSize: -1, // Unlimited
      teamMembers: -1, // Unlimited
      apiCalls: -1, // Unlimited
    },
    features: {
      codeGeneration: true,
      imageGeneration: true,
      fileAnalysis: true,
      realTimePreview: true,
      versionControl: true,
      cloudSync: true,
      customBranding: true,
      prioritySupport: true,
      analyticsAndInsights: true,
      advancedSecurity: true,
      ssoIntegration: true,
      apiAccess: true,
      webhooks: true,
      customIntegrations: true,
    },
    support: {
      level: 'dedicated',
      responseTime: '1-2 hours',
      channels: ['email', 'chat', 'phone', 'slack'],
      sla: 99.99,
    },
  },
};

// Pricing Information
export interface PlanPricing {
  monthly: number; // Price in cents
  yearly: number; // Price in cents (with discount)
  currency: string;
  trialDays?: number;
}

export const PLAN_PRICING: Record<PlanType, PlanPricing> = {
  free: {
    monthly: 0,
    yearly: 0,
    currency: 'USD',
  },
  pro: {
    monthly: 2000, // $20.00
    yearly: 20000, // $200.00 (2 months free)
    currency: 'USD',
    trialDays: 14,
  },
  enterprise: {
    monthly: 0, // Custom pricing
    yearly: 0, // Custom pricing
    currency: 'USD',
  },
};

// Usage Tracking
export interface UsageData {
  period: string; // ISO date string for billing period start
  credits: {
    used: number;
    limit: number;
    breakdown: {
      codeGeneration: number;
      imageGeneration: number;
      fileAnalysis: number;
      apiCalls: number;
    };
  };
  projects: {
    count: number;
    limit: number;
  };
  storage: {
    used: number; // in MB
    limit: number; // in MB
  };
  apiCalls: {
    used: number;
    limit: number;
    breakdown: {
      chat: number;
      completion: number;
      image: number;
      analysis: number;
    };
  };
  lastUpdated: Date;
}

// Subscription Information
export interface Subscription {
  id: string;
  userId: string;
  planType: PlanType;
  status: SubscriptionStatus;
  billingInterval: BillingInterval;
  
  // Stripe Information
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  stripePriceId?: string;
  
  // Billing Dates
  createdAt: Date;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  trialStart?: Date;
  trialEnd?: Date;
  canceledAt?: Date;
  
  // Usage Tracking
  usage: UsageData;
  
  // Enterprise-specific
  customFeatures?: string[];
  contractEndDate?: Date;
  seats?: number;
}

// Billing History
export interface Invoice {
  id: string;
  subscriptionId: string;
  stripeInvoiceId?: string;
  amount: number; // in cents
  currency: string;
  status: 'draft' | 'open' | 'paid' | 'uncollectible' | 'void';
  periodStart: Date;
  periodEnd: Date;
  paidAt?: Date;
  dueDate: Date;
  invoiceUrl?: string;
  invoicePdf?: string;
  description: string;
  lineItems: {
    description: string;
    amount: number;
    quantity: number;
  }[];
}

// Default subscription for new users
const getDefaultSubscription = (): Subscription => {
  const now = new Date();
  const periodEnd = new Date();
  periodEnd.setMonth(periodEnd.getMonth() + 1);
  
  // For development, default to pro plan to enable access to all features
  const isDevelopment = typeof window !== 'undefined' && 
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  
  return {
    id: crypto.randomUUID(),
    userId: '',
    planType: isDevelopment ? 'pro' : 'free',
    status: 'active',
    billingInterval: 'monthly',
    createdAt: now,
    currentPeriodStart: now,
    currentPeriodEnd: periodEnd,
    usage: {
      period: now.toISOString(),
      credits: {
        used: 0,
        limit: isDevelopment ? PLAN_FEATURES.pro.limits.monthlyCredits : PLAN_FEATURES.free.limits.monthlyCredits,
        breakdown: {
          codeGeneration: 0,
          imageGeneration: 0,
          fileAnalysis: 0,
          apiCalls: 0,
        },
      },
      projects: {
        count: 0,
        limit: isDevelopment ? PLAN_FEATURES.pro.limits.projectsCount : PLAN_FEATURES.free.limits.projectsCount,
      },
      storage: {
        used: 0,
        limit: (isDevelopment ? PLAN_FEATURES.pro.limits.storageSize : PLAN_FEATURES.free.limits.storageSize) * 1024, // Convert GB to MB
      },
      apiCalls: {
        used: 0,
        limit: isDevelopment ? PLAN_FEATURES.pro.limits.apiCalls : PLAN_FEATURES.free.limits.apiCalls,
        breakdown: {
          chat: 0,
          completion: 0,
          image: 0,
          analysis: 0,
        },
      },
      lastUpdated: now,
    },
  };
};

// Initialize subscription store
const getInitialSubscription = (): Subscription => {
  if (typeof window === 'undefined') {
    return getDefaultSubscription();
  }
  
  try {
    const stored = localStorage.getItem('exxede_subscription');
    if (stored) {
      const parsed = JSON.parse(stored);
      // Convert date strings back to Date objects
      return {
        ...parsed,
        createdAt: new Date(parsed.createdAt),
        currentPeriodStart: new Date(parsed.currentPeriodStart),
        currentPeriodEnd: new Date(parsed.currentPeriodEnd),
        trialStart: parsed.trialStart ? new Date(parsed.trialStart) : undefined,
        trialEnd: parsed.trialEnd ? new Date(parsed.trialEnd) : undefined,
        canceledAt: parsed.canceledAt ? new Date(parsed.canceledAt) : undefined,
        contractEndDate: parsed.contractEndDate ? new Date(parsed.contractEndDate) : undefined,
        usage: {
          ...parsed.usage,
          lastUpdated: new Date(parsed.usage.lastUpdated),
        },
      };
    }
  } catch (error) {
    console.error('Error loading subscription data:', error);
  }
  
  return getDefaultSubscription();
};

// Stores
export const subscriptionStore = atom<Subscription>(getInitialSubscription());
export const invoicesStore = map<Invoice[]>([]);

// Helper Functions
export const updateSubscription = (updates: Partial<Subscription>) => {
  const current = subscriptionStore.get();
  const updated = { ...current, ...updates };
  subscriptionStore.set(updated);
  
  // Persist to localStorage
  if (typeof window !== 'undefined') {
    localStorage.setItem('exxede_subscription', JSON.stringify(updated));
  }
};

export const updateUsage = (usageUpdates: Partial<UsageData>) => {
  const current = subscriptionStore.get();
  const updatedUsage = {
    ...current.usage,
    ...usageUpdates,
    lastUpdated: new Date(),
  };
  
  updateSubscription({ usage: updatedUsage });
};

export const addUsage = (type: keyof UsageData['credits']['breakdown'], amount: number) => {
  const current = subscriptionStore.get();
  const updatedBreakdown = {
    ...current.usage.credits.breakdown,
    [type]: current.usage.credits.breakdown[type] + amount,
  };
  
  updateUsage({
    credits: {
      ...current.usage.credits,
      used: current.usage.credits.used + amount,
      breakdown: updatedBreakdown,
    },
  });
};

export const resetUsage = () => {
  const current = subscriptionStore.get();
  const planFeatures = PLAN_FEATURES[current.planType];
  
  updateUsage({
    period: new Date().toISOString(),
    credits: {
      used: 0,
      limit: planFeatures.limits.monthlyCredits,
      breakdown: {
        codeGeneration: 0,
        imageGeneration: 0,
        fileAnalysis: 0,
        apiCalls: 0,
      },
    },
    apiCalls: {
      used: 0,
      limit: planFeatures.limits.apiCalls,
      breakdown: {
        chat: 0,
        completion: 0,
        image: 0,
        analysis: 0,
      },
    },
  });
};

export const changePlan = (newPlan: PlanType, billingInterval: BillingInterval = 'monthly') => {
  const current = subscriptionStore.get();
  const planFeatures = PLAN_FEATURES[newPlan];
  const now = new Date();
  
  // Update subscription
  updateSubscription({
    planType: newPlan,
    billingInterval,
    currentPeriodStart: now,
    currentPeriodEnd: new Date(now.getTime() + (billingInterval === 'yearly' ? 365 : 30) * 24 * 60 * 60 * 1000),
    usage: {
      ...current.usage,
      credits: {
        ...current.usage.credits,
        limit: planFeatures.limits.monthlyCredits,
      },
      projects: {
        ...current.usage.projects,
        limit: planFeatures.limits.projectsCount,
      },
      storage: {
        ...current.usage.storage,
        limit: planFeatures.limits.storageSize * 1024,
      },
      apiCalls: {
        ...current.usage.apiCalls,
        limit: planFeatures.limits.apiCalls,
      },
    },
  });
};

export const addInvoice = (invoice: Invoice) => {
  const current = invoicesStore.get();
  invoicesStore.set([invoice, ...current]);
};

export const getSubscriptionSummary = () => {
  const subscription = subscriptionStore.get();
  const features = PLAN_FEATURES[subscription.planType];
  const pricing = PLAN_PRICING[subscription.planType];
  
  return {
    subscription,
    features,
    pricing,
    isTrialing: subscription.status === 'trialing',
    isActive: ['active', 'trialing'].includes(subscription.status),
    daysUntilRenewal: Math.ceil((subscription.currentPeriodEnd.getTime() - Date.now()) / (1000 * 60 * 60 * 24)),
    usagePercentages: {
      credits: subscription.usage.credits.limit > 0 ? (subscription.usage.credits.used / subscription.usage.credits.limit) * 100 : 0,
      storage: subscription.usage.storage.limit > 0 ? (subscription.usage.storage.used / subscription.usage.storage.limit) * 100 : 0,
      apiCalls: subscription.usage.apiCalls.limit > 0 ? (subscription.usage.apiCalls.used / subscription.usage.apiCalls.limit) * 100 : 0,
    },
  };
};

// Feature access helpers
export const hasFeature = (feature: keyof PlanFeatures['features']): boolean => {
  const subscription = subscriptionStore.get();
  const features = PLAN_FEATURES[subscription.planType];
  return features.features[feature];
};

export const hasAIModel = (model: keyof PlanFeatures['aiModels']): boolean => {
  const subscription = subscriptionStore.get();
  const features = PLAN_FEATURES[subscription.planType];
  return features.aiModels[model];
};

export const checkLimit = (limit: keyof PlanFeatures['limits']): { canUse: boolean; used: number; limit: number } => {
  const subscription = subscriptionStore.get();
  const features = PLAN_FEATURES[subscription.planType];
  const limitValue = features.limits[limit];
  
  // For unlimited plans (-1), always allow
  if (limitValue === -1) {
    return { canUse: true, used: 0, limit: -1 };
  }
  
  let used = 0;
  switch (limit) {
    case 'monthlyCredits':
      used = subscription.usage.credits.used;
      break;
    case 'projectsCount':
      used = subscription.usage.projects.count;
      break;
    case 'apiCalls':
      used = subscription.usage.apiCalls.used;
      break;
    default:
      used = 0;
  }
  
  return {
    canUse: used < limitValue,
    used,
    limit: limitValue,
  };
};

export type { Subscription, Invoice, UsageData, PlanFeatures, PlanPricing };