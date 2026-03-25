import type { FileTemplate } from './enhanced-file-operations';

/**
 * Additional Website Templates for specific use cases
 */
export const ADDITIONAL_WEBSITE_TEMPLATES: Record<string, FileTemplate> = {
  'search-engine-website': {
    id: 'search-engine-website',
    name: 'Search Engine Website',
    description: 'Clean search engine interface with voice search and dark mode support',
    files: [
      {
        path: 'index.html',
        content: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{projectName}} - Search the Web</title>
    <link rel="stylesheet" href="style.css">
    <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🔍</text></svg>">
</head>
<body>
    <div class="container">
        <!-- Header -->
        <header class="header">
            <div class="header-content">
                <div class="logo">{{projectName}}</div>
                <div class="header-controls">
                    <button class="theme-toggle" id="themeToggle" aria-label="Toggle dark mode">
                        <span class="sun-icon">☀️</span>
                        <span class="moon-icon">🌙</span>
                    </button>
                    <div class="menu">
                        <button class="menu-btn">⋮</button>
                        <div class="menu-dropdown">
                            <a href="#settings">Settings</a>
                            <a href="#privacy">Privacy</a>
                            <a href="#help">Help</a>
                        </div>
                    </div>
                </div>
            </div>
        </header>

        <!-- Main Search Area -->
        <main class="main">
            <div class="search-container">
                <div class="logo-main">
                    <h1>{{projectName}}</h1>
                    <p class="tagline">Search the web with intelligence</p>
                </div>
                
                <div class="search-box">
                    <div class="search-input-container">
                        <input 
                            type="text" 
                            id="searchInput" 
                            class="search-input" 
                            placeholder="Search anything..."
                            autocomplete="off"
                        >
                        <button class="voice-search" id="voiceSearch" aria-label="Voice search">
                            🎤
                        </button>
                        <button class="search-btn" id="searchBtn" aria-label="Search">
                            🔍
                        </button>
                    </div>
                    
                    <div class="search-suggestions" id="suggestions"></div>
                </div>

                <div class="search-actions">
                    <button class="action-btn primary" onclick="performSearch()">
                        Search
                    </button>
                    <button class="action-btn" onclick="feelingLucky()">
                        I'm Feeling Lucky
                    </button>
                </div>

                <div class="quick-links">
                    <h3>Quick Access</h3>
                    <div class="links-grid">
                        <a href="#" class="quick-link">
                            <span class="icon">📰</span>
                            <span>News</span>
                        </a>
                        <a href="#" class="quick-link">
                            <span class="icon">🖼️</span>
                            <span>Images</span>
                        </a>
                        <a href="#" class="quick-link">
                            <span class="icon">🎥</span>
                            <span>Videos</span>
                        </a>
                        <a href="#" class="quick-link">
                            <span class="icon">📍</span>
                            <span>Maps</span>
                        </a>
                        <a href="#" class="quick-link">
                            <span class="icon">🛒</span>
                            <span>Shopping</span>
                        </a>
                        <a href="#" class="quick-link">
                            <span class="icon">📚</span>
                            <span>Books</span>
                        </a>
                    </div>
                </div>
            </div>
        </main>

        <!-- Footer -->
        <footer class="footer">
            <div class="footer-content">
                <div class="footer-section">
                    <a href="#about">About</a>
                    <a href="#privacy">Privacy</a>
                    <a href="#terms">Terms</a>
                </div>
                <div class="footer-section">
                    <a href="#advertise">Advertise</a>
                    <a href="#business">Business</a>
                    <a href="#developers">Developers</a>
                </div>
            </div>
            <div class="footer-bottom">
                <p>&copy; 2024 {{projectName}}. Search responsibly.</p>
            </div>
        </footer>
    </div>

    <!-- Voice Search Indicator -->
    <div class="voice-indicator" id="voiceIndicator">
        <div class="voice-animation">
            <div class="voice-bar"></div>
            <div class="voice-bar"></div>
            <div class="voice-bar"></div>
            <div class="voice-bar"></div>
        </div>
        <p>Listening... Speak now</p>
        <button onclick="stopVoiceSearch()">Cancel</button>
    </div>

    <script src="script.js"></script>
</body>
</html>`,
        template: true
      },
      {
        path: 'style.css',
        content: `/* CSS Variables for theming */
:root {
  --bg-primary: #ffffff;
  --bg-secondary: #f8f9fa;
  --text-primary: #202124;
  --text-secondary: #5f6368;
  --border-color: #dadce0;
  --accent-color: #1a73e8;
  --hover-color: #f1f3f4;
  --shadow: 0 2px 5px 1px rgba(64,60,67,0.16);
  --search-bg: #ffffff;
}

[data-theme="dark"] {
  --bg-primary: #202124;
  --bg-secondary: #303134;
  --text-primary: #e8eaed;
  --text-secondary: #9aa0a6;
  --border-color: #5f6368;
  --accent-color: #8ab4f8;
  --hover-color: #303134;
  --shadow: 0 2px 5px 1px rgba(0,0,0,0.3);
  --search-bg: #303134;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
  background: linear-gradient(135deg, var(--bg-primary) 0%, var(--bg-secondary) 100%);
  color: var(--text-primary);
  min-height: 100vh;
  transition: all 0.3s ease;
}

.container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* Header */
.header {
  padding: 20px 40px;
  position: absolute;
  top: 0;
  right: 0;
  z-index: 100;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.logo {
  font-size: 24px;
  font-weight: 600;
  color: var(--accent-color);
  position: absolute;
  top: 20px;
  left: 40px;
}

.header-controls {
  display: flex;
  align-items: center;
  gap: 15px;
}

.theme-toggle {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  padding: 8px;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.theme-toggle:hover {
  background: var(--hover-color);
}

.theme-toggle .sun-icon {
  display: none;
}

[data-theme="dark"] .theme-toggle .sun-icon {
  display: inline;
}

[data-theme="dark"] .theme-toggle .moon-icon {
  display: none;
}

.menu {
  position: relative;
}

.menu-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  padding: 8px;
  border-radius: 50%;
  transition: all 0.3s ease;
  color: var(--text-secondary);
}

.menu-btn:hover {
  background: var(--hover-color);
}

.menu-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  background: var(--search-bg);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  box-shadow: var(--shadow);
  padding: 8px 0;
  min-width: 120px;
  display: none;
}

.menu:hover .menu-dropdown {
  display: block;
}

.menu-dropdown a {
  display: block;
  padding: 8px 16px;
  color: var(--text-primary);
  text-decoration: none;
  transition: background 0.2s ease;
}

.menu-dropdown a:hover {
  background: var(--hover-color);
}

/* Main Content */
.main {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
}

.search-container {
  text-align: center;
  max-width: 600px;
  width: 100%;
}

.logo-main h1 {
  font-size: 5rem;
  font-weight: 300;
  color: var(--accent-color);
  margin-bottom: 10px;
  background: linear-gradient(45deg, #1a73e8, #8ab4f8, #4285f4);
  background-size: 200% 200%;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: gradientShift 3s ease-in-out infinite;
}

@keyframes gradientShift {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

.tagline {
  color: var(--text-secondary);
  font-size: 1.1rem;
  margin-bottom: 40px;
}

.search-box {
  position: relative;
  margin-bottom: 30px;
}

.search-input-container {
  position: relative;
  display: flex;
  align-items: center;
  background: var(--search-bg);
  border: 1px solid var(--border-color);
  border-radius: 24px;
  box-shadow: var(--shadow);
  transition: all 0.3s ease;
  overflow: hidden;
}

.search-input-container:hover,
.search-input-container:focus-within {
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  border-color: var(--accent-color);
}

.search-input {
  flex: 1;
  border: none;
  outline: none;
  padding: 15px 20px;
  font-size: 16px;
  background: transparent;
  color: var(--text-primary);
}

.search-input::placeholder {
  color: var(--text-secondary);
}

.voice-search,
.search-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  padding: 12px 15px;
  transition: all 0.3s ease;
  border-radius: 50%;
  margin: 0 5px;
}

.voice-search:hover,
.search-btn:hover {
  background: var(--hover-color);
}

.search-actions {
  display: flex;
  gap: 15px;
  justify-content: center;
  margin-bottom: 40px;
}

.action-btn {
  background: var(--search-bg);
  border: 1px solid var(--border-color);
  color: var(--text-primary);
  padding: 12px 24px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.action-btn:hover {
  box-shadow: var(--shadow);
  border-color: var(--accent-color);
}

.action-btn.primary {
  background: var(--accent-color);
  color: white;
  border-color: var(--accent-color);
}

.action-btn.primary:hover {
  background: #1557b0;
}

.quick-links {
  text-align: center;
}

.quick-links h3 {
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 20px;
}

.links-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(80px, 1fr));
  gap: 20px;
  max-width: 480px;
  margin: 0 auto;
}

.quick-link {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 15px 10px;
  border-radius: 12px;
  text-decoration: none;
  color: var(--text-secondary);
  transition: all 0.3s ease;
  background: var(--search-bg);
  border: 1px solid transparent;
}

.quick-link:hover {
  background: var(--hover-color);
  border-color: var(--border-color);
  transform: translateY(-2px);
}

.quick-link .icon {
  font-size: 24px;
}

.quick-link span:last-child {
  font-size: 12px;
  font-weight: 500;
}

/* Footer */
.footer {
  background: var(--bg-secondary);
  border-top: 1px solid var(--border-color);
  padding: 20px 40px;
}

.footer-content {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.footer-section {
  display: flex;
  gap: 20px;
}

.footer-section a {
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 14px;
  transition: color 0.3s ease;
}

.footer-section a:hover {
  color: var(--text-primary);
}

.footer-bottom {
  text-align: center;
  color: var(--text-secondary);
  font-size: 12px;
  padding-top: 10px;
  border-top: 1px solid var(--border-color);
}

/* Voice Search Indicator */
.voice-indicator {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: var(--search-bg);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  padding: 30px;
  text-align: center;
  box-shadow: 0 8px 32px rgba(0,0,0,0.2);
  display: none;
  z-index: 1000;
}

.voice-indicator.active {
  display: block;
}

.voice-animation {
  display: flex;
  gap: 4px;
  justify-content: center;
  margin-bottom: 20px;
}

.voice-bar {
  width: 4px;
  height: 20px;
  background: var(--accent-color);
  border-radius: 2px;
  animation: voicePulse 1.2s ease-in-out infinite;
}

.voice-bar:nth-child(2) { animation-delay: 0.1s; }
.voice-bar:nth-child(3) { animation-delay: 0.2s; }
.voice-bar:nth-child(4) { animation-delay: 0.3s; }

@keyframes voicePulse {
  0%, 100% { height: 20px; opacity: 0.5; }
  50% { height: 40px; opacity: 1; }
}

.voice-indicator p {
  color: var(--text-primary);
  margin-bottom: 15px;
  font-size: 16px;
}

.voice-indicator button {
  background: var(--accent-color);
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
}

/* Search Suggestions */
.search-suggestions {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: var(--search-bg);
  border: 1px solid var(--border-color);
  border-top: none;
  border-radius: 0 0 24px 24px;
  box-shadow: var(--shadow);
  display: none;
  z-index: 100;
}

.suggestion-item {
  padding: 12px 20px;
  cursor: pointer;
  border-bottom: 1px solid var(--border-color);
  transition: background 0.2s ease;
}

.suggestion-item:hover {
  background: var(--hover-color);
}

.suggestion-item:last-child {
  border-bottom: none;
}

/* Responsive Design */
@media (max-width: 768px) {
  .header {
    padding: 15px 20px;
  }
  
  .logo {
    left: 20px;
    font-size: 20px;
  }
  
  .logo-main h1 {
    font-size: 3rem;
  }
  
  .search-container {
    padding: 0 20px;
  }
  
  .footer {
    padding: 20px;
  }
  
  .footer-content {
    flex-direction: column;
    gap: 15px;
  }
  
  .links-grid {
    grid-template-columns: repeat(3, 1fr);
    gap: 15px;
  }
}`
      },
      {
        path: 'script.js',
        content: `// {{projectName}} Search Engine JavaScript

class SearchEngine {
    constructor() {
        this.searchInput = document.getElementById('searchInput');
        this.voiceSearch = document.getElementById('voiceSearch');
        this.searchBtn = document.getElementById('searchBtn');
        this.themeToggle = document.getElementById('themeToggle');
        this.voiceIndicator = document.getElementById('voiceIndicator');
        this.suggestions = document.getElementById('suggestions');
        
        this.isListening = false;
        this.recognition = null;
        
        this.initializeEventListeners();
        this.initializeVoiceSearch();
        this.initializeTheme();
        this.initializeSearchSuggestions();
    }
    
    initializeEventListeners() {
        // Search functionality
        this.searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.performSearch();
            }
        });
        
        this.searchBtn.addEventListener('click', () => {
            this.performSearch();
        });
        
        // Voice search
        this.voiceSearch.addEventListener('click', () => {
            this.toggleVoiceSearch();
        });
        
        // Theme toggle
        this.themeToggle.addEventListener('click', () => {
            this.toggleTheme();
        });
        
        // Search input focus effects
        this.searchInput.addEventListener('focus', () => {
            this.showSuggestions();
        });
        
        this.searchInput.addEventListener('blur', () => {
            setTimeout(() => this.hideSuggestions(), 200);
        });
        
        this.searchInput.addEventListener('input', () => {
            this.updateSuggestions();
        });
    }
    
    initializeVoiceSearch() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = 'en-US';
            
            this.recognition.onstart = () => {
                this.isListening = true;
                this.voiceIndicator.classList.add('active');
                this.voiceSearch.style.color = '#ea4335';
            };
            
            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                this.searchInput.value = transcript;
                this.performSearch();
            };
            
            this.recognition.onerror = (event) => {
                console.error('Voice recognition error:', event.error);
                this.stopVoiceSearch();
            };
            
            this.recognition.onend = () => {
                this.stopVoiceSearch();
            };
        } else {
            this.voiceSearch.style.display = 'none';
        }
    }
    
    initializeTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        this.setTheme(savedTheme);
    }
    
    initializeSearchSuggestions() {
        this.suggestionsList = [
            'weather today',
            'news headlines',
            'how to code in javascript',
            'best restaurants near me',
            'movie showtimes',
            'stock market updates',
            'recipe for chocolate cake',
            'travel destinations 2024',
            'fitness workout plans',
            'technology trends'
        ];
    }
    
    performSearch() {
        const query = this.searchInput.value.trim();
        if (query) {
            // Log the search query
            console.log('Searching for:', query);
            
            // Add to search history
            this.addToSearchHistory(query);
            
            // Simulate search results (in a real implementation, this would make an API call)
            this.showSearchResults(query);
            
            // Clear suggestions
            this.hideSuggestions();
        }
    }
    
    showSearchResults(query) {
        // Create a simple results page
        const resultsHTML = \`
            <div class="search-results" style="max-width: 800px; margin: 20px auto; padding: 20px;">
                <div style="border-bottom: 1px solid var(--border-color); padding-bottom: 20px; margin-bottom: 20px;">
                    <input type="text" value="\${query}" style="width: 100%; padding: 12px; border: 1px solid var(--border-color); border-radius: 8px; background: var(--search-bg); color: var(--text-primary);">
                </div>
                <p style="color: var(--text-secondary); margin-bottom: 20px;">About 1,234,567 results (0.45 seconds)</p>
                <div class="result-item" style="margin-bottom: 25px;">
                    <h3 style="color: var(--accent-color); margin-bottom: 5px; font-size: 18px;">Sample Result for "\${query}"</h3>
                    <p style="color: var(--text-secondary); margin-bottom: 5px;">https://example.com/\${query.replace(/\\s+/g, '-')}</p>
                    <p style="color: var(--text-primary); line-height: 1.5;">This is a sample search result for your query. In a real search engine, this would contain relevant information about \${query}.</p>
                </div>
                <div class="result-item" style="margin-bottom: 25px;">
                    <h3 style="color: var(--accent-color); margin-bottom: 5px; font-size: 18px;">Another Result</h3>
                    <p style="color: var(--text-secondary); margin-bottom: 5px;">https://example.org/info</p>
                    <p style="color: var(--text-primary); line-height: 1.5;">Additional information and resources related to your search query would appear here.</p>
                </div>
                <button onclick="goBack()" style="background: var(--accent-color); color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; margin-top: 20px;">← Back to Search</button>
            </div>
        \`;
        
        document.body.innerHTML = resultsHTML;
        
        // Add the goBack function to window
        window.goBack = () => {
            location.reload();
        };
    }
    
    toggleVoiceSearch() {
        if (this.isListening) {
            this.stopVoiceSearch();
        } else {
            this.startVoiceSearch();
        }
    }
    
    startVoiceSearch() {
        if (this.recognition) {
            this.recognition.start();
        }
    }
    
    stopVoiceSearch() {
        this.isListening = false;
        this.voiceIndicator.classList.remove('active');
        this.voiceSearch.style.color = '';
        if (this.recognition) {
            this.recognition.stop();
        }
    }
    
    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        this.setTheme(newTheme);
    }
    
    setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }
    
    showSuggestions() {
        if (this.searchInput.value.length > 0) {
            this.updateSuggestions();
        }
    }
    
    updateSuggestions() {
        const query = this.searchInput.value.toLowerCase();
        if (query.length === 0) {
            this.hideSuggestions();
            return;
        }
        
        const filteredSuggestions = this.suggestionsList
            .filter(suggestion => suggestion.toLowerCase().includes(query))
            .slice(0, 5);
        
        if (filteredSuggestions.length > 0) {
            const suggestionsHTML = filteredSuggestions
                .map(suggestion => \`
                    <div class="suggestion-item" onclick="selectSuggestion('\${suggestion}')">
                        \${suggestion}
                    </div>
                \`)
                .join('');
            
            this.suggestions.innerHTML = suggestionsHTML;
            this.suggestions.style.display = 'block';
        } else {
            this.hideSuggestions();
        }
    }
    
    hideSuggestions() {
        this.suggestions.style.display = 'none';
    }
    
    addToSearchHistory(query) {
        let history = JSON.parse(localStorage.getItem('searchHistory') || '[]');
        history.unshift(query);
        history = history.slice(0, 10); // Keep only last 10 searches
        localStorage.setItem('searchHistory', JSON.stringify(history));
    }
}

// Global functions
function selectSuggestion(suggestion) {
    document.getElementById('searchInput').value = suggestion;
    document.getElementById('suggestions').style.display = 'none';
    searchEngine.performSearch();
}

function stopVoiceSearch() {
    searchEngine.stopVoiceSearch();
}

function performSearch() {
    searchEngine.performSearch();
}

function feelingLucky() {
    const luckySearches = [
        'amazing facts about space',
        'beautiful places to visit',
        'inspiring quotes',
        'funny cat videos',
        'delicious recipes',
        'cool science experiments'
    ];
    
    const randomSearch = luckySearches[Math.floor(Math.random() * luckySearches.length)];
    document.getElementById('searchInput').value = randomSearch;
    performSearch();
}

// Initialize the search engine when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.searchEngine = new SearchEngine();
    console.log('{{projectName}} Search Engine loaded successfully! 🔍');
});

// Add some Easter eggs
document.addEventListener('keydown', (e) => {
    // Konami code: ↑↑↓↓←→←→BA
    if (e.code === 'KeyG' && e.ctrlKey) {
        e.preventDefault();
        document.body.style.transform = 'rotate(1deg)';
        setTimeout(() => {
            document.body.style.transform = '';
        }, 1000);
    }
});`,
        template: true
      }
    ],
    dependencies: [],
    scripts: {},
  },

  'news-media-website': {
    id: 'news-media-website',
    name: 'News & Media Website',
    description: 'Modern news website with breaking news ticker, article grid, and video sections',
    files: [
      {
        path: 'package.json',
        content: `{
  "name": "{{projectName}}",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "react": "^18",
    "react-dom": "^18",
    "next": "14.0.4",
    "react-icons": "^4.12.0",
    "framer-motion": "^10.16.16"
  },
  "devDependencies": {
    "typescript": "^5",
    "@types/node": "^20",
    "@types/react": "^18",
    "@types/react-dom": "^18",
    "autoprefixer": "^10.0.1",
    "postcss": "^8",
    "tailwindcss": "^3.3.0",
    "eslint": "^8",
    "eslint-config-next": "14.0.4"
  }
}`,
        template: true
      },
      {
        path: 'app/layout.tsx',
        content: `import type { Metadata } from 'next'
import { Inter, Roboto_Slab } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const robotoSlab = Roboto_Slab({ subsets: ['latin'], variable: '--font-roboto-slab' })

export const metadata: Metadata = {
  title: '{{projectName}} - Breaking News & Stories',
  description: 'Stay informed with the latest news, breaking stories, and in-depth analysis',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={\`\${inter.variable} \${robotoSlab.variable}\`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}`,
        template: true
      },
      {
        path: 'app/page.tsx',
        content: `'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  FiMenu, FiSearch, FiPlay, FiClock, FiTrendingUp, 
  FiShare2, FiBookmark, FiUser, FiCalendar, FiEye 
} from 'react-icons/fi'

interface NewsArticle {
  id: number
  title: string
  excerpt: string
  content: string
  author: string
  publishedAt: string
  readTime: number
  category: string
  tags: string[]
  image: string
  featured: boolean
  breaking: boolean
  views: number
}

interface VideoStory {
  id: number
  title: string
  duration: string
  thumbnail: string
  category: string
  views: number
}

const sampleArticles: NewsArticle[] = [
  {
    id: 1,
    title: 'Technology Giants Announce Major AI Breakthrough',
    excerpt: 'Leading tech companies reveal groundbreaking artificial intelligence developments that could reshape entire industries.',
    content: 'Full article content...',
    author: 'Sarah Martinez',
    publishedAt: '2024-01-15T10:30:00Z',
    readTime: 5,
    category: 'Technology',
    tags: ['AI', 'Tech', 'Innovation'],
    image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800',
    featured: true,
    breaking: true,
    views: 15420
  },
  {
    id: 2,
    title: 'Global Climate Summit Reaches Historic Agreement',
    excerpt: 'World leaders unite on ambitious climate action plan with unprecedented commitments to renewable energy.',
    content: 'Full article content...',
    author: 'Michael Chen',
    publishedAt: '2024-01-15T08:15:00Z',
    readTime: 7,
    category: 'Environment',
    tags: ['Climate', 'Politics', 'Environment'],
    image: 'https://images.unsplash.com/photo-1569163139394-de44e8f08ba0?w=800',
    featured: true,
    breaking: false,
    views: 12800
  },
  {
    id: 3,
    title: 'Stock Markets Rally on Economic Recovery Signs',
    excerpt: 'Major indices post significant gains as economic indicators suggest strong recovery momentum.',
    content: 'Full article content...',
    author: 'Emma Thompson',
    publishedAt: '2024-01-15T07:45:00Z',
    readTime: 4,
    category: 'Business',
    tags: ['Finance', 'Economy', 'Markets'],
    image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800',
    featured: false,
    breaking: false,
    views: 8750
  },
  {
    id: 4,
    title: 'Breakthrough Medical Research Shows Promise',
    excerpt: 'Scientists announce significant progress in treating previously incurable diseases.',
    content: 'Full article content...',
    author: 'Dr. Robert Kim',
    publishedAt: '2024-01-14T16:20:00Z',
    readTime: 6,
    category: 'Health',
    tags: ['Medical', 'Research', 'Health'],
    image: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800',
    featured: false,
    breaking: false,
    views: 6420
  }
]

const videoStories: VideoStory[] = [
  {
    id: 1,
    title: 'Inside the Tech Revolution',
    duration: '12:45',
    thumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=400',
    category: 'Technology',
    views: 45000
  },
  {
    id: 2,
    title: 'Climate Change Documentary',
    duration: '25:30',
    thumbnail: 'https://images.unsplash.com/photo-1584464491033-06628f3a6b7b?w=400',
    category: 'Environment',
    views: 32000
  },
  {
    id: 3,
    title: 'Market Analysis Today',
    duration: '8:15',
    thumbnail: 'https://images.unsplash.com/photo-1460472178825-e5240623afd5?w=400',
    category: 'Business',
    views: 18000
  }
]

const breakingNews = [
  'BREAKING: Major technological breakthrough announced',
  'URGENT: Climate summit reaches historic agreement',
  'LIVE: Stock markets surge on economic news',
  'UPDATE: Medical research shows promising results'
]

export default function Home() {
  const [currentBreaking, setCurrentBreaking] = useState(0)
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const categories = ['All', 'Technology', 'Environment', 'Business', 'Health', 'Politics', 'Sports']

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBreaking((prev) => (prev + 1) % breakingNews.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  const filteredArticles = selectedCategory === 'All' 
    ? sampleArticles 
    : sampleArticles.filter(article => article.category === selectedCategory)

  const formatTimeAgo = (dateString: string) => {
    const now = new Date()
    const publishedDate = new Date(dateString)
    const diffInHours = Math.floor((now.getTime() - publishedDate.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) return 'Just now'
    if (diffInHours < 24) return \`\${diffInHours}h ago\`
    return \`\${Math.floor(diffInHours / 24)}d ago\`
  }

  const formatViews = (views: number) => {
    if (views >= 1000000) return \`\${(views / 1000000).toFixed(1)}M\`
    if (views >= 1000) return \`\${(views / 1000).toFixed(1)}K\`
    return views.toString()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breaking News Ticker */}
      <div className="bg-red-600 text-white py-2 overflow-hidden">
        <div className="flex items-center">
          <div className="bg-white text-red-600 px-3 py-1 text-sm font-bold mr-4">
            BREAKING
          </div>
          <motion.div
            key={currentBreaking}
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -100, opacity: 0 }}
            className="text-sm font-medium"
          >
            {breakingNews[currentBreaking]}
          </motion.div>
        </div>
      </div>

      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-8">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="md:hidden p-2 rounded-lg hover:bg-gray-100"
              >
                <FiMenu className="w-6 h-6" />
              </button>
              <h1 className="text-2xl font-serif font-bold text-gray-900">{{projectName}}</h1>
              
              {/* Desktop Navigation */}
              <nav className="hidden md:flex space-x-8">
                {categories.map(category => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={\`px-3 py-2 text-sm font-medium transition-colors \${
                      selectedCategory === category
                        ? 'text-blue-600 border-b-2 border-blue-600'
                        : 'text-gray-700 hover:text-gray-900'
                    }\`}
                  >
                    {category}
                  </button>
                ))}
              </nav>
            </div>

            <div className="flex items-center space-x-4">
              <button className="p-2 rounded-lg hover:bg-gray-100">
                <FiSearch className="w-5 h-5 text-gray-600" />
              </button>
              <button className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
                Subscribe
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-200">
            <div className="px-4 py-4 space-y-2">
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => {
                    setSelectedCategory(category)
                    setIsMenuOpen(false)
                  }}
                  className={\`block w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors \${
                    selectedCategory === category
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  }\`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Content */}
          <main className="lg:col-span-8">
            {/* Featured Articles */}
            <section className="mb-12">
              <div className="grid md:grid-cols-2 gap-8">
                {filteredArticles.filter(article => article.featured).map(article => (
                  <motion.article
                    key={article.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
                  >
                    <div className="relative">
                      <img 
                        src={article.image} 
                        alt={article.title}
                        className="w-full h-48 object-cover"
                      />
                      {article.breaking && (
                        <div className="absolute top-4 left-4 bg-red-600 text-white px-2 py-1 text-xs font-bold rounded">
                          BREAKING
                        </div>
                      )}
                      <div className="absolute top-4 right-4 bg-black/50 text-white px-2 py-1 text-xs rounded">
                        {article.category}
                      </div>
                    </div>
                    
                    <div className="p-6">
                      <h2 className="text-xl font-serif font-bold text-gray-900 mb-3 line-clamp-2">
                        {article.title}
                      </h2>
                      <p className="text-gray-600 mb-4 line-clamp-3">
                        {article.excerpt}
                      </p>
                      
                      <div className="flex items-center justify-between text-sm text-gray-500">
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-1">
                            <FiUser className="w-4 h-4" />
                            <span>{article.author}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <FiClock className="w-4 h-4" />
                            <span>{formatTimeAgo(article.publishedAt)}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <FiEye className="w-4 h-4" />
                            <span>{formatViews(article.views)}</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <button className="p-1 rounded hover:bg-gray-100">
                            <FiBookmark className="w-4 h-4" />
                          </button>
                          <button className="p-1 rounded hover:bg-gray-100">
                            <FiShare2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            </section>

            {/* Recent Articles */}
            <section>
              <h3 className="text-2xl font-serif font-bold text-gray-900 mb-6">Latest Stories</h3>
              <div className="space-y-6">
                {filteredArticles.filter(article => !article.featured).map(article => (
                  <motion.article
                    key={article.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
                  >
                    <div className="md:flex">
                      <div className="md:w-1/3">
                        <img 
                          src={article.image} 
                          alt={article.title}
                          className="w-full h-48 md:h-full object-cover"
                        />
                      </div>
                      <div className="md:w-2/3 p-6">
                        <div className="flex items-center space-x-2 mb-3">
                          <span className="bg-gray-100 text-gray-800 px-2 py-1 text-xs font-medium rounded">
                            {article.category}
                          </span>
                          <span className="text-gray-500 text-sm">
                            {article.readTime} min read
                          </span>
                        </div>
                        
                        <h3 className="text-lg font-serif font-bold text-gray-900 mb-2">
                          {article.title}
                        </h3>
                        <p className="text-gray-600 mb-4">
                          {article.excerpt}
                        </p>
                        
                        <div className="flex items-center justify-between text-sm text-gray-500">
                          <div className="flex items-center space-x-4">
                            <span>{article.author}</span>
                            <span>{formatTimeAgo(article.publishedAt)}</span>
                            <span>{formatViews(article.views)} views</span>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <button className="p-1 rounded hover:bg-gray-100">
                              <FiBookmark className="w-4 h-4" />
                            </button>
                            <button className="p-1 rounded hover:bg-gray-100">
                              <FiShare2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            </section>
          </main>

          {/* Sidebar */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-8">
              {/* Video Stories */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <h4 className="text-lg font-serif font-bold text-gray-900 mb-4">
                  Video Stories
                </h4>
                <div className="space-y-4">
                  {videoStories.map(video => (
                    <div key={video.id} className="flex space-x-3">
                      <div className="relative flex-shrink-0">
                        <img 
                          src={video.thumbnail} 
                          alt={video.title}
                          className="w-20 h-14 object-cover rounded"
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <FiPlay className="w-6 h-6 text-white bg-black/50 rounded-full p-1" />
                        </div>
                        <div className="absolute bottom-1 right-1 bg-black/75 text-white text-xs px-1 rounded">
                          {video.duration}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h5 className="font-medium text-gray-900 text-sm mb-1 line-clamp-2">
                          {video.title}
                        </h5>
                        <div className="text-xs text-gray-500">
                          <span className="mr-2">{video.category}</span>
                          <span>{formatViews(video.views)} views</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Trending Topics */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <h4 className="text-lg font-serif font-bold text-gray-900 mb-4 flex items-center">
                  <FiTrendingUp className="w-5 h-5 mr-2 text-orange-500" />
                  Trending
                </h4>
                <div className="space-y-3">
                  {[
                    'AI Technology Breakthrough',
                    'Climate Summit Agreement',
                    'Stock Market Rally',
                    'Medical Research Progress',
                    'Space Exploration News'
                  ].map((topic, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm text-gray-700 hover:text-gray-900 cursor-pointer">
                        {index + 1}. {topic}
                      </span>
                      <span className="text-xs text-gray-500">
                        {Math.floor(Math.random() * 50) + 10}K
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Newsletter Signup */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6">
                <h4 className="text-lg font-serif font-bold text-gray-900 mb-3">
                  Daily Briefing
                </h4>
                <p className="text-gray-600 mb-4 text-sm">
                  Get the most important news delivered to your inbox every morning.
                </p>
                <div className="space-y-3">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium">
                    Subscribe
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 mt-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-serif font-bold mb-4">{{projectName}}</h3>
              <p className="text-gray-400 text-sm">
                Your trusted source for breaking news, in-depth analysis, and stories that matter.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Sections</h4>
              <div className="space-y-2 text-sm text-gray-400">
                <a href="#" className="block hover:text-white">World</a>
                <a href="#" className="block hover:text-white">Politics</a>
                <a href="#" className="block hover:text-white">Business</a>
                <a href="#" className="block hover:text-white">Technology</a>
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <div className="space-y-2 text-sm text-gray-400">
                <a href="#" className="block hover:text-white">About</a>
                <a href="#" className="block hover:text-white">Careers</a>
                <a href="#" className="block hover:text-white">Contact</a>
                <a href="#" className="block hover:text-white">Advertise</a>
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Follow Us</h4>
              <div className="space-y-2 text-sm text-gray-400">
                <a href="#" className="block hover:text-white">Twitter</a>
                <a href="#" className="block hover:text-white">Facebook</a>
                <a href="#" className="block hover:text-white">Instagram</a>
                <a href="#" className="block hover:text-white">YouTube</a>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400 text-sm">
            <p>&copy; 2024 {{projectName}}. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}`,
        template: true
      },
      {
        path: 'app/globals.css',
        content: `@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --font-inter: 'Inter', sans-serif;
  --font-roboto-slab: 'Roboto Slab', serif;
}

body {
  font-family: var(--font-inter);
}

.font-serif {
  font-family: var(--font-roboto-slab);
}

/* Line clamp utilities */
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Custom scrollbar */
::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: rgba(156, 163, 175, 0.5);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(156, 163, 175, 0.8);
}

/* Smooth animations */
* {
  transition-property: color, background-color, border-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, filter, backdrop-filter;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}`
      },
      {
        path: 'tailwind.config.ts',
        content: `import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'sans-serif'],
        serif: ['var(--font-roboto-slab)', 'serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':
          'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [],
}
export default config`
      },
      {
        path: 'next.config.js',
        content: `/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['images.unsplash.com'],
  },
}

module.exports = nextConfig`
      }
    ],
    dependencies: [
      'next',
      'react',
      'react-dom',
      'typescript',
      '@types/node',
      '@types/react',
      '@types/react-dom',
      'tailwindcss',
      'react-icons',
      'framer-motion',
    ],
    scripts: {
      dev: 'next dev',
      build: 'next build',
      start: 'next start',
    },
  },
};