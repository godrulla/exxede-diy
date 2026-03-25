import type { IProviderSetting } from '~/types/model';
import { BaseProvider } from './base-provider';
import type { ModelInfo, ProviderInfo } from './types';
import * as providers from './registry';
import { createScopedLogger } from '~/utils/logger';

const logger = createScopedLogger('LLMManager');

// Connection pooling and caching interfaces
interface CachedRequest {
  data: any;
  timestamp: number;
  ttl: number;
}

interface ConnectionPool {
  activeConnections: number;
  maxConnections: number;
  queue: Array<() => void>;
}

export class LLMManager {
  private static _instance: LLMManager;
  private _providers: Map<string, BaseProvider> = new Map();
  private _modelList: ModelInfo[] = [];
  private _requestCache: Map<string, CachedRequest> = new Map();
  private _connectionPools: Map<string, ConnectionPool> = new Map();
  private _rateLimiters: Map<string, { lastRequest: number; requestsPerSecond: number }> = new Map();

  private constructor() {
    this._registerProvidersFromDirectory();
    this._setupCleanupInterval();
  }

  static getInstance(): LLMManager {
    if (!LLMManager._instance) {
      LLMManager._instance = new LLMManager();
    }

    return LLMManager._instance;
  }

  // Setup periodic cleanup for expired cache entries
  private _setupCleanupInterval() {
    setInterval(() => {
      const now = Date.now();
      for (const [key, cached] of this._requestCache.entries()) {
        if (now - cached.timestamp > cached.ttl) {
          this._requestCache.delete(key);
        }
      }
    }, 60000); // Clean up every minute
  }

  // Create cache key for requests
  private _createCacheKey(provider: string, method: string, params: any): string {
    return `${provider}:${method}:${JSON.stringify(params)}`;
  }

  // Get cached request or execute new one
  private async _getCachedRequest<T>(
    cacheKey: string,
    ttl: number,
    executor: () => Promise<T>
  ): Promise<T> {
    const cached = this._requestCache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      logger.debug(`Cache hit for ${cacheKey}`);
      return cached.data as T;
    }

    logger.debug(`Cache miss for ${cacheKey}, executing request`);
    const result = await executor();
    
    this._requestCache.set(cacheKey, {
      data: result,
      timestamp: Date.now(),
      ttl,
    });

