import { cloudflareDevProxyVitePlugin as remixCloudflareDevProxy, vitePlugin as remixVitePlugin } from '@remix-run/dev';
import UnoCSS from 'unocss/vite';
import { defineConfig, type ViteDevServer } from 'vite';
import { nodePolyfills } from 'vite-plugin-node-polyfills';
import { optimizeCssModules } from 'vite-plugin-optimize-css-modules';
import tsconfigPaths from 'vite-tsconfig-paths';
import * as dotenv from 'dotenv';
import { execSync } from 'child_process';
import { readFileSync } from 'fs';
import { join } from 'path';

// Load environment variables from .env.local first, then .env
dotenv.config({ path: '.env.local' });
dotenv.config();

// Cache git info to avoid expensive execSync calls on every build
let gitInfoCache: any = null;

// Get detailed git info with fallbacks (cached)
const getGitInfo = () => {
  if (gitInfoCache) {
    return gitInfoCache;
  }

  try {
    // Use a single git command to get multiple pieces of info at once
    const gitOutput = execSync('git log -1 --format="%H|%h|%cd|%an|%ae"').toString().trim();
    const [fullHash, shortHash, commitTime, author, email] = gitOutput.split('|');
    
    const branch = execSync('git rev-parse --abbrev-ref HEAD').toString().trim();
    const remoteUrl = execSync('git config --get remote.origin.url').toString().trim();
    
    gitInfoCache = {
      commitHash: shortHash,
      branch,
      commitTime,
      author,
      email,
      remoteUrl,
      repoName: remoteUrl
        .replace(/^.*github.com[:/]/, '')
        .replace(/\.git$/, ''),
    };
    
    return gitInfoCache;
  } catch {
    gitInfoCache = {
      commitHash: 'no-git-info',
      branch: 'unknown',
      commitTime: 'unknown',
      author: 'unknown',
      email: 'unknown',
      remoteUrl: 'unknown',
      repoName: 'unknown',
    };
    
    return gitInfoCache;
  }
};

// Cache package.json info to avoid repeated file reads
let packageJsonCache: any = null;

// Read package.json with detailed dependency info (cached)
const getPackageJson = () => {
  if (packageJsonCache) {
    return packageJsonCache;
  }

  try {
    const pkgPath = join(process.cwd(), 'package.json');
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'));

    packageJsonCache = {
      name: pkg.name,
      description: pkg.description,
      license: pkg.license,
      dependencies: pkg.dependencies || {},
      devDependencies: pkg.devDependencies || {},
      peerDependencies: pkg.peerDependencies || {},
      optionalDependencies: pkg.optionalDependencies || {},
    };
    
    return packageJsonCache;
  } catch {
    packageJsonCache = {
      name: 'exxede.diy',
      description: 'A DIY LLM interface',
      license: 'MIT',
      dependencies: {},
      devDependencies: {},
      peerDependencies: {},
      optionalDependencies: {},
    };
    
    return packageJsonCache;
  }
};

const pkg = getPackageJson();
const gitInfo = getGitInfo();

