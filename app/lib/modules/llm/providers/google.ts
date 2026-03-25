import { BaseProvider } from '~/lib/modules/llm/base-provider';
import type { ModelInfo } from '~/lib/modules/llm/types';
import type { IProviderSetting } from '~/types/model';
import type { LanguageModelV1 } from 'ai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createScopedLogger } from '~/utils/logger';

export default class GoogleProvider extends BaseProvider {
  name = 'Google';
  getApiKeyLink = 'https://aistudio.google.com/app/apikey';
  protected logger = createScopedLogger(`Provider:${this.name}`);

  config = {
    apiTokenKey: 'GOOGLE_GENERATIVE_AI_API_KEY',
  };

  staticModels: ModelInfo[] = [
    // Latest Gemini 2.5 Series (2025) - Most Advanced
    { name: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro (Latest)', provider: 'Google', maxTokenAllowed: 2097152 },
    { name: 'gemini-2.5-flash-preview-05-20', label: 'Gemini 2.5 Flash Preview (#2 LMarena)', provider: 'Google', maxTokenAllowed: 1048576 },
    { name: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (Enhanced)', provider: 'Google', maxTokenAllowed: 1048576 },
    
    // Gemini 2.0 Series - Production Ready
    { name: 'gemini-2.0-pro', label: 'Gemini 2.0 Pro (Best for Coding)', provider: 'Google', maxTokenAllowed: 2097152 },
    { name: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash (Production)', provider: 'Google', maxTokenAllowed: 1048576 },
    
    // Legacy Gemini 1.5 Series (Deprecated after April 2025)
    { name: 'gemini-1.5-flash-latest', label: 'Gemini 1.5 Flash (Latest) [Legacy]', provider: 'Google', maxTokenAllowed: 1048576 },
    { name: 'gemini-1.5-flash-002', label: 'Gemini 1.5 Flash-002 [Legacy]', provider: 'Google', maxTokenAllowed: 1048576 },
    { name: 'gemini-1.5-flash-8b-latest', label: 'Gemini 1.5 Flash-8B (Latest) [Legacy]', provider: 'Google', maxTokenAllowed: 1048576 },
    { name: 'gemini-1.5-pro-latest', label: 'Gemini 1.5 Pro (Latest) [Legacy]', provider: 'Google', maxTokenAllowed: 2097152 },
    { name: 'gemini-1.5-pro-002', label: 'Gemini 1.5 Pro-002 [Legacy]', provider: 'Google', maxTokenAllowed: 2097152 },
    
    // Experimental Models
    { name: 'gemini-2.0-flash-exp', label: 'Gemini 2.0 Flash (Experimental)', provider: 'Google', maxTokenAllowed: 32768 },
    { name: 'gemini-exp-1206', label: 'Gemini Experimental 1206', provider: 'Google', maxTokenAllowed: 32768 },
    { name: 'learnlm-1.5-pro-experimental', label: 'LearnLM 1.5 Pro (Experimental)', provider: 'Google', maxTokenAllowed: 2097152 },
  ];

  async getDynamicModels(
    apiKeys?: Record<string, string>,
    settings?: IProviderSetting,
    serverEnv?: Record<string, string>,
  ): Promise<ModelInfo[]> {
    this.logger.info('Getting dynamic models for Google');
    
    const { apiKey } = this.getProviderBaseUrlAndKey({
      apiKeys,
      providerSettings: settings,
      serverEnv: serverEnv as any,
      defaultBaseUrlKey: '',
      defaultApiTokenKey: 'GOOGLE_GENERATIVE_AI_API_KEY',
    });

    if (!apiKey) {
      const errorMsg = `Missing API Key configuration for ${this.name} provider. Please set GOOGLE_GENERATIVE_AI_API_KEY in your environment variables.`;
      this.logger.error(errorMsg);
      throw new Error(errorMsg);
    }

    try {
      this.logger.debug('Making request to Google Generative AI API');
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`, {
        headers: {
          ['Content-Type']: 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        this.logger.error('Google API request failed', {
          status: response.status,
          statusText: response.statusText,
          errorText
        });
        throw new Error(`Google API request failed: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const res = (await response.json()) as any;

      if (!res.models || !Array.isArray(res.models)) {
        this.logger.error('Invalid response format from Google API', { response: res });
        throw new Error('Invalid response format from Google API');
      }

      const data = res.models.filter((model: any) => model.outputTokenLimit > 8000);

      const dynamicModels = data.map((m: any) => ({
        name: m.name.replace('models/', ''),
        label: `${m.displayName} - context ${Math.floor((m.inputTokenLimit + m.outputTokenLimit) / 1000) + 'k'}`,
        provider: this.name,
        maxTokenAllowed: m.inputTokenLimit + m.outputTokenLimit || 8000,
      }));

      this.logger.info(`Successfully loaded ${dynamicModels.length} dynamic models from Google`);
      return dynamicModels;

    } catch (error) {
      this.logger.error('Error fetching dynamic models from Google', error);
      throw error;
    }
  }

  getModelInstance(options: {
    model: string;
    serverEnv: any;
    apiKeys?: Record<string, string>;
    providerSettings?: Record<string, IProviderSetting>;
  }): LanguageModelV1 {
    const { model, serverEnv, apiKeys, providerSettings } = options;

    this.logger.debug('Getting model instance for Google', { model });

    const { apiKey } = this.getProviderBaseUrlAndKey({
      apiKeys,
      providerSettings: providerSettings?.[this.name],
      serverEnv: serverEnv as any,
      defaultBaseUrlKey: '',
      defaultApiTokenKey: 'GOOGLE_GENERATIVE_AI_API_KEY',
    });

    if (!apiKey) {
      const errorMsg = `No API key available for Google provider when creating model instance for ${model}`;
      this.logger.error(errorMsg);
      throw new Error(errorMsg);
    }

    try {
      const google = createGoogleGenerativeAI({
        apiKey,
      });

      this.logger.debug('Successfully created Google model instance', { model });
      return google(model);
    } catch (error) {
      this.logger.error('Failed to create Google model instance', { model, error });
      throw error;
    }
  }
}