    return result;
  }

  // Connection pooling for providers
  private _getConnectionPool(providerName: string): ConnectionPool {
    if (!this._connectionPools.has(providerName)) {
      this._connectionPools.set(providerName, {
        activeConnections: 0,
        maxConnections: 10, // Allow 10 concurrent connections per provider
        queue: [],
      });
    }
    return this._connectionPools.get(providerName)!;
  }

  // Execute request with connection pooling
  private async _executeWithConnectionPool<T>(
    providerName: string,
    executor: () => Promise<T>
  ): Promise<T> {
    const pool = this._getConnectionPool(providerName);
    
    if (pool.activeConnections >= pool.maxConnections) {
      // Wait in queue
      await new Promise<void>((resolve) => {
        pool.queue.push(resolve);
      });
    }

    pool.activeConnections++;
    
    try {
      return await executor();
    } finally {
      pool.activeConnections--;
      
      // Process queue
      if (pool.queue.length > 0) {
        const next = pool.queue.shift();
        if (next) next();
      }
    }
  }

  // Rate limiting
  private _checkRateLimit(providerName: string): void {
    const rateLimiter = this._rateLimiters.get(providerName);
    const now = Date.now();
    
    if (rateLimiter) {
      const timeSinceLastRequest = now - rateLimiter.lastRequest;
      const minInterval = 1000 / rateLimiter.requestsPerSecond;
      
      if (timeSinceLastRequest < minInterval) {
        const delay = minInterval - timeSinceLastRequest;
        logger.debug(`Rate limiting ${providerName}, waiting ${delay}ms`);
        return new Promise(resolve => setTimeout(resolve, delay)) as any;
      }
    }
    
    this._rateLimiters.set(providerName, {
      lastRequest: now,
      requestsPerSecond: 10, // 10 requests per second default
    });
  }

  private async _registerProvidersFromDirectory() {
    try {
      /*
       * Dynamically import all files from the providers directory
       * const providerModules = import.meta.glob('./providers/*.ts', { eager: true });
       */

      // Look for exported classes that extend BaseProvider
      for (const exportedItem of Object.values(providers)) {
        if (typeof exportedItem === 'function' && exportedItem.prototype instanceof BaseProvider) {
          const provider = new exportedItem();

          try {
            this.registerProvider(provider);
          } catch (error: any) {
            logger.warn('Failed To Register Provider: ', provider.name, 'error:', error.message);
          }
        }
      }
    } catch (error) {
      logger.error('Error registering providers:', error);
    }
  }

  registerProvider(provider: BaseProvider) {
    if (this._providers.has(provider.name)) {
      logger.warn(`Provider ${provider.name} is already registered. Skipping.`);
      return;
    }

    logger.info('Registering Provider: ', provider.name);
    this._providers.set(provider.name, provider);
    this._modelList = [...this._modelList, ...provider.staticModels];
  }

  getProvider(name: string): BaseProvider | undefined {
    return this._providers.get(name);
  }

  getAllProviders(): BaseProvider[] {
    return Array.from(this._providers.values());
  }

  getModelList(): ModelInfo[] {
    return this._modelList;
  }

  async updateModelList(options: {
    apiKeys?: Record<string, string>;
    providerSettings?: Record<string, IProviderSetting>;
    serverEnv?: Record<string, string>;
  }): Promise<ModelInfo[]> {
    const { apiKeys, providerSettings, serverEnv } = options;

    // Create cache key for model list
    const cacheKey = this._createCacheKey('manager', 'updateModelList', options);
    
    return this._getCachedRequest(
      cacheKey,
      300000, // 5 minutes TTL
      async () => {
        let enabledProviders = Array.from(this._providers.values()).map((p) => p.name);

        if (providerSettings && Object.keys(providerSettings).length > 0) {
          enabledProviders = enabledProviders.filter((p) => providerSettings[p].enabled);
        }

        // Get dynamic models from all providers that support them with connection pooling
        const dynamicModels = await Promise.all(
          Array.from(this._providers.values())
            .filter((provider) => enabledProviders.includes(provider.name))
            .filter(
              (provider): provider is BaseProvider & Required<Pick<ProviderInfo, 'getDynamicModels'>> =>
                !!provider.getDynamicModels,
            )
            .map(async (provider) => {
              return this._executeWithConnectionPool(provider.name, async () => {
                this._checkRateLimit(provider.name);
                
                const cachedModels = provider.getModelsFromCache(options);

                if (cachedModels) {
                  return cachedModels;
                }

                const dynamicModels = await provider
                  .getDynamicModels(apiKeys, providerSettings?.[provider.name], serverEnv)
                  .then((models) => {
                    logger.info(`Caching ${models.length} dynamic models for ${provider.name}`);
                    provider.storeDynamicModels(options, models);

                    return models;
                  })
                  .catch((err) => {
                    logger.error(`Error getting dynamic models ${provider.name} :`, err);
                    return [];
                  });

                return dynamicModels;
              });
            }),
        );
        
        const staticModels = Array.from(this._providers.values()).flatMap((p) => p.staticModels || []);
        const dynamicModelsFlat = dynamicModels.flat();
        const dynamicModelKeys = dynamicModelsFlat.map((d) => `${d.name}-${d.provider}`);
        const filteredStaticModesl = staticModels.filter((m) => !dynamicModelKeys.includes(`${m.name}-${m.provider}`));

        // Combine static and dynamic models
        const modelList = [...dynamicModelsFlat, ...filteredStaticModesl];
        modelList.sort((a, b) => a.name.localeCompare(b.name));
        this._modelList = modelList;

        return modelList;
      }
    );
  }
  getStaticModelList() {
    return [...this._providers.values()].flatMap((p) => p.staticModels || []);
  }
  async getModelListFromProvider(
    providerArg: BaseProvider,
    options: {
      apiKeys?: Record<string, string>;
      providerSettings?: Record<string, IProviderSetting>;
      serverEnv?: Record<string, string>;
    },
  ): Promise<ModelInfo[]> {
    const provider = this._providers.get(providerArg.name);

    if (!provider) {
      throw new Error(`Provider ${providerArg.name} not found`);
    }

    const staticModels = provider.staticModels || [];

    if (!provider.getDynamicModels) {
      return staticModels;
    }

    const { apiKeys, providerSettings, serverEnv } = options;

    const cachedModels = provider.getModelsFromCache({
      apiKeys,
      providerSettings,
      serverEnv,
    });

    if (cachedModels) {
      logger.info(`Found ${cachedModels.length} cached models for ${provider.name}`);
      return [...cachedModels, ...staticModels];
    }

    logger.info(`Getting dynamic models for ${provider.name}`);

    const dynamicModels = await provider
      .getDynamicModels?.(apiKeys, providerSettings?.[provider.name], serverEnv)
      .then((models) => {
        logger.info(`Got ${models.length} dynamic models for ${provider.name}`);
        provider.storeDynamicModels(options, models);

        return models;
      })
      .catch((err) => {
        logger.error(`Error getting dynamic models ${provider.name} :`, err);
        return [];
      });
    const dynamicModelsName = dynamicModels.map((d) => d.name);
    const filteredStaticList = staticModels.filter((m) => !dynamicModelsName.includes(m.name));
    const modelList = [...dynamicModels, ...filteredStaticList];
    modelList.sort((a, b) => a.name.localeCompare(b.name));

    return modelList;
  }
  getStaticModelListFromProvider(providerArg: BaseProvider) {
    const provider = this._providers.get(providerArg.name);

    if (!provider) {
      throw new Error(`Provider ${providerArg.name} not found`);
    }

    return [...(provider.staticModels || [])];
  }

  getDefaultProvider(): BaseProvider {
    const firstProvider = this._providers.values().next().value;

    if (!firstProvider) {
      throw new Error('No providers registered');
    }

    return firstProvider;
  }
}
