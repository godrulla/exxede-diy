export interface DesignScheme {
  palette: { [key: string]: string }; // Changed from string[] to object
  features: string[];
  font: string[];
}

export const defaultDesignScheme: DesignScheme = {
  palette: {
    primary: '#9E7FFF',
    secondary: '#38bdf8',
    accent: '#f472b6',
    background: '#171717',
    surface: '#262626',
    text: '#FFFFFF',
    textSecondary: '#A3A3A3',
    border: '#2F2F2F',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
  },
  features: ['rounded'],
  font: ['sans-serif'],
};

export const paletteRoles = [
  {
    key: 'primary',
    label: 'Primary',
    description: 'Main brand color - use for primary buttons, active links, and key interactive elements',
  },
  {
    key: 'secondary',
    label: 'Secondary',
    description: 'Supporting brand color - use for secondary buttons, inactive states, and complementary elements',
  },
  {
    key: 'accent',
    label: 'Accent',
    description: 'Highlight color - use for badges, notifications, focus states, and call-to-action elements',
  },
  {
    key: 'background',
    label: 'Background',
    description: 'Page backdrop - use for the main application/website background behind all content',
  },
  {
    key: 'surface',
    label: 'Surface',
    description: 'Elevated content areas - use for cards, modals, dropdowns, and panels that sit above the background',
  },
  { key: 'text', label: 'Text', description: 'Primary text - use for headings, body text, and main readable content' },
  {
    key: 'textSecondary',
    label: 'Text Secondary',
    description: 'Muted text - use for captions, placeholders, timestamps, and less important information',
  },
  {
    key: 'border',
    label: 'Border',
    description: 'Separators - use for input borders, dividers, table lines, and element outlines',
  },
  {
    key: 'success',
    label: 'Success',
    description: 'Positive feedback - use for success messages, completed states, and positive indicators',
  },
  {
    key: 'warning',
    label: 'Warning',
    description: 'Caution alerts - use for warning messages, pending states, and attention-needed indicators',
  },
  {
    key: 'error',
    label: 'Error',
    description: 'Error states - use for error messages, failed states, and destructive action indicators',
  },
];

export const designFeatures = [
  { key: 'rounded', label: 'Rounded Corners' },
  { key: 'border', label: 'Subtle Border' },
  { key: 'gradient', label: 'Gradient Accent' },
  { key: 'shadow', label: 'Soft Shadow' },
  { key: 'frosted-glass', label: 'Frosted Glass' },
];

export const designFonts = [
  { key: 'Inter', label: 'Inter', preview: 'Aa', family: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' },
  { key: 'JetBrains Mono', label: 'JetBrains Mono', preview: 'Aa', family: '"JetBrains Mono", "Fira Code", Consolas, monospace' },
  { key: 'Poppins', label: 'Poppins', preview: 'Aa', family: '"Poppins", -apple-system, BlinkMacSystemFont, sans-serif' },
  { key: 'Playfair Display', label: 'Playfair Display', preview: 'Aa', family: '"Playfair Display", Georgia, Times, serif' },
  { key: 'Fira Code', label: 'Fira Code', preview: '{;}', family: '"Fira Code", "JetBrains Mono", Consolas, monospace' },
  { key: 'Roboto', label: 'Roboto', preview: 'Aa', family: '"Roboto", -apple-system, BlinkMacSystemFont, sans-serif' },
  { key: 'Nunito', label: 'Nunito', preview: 'Aa', family: '"Nunito", -apple-system, BlinkMacSystemFont, sans-serif' },
  { key: 'Merriweather', label: 'Merriweather', preview: 'Aa', family: '"Merriweather", Georgia, Times, serif' },
  { key: 'Source Code Pro', label: 'Source Code Pro', preview: '<>', family: '"Source Code Pro", "Fira Code", monospace' },
  { key: 'Lora', label: 'Lora', preview: 'Aa', family: '"Lora", Georgia, Times, serif' },
  { key: 'Work Sans', label: 'Work Sans', preview: 'Aa', family: '"Work Sans", -apple-system, BlinkMacSystemFont, sans-serif' },
  { key: 'Space Grotesk', label: 'Space Grotesk', preview: 'Aa', family: '"Space Grotesk", -apple-system, BlinkMacSystemFont, sans-serif' }
];
