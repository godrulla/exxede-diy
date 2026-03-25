import React, { useState, useEffect } from 'react';
import { ModelSelector } from '~/components/chat/ModelSelector';
import { APIKeyManager } from '~/components/chat/APIKeyManager';
import { PROVIDER_LIST } from '~/utils/constants';
import { LOCAL_PROVIDERS } from '~/lib/stores/settings';
import type { ProviderInfo } from '~/types/model';
import { getApiKeysFromCookies } from '~/components/chat/APIKeyManager';
import Cookies from 'js-cookie';
import { Card } from '~/components/ui/Card';
import { Badge } from '~/components/ui/Badge';
import { Lock, Globe, Users } from 'lucide-react';
import { useStore } from '@nanostores/react';
import { subscriptionStore } from '~/lib/stores/subscription';

interface ModelSettingsTabProps {
  isPaidUser?: boolean;
  language?: 'es' | 'en';
}

export const ModelSettingsTab: React.FC<ModelSettingsTabProps> = ({ 
  isPaidUser 
}) => {
  const subscription = useStore(subscriptionStore);
  const [provider, setProvider] = useState<ProviderInfo | undefined>();
  const [model, setModel] = useState<string>('');
  const [modelList, setModelList] = useState<any[]>([]);
  const [apiKeys, setApiKeys] = useState<Record<string, string>>({});
  const [isModelLoading, setIsModelLoading] = useState<string | undefined>();
  
  // Check if user has paid access - use subscription store for real check
  const hasPaidAccess = isPaidUser !== undefined ? isPaidUser : 
    subscription.planType === 'pro' || subscription.planType === 'enterprise';

  useEffect(() => {
    // Load saved API keys from cookies
    const savedApiKeys = getApiKeysFromCookies();
    setApiKeys(savedApiKeys);

    // Load saved provider and model from localStorage
    const savedProvider = localStorage.getItem('selectedProvider');
    const savedModel = localStorage.getItem('selectedModel');
    
    if (savedProvider) {
      const providerInfo = PROVIDER_LIST.find(p => p.name === savedProvider);
      if (providerInfo) {
        setProvider(providerInfo);
      }
    }
    
    if (savedModel) {
      setModel(savedModel);
    }
  }, []);

  const handleApiKeyChange = (providerName: string, apiKey: string) => {
    const newApiKeys = { ...apiKeys, [providerName]: apiKey };
    setApiKeys(newApiKeys);
    
    // Save to cookies
    Cookies.set('apiKeys', JSON.stringify(newApiKeys), { expires: 30 });
  };

  const handleProviderChange = (newProvider: ProviderInfo) => {
    setProvider(newProvider);
    localStorage.setItem('selectedProvider', newProvider.name);
  };

  const handleModelChange = (newModel: string) => {
    setModel(newModel);
    localStorage.setItem('selectedModel', newModel);
  };

  if (!hasPaidAccess) {
    return (
      <Card className="p-6 text-center">
        <div className="flex flex-col items-center space-y-4">
          <Lock className="w-12 h-12 text-exxede-elements-textTertiary" />
          <h3 className="text-lg font-semibold text-exxede-elements-textPrimary">
            Model Settings - Premium Feature
          </h3>
          <p className="text-exxede-elements-textSecondary max-w-md">
            Model selection and API key management are available for paid users only. 
            Upgrade your account to access advanced AI model configuration.
          </p>
          <Badge variant="premium" className="mt-2">
            Premium Required
          </Badge>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-exxede-elements-textPrimary mb-2">
          Model Settings
        </h2>
        <p className="text-exxede-elements-textSecondary">
          Configure your preferred AI models and API keys for enhanced functionality.
        </p>
      </div>

      <Card className="p-6">
        <h3 className="text-lg font-medium text-exxede-elements-textPrimary mb-4">
          AI Model Configuration
        </h3>
        
        <ModelSelector
          model={model}
          setModel={handleModelChange}
          modelList={modelList}
          provider={provider}
          setProvider={handleProviderChange}
          providerList={PROVIDER_LIST as ProviderInfo[]}
          apiKeys={apiKeys}
          modelLoading={isModelLoading}
        />
      </Card>

      {provider && !LOCAL_PROVIDERS.includes(provider.name) && (
        <Card className="p-6">
          <h3 className="text-lg font-medium text-exxede-elements-textPrimary mb-4">
            API Key Management
          </h3>
          
          <APIKeyManager
            provider={provider}
            apiKey={apiKeys[provider.name] || ''}
            setApiKey={(key) => handleApiKeyChange(provider.name, key)}
          />
        </Card>
      )}
    </div>
  );
};