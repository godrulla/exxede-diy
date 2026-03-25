import { json } from '@remix-run/cloudflare';
import type { LoaderFunctionArgs } from '@remix-run/cloudflare';
import { getServerEnv } from '~/lib/env.server';
import { LLMManager } from '~/lib/modules/llm/manager';

/**
 * Debug endpoint to help diagnose environment variable and provider issues
 * Only available in development mode for security
 */
export async function loader({ context }: LoaderFunctionArgs) {
  // Only allow in development
  const nodeEnv = process.env.NODE_ENV || 'development';
  if (nodeEnv === 'production') {
    return new Response('Not available in production', { status: 403 });
  }

  try {
    const serverEnv = getServerEnv();
    const llmManager = LLMManager.getInstance(context.cloudflare?.env as any);

    // Get debug information
    const debugInfo = {
      environment: {
        ...serverEnv.getDebugInfo(),
        currentNodeEnv: nodeEnv
      },
      providers: llmManager.getAllProviders().map(provider => ({
        name: provider.name,
        hasApiKey: serverEnv.hasApiKey(provider.name),
        staticModelsCount: provider.staticModels?.length || 0,
        config: {
          apiTokenKey: provider.config.apiTokenKey,
          baseUrl: provider.config.baseUrl,
          baseUrlKey: provider.config.baseUrlKey
        }
      })),
      cloudflareContext: {
        hasCloudflareEnv: !!context.cloudflare?.env,
        cloudflareEnvKeys: context.cloudflare?.env ? Object.keys(context.cloudflare.env) : []
      }
    };

    return json(debugInfo);
  } catch (error) {
    return json({ 
      error: 'Failed to get debug info', 
      message: error instanceof Error ? error.message : String(error) 
    }, { status: 500 });
  }
}