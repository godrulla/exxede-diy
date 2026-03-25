import { motion } from 'framer-motion';
import * as Tooltip from '@radix-ui/react-tooltip';
import { classNames } from '~/utils/classNames';
import type { TabVisibilityConfig } from '~/components/@settings/core/types';
import { TAB_LABELS, TAB_ICONS } from '~/components/@settings/core/constants';

interface TabTileProps {
  tab: TabVisibilityConfig;
  onClick?: () => void;
  isActive?: boolean;
  hasUpdate?: boolean;
  statusMessage?: string;
  description?: string;
  isLoading?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export const TabTile: React.FC<TabTileProps> = ({
  tab,
  onClick,
  isActive,
  hasUpdate,
  statusMessage,
  description,
  isLoading,
  className,
  children,
}: TabTileProps) => {
  return (
    <Tooltip.Provider delayDuration={200}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <motion.div
            onClick={onClick}
            className={classNames(
              'relative flex flex-col items-center p-6 rounded-lg',
              'w-full h-full min-h-[140px]',
              'bg-white dark:bg-gray-900',
              'border border-exxede-elements-borderColor',
              'cursor-pointer group transition-all duration-200',
              'hover:border-exxede-elements-borderColorActive',
              'hover:shadow-sm',
              isActive ? 'border-blue-500 dark:border-blue-400 bg-blue-50 dark:bg-blue-950/20' : '',
              isLoading ? 'cursor-wait opacity-70' : '',
              className || '',
            )}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            {/* Main Content */}
            <div className="flex flex-col items-center justify-center flex-1 w-full">
              {/* Simplified Icon */}
              <div
                className={classNames(
                  'w-12 h-12 flex items-center justify-center rounded-lg mb-4',
                  'bg-gray-100 dark:bg-gray-800',
                  'group-hover:bg-gray-200 dark:group-hover:bg-gray-700',
                  isActive ? 'bg-blue-100 dark:bg-blue-900/40' : '',
                )}
              >
                <div
                  className={classNames(
                    TAB_ICONS[tab.id],
                    'w-6 h-6',
                    'text-gray-600 dark:text-gray-400',
                    'group-hover:text-gray-700 dark:group-hover:text-gray-300',
                    isActive ? 'text-blue-600 dark:text-blue-400' : '',
                  )}
                />
              </div>

              {/* Clean Label */}
              <h3
                className={classNames(
                  'text-sm font-medium text-center leading-tight',
                  'text-gray-900 dark:text-gray-100',
                  'group-hover:text-gray-900 dark:group-hover:text-white',
                  isActive ? 'text-blue-900 dark:text-blue-100' : '',
                )}
              >
                {TAB_LABELS[tab.id]}
              </h3>
              
              {/* Minimal Description */}
              {description && (
                <p
                  className={classNames(
                    'text-xs mt-2 text-center leading-relaxed',
                    'text-gray-500 dark:text-gray-400',
                    'max-w-full px-2',
                    'group-hover:text-gray-600 dark:group-hover:text-gray-300',
                    isActive ? 'text-blue-600 dark:text-blue-300' : '',
                  )}
                >
                  {description}
                </p>
              )}
            </div>

            {/* Clean Update Indicator */}
            {hasUpdate && (
              <>
                <div className="absolute top-3 right-3 w-2 h-2 rounded-full bg-blue-500 dark:bg-blue-400" />
                <Tooltip.Portal>
                  <Tooltip.Content
                    className={classNames(
                      'px-3 py-1.5 rounded-lg',
                      'bg-gray-900 text-white',
                      'text-sm font-medium',
                      'select-none',
                      'z-[100]',
                    )}
                    side="top"
                    sideOffset={5}
                  >
                    {statusMessage}
                    <Tooltip.Arrow className="fill-gray-900" />
                  </Tooltip.Content>
                </Tooltip.Portal>
              </>
            )}

            {/* Children (e.g. Beta Label) */}
            {children}
          </motion.div>
        </Tooltip.Trigger>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
};
