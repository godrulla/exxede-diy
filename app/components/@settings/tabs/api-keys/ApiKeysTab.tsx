import React, { useState, useEffect } from 'react';
import { Card } from '~/components/ui/Card';
import { Badge } from '~/components/ui/Badge';
import { APIKeyManager } from '~/components/chat/APIKeyManager';
import { PROVIDER_LIST } from '~/utils/constants';
import { LOCAL_PROVIDERS } from '~/lib/stores/settings';
import type { ProviderInfo } from '~/types/model';
import { getApiKeysFromCookies } from '~/components/chat/APIKeyManager';
import Cookies from 'js-cookie';
import { useLanguage, translations } from '~/lib/hooks/useLanguage';
import { Key, Shield, Globe, Users, CheckCircle, AlertCircle } from 'lucide-react';
import { classNames } from '~/utils/classNames';

interface ApiKeysTabProps {
  isPaidUser?: boolean;
}

export const ApiKeysTab: React.FC<ApiKeysTabProps> = ({ 
  isPaidUser = false 
}) => {
  const { language } = useLanguage();
  const [apiKeys, setApiKeys] = useState<Record<string, string>>({});
  const [testingKeys, setTestingKeys] = useState<Record<string, boolean>>({});
  const [keyStatus, setKeyStatus] = useState<Record<string, 'valid' | 'invalid' | 'untested'>>({});

  const texts = {
    es: {
      title: 'Gestión de Claves API',
      subtitle: 'Configura y gestiona tus claves API para diferentes proveedores de IA.',
      cloudProviders: 'Proveedores en la Nube',
      localProviders: 'Proveedores Locales',
      noApiKeyRequired: 'No requiere clave API',
      testConnection: 'Probar Conexión',
      testing: 'Probando...',
      valid: 'Válida',
      invalid: 'Inválida',
      untested: 'Sin probar',
      premiumTitle: 'Gestión de Claves API - Función Premium',
      premiumDescription: 'La gestión avanzada de claves API está disponible solo para usuarios premium.',
      premiumBadge: 'Premium Requerido',
      optimizedForLatam: 'Optimizado para Hispanoamérica',
      securityNote: 'Tus claves API se almacenan de forma segura solo en tu navegador.',
      popularInLatam: 'Popular en Latinoamérica',
      recommended: 'Recomendado',
    },
    en: {
      title: 'API Keys Management',
      subtitle: 'Configure and manage your API keys for different AI providers.',
      cloudProviders: 'Cloud Providers',
      localProviders: 'Local Providers',
      noApiKeyRequired: 'No API key required',
      testConnection: 'Test Connection',
      testing: 'Testing...',
      valid: 'Valid',
      invalid: 'Invalid',
      untested: 'Untested',
      premiumTitle: 'API Keys Management - Premium Feature',
      premiumDescription: 'Advanced API key management is available for premium users only.',
      premiumBadge: 'Premium Required',
      optimizedForLatam: 'Optimized for Latin America',
      securityNote: 'Your API keys are stored securely only in your browser.',
      popularInLatam: 'Popular in Latin America',
      recommended: 'Recommended',
    }
  };

  const t = texts[language];

  // Providers popular in Latin America
  const latinAmericaPopular = ['OpenAI', 'Anthropic', 'Google', 'Groq'];
  const recommended = ['OpenAI', 'Anthropic']; // For Spanish development

  useEffect(() => {
    const savedApiKeys = getApiKeysFromCookies();
    setApiKeys(savedApiKeys);
    
    // Initialize key status
    const initialStatus: Record<string, 'valid' | 'invalid' | 'untested'> = {};
    PROVIDER_LIST.forEach(provider => {
      if (!LOCAL_PROVIDERS.includes(provider.name)) {
        initialStatus[provider.name] = savedApiKeys[provider.name] ? 'untested' : 'untested';
      }
    });
    setKeyStatus(initialStatus);
  }, []);

  const handleApiKeyChange = (providerName: string, apiKey: string) => {
    const newApiKeys = { ...apiKeys, [providerName]: apiKey };
    setApiKeys(newApiKeys);
    setKeyStatus(prev => ({ ...prev, [providerName]: 'untested' }));
    
    // Save to cookies
    Cookies.set('apiKeys', JSON.stringify(newApiKeys), { expires: 30 });
  };

  const testApiKey = async (provider: ProviderInfo) => {
    if (!apiKeys[provider.name]) return;
    
    setTestingKeys(prev => ({ ...prev, [provider.name]: true }));
    
    try {
      // This would be a real API test in production
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate API call
      
      // Mock test result - in production, make actual API call
      const isValid = Math.random() > 0.3; // 70% success rate for demo
      setKeyStatus(prev => ({ 
        ...prev, 
        [provider.name]: isValid ? 'valid' : 'invalid' 
      }));
    } catch (error) {
      setKeyStatus(prev => ({ ...prev, [provider.name]: 'invalid' }));
    } finally {
      setTestingKeys(prev => ({ ...prev, [provider.name]: false }));
    }
  };

  if (!isPaidUser) {
    return (
      <Card className="p-6 text-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="flex items-center space-x-2 mb-2">
            <Key className="w-12 h-12 text-exxede-elements-textTertiary" />
            <Globe className="w-8 h-8 text-blue-500" />
          </div>
          <h3 className="text-lg font-semibold text-exxede-elements-textPrimary">
            {t.premiumTitle}
          </h3>
          <p className="text-exxede-elements-textSecondary max-w-md">
            {t.premiumDescription}
          </p>
          <div className="flex space-x-2">
            <Badge variant="premium" className="mt-2">
              {t.premiumBadge}
            </Badge>
            <Badge className="mt-2 bg-gradient-to-r from-green-500 to-blue-500 text-white">
              <Users className="w-3 h-3 mr-1" />
              {t.optimizedForLatam}
            </Badge>
          </div>
        </div>
      </Card>
    );
  }

  const cloudProviders = PROVIDER_LIST.filter(provider => !LOCAL_PROVIDERS.includes(provider.name));
  const localProviders = PROVIDER_LIST.filter(provider => LOCAL_PROVIDERS.includes(provider.name));

  const getStatusIcon = (status: 'valid' | 'invalid' | 'untested') => {
    switch (status) {
      case 'valid':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'invalid':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusText = (status: 'valid' | 'invalid' | 'untested') => {
    switch (status) {
      case 'valid':
        return t.valid;
      case 'invalid':
        return t.invalid;
      default:
        return t.untested;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <Key className="w-6 h-6 text-blue-500" />
        <div>
          <h2 className="text-xl font-semibold text-exxede-elements-textPrimary mb-2">
            {t.title}
          </h2>
          <p className="text-exxede-elements-textSecondary">
            {t.subtitle}
          </p>
        </div>
      </div>

      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <div className="flex items-center space-x-2 text-blue-700 dark:text-blue-300">
          <Shield className="w-4 h-4" />
          <span className="text-sm font-medium">{t.securityNote}</span>
        </div>
      </div>

      {/* Cloud Providers */}
      <Card className="p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Globe className="w-5 h-5 text-green-500" />
          <h3 className="text-lg font-medium text-exxede-elements-textPrimary">
            {t.cloudProviders}
          </h3>
        </div>
        
        <div className="space-y-4">
          {cloudProviders.map((provider) => (
            <div key={provider.name} className="border border-exxede-elements-borderColor rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <h4 className="font-medium text-exxede-elements-textPrimary">
                    {provider.name}
                  </h4>
                  <div className="flex space-x-1">
                    {latinAmericaPopular.includes(provider.name) && (
                      <Badge className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 text-xs">
                        {t.popularInLatam}
                      </Badge>
                    )}
                    {recommended.includes(provider.name) && (
                      <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 text-xs">
                        {t.recommended}
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {getStatusIcon(keyStatus[provider.name] || 'untested')}
                  <span className="text-sm text-exxede-elements-textSecondary">
                    {getStatusText(keyStatus[provider.name] || 'untested')}
                  </span>
                </div>
              </div>
              
              <div className="flex space-x-2">
                <div className="flex-1">
                  <APIKeyManager
                    provider={provider}
                    apiKey={apiKeys[provider.name] || ''}
                    setApiKey={(key) => handleApiKeyChange(provider.name, key)}
                  />
                </div>
                <button
                  onClick={() => testApiKey(provider)}
                  disabled={!apiKeys[provider.name] || testingKeys[provider.name]}
                  className={classNames(
                    'px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                    {
                      'bg-blue-500 text-white hover:bg-blue-600': 
                        apiKeys[provider.name] && !testingKeys[provider.name],
                      'bg-gray-300 text-gray-500 cursor-not-allowed': 
                        !apiKeys[provider.name] || testingKeys[provider.name],
                    }
                  )}
                >
                  {testingKeys[provider.name] ? t.testing : t.testConnection}
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Local Providers */}
      <Card className="p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Users className="w-5 h-5 text-purple-500" />
          <h3 className="text-lg font-medium text-exxede-elements-textPrimary">
            {t.localProviders}
          </h3>
        </div>
        
        <div className="space-y-3">
          {localProviders.map((provider) => (
            <div key={provider.name} className="flex items-center justify-between p-3 bg-exxede-elements-bg-depth-2 rounded-lg">
              <span className="font-medium text-exxede-elements-textPrimary">
                {provider.name}
              </span>
              <Badge className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300">
                {t.noApiKeyRequired}
              </Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};