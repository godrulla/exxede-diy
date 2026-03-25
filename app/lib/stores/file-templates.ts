import type { FileTemplate, ProjectScaffoldOptions } from './enhanced-file-operations';
import reactTypescriptTemplate from './templates/react-typescript';
import nextjsTypescriptTemplate from './templates/nextjs-typescript';
import expressApiTemplate from './templates/express-api';
import vanillaJsTemplate from './templates/vanilla-js';

/**
 * Predefined project templates for rapid scaffolding
 */
export const PROJECT_TEMPLATES: Record<string, FileTemplate> = {
  'react-typescript': reactTypescriptTemplate,
  'nextjs-typescript': nextjsTypescriptTemplate,
  'express-api': expressApiTemplate,
  'vanilla-js': vanillaJsTemplate,
};

/**
 * Process template variables in content
 */
export function processTemplate(content: string, variables: Record<string, string>): string {
  let processed = content;
  
  Object.entries(variables).forEach(([key, value]) => {
    const regex = new RegExp(`{{${key}}}`, 'g');
    processed = processed.replace(regex, value);
  });
  
  return processed;
}

// Cache for loaded website templates
let websiteTemplatesCache: Record<string, FileTemplate> | null = null;

/**
 * Lazy load website templates to improve performance
 */
async function loadWebsiteTemplates(): Promise<Record<string, FileTemplate>> {
  // Return cached version if available
  if (websiteTemplatesCache !== null) {
    return websiteTemplatesCache;
  }

  try {
    const [websiteTemplates, additionalTemplates] = await Promise.all([
      import('./website-templates'),
      import('./additional-website-templates'),
    ]);
    
    websiteTemplatesCache = {
      ...websiteTemplates.WEBSITE_TEMPLATES,
      ...additionalTemplates.ADDITIONAL_WEBSITE_TEMPLATES,
    };
    
    return websiteTemplatesCache;
  } catch (error) {
    console.warn('Failed to load website templates:', error);
    return {};
  }
}

/**
 * Get available templates (including lazily loaded ones)
 */
export async function getAvailableTemplates(): Promise<Array<{
  id: string;
  name: string;
  description: string;
}>> {
  const websiteTemplates = await loadWebsiteTemplates();
  const allTemplates = { ...PROJECT_TEMPLATES, ...websiteTemplates };
  
  return Object.values(allTemplates).map((template) => ({
    id: template.id,
    name: template.name,
    description: template.description,
  }));
}

/**
 * Get available templates synchronously (core templates only)
 */
export function getAvailableTemplatesSync(): Array<{
  id: string;
  name: string;
  description: string;
}> {
  return Object.values(PROJECT_TEMPLATES).map((template) => ({
    id: template.id,
    name: template.name,
    description: template.description,
  }));
}

/**
 * Get a specific template by ID
 */
export async function getTemplate(templateId: string): Promise<FileTemplate | undefined> {
  // Check core templates first
  if (PROJECT_TEMPLATES[templateId]) {
    return PROJECT_TEMPLATES[templateId];
  }
  
  // Load website templates if needed
  const websiteTemplates = await loadWebsiteTemplates();

  return websiteTemplates[templateId];
}

/**
 * Create a project from template
 */
export async function createProjectFromTemplate(
  templateId: string, 
  options: ProjectScaffoldOptions
): Promise<Array<{ path: string; content: string }>> {
  const template = await getTemplate(templateId);
  
  if (!template) {
    throw new Error(`Template '${templateId}' not found`);
  }

  const variables = {
    projectName: options.projectName,
    ...options.customVariables
  };

  return template.files.map(file => ({
    path: file.path,
    content: file.template ? processTemplate(file.content, variables) : file.content
  }));
}
