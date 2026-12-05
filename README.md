# minimalist new tab

A minimalist Chrome new tab page: sharp-edged search bar, customizable logo text and font, and terminal-style themes.

## Install (unpacked)

1. Unzip `minimalist-new-tab-v-0.01.zip` (you get a `minimalist-new-tab-v-0.01` folder)
3. Unzip `icons.zip` and `fonts.zip` (for the extension icon and to allow fonts to function)
4. Since the icons and fonts folders each have a second icons and fonts folder, put the actual second icons and fonts folders in `minimalist-new-tab-v-0.01`, if the folders are: `fonts (1)` and `icons (1)`, delete the previous folder `fonts` and `icons`, afterwards, rename `fonts (1)` and `icons (1)` to `fonts` and `icons`
5. Open `chrome://extensions` and enable **Developer mode** (top right).
6. Click **Load unpacked** and choose the `minimalist-new-tab-ne-google` folder.
7. Open a new tab.

## Customize

Click the `[ ... ]` button at the bottom-right (or it appears faintly on hover) to change:

- Theme: B&W Terminal, B&O Terminal, Green Phosphor, Catppuccin (Mocha / Macchiato / Frappe / Latte), VS Code Dark/Light, Gruvbox Slate/Light, Nord, Dracula, Tokyo Night, Solarized Dark
- Logo text, font, size, weight, letter spacing, color mode, uppercase, blinking cursor
- Search engine (Google, DuckDuckGo, Bing, Brave, Ecosia), bar width, clock

Fonts: Chrome extensions can't load remote web fonts, so the dropdown lists fonts that ship with most systems. Choose **Custom...** and type the name of any font installed on your computer (e.g. `JetBrains Mono`, `Fira Code`).

## Add your own theme

Edit `themes.js` and add an entry to the `THEMES` array, then reload the extension.

## Notes

- Chrome keeps keyboard focus in the address bar on new tabs; press Tab or click to focus the search box.
- Settings are stored in the page's localStorage; no permissions are requested.
