# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is **Redia Coach**, an Electron application with React and TypeScript that aims to create an immersive AI-powered tutoring system. The application provides on-screen guidance using Vision LLMs to analyze screenshots and guide users through tasks with visual overlays.

## Development Commands

### Core Commands

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production (runs typecheck first)
- `npm run lint` - Run ESLint on the codebase
- `npm run typecheck` - Run TypeScript type checking for both node and web
- `npm run format` - Format code with Prettier

### Platform-specific Builds

- `npm run build:win` - Build for Windows
- `npm run build:mac` - Build for macOS
- `npm run build:linux` - Build for Linux

### Type Checking

- `npm run typecheck:node` - Type check Node/Electron main process code
- `npm run typecheck:web` - Type check React renderer code

## Architecture

### Three-Process Architecture

The app follows Electron's standard three-process architecture:

1. **Main Process** (`src/main/`)
   - Entry: `src/main/index.ts`
   - Manages application lifecycle, window creation, and native OS interactions
   - Uses IPC for communication with renderer

2. **Preload Process** (`src/preload/`)
   - Entry: `src/preload/index.ts`
   - Bridge between main and renderer processes
   - Exposes safe APIs via contextBridge

3. **Renderer Process** (`src/renderer/`)
   - Entry: `src/renderer/src/main.tsx`
   - React application with TypeScript
   - Component-based UI in `src/renderer/src/components/`

### Key Technologies

- **Electron** with electron-vite for bundling
- **React 19** with TypeScript
- **Vite** for fast development builds
- **electron-builder** for packaging

### Path Aliases

- `@renderer` → `src/renderer/src` (available in renderer process)

## Product Context

Based on the TODO.md, this application is implementing "Redia Coach" - an immersive tutoring system with these planned features:

- Screen capture and analysis using Vision LLMs
- Overlay guidance system with visual indicators (boxes, arrows, instructions)
- State machine for step-by-step task guidance
- Safety features for sensitive content handling
- Cross-application guidance capabilities

The MVP aims to guide users through tasks like deploying to GitHub Pages or creating React projects in VS Code.
