/**
 * Lightweight template registry for improved performance
 * Only loads template metadata, not the full content
 */

export interface TemplateMetadata {
  id: string;
  name: string;
  description: string;
  category: 'framework' | 'website' | 'api';
  tags: string[];
  preview?: string;
}

/**
 * Template metadata registry - lightweight for fast loading
 */
export const TEMPLATE_REGISTRY: Record<string, TemplateMetadata> = {
  'react-typescript': {
    id: 'react-typescript',
    name: 'React TypeScript App',
    description: 'Modern React application with TypeScript, Vite, and essential tooling',
    category: 'framework',
    tags: ['react', 'typescript', 'vite']
  },
  'nextjs-typescript': {
    id: 'nextjs-typescript',
    name: 'Next.js TypeScript App',
    description: 'Next.js application with TypeScript, App Router, and Tailwind CSS',
    category: 'framework',
    tags: ['nextjs', 'typescript', 'tailwind']
  },
  'express-api': {
    id: 'express-api',
    name: 'Express.js API',
    description: 'RESTful API with Express.js, TypeScript, and essential middleware',
    category: 'api',
    tags: ['express', 'api', 'typescript']
  },
  'vanilla-js': {
    id: 'vanilla-js',
    name: 'Vanilla JavaScript',
    description: 'Simple HTML, CSS, and JavaScript project with modern tooling',
    category: 'framework',
    tags: ['vanilla', 'javascript', 'html']
  },
  // Website templates - loaded lazily
  'social-media-website': {
    id: 'social-media-website',
    name: 'Social Media Website',
    description: 'Modern social networking platform with posts, profiles, and real-time features',
    category: 'website',
    tags: ['social', 'nextjs', 'framer-motion']
  },
  'blog-website': {
    id: 'blog-website',
    name: 'Blog Website',
    description: 'Clean, minimalist blog with professional typography and newsletter signup',
    category: 'website',
    tags: ['blog', 'nextjs', 'typography']
  },
  'search-engine-website': {
    id: 'search-engine-website',
    name: 'Search Engine Website',
    description: 'Clean search interface with voice search and dark mode support',
    category: 'website',
    tags: ['search', 'vanilla', 'voice']
  },
  'news-media-website': {
    id: 'news-media-website',
    name: 'News & Media Website',
    description: 'Professional news platform with breaking news tickers and multimedia content',
    category: 'website',
    tags: ['news', 'media', 'nextjs']
  },
  'ecommerce-website': {
    id: 'ecommerce-website',
    name: 'E-commerce Website',
    description: 'Modern online store with product catalogs, shopping cart, and payment integration',
    category: 'website',
    tags: ['ecommerce', 'shopping', 'nextjs']
  }
};

/**
 * Get template metadata quickly without loading full templates
 */
export function getTemplateMetadata(templateId: string): TemplateMetadata | undefined {
  return TEMPLATE_REGISTRY[templateId];
}

/**
 * Get all template metadata by category
 */
export function getTemplatesByCategory(category: TemplateMetadata['category']): TemplateMetadata[] {
  return Object.values(TEMPLATE_REGISTRY).filter(template => template.category === category);
}

/**
 * Search templates by tags or name
 */
export function searchTemplates(query: string): TemplateMetadata[] {
  const lowerQuery = query.toLowerCase();
  return Object.values(TEMPLATE_REGISTRY).filter(template =>
    template.name.toLowerCase().includes(lowerQuery) ||
    template.description.toLowerCase().includes(lowerQuery) ||
    template.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
  );
}

/**
 * Get all template metadata (fast operation)
 */
export function getAllTemplateMetadata(): TemplateMetadata[] {
  return Object.values(TEMPLATE_REGISTRY);
}