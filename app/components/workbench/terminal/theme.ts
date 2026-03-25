import type { ITheme } from '@xterm/xterm';

const style = getComputedStyle(document.documentElement);
const cssVar = (token: string) => style.getPropertyValue(token) || undefined;

export function getTerminalTheme(overrides?: ITheme): ITheme {
  return {
    cursor: cssVar('--exxede-elements-terminal-cursorColor'),
    cursorAccent: cssVar('--exxede-elements-terminal-cursorColorAccent'),
    foreground: cssVar('--exxede-elements-terminal-textColor'),
    background: cssVar('--exxede-elements-terminal-backgroundColor'),
    selectionBackground: cssVar('--exxede-elements-terminal-selection-backgroundColor'),
    selectionForeground: cssVar('--exxede-elements-terminal-selection-textColor'),
    selectionInactiveBackground: cssVar('--exxede-elements-terminal-selection-backgroundColorInactive'),

    // ansi escape code colors
    black: cssVar('--exxede-elements-terminal-color-black'),
    red: cssVar('--exxede-elements-terminal-color-red'),
    green: cssVar('--exxede-elements-terminal-color-green'),
    yellow: cssVar('--exxede-elements-terminal-color-yellow'),
    blue: cssVar('--exxede-elements-terminal-color-blue'),
    magenta: cssVar('--exxede-elements-terminal-color-magenta'),
    cyan: cssVar('--exxede-elements-terminal-color-cyan'),
    white: cssVar('--exxede-elements-terminal-color-white'),
    brightBlack: cssVar('--exxede-elements-terminal-color-brightBlack'),
    brightRed: cssVar('--exxede-elements-terminal-color-brightRed'),
    brightGreen: cssVar('--exxede-elements-terminal-color-brightGreen'),
    brightYellow: cssVar('--exxede-elements-terminal-color-brightYellow'),
    brightBlue: cssVar('--exxede-elements-terminal-color-brightBlue'),
    brightMagenta: cssVar('--exxede-elements-terminal-color-brightMagenta'),
    brightCyan: cssVar('--exxede-elements-terminal-color-brightCyan'),
    brightWhite: cssVar('--exxede-elements-terminal-color-brightWhite'),

    ...overrides,
  };
}