export default defineConfig((config) => {
  return {
    server: {
    allowedHosts: ["mathematics-rim-evaluate-loop.trycloudflare.com", "trycloudflare.com"],
      watch: {
        // Exclude large files from hot reload and reduce memory usage
        ignored: [
          '**/website-templates.ts',
          '**/additional-website-templates.ts',
          '**/file-templates.ts',
          '**/template-registry.ts',
          '**/templates/**',
          '**/node_modules/**',
          '**/firebase/**',
          '**/dataconnect/**',
          '**/functions/**'
        ]
      }
    },
    resolve: {
      alias: {
        path: 'path-browserify',
      },
    },
    define: {
      __COMMIT_HASH: JSON.stringify(gitInfo.commitHash),
      __GIT_BRANCH: JSON.stringify(gitInfo.branch),
      __GIT_COMMIT_TIME: JSON.stringify(gitInfo.commitTime),
      __GIT_AUTHOR: JSON.stringify(gitInfo.author),
      __GIT_EMAIL: JSON.stringify(gitInfo.email),
      __GIT_REMOTE_URL: JSON.stringify(gitInfo.remoteUrl),
      __GIT_REPO_NAME: JSON.stringify(gitInfo.repoName),
      __APP_VERSION: JSON.stringify(process.env.npm_package_version),
      __PKG_NAME: JSON.stringify(pkg.name),
      __PKG_DESCRIPTION: JSON.stringify(pkg.description),
      __PKG_LICENSE: JSON.stringify(pkg.license),
      __PKG_DEPENDENCIES: JSON.stringify(pkg.dependencies),
      __PKG_DEV_DEPENDENCIES: JSON.stringify(pkg.devDependencies),
      __PKG_PEER_DEPENDENCIES: JSON.stringify(pkg.peerDependencies),
      __PKG_OPTIONAL_DEPENDENCIES: JSON.stringify(pkg.optionalDependencies),
      'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV),
    },
    build: {
      target: 'esnext',
      minify: 'esbuild', // Use faster esbuild minifier instead of memory-intensive terser
      // Additional memory optimizations
      emptyOutDir: true,
      reportCompressedSize: false, // Skip gzip size reporting to save memory
      rollupOptions: {
        external: [
          '@stripe/stripe-js',
          // Temporarily externalize large packages that aren't critical for initial deployment
          'firebase',
          '@firebase/app',
          '@firebase/auth',
          '@firebase/firestore',
          'electron',
          'electron-store',
          'electron-updater',
        ],
        output: {
          // More aggressive chunking to reduce memory pressure
          manualChunks: (id) => {
            // Node modules chunking
            if (id.includes('node_modules')) {
              // AI SDK packages
              if (id.includes('@ai-sdk/anthropic')) return 'ai-anthropic';
              if (id.includes('@ai-sdk/openai')) return 'ai-openai';
              if (id.includes('@ai-sdk/google')) return 'ai-google';
              if (id.includes('@ai-sdk/groq')) return 'ai-groq';
              if (id.includes('@ai-sdk/')) return 'ai-misc';
              
              // CodeMirror packages
              if (id.includes('@codemirror/state') || id.includes('@codemirror/view') || id.includes('@codemirror/language')) return 'codemirror-core';
              if (id.includes('@codemirror/lang-')) return 'codemirror-langs';
              if (id.includes('@codemirror/')) return 'codemirror-misc';
              
              // UI libraries
              if (id.includes('@radix-ui/')) return 'ui-radix';
              if (id.includes('framer-motion')) return 'ui-motion';
              if (id.includes('react-beautiful-dnd') || id.includes('react-dnd')) return 'ui-dnd';
              if (id.includes('react-') && !id.includes('react/') && !id.includes('react-dom/')) return 'ui-react';
              
              // Core React
              if (id.includes('react/') || id.includes('react-dom/')) return 'react-core';
              
              // Remix
              if (id.includes('@remix-run/')) return 'remix-core';
              
              // Firebase
              if (id.includes('firebase') || id.includes('@firebase/')) return 'firebase';
              
              // Other large packages
              if (id.includes('xterm')) return 'terminal';
              if (id.includes('chart.js')) return 'charts';
              
              // Generic vendor chunk for remaining
              return 'vendor';
            }
          }
        },
        // Reduce rollup memory usage
        maxParallelFileOps: 1,
      },
      chunkSizeWarningLimit: 500,
      // Disable source maps in production to save memory
      sourcemap: false,
    },
    plugins: [
      nodePolyfills({
        include: ['buffer', 'process', 'util', 'stream', 'path'],
        globals: {
          Buffer: true,
          process: true,
          global: true,
        },
        protocolImports: true,
        exclude: ['child_process', 'fs'],
      }),
      {
        name: 'buffer-polyfill',
        transform(code, id) {
          if (id.includes('env.mjs')) {
            return {
              code: `import { Buffer } from 'buffer';\n${code}`,
              map: null,
            };
          }

          return null;
        },
      },
      config.mode !== 'test' && remixCloudflareDevProxy(),
      remixVitePlugin({
        future: {
          v3_fetcherPersist: true,
          v3_relativeSplatPath: true,
          v3_throwAbortReason: true,
          v3_lazyRouteDiscovery: true,
        },
      }),
      UnoCSS(),
      tsconfigPaths(),
      chrome129IssuePlugin(),
      config.mode === 'production' && optimizeCssModules({ apply: 'build' }),
    ],
    envPrefix: [
      'VITE_',
      'OPENAI_LIKE_API_BASE_URL',
      'OLLAMA_API_BASE_URL',
      'LMSTUDIO_API_BASE_URL',
      'TOGETHER_API_BASE_URL',
    ],
    css: {
      preprocessorOptions: {
        scss: {
          api: 'modern-compiler',
        },
      },
    },
  };
});

function chrome129IssuePlugin() {
  return {
    name: 'chrome129IssuePlugin',
    configureServer(server: ViteDevServer) {
      server.middlewares.use((req, res, next) => {
        const raw = req.headers['user-agent']?.match(/Chrom(e|ium)\/([0-9]+)\./);

        if (raw) {
          const version = parseInt(raw[2], 10);

          if (version === 129) {
            res.setHeader('content-type', 'text/html');
            res.end(
              '<body><h1>Please use Chrome Canary for testing.</h1><p>Chrome 129 has an issue with JavaScript modules & Vite local development, see <a href="https://github.com/stackblitz/bolt.new/issues/86#issuecomment-2395519258">for more information.</a></p><p><b>Note:</b> This only impacts <u>local development</u>. `pnpm run build` and `pnpm run start` will work fine in this browser.</p></body>',
            );

            return;
          }
        }

        next();
      });
    },
  };
}