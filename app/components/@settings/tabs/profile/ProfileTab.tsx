import { useState, useCallback, useEffect } from 'react';
import { useStore } from '@nanostores/react';
import { motion, AnimatePresence } from 'framer-motion';
import { classNames } from '~/utils/classNames';
import { profileStore, updateProfile, type Profile } from '~/lib/stores/profile';
import { authStore, authActions } from '~/lib/stores/auth';
import { themeStore, toggleTheme } from '~/lib/stores/theme';
import { subscriptionStore } from '~/lib/stores/subscription';
import { logActivity } from '~/lib/stores/session';
import { toast } from 'react-toastify';
import { debounce } from '~/utils/debounce';
import { Switch } from '@radix-ui/react-switch';

export default function ProfileTab() {
  const profile = useStore(profileStore);
  const auth = useStore(authStore);
  const theme = useStore(themeStore);
  const subscription = useStore(subscriptionStore);
  const [isUploading, setIsUploading] = useState(false);
  const [activeSection, setActiveSection] = useState<'personal' | 'contact' | 'membership' | 'preferences' | 'privacy' | 'social'>('personal');
  const [completionScore, setCompletionScore] = useState(0);

  // If not authenticated, show authentication required message
  if (!auth.isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <div className="mb-6">
          <div className="i-ph:user-circle w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Authentication Required
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            Please log in to access your profile settings and manage your account information.
          </p>
          <div className="flex gap-3 justify-center">
            <a
              href="/login"
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
            >
              Sign In
            </a>
            <a
              href="/signup"
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-900 dark:text-white rounded-lg font-medium transition-colors"
            >
              Sign Up
            </a>
          </div>
        </div>
      </div>
    );
  }

  // Calculate profile completion score
  useEffect(() => {
    const fields = [
      profile.username,
      profile.bio,
      profile.avatar,
      profile.email,
      profile.location,
      profile.company,
    ];
    const completedFields = fields.filter(field => field && field.length > 0).length;
    setCompletionScore(Math.round((completedFields / fields.length) * 100));
  }, [profile]);

  // Sync authenticated user data with profile store
  useEffect(() => {
    if (auth.isAuthenticated && auth.user) {
      // If user is authenticated, populate profile with auth data if profile is empty
      if (!profile.username) {
        updateProfile({
          username: `${auth.user.firstName} ${auth.user.lastName}`,
          email: auth.user.email || '',
        });
      }
    }
  }, [auth.isAuthenticated, auth.user, profile.username]);

  // Create debounced update functions
  const debouncedUpdate = useCallback(
    debounce((field: keyof Profile, value: string | boolean | object) => {
      updateProfile({ [field]: value });
      if (typeof value === 'string' && value.length > 0) {
        toast.success(`${String(field).charAt(0).toUpperCase() + String(field).slice(1)} updated`);
      }
    }, 1000),
    [],
  );

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) {
      return;
    }

    try {
      setIsUploading(true);

      // Convert the file to base64
      const reader = new FileReader();

      reader.onloadend = () => {
        const base64String = reader.result as string;
        updateProfile({ avatar: base64String });
        logActivity('Profile Picture Updated', 'User uploaded a new profile picture', 'user');
        setIsUploading(false);
        toast.success('Profile picture updated');
      };

      reader.onerror = () => {
        console.error('Error reading file:', reader.error);
        setIsUploading(false);
        toast.error('Failed to update profile picture');
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error uploading avatar:', error);
      setIsUploading(false);
      toast.error('Failed to update profile picture');
    }
  };

  const handleProfileUpdate = (field: keyof Profile, value: any) => {
    // Update the store immediately for UI responsiveness
    updateProfile({ [field]: value });

    // Log the activity
    logActivity('Profile Updated', `Updated ${String(field)}: ${typeof value === 'string' ? value.substring(0, 50) : JSON.stringify(value)}`, 'user');

    // Debounce the toast notification for string fields
    if (typeof value === 'string') {
      debouncedUpdate(field, value);
    }
  };

  const handlePreferenceUpdate = (key: keyof Profile['preferences'], value: any) => {
    const updatedPreferences = {
      ...profile.preferences,
      [key]: value,
    };
    updateProfile({ preferences: updatedPreferences });
    logActivity('Preferences Updated', `Changed ${String(key)} to ${JSON.stringify(value)}`, 'user');
    toast.success(`Preference updated`);
  };

  const handlePrivacyUpdate = (key: keyof Profile['preferences']['privacy'], value: boolean) => {
    const updatedPreferences = {
      ...profile.preferences,
      privacy: {
        ...profile.preferences.privacy,
        [key]: value,
      },
    };
    updateProfile({ preferences: updatedPreferences });
    toast.success(`Privacy setting updated`);
  };

  const handleSocialUpdate = (platform: keyof NonNullable<Profile['social']>, value: string) => {
    const updatedSocial = {
      ...profile.social,
      [platform]: value,
    };
    updateProfile({ social: updatedSocial });
    debouncedUpdate('social', updatedSocial);
  };

  const sections = [
    { id: 'personal', label: 'Personal Info', icon: 'i-ph:user-circle' },
    { id: 'contact', label: 'Contact & Work', icon: 'i-ph:address-book' },
    { id: 'membership', label: 'Membership', icon: 'i-ph:crown' },
    { id: 'preferences', label: 'Preferences', icon: 'i-ph:sliders' },
    { id: 'privacy', label: 'Privacy', icon: 'i-ph:lock' },
    { id: 'social', label: 'Social Links', icon: 'i-ph:share-network' },
  ] as const;

  const renderSection = () => {
    switch (activeSection) {
      case 'personal':
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            {/* Avatar Upload */}
            <div className="flex items-start gap-6 mb-8">
              <div
                className={classNames(
                  'w-24 h-24 rounded-full overflow-hidden',
                  'bg-gray-100 dark:bg-gray-800/50',
                  'flex items-center justify-center',
                  'ring-1 ring-gray-200 dark:ring-gray-700',
                  'relative group',
                  'transition-all duration-300 ease-out',
                  'hover:ring-purple-500/30 dark:hover:ring-purple-500/30',
                  'hover:shadow-lg hover:shadow-purple-500/10',
                )}
              >
                {profile.avatar ? (
                  <img
                    src={profile.avatar}
                    alt="Profile"
                    className={classNames(
                      'w-full h-full object-cover',
                      'transition-all duration-300 ease-out',
                      'group-hover:scale-105 group-hover:brightness-90',
                    )}
                  />
                ) : (
                  <div className="i-ph:robot-fill w-16 h-16 text-gray-400 dark:text-gray-500 transition-colors group-hover:text-purple-500/70 transform -translate-y-1" />
                )}

                <label
                  className={classNames(
                    'absolute inset-0',
                    'flex items-center justify-center',
                    'bg-black/0 group-hover:bg-black/40',
                    'cursor-pointer transition-all duration-300 ease-out',
                    isUploading ? 'cursor-wait' : '',
                  )}
                >
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarUpload}
                    disabled={isUploading}
                  />
                  {isUploading ? (
                    <div className="i-ph:spinner-gap w-6 h-6 text-white animate-spin" />
                  ) : (
                    <div className="i-ph:camera-plus w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-all duration-300 ease-out transform group-hover:scale-110" />
                  )}
                </label>
              </div>

              <div className="flex-1 pt-1">
                <label className="block text-base font-medium text-gray-900 dark:text-gray-100 mb-1">
                  Profile Picture
                </label>
                <p className="text-sm text-gray-500 dark:text-gray-400">Upload a profile picture or avatar</p>
              </div>
            </div>

            {/* Username Input */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">Username</label>
              <div className="relative group">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2">
                  <div className="i-ph:user-circle-fill w-5 h-5 text-gray-400 dark:text-gray-500 transition-colors group-focus-within:text-purple-500" />
                </div>
                <input
                  type="text"
                  value={profile.username}
                  onChange={(e) => handleProfileUpdate('username', e.target.value)}
                  className={classNames(
                    'w-full pl-11 pr-4 py-2.5 rounded-xl',
                    'bg-white dark:bg-gray-800/50',
                    'border border-gray-200 dark:border-gray-700/50',
                    'text-gray-900 dark:text-white',
                    'placeholder-gray-400 dark:placeholder-gray-500',
                    'focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50',
                    'transition-all duration-300 ease-out',
                  )}
                  placeholder="Enter your username"
                />
              </div>
            </div>

            {/* Bio Input */}
            <div className="mb-8">
              <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">Bio</label>
              <div className="relative group">
                <div className="absolute left-3.5 top-3">
                  <div className="i-ph:text-aa w-5 h-5 text-gray-400 dark:text-gray-500 transition-colors group-focus-within:text-purple-500" />
                </div>
                <textarea
                  value={profile.bio}
                  onChange={(e) => handleProfileUpdate('bio', e.target.value)}
                  className={classNames(
                    'w-full pl-11 pr-4 py-2.5 rounded-xl',
                    'bg-white dark:bg-gray-800/50',
                    'border border-gray-200 dark:border-gray-700/50',
                    'text-gray-900 dark:text-white',
                    'placeholder-gray-400 dark:placeholder-gray-500',
                    'focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50',
                    'transition-all duration-300 ease-out',
                    'resize-none',
                    'h-32',
                  )}
                  placeholder="Tell us about yourself"
                />
              </div>
            </div>
          </motion.div>
        );

      case 'contact':
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            {/* Contact Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">Email</label>
                <div className="relative group">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2">
                    <div className="i-ph:envelope-simple w-5 h-5 text-gray-400 dark:text-gray-500 transition-colors group-focus-within:text-purple-500" />
                  </div>
                  <input
                    type="email"
                    value={profile.email || ''}
                    onChange={(e) => handleProfileUpdate('email', e.target.value)}
                    className={classNames(
                      'w-full pl-11 pr-4 py-2.5 rounded-xl',
                      'bg-white dark:bg-gray-800/50',
                      'border border-gray-200 dark:border-gray-700/50',
                      'text-gray-900 dark:text-white',
                      'placeholder-gray-400 dark:placeholder-gray-500',
                      'focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50',
                      'transition-all duration-300 ease-out',
                    )}
                    placeholder="your@email.com"
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">Phone</label>
                <div className="relative group">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2">
                    <div className="i-ph:phone w-5 h-5 text-gray-400 dark:text-gray-500 transition-colors group-focus-within:text-purple-500" />
                  </div>
                  <input
                    type="tel"
                    value={profile.phone || ''}
                    onChange={(e) => handleProfileUpdate('phone', e.target.value)}
                    className={classNames(
                      'w-full pl-11 pr-4 py-2.5 rounded-xl',
                      'bg-white dark:bg-gray-800/50',
                      'border border-gray-200 dark:border-gray-700/50',
                      'text-gray-900 dark:text-white',
                      'placeholder-gray-400 dark:placeholder-gray-500',
                      'focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50',
                      'transition-all duration-300 ease-out',
                    )}
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">Location</label>
                <div className="relative group">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2">
                    <div className="i-ph:map-pin w-5 h-5 text-gray-400 dark:text-gray-500 transition-colors group-focus-within:text-purple-500" />
                  </div>
                  <input
                    type="text"
                    value={profile.location || ''}
                    onChange={(e) => handleProfileUpdate('location', e.target.value)}
                    className={classNames(
                      'w-full pl-11 pr-4 py-2.5 rounded-xl',
                      'bg-white dark:bg-gray-800/50',
                      'border border-gray-200 dark:border-gray-700/50',
                      'text-gray-900 dark:text-white',
                      'placeholder-gray-400 dark:placeholder-gray-500',
                      'focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50',
                      'transition-all duration-300 ease-out',
                    )}
                    placeholder="City, Country"
                  />
                </div>
              </div>

              {/* Website */}
              <div>
                <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">Website</label>
                <div className="relative group">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2">
                    <div className="i-ph:globe w-5 h-5 text-gray-400 dark:text-gray-500 transition-colors group-focus-within:text-purple-500" />
                  </div>
                  <input
                    type="url"
                    value={profile.website || ''}
                    onChange={(e) => handleProfileUpdate('website', e.target.value)}
                    className={classNames(
                      'w-full pl-11 pr-4 py-2.5 rounded-xl',
                      'bg-white dark:bg-gray-800/50',
                      'border border-gray-200 dark:border-gray-700/50',
                      'text-gray-900 dark:text-white',
                      'placeholder-gray-400 dark:placeholder-gray-500',
                      'focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50',
                      'transition-all duration-300 ease-out',
                    )}
                    placeholder="https://yourwebsite.com"
                  />
                </div>
              </div>

              {/* Company */}
              <div>
                <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">Company</label>
                <div className="relative group">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2">
                    <div className="i-ph:buildings w-5 h-5 text-gray-400 dark:text-gray-500 transition-colors group-focus-within:text-purple-500" />
                  </div>
                  <input
                    type="text"
                    value={profile.company || ''}
                    onChange={(e) => handleProfileUpdate('company', e.target.value)}
                    className={classNames(
                      'w-full pl-11 pr-4 py-2.5 rounded-xl',
                      'bg-white dark:bg-gray-800/50',
                      'border border-gray-200 dark:border-gray-700/50',
                      'text-gray-900 dark:text-white',
                      'placeholder-gray-400 dark:placeholder-gray-500',
                      'focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50',
                      'transition-all duration-300 ease-out',
                    )}
                    placeholder="Your Company"
                  />
                </div>
              </div>

              {/* Job Title */}
              <div>
                <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">Job Title</label>
                <div className="relative group">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2">
                    <div className="i-ph:briefcase w-5 h-5 text-gray-400 dark:text-gray-500 transition-colors group-focus-within:text-purple-500" />
                  </div>
                  <input
                    type="text"
                    value={profile.jobTitle || ''}
                    onChange={(e) => handleProfileUpdate('jobTitle', e.target.value)}
                    className={classNames(
                      'w-full pl-11 pr-4 py-2.5 rounded-xl',
                      'bg-white dark:bg-gray-800/50',
                      'border border-gray-200 dark:border-gray-700/50',
                      'text-gray-900 dark:text-white',
                      'placeholder-gray-400 dark:placeholder-gray-500',
                      'focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50',
                      'transition-all duration-300 ease-out',
                    )}
                    placeholder="Software Developer"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        );

      case 'membership':
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Membership & Subscription</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">View your current plan and subscription details</p>
            </div>

            {/* Current Plan */}
            <div className="p-6 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-xl border border-purple-200 dark:border-purple-800/50">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center">
                    <div className="i-ph:crown w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white capitalize">
                      {subscription.plan} Plan
                    </h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {subscription.status === 'active' ? 'Active Subscription' : 
                       subscription.status === 'trialing' ? 'Trial Period' : 
                       subscription.status === 'past_due' ? 'Payment Required' : 
                       'Inactive Subscription'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                    ${subscription.plan === 'free' ? '0' : subscription.plan === 'pro' ? '29' : '99'}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    /{subscription.billingInterval}
                  </div>
                </div>
              </div>
              
              {/* Plan Features Preview */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="text-center p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                  <div className="text-lg font-semibold text-gray-900 dark:text-white">
                    {subscription.usage.credits.limit.toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Monthly Credits</div>
                </div>
                <div className="text-center p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                  <div className="text-lg font-semibold text-gray-900 dark:text-white">
                    {subscription.usage.projects.limit}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Max Projects</div>
                </div>
              </div>

              {/* Next Billing Date */}
              {subscription.status === 'active' && (
                <div className="pt-4 border-t border-purple-200 dark:border-purple-800/50">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Next billing date:</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {subscription.currentPeriodEnd.toLocaleDateString()}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Usage Overview */}
            <div className="p-6 bg-white dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700/50">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Current Usage</h4>
              
              {/* Credits Usage */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">AI Credits</span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {subscription.usage.credits.used.toLocaleString()} / {subscription.usage.credits.limit.toLocaleString()}
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-purple-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min((subscription.usage.credits.used / subscription.usage.credits.limit) * 100, 100)}%` }}
                  />
                </div>
              </div>

              {/* Storage Usage */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Storage</span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {(subscription.usage.storage.used / 1024).toFixed(1)} GB / {(subscription.usage.storage.limit / 1024).toFixed(0)} GB
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min((subscription.usage.storage.used / subscription.usage.storage.limit) * 100, 100)}%` }}
                  />
                </div>
              </div>

              {/* Projects Usage */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Active Projects</span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {subscription.usage.projects.used} / {subscription.usage.projects.limit}
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min((subscription.usage.projects.used / subscription.usage.projects.limit) * 100, 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Plan Actions */}
            <div className="flex gap-3">
              <button className="flex-1 px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg font-medium transition-colors">
                Manage Subscription
              </button>
              {subscription.plan === 'free' && (
                <button className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white rounded-lg font-medium transition-colors">
                  Upgrade Plan
                </button>
              )}
            </div>
          </motion.div>
        );

      case 'preferences':
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            {/* Theme Preference */}
            <div className="flex items-center justify-between p-4 bg-white dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700/50">
              <div className="flex items-center gap-3">
                <div className="i-ph:palette w-5 h-5 text-gray-500 dark:text-gray-400" />
                <div>
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white">Theme</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Choose your preferred theme</p>
                </div>
              </div>
              <select
                value={profile.preferences.theme}
                onChange={(e) => handlePreferenceUpdate('theme', e.target.value as 'light' | 'dark' | 'system')}
                className="px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              >
                <option value="system">System</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </div>

            {/* Notifications */}
            <div className="flex items-center justify-between p-4 bg-white dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700/50">
              <div className="flex items-center gap-3">
                <div className="i-ph:bell-simple w-5 h-5 text-gray-500 dark:text-gray-400" />
                <div>
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white">Notifications</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Receive notifications about updates</p>
                </div>
              </div>
              <Switch
                checked={profile.preferences.notifications}
                onCheckedChange={(checked) => handlePreferenceUpdate('notifications', checked)}
                className="relative inline-flex h-6 w-11 items-center rounded-full bg-gray-200 dark:bg-gray-700 data-[state=checked]:bg-purple-500 transition-colors"
              >
                <span className="sr-only">Enable notifications</span>
                <span className="inline-block h-4 w-4 transform rounded-full bg-white transition data-[state=checked]:translate-x-6 data-[state=unchecked]:translate-x-1" />
              </Switch>
            </div>

            {/* Language */}
            <div className="flex items-center justify-between p-4 bg-white dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700/50">
              <div className="flex items-center gap-3">
                <div className="i-ph:globe-hemisphere-west w-5 h-5 text-gray-500 dark:text-gray-400" />
                <div>
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white">Language</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Select your preferred language</p>
                </div>
              </div>
              <select
                value={profile.preferences.language}
                onChange={(e) => handlePreferenceUpdate('language', e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              >
                <option value="en">English</option>
                <option value="es">Español</option>
                <option value="fr">Français</option>
                <option value="de">Deutsch</option>
                <option value="it">Italiano</option>
                <option value="pt">Português</option>
                <option value="ru">Русский</option>
                <option value="ja">日本語</option>
                <option value="ko">한국어</option>
                <option value="zh">中文</option>
              </select>
            </div>

            {/* Timezone */}
            <div className="flex items-center justify-between p-4 bg-white dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700/50">
              <div className="flex items-center gap-3">
                <div className="i-ph:clock w-5 h-5 text-gray-500 dark:text-gray-400" />
                <div>
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white">Timezone</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Your local timezone</p>
                </div>
              </div>
              <select
                value={profile.preferences.timezone}
                onChange={(e) => handlePreferenceUpdate('timezone', e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              >
                <option value="UTC">UTC</option>
                <option value="America/New_York">Eastern Time</option>
                <option value="America/Chicago">Central Time</option>
                <option value="America/Denver">Mountain Time</option>
                <option value="America/Los_Angeles">Pacific Time</option>
                <option value="Europe/London">London</option>
                <option value="Europe/Paris">Paris</option>
                <option value="Europe/Berlin">Berlin</option>
                <option value="Asia/Tokyo">Tokyo</option>
                <option value="Asia/Shanghai">Shanghai</option>
              </select>
            </div>
          </motion.div>
        );

      case 'privacy':
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Privacy Settings</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Control what information is visible to others</p>
            </div>

            {/* Email Visibility */}
            <div className="flex items-center justify-between p-4 bg-white dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700/50">
              <div className="flex items-center gap-3">
                <div className="i-ph:envelope-simple w-5 h-5 text-gray-500 dark:text-gray-400" />
                <div>
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white">Show Email</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Make your email address public</p>
                </div>
              </div>
              <Switch
                checked={profile.preferences.privacy.showEmail}
                onCheckedChange={(checked) => handlePrivacyUpdate('showEmail', checked)}
                className="relative inline-flex h-6 w-11 items-center rounded-full bg-gray-200 dark:bg-gray-700 data-[state=checked]:bg-purple-500 transition-colors"
              >
                <span className="sr-only">Show email</span>
                <span className="inline-block h-4 w-4 transform rounded-full bg-white transition data-[state=checked]:translate-x-6 data-[state=unchecked]:translate-x-1" />
              </Switch>
            </div>

            {/* Phone Visibility */}
            <div className="flex items-center justify-between p-4 bg-white dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700/50">
              <div className="flex items-center gap-3">
                <div className="i-ph:phone w-5 h-5 text-gray-500 dark:text-gray-400" />
                <div>
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white">Show Phone</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Make your phone number public</p>
                </div>
              </div>
              <Switch
                checked={profile.preferences.privacy.showPhone}
                onCheckedChange={(checked) => handlePrivacyUpdate('showPhone', checked)}
                className="relative inline-flex h-6 w-11 items-center rounded-full bg-gray-200 dark:bg-gray-700 data-[state=checked]:bg-purple-500 transition-colors"
              >
                <span className="sr-only">Show phone</span>
                <span className="inline-block h-4 w-4 transform rounded-full bg-white transition data-[state=checked]:translate-x-6 data-[state=unchecked]:translate-x-1" />
              </Switch>
            </div>

            {/* Location Visibility */}
            <div className="flex items-center justify-between p-4 bg-white dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700/50">
              <div className="flex items-center gap-3">
                <div className="i-ph:map-pin w-5 h-5 text-gray-500 dark:text-gray-400" />
                <div>
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white">Show Location</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Make your location public</p>
                </div>
              </div>
              <Switch
                checked={profile.preferences.privacy.showLocation}
                onCheckedChange={(checked) => handlePrivacyUpdate('showLocation', checked)}
                className="relative inline-flex h-6 w-11 items-center rounded-full bg-gray-200 dark:bg-gray-700 data-[state=checked]:bg-purple-500 transition-colors"
              >
                <span className="sr-only">Show location</span>
                <span className="inline-block h-4 w-4 transform rounded-full bg-white transition data-[state=checked]:translate-x-6 data-[state=unchecked]:translate-x-1" />
              </Switch>
            </div>
          </motion.div>
        );

      case 'social':
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Social Links</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Connect your social media profiles</p>
            </div>

            {/* Twitter */}
            <div>
              <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">Twitter</label>
              <div className="relative group">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2">
                  <div className="i-ph:twitter-logo w-5 h-5 text-gray-400 dark:text-gray-500 transition-colors group-focus-within:text-purple-500" />
                </div>
                <input
                  type="text"
                  value={profile.social?.twitter || ''}
                  onChange={(e) => handleSocialUpdate('twitter', e.target.value)}
                  className={classNames(
                    'w-full pl-11 pr-4 py-2.5 rounded-xl',
                    'bg-white dark:bg-gray-800/50',
                    'border border-gray-200 dark:border-gray-700/50',
                    'text-gray-900 dark:text-white',
                    'placeholder-gray-400 dark:placeholder-gray-500',
                    'focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50',
                    'transition-all duration-300 ease-out',
                  )}
                  placeholder="@username"
                />
              </div>
            </div>

            {/* GitHub */}
            <div>
              <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">GitHub</label>
              <div className="relative group">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2">
                  <div className="i-ph:github-logo w-5 h-5 text-gray-400 dark:text-gray-500 transition-colors group-focus-within:text-purple-500" />
                </div>
                <input
                  type="text"
                  value={profile.social?.github || ''}
                  onChange={(e) => handleSocialUpdate('github', e.target.value)}
                  className={classNames(
                    'w-full pl-11 pr-4 py-2.5 rounded-xl',
                    'bg-white dark:bg-gray-800/50',
                    'border border-gray-200 dark:border-gray-700/50',
                    'text-gray-900 dark:text-white',
                    'placeholder-gray-400 dark:placeholder-gray-500',
                    'focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50',
                    'transition-all duration-300 ease-out',
                  )}
                  placeholder="username"
                />
              </div>
            </div>

            {/* LinkedIn */}
            <div>
              <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">LinkedIn</label>
              <div className="relative group">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2">
                  <div className="i-ph:linkedin-logo w-5 h-5 text-gray-400 dark:text-gray-500 transition-colors group-focus-within:text-purple-500" />
                </div>
                <input
                  type="text"
                  value={profile.social?.linkedin || ''}
                  onChange={(e) => handleSocialUpdate('linkedin', e.target.value)}
                  className={classNames(
                    'w-full pl-11 pr-4 py-2.5 rounded-xl',
                    'bg-white dark:bg-gray-800/50',
                    'border border-gray-200 dark:border-gray-700/50',
                    'text-gray-900 dark:text-white',
                    'placeholder-gray-400 dark:placeholder-gray-500',
                    'focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50',
                    'transition-all duration-300 ease-out',
                  )}
                  placeholder="username"
                />
              </div>
            </div>
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Profile Completion Progress */}
      <div className="mb-8 p-4 bg-gradient-to-r from-purple-500/10 to-blue-500/10 rounded-xl border border-purple-200 dark:border-purple-800/50">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium text-gray-900 dark:text-white">Profile Completion</h3>
          <span className="text-sm font-bold text-purple-600 dark:text-purple-400">{completionScore}%</span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <motion.div
            className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${completionScore}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>
      </div>

      <div className="flex gap-8">
        {/* Navigation Sidebar */}
        <div className="w-64 flex-shrink-0">
          <nav className="space-y-2">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => {
                  setActiveSection(section.id);
                  logActivity('Profile Section Changed', `Navigated to ${section.label} section`, 'user');
                }}
                className={classNames(
                  'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200',
                  activeSection === section.id
                    ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-800/50'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800/50',
                )}
              >
                <div className={`${section.icon} w-5 h-5`} />
                <span className="text-sm font-medium">{section.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Content Area */}
        <div className="flex-1">
          <AnimatePresence mode="wait">
            {renderSection()}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
