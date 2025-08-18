---
applyTo: '**'
---
- Always use http://localhost:3000/ to test in the browser, which should be assumed to be already running. So no "npm run dev" command is necessary.

## Local Development Setup

### Ahu3D Module Development
- This project uses a **nested repository** setup for the `@2112-lab/ahu3d` npm module
- The module source code is located in `./ahu3d/` directory within the project root
- The `ahu3d/` directory has its own `.git` repository, separate from the main app
- When `LOCAL_DEV=true` is set in `.env`, the app uses the local module instead of the published npm package

### Repository Structure
- `ahu3d-demo/` - Main Nuxt.js application (has own .git repository)
- `ahu3d-demo/ahu3d/` - Nested module repository (has own .git repository)
- Both repositories have independent version control and commit history
- Changes to the module require commits to the module repository
- Changes to the app require commits to the app repository

### Module Resolution
- In development mode: Points to `ahu3d/src/index.js` (source files for immediate changes)
- In production mode: Points to `ahu3d/dist/bundle/index.js` (built bundle)
- The alias is configured in `nuxt.config.js` under the webpack extend function

### Development Workflow
- Changes to `ahu3d/src/` files are picked up immediately by the Nuxt app
- If you need to test the built version, run `npm run build` in the `ahu3d/` directory
- The module is transpiled by Nuxt's build process, so no separate build step is required for development
- When making changes that span both repositories, commit to each repository separately

## Application Architecture

### Core Technology Stack
- **Frontend**: Nuxt.js 2.x (Vue 2) with Vuetify for UI components
- **3D Rendering**: Three.js for 3D scene management and rendering (uses **Z-up coordinate system**)
- **Build Tool**: Webpack 4.x
- **Package Manager**: npm

### Main Application Structure
The application is a single-page application (`pages/index.vue`) that demonstrates basic AHU (Air Handling Unit) visualization and API functionality:

#### Demo Features
1. **Xeto JSON Configuration**: Edit and apply Xeto JSON configurations to generate 3D AHU assemblies
2. **Component Shifting**: Move components within the AHU assembly sequence
3. **Visual Effects**: Apply glow effects to selected components

#### Key Components
- **`Ahu3D` Class**: Core 3D engine from `@2112-lab/ahu3d` module that handles:
  - 3D scene rendering and management
  - Component loading and positioning
  - Duct system generation and flow control
  - Xeto configuration processing

### Data Flow and Configuration

#### Xeto Configuration Format
- Xeto is a JSON-based configuration format for defining AHU systems
- Contains component definitions, connections, and flow paths
- Located in `static/mock-data/xeto/` for development examples
- Processed by `Ahu3D.runAhu3D()` method to generate 3D scenes

#### Component Library System
- 3D models stored in `static/assets/` organized by component type
- Each component has `.glb` (3D model), `.json` (metadata), and `.svg` (2D icon) files
- Components include: Fans, Dampers, Coils, Sensors, Filters, etc.
- Library loaded dynamically in the demo application

### State Management Patterns
- Uses Vue 2 data properties and computed values for state management
- Event bus pattern (`$nuxt.$emit/$on`) for component communication
- Props and events for parent-child component communication

### Development Environment Setup
- Environment variables in `.env` file (especially `LOCAL_DEV=true`)
- Vuetify configured with light theme by default
- Hot module replacement enabled for rapid development
- Development mode exposes global `window.ahu3dInstance` for debugging