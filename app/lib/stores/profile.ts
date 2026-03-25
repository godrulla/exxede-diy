import { atom } from 'nanostores';
import { subscriptionStore, type Subscription } from './subscription';

interface Profile {
  username: string;
  bio: string;
  avatar: string;
  email?: string;
  phone?: string;
  location?: string;
  website?: string;
  company?: string;
  jobTitle?: string;
  preferences: {
    notifications: boolean;
    theme: 'light' | 'dark' | 'system';
    language: string;
    timezone: string;
    privacy: {
      showEmail: boolean;
      showPhone: boolean;
      showLocation: boolean;
    };
  };
  social?: {
    twitter?: string;
    github?: string;
    linkedin?: string;
  };
  subscription?: {
    id: string;
    planType: 'free' | 'pro' | 'enterprise';
    status: string;
    trialEndsAt?: Date;
    nextBillingDate?: Date;
  };
}

// Initialize with stored profile or defaults
const storedProfile = typeof window !== 'undefined' ? (
  // Try new key first, then fallback to old key for migration
  localStorage.getItem('exxede_profile') || localStorage.getItem('bolt_profile')
) : null;
const initialProfile: Profile = storedProfile
  ? { ...JSON.parse(storedProfile), 
      preferences: {
        notifications: true,
        theme: 'system',
        language: 'en',
        timezone: 'UTC',
        privacy: {
          showEmail: false,
          showPhone: false,
          showLocation: false,
        },
        ...JSON.parse(storedProfile).preferences
      }
    }
  : {
      username: '',
      bio: '',
      avatar: '',
      email: '',
      phone: '',
      location: '',
      website: '',
      company: '',
      jobTitle: '',
      preferences: {
        notifications: true,
        theme: 'system',
        language: 'en',
        timezone: 'UTC',
        privacy: {
          showEmail: false,
          showPhone: false,
          showLocation: false,
        },
      },
      social: {
        twitter: '',
        github: '',
        linkedin: '',
      },
    };

export const profileStore = atom<Profile>(initialProfile);

export const updateProfile = (updates: Partial<Profile>) => {
  profileStore.set({ ...profileStore.get(), ...updates });

  // Persist to localStorage with new key
  if (typeof window !== 'undefined') {
    localStorage.setItem('exxede_profile', JSON.stringify(profileStore.get()));
    // Clean up old key
    localStorage.removeItem('bolt_profile');
  }
};

export const clearProfile = () => {
  const defaultProfile: Profile = {
    username: '',
    bio: '',
    avatar: '',
    email: '',
    phone: '',
    location: '',
    website: '',
    company: '',
    jobTitle: '',
    preferences: {
      notifications: true,
      theme: 'system',
      language: 'en',
      timezone: 'UTC',
      privacy: {
        showEmail: false,
        showPhone: false,
        showLocation: false,
      },
    },
    social: {
      twitter: '',
      github: '',
      linkedin: '',
    },
  };
  profileStore.set(defaultProfile);

  // Clear from localStorage
  if (typeof window !== 'undefined') {
    localStorage.removeItem('exxede_profile');
    localStorage.removeItem('bolt_profile'); // Also clear old key
  }
};

// Sync subscription data with profile
export const syncSubscriptionToProfile = () => {
  const subscription = subscriptionStore.get();
  const profile = profileStore.get();
  
  const subscriptionSummary = {
    id: subscription.id,
    planType: subscription.planType,
    status: subscription.status,
    trialEndsAt: subscription.trialEnd,
    nextBillingDate: subscription.currentPeriodEnd,
  };
  
  updateProfile({ subscription: subscriptionSummary });
};

// Subscribe to subscription changes and sync with profile
if (typeof window !== 'undefined') {
  subscriptionStore.subscribe((subscription) => {
    syncSubscriptionToProfile();
  });
}

export type { Profile };
