import React from 'react';

const EXAMPLE_PROMPTS = [
  { text: 'Crea una app móvil sobre exxede.diy' },
  { text: 'Construye una app de tareas en React usando Tailwind' },
  { text: 'Construye un blog simple usando Astro' },
  { text: 'Crea un formulario de consentimiento de cookies usando Material UI' },
  { text: 'Haz un juego de space invaders' },
  { text: 'Haz un juego de Tic Tac Toe solo con html, css y js' },
];

export function ExamplePrompts(sendMessage?: { (event: React.UIEvent, messageInput?: string): void | undefined }) {
  return (
    <div id="examples" className="relative flex flex-col gap-9 w-full max-w-3xl mx-auto flex justify-center mt-6">
      <div
        className="flex flex-wrap justify-center gap-2"
        style={{
          animation: '.25s ease-out 0s 1 _fade-and-move-in_g2ptj_1 forwards',
        }}
      >
        {EXAMPLE_PROMPTS.map((examplePrompt, index: number) => {
          return (
            <button
              key={index}
              onClick={(event) => {
                sendMessage?.(event, examplePrompt.text);
              }}
              className="border border-exxede-elements-borderColor rounded-full bg-exxede-elements-bg-depth-1 hover:bg-exxede-elements-bg-depth-2 text-exxede-elements-textPrimary hover:text-exxede-elements-textPrimary px-3 py-1 text-xs transition-theme font-medium"
            >
              {examplePrompt.text}
            </button>
          );
        })}
      </div>
    </div>
  );
}
