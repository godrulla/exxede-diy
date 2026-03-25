import { createScopedLogger } from '~/utils/logger';

const logger = createScopedLogger('env.server');

/**
 * Server-side environment variable loader that handles both development and production
 * Provides a unified interface for accessing environment variables across different contexts
 */
export class ServerEnvironment {
  private static _instance: ServerEnvironment;
  private _envCache: Record<string, string> = {};
  private _initialized = false;

  private constructor() {
    this.initialize();
  }

  static getInstance(): ServerEnvironment {
    if (!ServerEnvironment._instance) {
      ServerEnvironment._instance = new ServerEnvironment();
    }
    return ServerEnvironment._instance;
  }

  private initialize() {
    if (this._initialized) {
      return;
    }

    try {
      // In development, process.env should have the values from .env.local
      // In production/Cloudflare, we'll get them from the context
      this._envCache = { ...process.env } as Record<string, string>;
      
      logger.info('Environment initialized', {
        hasAnthropic: !!this._envCache.ANTHROPIC_API_KEY,
        hasGoogle: !!this._envCache.GOOGLE_GENERATIVE_AI_API_KEY,
        hasOpenAI: !!this._envCache.OPENAI_API_KEY,
        nodeEnv: this._envCache.NODE_ENV || 'development'
      });

      this._initialized = true;
    } catch (error) {
      logger.error('Failed to initialize environment', error);
    }
  }

  /**
   * Update environment with Cloudflare context (for production)
   */
  updateWithCloudflareEnv(cloudflareEnv: Record<string, string>) {
    if (cloudflareEnv) {
      // Merge Cloudflare environment with existing environment
      // Cloudflare env takes precedence in production
      this._envCache = { ...this._envCache, ...cloudflareEnv };
      
      logger.info('Environment updated with Cloudflare context', {
        hasAnthropic: !!this._envCache.ANTHROPIC_API_KEY,
        hasGoogle: !!this._envCache.GOOGLE_GENERATIVE_AI_API_KEY,
        hasOpenAI: !!this._envCache.OPENAI_API_KEY,
      });
    }
  }

  /**
   * Get environment variable with fallback
   */
  get(key: string, fallback?: string): string | undefined {
    return this._envCache[key] || fallback;
  }

  /**
   * Get all environment variables
   */
  getAll(): Record<string, string> {
    return { ...this._envCache };
  }

  /**
   * Check if API key exists for a provider
   */
  hasApiKey(provider: string): boolean {
    const keyMapping: Record<string, string> = {
      'Anthropic': 'ANTHROPIC_API_KEY',
      'Google': 'GOOGLE_GENERATIVE_AI_API_KEY',
      'OpenAI': 'OPENAI_API_KEY',
      'Groq': 'GROQ_API_KEY',
      'DeepSeek': 'DEEPSEEK_API_KEY',
      'Mistral': 'MISTRAL_API_KEY',
      'xAI': 'XAI_API_KEY',
      'Perplexity': 'PERPLEXITY_API_KEY',
      'Cohere': 'COHERE_API_KEY',
    };

    const keyName = keyMapping[provider];
    if (!keyName) {
      logger.warn(`Unknown provider: ${provider}`);
      return false;
    }

    const hasKey = !!this._envCache[keyName];
    logger.debug(`API key check for ${provider} (${keyName}): ${hasKey}`);
    return hasKey;
  }

  /**
   * Get API key for a specific provider
   */
  getApiKey(provider: string): string | undefined {
    const keyMapping: Record<string, string> = {
      'Anthropic': 'ANTHROPIC_API_KEY',
      'Google': 'GOOGLE_GENERATIVE_AI_API_KEY',
      'OpenAI': 'OPENAI_API_KEY',
      'Groq': 'GROQ_API_KEY',
      'DeepSeek': 'DEEPSEEK_API_KEY',
      'Mistral': 'MISTRAL_API_KEY',
      'xAI': 'XAI_API_KEY',
      'Perplexity': 'PERPLEXITY_API_KEY',
      'Cohere': 'COHERE_API_KEY',
    };

    const keyName = keyMapping[provider];
    if (!keyName) {
      logger.warn(`Unknown provider: ${provider}`);
      return undefined;
    }

    const apiKey = this._envCache[keyName];
    logger.debug(`Getting API key for ${provider} (${keyName}): ${apiKey ? '[REDACTED]' : 'NOT_FOUND'}`);
    return apiKey;
  }

  /**
   * Debug information about current environment
   */
  getDebugInfo() {
    const providers = [
      'Anthropic', 'Google', 'OpenAI', 'Groq', 'DeepSeek', 
      'Mistral', 'xAI', 'Perplexity', 'Cohere'
    ];

    return {
      initialized: this._initialized,
      nodeEnv: this._envCache.NODE_ENV || 'development',
      providers: providers.map(provider => ({
        name: provider,
        hasApiKey: this.hasApiKey(provider)
      })),
      totalEnvVars: Object.keys(this._envCache).length
    };
  }
}

/**
 * Helper function to get the server environment instance
 */
export function getServerEnv() {
  return ServerEnvironment.getInstance();
}

/**
 * Helper function to get environment variables with Cloudflare context support
 */
export function getEnvironmentVariables(cloudflareEnv?: Record<string, string>): Record<string, string> {
  const serverEnv = getServerEnv();
  
  if (cloudflareEnv) {
    serverEnv.updateWithCloudflareEnv(cloudflareEnv);
  }
  
  return serverEnv.getAll();
}