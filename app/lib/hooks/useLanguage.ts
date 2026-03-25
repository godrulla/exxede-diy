import { useState, useEffect } from 'react';

type Language = 'es' | 'en';

export const useLanguage = () => {
  const [language, setLanguage] = useState<Language>('es'); // Default to Spanish

  useEffect(() => {
    // Check localStorage first
    const savedLanguage = localStorage.getItem('exxede_language') as Language;
    if (savedLanguage && ['es', 'en'].includes(savedLanguage)) {
      setLanguage(savedLanguage);
      return;
    }

    // Auto-detect language from browser
    const browserLanguage = navigator.language.toLowerCase();
    if (browserLanguage.startsWith('es')) {
      setLanguage('es');
    } else if (browserLanguage.startsWith('en')) {
      setLanguage('en');
    }
    // Default remains 'es' for Hispanic market focus
  }, []);

  const changeLanguage = (newLanguage: Language) => {
    setLanguage(newLanguage);
    localStorage.setItem('exxede_language', newLanguage);
  };

  return { language, changeLanguage };
};

// Centralized translations for the entire app
export const translations = {
  es: {
    // Navigation
    home: 'Inicio',
    settings: 'Configuración',
    models: 'Modelos',
    profile: 'Perfil',
    
    // Common actions
    save: 'Guardar',
    cancel: 'Cancelar',
    delete: 'Eliminar',
    edit: 'Editar',
    add: 'Agregar',
    loading: 'Cargando...',
    
    // Chat interface
    chatPlaceholder: '¿Qué vamos a crear hoy?',
    discussPlaceholder: '¿De qué te gustaría hablar?',
    sendMessage: 'Enviar mensaje',
    
    // Terminal
    terminal: 'Terminal de Exxede',
    terminalError: 'Error en Terminal',
    
    // Errors
    errorOccurred: 'Ocurrió un error',
    previewError: 'Encontramos un error ejecutando la vista previa. ¿Te gustaría que Exxede analice y ayude a resolver este problema?',
    terminalCommandError: 'Encontramos un error ejecutando comandos de terminal. ¿Te gustaría que Exxede analice y ayude a resolver este problema?',
    askExxede: 'Preguntar a Exxede',
    
    // Model settings
    modelSettings: 'Configuración de Modelos',
    modelSettingsDescription: 'Configura tus modelos de IA preferidos y claves API para funcionalidad avanzada.',
    aiModelConfig: 'Configuración de Modelo de IA',
    apiKeyManagement: 'Gestión de Claves API',
    premiumFeature: 'Función Premium',
    premiumRequired: 'Premium Requerido',
    optimizedForLatam: 'Optimizado para Hispanoamérica',
    
    // Features for Hispanic market
    localSupport: 'Soporte Local',
    spanishFirst: 'Español Primero',
    latinAmericaFocus: 'Enfoque en Latinoamérica',
    culturalAdaptation: 'Adaptación Cultural',
    
    // Time zones (common in Latin America)
    timeZones: {
      mexicoCentral: 'México Central',
      colombiaBogota: 'Colombia/Bogotá',
      argentinaBuenosAires: 'Argentina/Buenos Aires',
      chileStandard: 'Chile Estándar',
      peruLima: 'Perú/Lima',
    },
    
    // Common dev terms in Spanish
    development: 'desarrollo',
    frontend: 'frontend',
    backend: 'backend',
    database: 'base de datos',
    api: 'API',
    component: 'componente',
    function: 'función',
    variable: 'variable',
  },
  en: {
    // Navigation
    home: 'Home',
    settings: 'Settings',
    models: 'Models',
    profile: 'Profile',
    
    // Common actions
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    add: 'Add',
    loading: 'Loading...',
    
    // Chat interface
    chatPlaceholder: 'How can Exxede help you today?',
    discussPlaceholder: 'What would you like to discuss?',
    sendMessage: 'Send message',
    
    // Terminal
    terminal: 'Exxede Terminal',
    terminalError: 'Terminal Error',
    
    // Errors
    errorOccurred: 'An error occurred',
    previewError: 'We encountered an error while running the preview. Would you like Exxede to analyze and help resolve this issue?',
    terminalCommandError: 'We encountered an error while running terminal commands. Would you like Exxede to analyze and help resolve this issue?',
    askExxede: 'Ask Exxede',
    
    // Model settings
    modelSettings: 'Model Settings',
    modelSettingsDescription: 'Configure your preferred AI models and API keys for enhanced functionality.',
    aiModelConfig: 'AI Model Configuration',
    apiKeyManagement: 'API Key Management',
    premiumFeature: 'Premium Feature',
    premiumRequired: 'Premium Required',
    optimizedForLatam: 'Optimized for Latin America',
    
    // Features for Hispanic market
    localSupport: 'Local Support',
    spanishFirst: 'Spanish First',
    latinAmericaFocus: 'Latin America Focus',
    culturalAdaptation: 'Cultural Adaptation',
    
    // Time zones
    timeZones: {
      mexicoCentral: 'Mexico Central',
      colombiaBogota: 'Colombia/Bogotá',
      argentinaBuenosAires: 'Argentina/Buenos Aires',
      chileStandard: 'Chile Standard',
      peruLima: 'Peru/Lima',
    },
    
    // Common dev terms
    development: 'development',
    frontend: 'frontend',
    backend: 'backend',
    database: 'database',
    api: 'API',
    component: 'component',
    function: 'function',
    variable: 'variable',
  },
} as const;

export type TranslationKey = keyof typeof translations.es;