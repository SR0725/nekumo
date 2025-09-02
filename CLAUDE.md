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

### Multi-Layer Architecture

The app follows a multi-layer architecture with clear separation of concerns:

1. **Main Process** (`src/main/`)
   - Entry: `src/main/index.ts`
   - Manages application lifecycle, window creation, and native OS interactions
   - Handles screen capture via `desktopCapturer`
   - Manages IPC communication with renderer processes
   - Controls overlay window state and positioning
   - Integrates AI services for Vision LLM analysis

2. **Preload Process** (`src/preload/`)
   - Entry: `src/preload/index.ts`
   - Bridge between main and renderer processes
   - Exposes safe APIs via contextBridge
   - Provides secure IPC channels for both app and overlay windows

3. **Renderer Process** (`src/renderer/`) - **Two Distinct Layers**:

   a. **Main Application Layer** (`src/renderer/src/`)
   - Entry: `src/renderer/src/main.tsx`
   - Course selection and management interface
   - User profile and progress tracking
   - Settings and configuration
   - Components in `src/renderer/src/components/`

   b. **Overlay Layer** (`src/renderer/src/overlay/`)
   - Entry: `src/renderer/src/overlay/overlayApp.tsx`
   - Transparent, always-on-top guidance overlay
   - Visual indicators (boxes, arrows, instruction cards)
   - Click-through or intercept modes for user protection
   - Real-time guidance rendering based on Vision LLM output
   - Components in `src/renderer/src/overlay/components/`

### Key Technologies

- **Electron** with electron-vite for bundling
- **React 19** with TypeScript
- **Vite** for fast development builds
- **electron-builder** for packaging

### Path Aliases

- `@renderer` → `src/renderer/src` (available in renderer process)

## Product Context

**Redia Coach** is an immersive AI-powered tutoring system that provides real-time, on-screen guidance for learning technical tasks. Unlike traditional tutorials that require constant context switching, Redia Coach overlays instructions directly on the user's screen.

### Core Features

#### Vision-Based Guidance

- **Screen Analysis**: Uses Vision LLMs to understand current screen state
- **Dynamic Positioning**: Intelligently places guidance elements based on screen content
- **Cross-Application Support**: Works across different applications (browsers, IDEs, system settings)
- **Context-Aware Instructions**: Adapts guidance based on user's current state

#### Overlay System

- **Visual Indicators**:
  - Semi-transparent highlight boxes with breathing animations
  - Directional arrows for navigation
  - Focus masks to reduce distractions
  - Concise instruction cards (≤20 characters)
- **Interaction Modes**:
  - **Guidance Mode**: Click-through for normal operations
  - **Protection Mode**: Intercepts risky actions (delete, payment, permissions)

#### State Machine Engine

- **DSL-Based Course Definition**: YAML-based course scripting
- **Step Validation**: Vision-based and event-based success criteria
- **Failure Handling**: Alternative paths and recovery suggestions
- **Progress Tracking**: Maintains user state across sessions

#### Safety & Privacy

- **Sensitive Content Masking**: Local processing to hide passwords, keys, notifications
- **Risk Prevention**: Whitelist-based action approval system
- **Data Minimization**: Stores only hashes and results, not full screenshots

### Target Use Cases

- Deploying a website to GitHub Pages
- Creating a React project in VS Code
- Setting up development environments
- Learning new software tools step-by-step

### Success Metrics (MVP)

- Step completion rate ≥80%
- Average help requests ≤1.5 per step
- Median completion time ≤30 seconds per step
- Abandonment rate <20%
