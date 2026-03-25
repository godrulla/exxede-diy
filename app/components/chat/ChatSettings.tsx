import React, { useState } from 'react';
import { classNames } from '~/utils/classNames';
import { IconButton } from '~/components/ui/IconButton';
import { useLanguage } from '~/lib/hooks/useLanguage';
import type { DesignScheme } from '~/types/design-scheme';
import { ContextResetButton } from './ContextResetButton';
import { ColorSchemeDialog } from '~/components/ui/ColorSchemeDialog';
import { defaultDesignScheme } from '~/types/design-scheme';

interface ChatSettingsProps {
  designScheme?: DesignScheme;
  setDesignScheme?: (scheme: DesignScheme) => void;
  chatStarted?: boolean;
}

export const ChatSettings: React.FC<ChatSettingsProps> = ({
  designScheme,
  setDesignScheme,
  chatStarted = false
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { language, changeLanguage } = useLanguage();

  const languages = [
    { code: 'es' as const, name: 'Español', flag: '🇪🇸' },
    { code: 'en' as const, name: 'English', flag: '🇺🇸' },
  ];

  const currentPalette = designScheme?.palette || defaultDesignScheme.palette;
  const getSelectedColors = () => {
    const palette = currentPalette || {
      primary: '#3b82f6',
      secondary: '#64748b', 
      accent: '#8b5cf6'
    };
    return Object.entries(palette).slice(0, 3);
  };

  return (
    <div className="relative">
      {/* Settings Toggle Button */}
      <IconButton
        title="Chat Settings"
        className={classNames(
          'transition-all flex items-center gap-1.5',
          isExpanded
            ? 'bg-exxede-elements-item-backgroundAccent text-exxede-elements-item-contentAccent'
            : 'bg-exxede-elements-item-backgroundDefault text-exxede-elements-item-contentDefault'
        )}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-1">
          {getSelectedColors().map(([key, color]) => (
            <div
              key={key}
              className="w-2 h-2 rounded-full border border-exxede-elements-borderColor/30"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
        <div className="i-ph:gear text-lg" />
      </IconButton>

      {/* Expanded Settings Panel */}
      {isExpanded && (
        <div className="absolute bottom-full right-0 mb-2 p-4 bg-exxede-elements-background-depth-2 backdrop-blur rounded-lg border border-exxede-elements-borderColor shadow-lg w-72 z-50">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-exxede-elements-textPrimary">
              Chat Settings
            </h3>
            <button
              onClick={() => setIsExpanded(false)}
              className="text-exxede-elements-textTertiary hover:text-exxede-elements-textPrimary transition-colors"
            >
              <div className="i-ph:x text-lg" />
            </button>
          </div>

          <div className="space-y-4">
            {/* Language Selection */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-exxede-elements-textSecondary uppercase tracking-wide">
                Language / Idioma
              </label>
              <div className="flex space-x-2">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => changeLanguage(lang.code)}
                    className={classNames(
                      'flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium transition-colors flex-1',
                      {
                        'bg-gradient-to-r from-green-500 to-blue-500 text-white shadow-sm': 
                          language === lang.code,
                        'bg-exxede-elements-background-depth-3 text-exxede-elements-textSecondary hover:bg-exxede-elements-background-depth-4 hover:text-exxede-elements-textPrimary': 
                          language !== lang.code,
                      }
                    )}
                  >
                    <span className="text-xs">{lang.flag}</span>
                    <span className="text-xs">{lang.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Design Palette */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-exxede-elements-textSecondary uppercase tracking-wide">
                Design Palette
              </label>
              <div className="flex justify-start">
                <ColorSchemeDialog designScheme={designScheme} setDesignScheme={setDesignScheme} />
              </div>
            </div>

            {/* New Task / Context Reset */}
            {chatStarted && (
              <div className="space-y-2">
                <label className="text-xs font-medium text-exxede-elements-textSecondary uppercase tracking-wide">
                  Context Management
                </label>
                <div className="flex justify-start">
                  <ContextResetButton variant="large" />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};