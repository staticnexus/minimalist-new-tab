// Each theme: bg (page), surface (search bar / panel), border, text, muted (placeholder/labels),
// accent (logo, focus, prompt), logo (4 colors used by the "multicolor" logo mode), dark (color-scheme).
window.THEMES = [
  { id: 'bw-terminal', name: 'B&W Terminal', dark: true,
    bg: '#000000', surface: '#000000', border: '#ffffff', text: '#ffffff', muted: '#8a8a8a', accent: '#ffffff',
    logo: ['#ffffff', '#b5b5b5', '#ffffff', '#b5b5b5'] },

  { id: 'bo-terminal', name: 'B&O Terminal', dark: true,
    bg: '#000000', surface: '#000000', border: '#ff8c00', text: '#ff9f1a', muted: '#8a5200', accent: '#ff8c00',
    logo: ['#ff8c00', '#ffb347', '#ff6a00', '#ffd08a'] },

  { id: 'green-phosphor', name: 'Green Phosphor', dark: true,
    bg: '#000000', surface: '#001a00', border: '#33ff33', text: '#33ff33', muted: '#1f8f1f', accent: '#33ff33',
    logo: ['#33ff33', '#1fcc1f', '#66ff66', '#1f8f1f'] },

  { id: 'catppuccin-mocha', name: 'Catppuccin Mocha', dark: true,
    bg: '#1e1e2e', surface: '#181825', border: '#45475a', text: '#cdd6f4', muted: '#6c7086', accent: '#cba6f7',
    logo: ['#89b4fa', '#f38ba8', '#f9e2af', '#a6e3a1'] },

  { id: 'catppuccin-macchiato', name: 'Catppuccin Macchiato', dark: true,
    bg: '#24273a', surface: '#1e2030', border: '#494d64', text: '#cad3f5', muted: '#6e738d', accent: '#c6a0f6',
    logo: ['#8aadf4', '#ed8796', '#eed49f', '#a6da95'] },

  { id: 'catppuccin-frappe', name: 'Catppuccin Frapp\u00e9', dark: true,
    bg: '#303446', surface: '#292c3c', border: '#51576d', text: '#c6d0f5', muted: '#737994', accent: '#ca9ee6',
    logo: ['#8caaee', '#e78284', '#e5c890', '#a6d189'] },

  { id: 'catppuccin-latte', name: 'Catppuccin Latte', dark: false,
    bg: '#eff1f5', surface: '#e6e9ef', border: '#acb0be', text: '#4c4f69', muted: '#9ca0b0', accent: '#8839ef',
    logo: ['#1e66f5', '#d20f39', '#df8e1d', '#40a02b'] },

  { id: 'vscode-dark', name: 'VS Code Dark', dark: true,
    bg: '#1e1e1e', surface: '#252526', border: '#3c3c3c', text: '#d4d4d4', muted: '#858585', accent: '#007acc',
    logo: ['#569cd6', '#ce9178', '#dcdcaa', '#4ec9b0'] },

  { id: 'vscode-light', name: 'VS Code Light', dark: false,
    bg: '#ffffff', surface: '#f3f3f3', border: '#c8c8c8', text: '#333333', muted: '#8a8a8a', accent: '#0066b8',
    logo: ['#0000ff', '#a31515', '#795e26', '#267f99'] },

  { id: 'gruvbox-slate', name: 'Gruvbox Slate', dark: true,
    bg: '#232a2e', surface: '#1d2427', border: '#4f5b58', text: '#ebdbb2', muted: '#7c6f64', accent: '#fe8019',
    logo: ['#83a598', '#fb4934', '#fabd2f', '#b8bb26'] },

  { id: 'gruvbox-light', name: 'Gruvbox Light', dark: false,
    bg: '#fbf1c7', surface: '#f2e5bc', border: '#bdae93', text: '#3c3836', muted: '#928374', accent: '#af3a03',
    logo: ['#076678', '#9d0006', '#b57614', '#79740e'] },

  { id: 'nord', name: 'Nord', dark: true,
    bg: '#2e3440', surface: '#3b4252', border: '#4c566a', text: '#d8dee9', muted: '#7b88a1', accent: '#88c0d0',
    logo: ['#81a1c1', '#bf616a', '#ebcb8b', '#a3be8c'] },

  { id: 'dracula', name: 'Dracula', dark: true,
    bg: '#282a36', surface: '#21222c', border: '#44475a', text: '#f8f8f2', muted: '#6272a4', accent: '#bd93f9',
    logo: ['#8be9fd', '#ff5555', '#f1fa8c', '#50fa7b'] },

  { id: 'tokyo-night', name: 'Tokyo Night', dark: true,
    bg: '#1a1b26', surface: '#16161e', border: '#3b4261', text: '#c0caf5', muted: '#565f89', accent: '#7aa2f7',
    logo: ['#7aa2f7', '#f7768e', '#e0af68', '#9ece6a'] },

  { id: 'solarized-dark', name: 'Solarized Dark', dark: true,
    bg: '#002b36', surface: '#073642', border: '#586e75', text: '#93a1a1', muted: '#586e75', accent: '#b58900',
    logo: ['#268bd2', '#dc322f', '#b58900', '#859900'] }
];
