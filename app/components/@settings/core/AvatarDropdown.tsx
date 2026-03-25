import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { motion } from 'framer-motion';
import { useStore } from '@nanostores/react';
import { classNames } from '~/utils/classNames';
import { profileStore, clearProfile, type Profile } from '~/lib/stores/profile';
import { authStore, authActions } from '~/lib/stores/auth';
import { themeStore, toggleTheme } from '~/lib/stores/theme';
import { subscriptionStore, getSubscriptionSummary, PLAN_FEATURES } from '~/lib/stores/subscription';
import { toast } from 'react-toastify';
import type { TabType } from './types';

const BetaLabel = () => (
  <span className="px-1.5 py-0.5 rounded-full bg-purple-500/10 dark:bg-purple-500/20 text-[10px] font-medium text-purple-600 dark:text-purple-400 ml-2">
    BETA
  </span>
);

const PlanBadge = ({ planType }: { planType: 'free' | 'pro' | 'enterprise' }) => {
  const colors = {
    free: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
    pro: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
    enterprise: 'bg-gradient-to-r from-purple-100 to-blue-100 text-purple-600 dark:from-purple-900/30 dark:to-blue-900/30 dark:text-purple-400'
  };
  
  return (
    <span className={classNames(
      'px-2 py-0.5 rounded-full text-xs font-medium',
      colors[planType]
    )}>
      {planType.charAt(0).toUpperCase() + planType.slice(1)}
    </span>
  );
};

interface AvatarDropdownProps {
  onSelectTab: (tab: TabType) => void;
}

