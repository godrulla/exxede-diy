import { BaseProvider } from '~/lib/modules/llm/base-provider';
import type { ModelInfo } from '~/lib/modules/llm/types';
import type { LanguageModelV1 } from 'ai';
import type { IProviderSetting } from '~/types/model';
import { createAnthropic } from '@ai-sdk/anthropic';
import { createScopedLogger } from '~/utils/logger';

export default class AnthropicProvider extends BaseProvider {
  name = 'Anthropic';
  getApiKeyLink = 'https://console.anthropic.com/settings/keys';
  protected logger = createScopedLogger(`Provider:${this.name}`);

  config = {
    apiTokenKey: 'ANTHROPIC_API_KEY',
  };

  staticModels: ModelInfo[] = [
    {
      name: 'claude-4-opus-latest',
      label: 'Claude 4 Opus (Latest)',
      provider: 'Anthropic',
      maxTokenAllowed: 400000,
    },
    {
      name: 'claude-4-sonnet-latest',
      label: 'Claude 4 Sonnet (Latest)',
      provider: 'Anthropic',
      maxTokenAllowed: 400000,
    },
    {
      name: 'claude-3-7-sonnet-20250219',
      label: 'Claude 3.7 Sonnet (Latest)',
      provider: 'Anthropic',
      maxTokenAllowed: 200000,
    },
    {
      name: 'claude-3-5-sonnet-latest',
      label: 'Claude 3.5 Sonnet (Latest)',
      provider: 'Anthropic',
      maxTokenAllowed: 200000,
    },
    {
      name: 'claude-3-5-sonnet-20241022',
      label: 'Claude 3.5 Sonnet (Oct 2024)',
      provider: 'Anthropic',
      maxTokenAllowed: 200000,
    },
    {
      name: 'claude-3-5-sonnet-20240620',
      label: 'Claude 3.5 Sonnet (June 2024)',
      provider: 'Anthropic',
      maxTokenAllowed: 200000,
    },
    {
      name: 'claude-3-5-haiku-latest',
      label: 'Claude 3.5 Haiku (Latest)',
      provider: 'Anthropic',
      maxTokenAllowed: 200000,
    },
    {
      name: 'claude-3-5-haiku-20241022',
      label: 'Claude 3.5 Haiku (Oct 2024)',
      provider: 'Anthropic',
      maxTokenAllowed: 200000,
    },
    { name: 'claude-3-opus-latest', label: 'Claude 3 Opus', provider: 'Anthropic', maxTokenAllowed: 200000 },
    { name: 'claude-3-sonnet-20240229', label: 'Claude 3 Sonnet', provider: 'Anthropic', maxTokenAllowed: 200000 },
    { name: 'claude-3-haiku-20240307', label: 'Claude 3 Haiku', provider: 'Anthropic', maxTokenAllowed: 200000 },
  ];

  async getDynamicModels(
    apiKeys?: Record<string, string>,
    settings?: IProviderSetting,
    serverEnv?: Record<string, string>,
  ): Promise<ModelInfo[]> {
    this.logger.info('Getting dynamic models for Anthropic');
    
    const { apiKey } = this.getProviderBaseUrlAndKey({
      apiKeys,
      providerSettings: settings,
      serverEnv: serverEnv as any,
      defaultBaseUrlKey: '',
      defaultApiTokenKey: 'ANTHROPIC_API_KEY',
    });

    if (!apiKey) {
      const errorMsg = `Missing API Key configuration for ${this.name} provider. Please set ANTHROPIC_API_KEY in your environment variables.`;
      this.logger.error(errorMsg);
      throw new Error(errorMsg);
    }

    try {
      this.logger.debug('Making request to Anthropic API');
      const response = await fetch(`https://api.anthropic.com/v1/models`, {
        headers: {
          'x-api-key': `${apiKey}`,
          'anthropic-version': '2023-06-01',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        this.logger.error('Anthropic API request failed', {
          status: response.status,
          statusText: response.statusText,
          errorText
        });
        throw new Error(`Anthropic API request failed: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const res = (await response.json()) as any;
      
      if (!res.data || !Array.isArray(res.data)) {
        this.logger.error('Invalid response format from Anthropic API', { response: res });
        throw new Error('Invalid response format from Anthropic API');
      }

      const staticModelIds = this.staticModels.map((m) => m.name);
      const data = res.data.filter((model: any) => model.type === 'model' && !staticModelIds.includes(model.id));

      const dynamicModels = data.map((m: any) => ({
        name: m.id,
        label: `${m.display_name}`,
        provider: this.name,
        maxTokenAllowed: 32000,
      }));

      this.logger.info(`Successfully loaded ${dynamicModels.length} dynamic models from Anthropic`);
      return dynamicModels;
      
    } catch (error) {
      this.logger.error('Error fetching dynamic models from Anthropic', error);
      throw error;
    }
  }

  getModelInstance: (options: {
    model: string;
    serverEnv: Env;
    apiKeys?: Record<string, string>;
    providerSettings?: Record<string, IProviderSetting>;
  }) => LanguageModelV1 = (options) => {
    const { apiKeys, providerSettings, serverEnv, model } = options;
    
    this.logger.debug('Getting model instance for Anthropic', { model });
    
    const { apiKey } = this.getProviderBaseUrlAndKey({
      apiKeys,
      providerSettings,
      serverEnv: serverEnv as any,
      defaultBaseUrlKey: '',
      defaultApiTokenKey: 'ANTHROPIC_API_KEY',
    });

    if (!apiKey) {
      const errorMsg = `No API key available for Anthropic provider when creating model instance for ${model}`;
      this.logger.error(errorMsg);
      throw new Error(errorMsg);
    }

    try {
      const anthropic = createAnthropic({
        apiKey,
        headers: { 'anthropic-beta': 'output-128k-2025-02-19' },
      });

      this.logger.debug('Successfully created Anthropic model instance', { model });
      return anthropic(model);
    } catch (error) {
      this.logger.error('Failed to create Anthropic model instance', { model, error });
      throw error;
    }
  };
}
