import React from 'react';
import { useLanguage, translations } from '~/lib/hooks/useLanguage';
import { classNames } from '~/utils/classNames';
import { Globe } from 'lucide-react';

interface LanguageSelectorProps {
  className?: string;
  showLabel?: boolean;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ 
  className = '', 
  showLabel = true 
}) => {
  const { language, changeLanguage } = useLanguage();

  const languages = [
    { code: 'es' as const, name: 'Español', flag: '🇪🇸' },
    { code: 'en' as const, name: 'English', flag: '🇺🇸' },
  ];

  return (
    <div className={classNames('flex items-center space-x-2', className)}>
      {showLabel && (
        <div className="flex items-center space-x-1 text-exxede-elements-textSecondary">
          <Globe className="w-4 h-4" />
          <span className="text-sm">Idioma:</span>
        </div>
      )}
      <div className="flex space-x-1">
        {languages.map((lang) => (
          <button
            key={lang.code}
            onClick={() => changeLanguage(lang.code)}
            className={classNames(
              'flex items-center space-x-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
              {
                'bg-gradient-to-r from-green-500 to-blue-500 text-white shadow-sm': 
                  language === lang.code,
                'bg-exxede-elements-bg-depth-2 text-exxede-elements-textSecondary hover:bg-exxede-elements-bg-depth-3 hover:text-exxede-elements-textPrimary': 
                  language !== lang.code,
              }
            )}
          >
            <span>{lang.flag}</span>
            <span>{lang.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
};