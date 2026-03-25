import type { FileTemplate } from '~/lib/stores/enhanced-file-operations';

const vanillaJsTemplate: FileTemplate = {
  id: 'vanilla-js',
  name: 'Vanilla JavaScript',
  description: 'Simple HTML, CSS, and JavaScript project with modern tooling',
  files: [
    {
      path: 'index.html',
      content: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{projectName}}</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="container">
        <header>
            <h1>{{projectName}}</h1>
        </header>
        
        <main>
            <section class="welcome">
                <h2>Welcome!</h2>
                <p>This is your new vanilla JavaScript project.</p>
                <button id="click-me">Click me!</button>
                <p id="output"></p>
            </section>
        </main>
        
        <footer>
            <p>Built with ❤️ using Exxede.diy</p>
        </footer>
    </div>
    
    <script src="script.js"></script>
</body>
</html>`,
      template: true,
    },
    {
      path: 'style.css',
      content: `* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
    line-height: 1.6;
    color: #333;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
}

.container {
    background: white;
    border-radius: 12px;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
    padding: 2rem;
    max-width: 600px;
    width: 90%;
    text-align: center;
}

header h1 {
    color: #667eea;
    margin-bottom: 2rem;
    font-size: 2.5rem;
    font-weight: 300;
}

.welcome h2 {
    margin-bottom: 1rem;
    color: #555;
}

.welcome p {
    margin-bottom: 1.5rem;
    color: #666;
    font-size: 1.1rem;
}

button {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    padding: 12px 24px;
    font-size: 1rem;
    border-radius: 6px;
    cursor: pointer;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
}

button:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

button:active {
    transform: translateY(0);
}

#output {
    margin-top: 1rem;
    font-weight: bold;
    color: #667eea;
    min-height: 1.5rem;
}

footer {
    margin-top: 2rem;
    padding-top: 1rem;
    border-top: 1px solid #eee;
    color: #999;
    font-size: 0.9rem;
}`,
      template: true,
    },
    {
      path: 'script.js',
      content: `// {{projectName}} - Main JavaScript file

document.addEventListener('DOMContentLoaded', function() {
    const button = document.getElementById('click-me');
    const output = document.getElementById('output');
    let clickCount = 0;

    button.addEventListener('click', function() {
        clickCount++;
        
        const messages = [
            'Hello, World! 👋',
            'Nice click! 🎉',
            'You\'re getting the hang of this! 🚀',
            'Fantastic! ⭐',
            'You\'re on fire! 🔥'
        ];
        
        const messageIndex = Math.min(clickCount - 1, messages.length - 1);
        output.textContent = '\${messages[messageIndex]} (Click #\${clickCount})';
        
        // Add a little animation
        output.style.transform = 'scale(1.1)';
        setTimeout(() => {
            output.style.transform = 'scale(1)';
        }, 200);
    });

    // Add some interactive effects
    button.addEventListener('mouseenter', function() {
        this.style.background = 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)';
    });

    button.addEventListener('mouseleave', function() {
        this.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
    });

    console.log('{{projectName}} loaded successfully! 🎉');
});`,
      template: true,
    },
  ],
  dependencies: [],
  scripts: {},
};

export default vanillaJsTemplate;
