# TransLens

## Project Overview
Cross-platform desktop screen translator (Mac + Windows). User selects a screen region, the app captures it, sends to AI Vision API for OCR + translation, and overlays translated text at original positions.

## Tech Stack
- Electron + TypeScript + React
- Vite with vite-plugin-electron for bundling
- AI Vision APIs: Gemini (default), OpenAI GPT-4o, Anthropic Claude
- electron-store for settings persistence

## Architecture
```
src/main/         - Electron main process (Node.js)
src/renderer/     - React renderer (selection, overlay, settings windows)
src/shared/       - Types, constants, languages shared between main/renderer
```

## Key Conventions
- Use TypeScript strict mode
- Prefer functional components with hooks in React
- AI providers implement the AIProvider interface (src/main/services/providers/types.ts)
- All IPC channels defined in src/shared/constants.ts
- Settings encrypted via Electron safeStorage

## Commands
- `npm run dev` - Start dev server with hot reload
- `npm run build` - Build for production
- `npm run package:mac` - Package for macOS
- `npm run package:win` - Package for Windows

## Important Notes
- Selection window must close BEFORE screenshot capture (to avoid self-capture)
- Overlay window uses setIgnoreMouseEvents for click-through behavior
- AI coordinates are normalized 0-1000, converted to pixels in responseParser.ts
- macOS requires Screen Recording permission for desktopCapturer