export const AvatarDropdown = ({ onSelectTab }: AvatarDropdownProps) => {
  const profile = useStore(profileStore) as Profile;
  const auth = useStore(authStore);
  const theme = useStore(themeStore);
  const subscription = useStore(subscriptionStore);
  const subscriptionSummary = getSubscriptionSummary();

  const handleSignOut = () => {
    authActions.signOut();
    clearProfile();
    toast.success('Signed out successfully');
  };

  const handleThemeToggle = () => {
    toggleTheme();
    toast.success(`Switched to ${theme === 'dark' ? 'light' : 'dark'} theme`);
  };

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <motion.button
          className="w-10 h-10 flex items-center justify-center focus:outline-none"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {profile?.avatar ? (
            <img
              src={profile.avatar}
              alt={profile?.username || 'Profile'}
              className="w-full h-full object-cover"
              loading="eager"
              decoding="sync"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400 dark:text-gray-500">
              <div className="i-ph:question w-6 h-6" />
            </div>
          )}
        </motion.button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className={classNames(
            'min-w-[240px] z-[250]',
            'bg-white dark:bg-[#141414]',
            'animate-in fade-in-0 zoom-in-95',
            'py-1',
          )}
          sideOffset={5}
          align="end"
        >
          <div
            className={classNames(
              'px-4 py-3 flex items-center gap-3',
            )}
          >
            <div className="w-10 h-10 overflow-hidden flex-shrink-0">
              {profile?.avatar ? (
                <img
                  src={profile.avatar}
                  alt={profile?.username || 'Profile'}
                  className={classNames('w-full h-full', 'object-cover', 'transform-gpu', 'image-rendering-crisp')}
                  loading="eager"
                  decoding="sync"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400 dark:text-gray-500 font-medium text-lg">
                  <span className="relative -top-0.5">?</span>
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <div className="font-medium text-sm text-gray-900 dark:text-white truncate">
                  {profile?.username || 'Guest User'}
                </div>
                <PlanBadge planType={subscription.planType} />
              </div>
              
              {profile?.bio && (
                <div className="text-xs text-gray-500 dark:text-gray-400 truncate mb-1">
                  {profile.bio}
                </div>
              )}
              
              {/* Subscription Status */}
              <div className="flex items-center gap-2 text-xs">
                {subscription.status === 'trialing' ? (
                  <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                    <div className="i-ph:clock w-3 h-3" />
                    <span>Trial: {subscriptionSummary.daysUntilRenewal} days left</span>
                  </div>
                ) : subscription.planType !== 'free' ? (
                  <div className="flex items-center gap-1 text-green-600 dark:text-green-400">
                    <div className="i-ph:check-circle w-3 h-3" />
                    <span>Active</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
                    <div className="i-ph:gift w-3 h-3" />
                    <span>Free Plan</span>
                  </div>
                )}
                
                {/* Usage indicator */}
                {subscription.usage.credits.limit > 0 && (
                  <div className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
                    <div className="i-ph:lightning w-3 h-3" />
                    <span>
                      {subscription.usage.credits.used}/{subscription.usage.credits.limit} credits
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <DropdownMenu.Item
            className={classNames(
              'flex items-center gap-2 px-4 py-2.5',
              'text-sm text-gray-700 dark:text-gray-200',
              'hover:text-purple-500 dark:hover:text-purple-400',
              'cursor-pointer transition-all duration-200',
              'outline-none',
              'group',
            )}
            onClick={() => onSelectTab('profile')}
          >
            <div className="i-ph:user-circle w-4 h-4 text-gray-400 group-hover:text-purple-500 dark:group-hover:text-purple-400 transition-colors" />
            Edit Profile
          </DropdownMenu.Item>

          <DropdownMenu.Item
            className={classNames(
              'flex items-center gap-2 px-4 py-2.5',
              'text-sm text-gray-700 dark:text-gray-200',
              'hover:text-purple-500 dark:hover:text-purple-400',
              'cursor-pointer transition-all duration-200',
              'outline-none',
              'group',
            )}
            onClick={() => onSelectTab('settings')}
          >
            <div className="i-ph:gear-six w-4 h-4 text-gray-400 group-hover:text-purple-500 dark:group-hover:text-purple-400 transition-colors" />
            Settings
          </DropdownMenu.Item>

          <DropdownMenu.Item
            className={classNames(
              'flex items-center gap-2 px-4 py-2.5',
              'text-sm text-gray-700 dark:text-gray-200',
              'hover:text-purple-500 dark:hover:text-purple-400',
              'cursor-pointer transition-all duration-200',
              'outline-none',
              'group',
            )}
            onClick={() => onSelectTab('subscription')}
          >
            <div className="i-ph:credit-card w-4 h-4 text-gray-400 group-hover:text-purple-500 dark:group-hover:text-purple-400 transition-colors" />
            <span className="flex-1">Subscription</span>
            {subscription.planType === 'free' && (
              <span className="text-xs px-2 py-0.5 text-purple-600 dark:text-purple-400">
                Upgrade
              </span>
            )}
            {subscription.status === 'trialing' && (
              <span className="text-xs px-2 py-0.5 text-amber-600 dark:text-amber-400">
                Trial
              </span>
            )}
          </DropdownMenu.Item>

          <div className="my-1" />

          <DropdownMenu.Item
            className={classNames(
              'flex items-center gap-2 px-4 py-2.5',
              'text-sm text-gray-700 dark:text-gray-200',
              'hover:text-purple-500 dark:hover:text-purple-400',
              'cursor-pointer transition-all duration-200',
              'outline-none',
              'group',
            )}
            onClick={() => onSelectTab('task-manager')}
          >
            <div className="i-ph:activity w-4 h-4 text-gray-400 group-hover:text-purple-500 dark:group-hover:text-purple-400 transition-colors" />
            Task Manager
            <BetaLabel />
          </DropdownMenu.Item>

          <DropdownMenu.Item
            className={classNames(
              'flex items-center gap-2 px-4 py-2.5',
              'text-sm text-gray-700 dark:text-gray-200',
              'hover:text-purple-500 dark:hover:text-purple-400',
              'cursor-pointer transition-all duration-200',
              'outline-none',
              'group',
            )}
            onClick={() => onSelectTab('service-status')}
          >
            <div className="i-ph:heartbeat w-4 h-4 text-gray-400 group-hover:text-purple-500 dark:group-hover:text-purple-400 transition-colors" />
            Service Status
            <BetaLabel />
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
};
