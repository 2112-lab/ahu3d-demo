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
- `ahu3d-sandbox/` - Main Nuxt.js application (has own .git repository)
- `ahu3d-sandbox/ahu3d/` - Nested module repository (has own .git repository)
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
- **2D Diagrams**: Konva.js for interactive 2D canvas-based diagrams
- **Build Tool**: Webpack 4.x
- **Package Manager**: npm

### Main Application Structure
The application is a single-page application (`pages/index.vue`) that provides a comprehensive AHU (Air Handling Unit) design and visualization platform with multiple modes:

#### Application Modes
1. **Xeto Mode**: Configuration and management of AHU systems using Xeto JSON format
2. **Component Mode**: Individual component library browsing and manipulation
3. **Wiring Mode**: Electrical wiring diagram creation and management
4. **Scene Mode**: 3D scene configuration and visualization settings
5. **Code Mode**: Code generation and export functionality
6. **Test Mode**: Testing and validation tools

#### Key Components
- **`Ahu3D` Class**: Core 3D engine from `@2112-lab/ahu3d` module that handles:
  - 3D scene rendering and management
  - Component loading and positioning
  - Duct system generation and flow control
  - Xeto configuration processing
  - Wiring system integration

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
- Library loaded dynamically and managed through `ComponentPanel.vue`

#### Wiring System Architecture
- **CableSystem**: Manages electrical connections between components and control panels
- **WiringDiagram**: Konva.js-based 2D visualization of electrical connections
- **WiringTable**: Tabular view for editing cable and wire specifications
- **WiringData Format**: Structured JSON containing cables, wires, panel connections, and component mappings

### Key Vue Components

#### Layout Components
- **`WiringViewport.vue`**: Container for wiring-related views (diagram/table/3D)
- **`SecondaryViewport.vue`**: Additional 3D viewport for multi-view functionality
- **`SceneDrawer.vue`**: Scene configuration and visualization controls

#### Functional Components
- **`WiringDiagram.vue`**: Interactive 2D wiring diagram using Konva.js
- **`WiringTable.vue`**: Editable table for cable/wire management
- **`ComponentPanel.vue`**: Component library browser and manipulation tools
- **`XetoPanel.vue`**: Xeto configuration management interface
- **`TestingDiagram.vue`**: 2D grid-based duct layout visualization

#### Data Management Components
- **`WiringExporter.vue`**: Export functionality for wiring diagrams
- **`BlueprintExportWindow.vue`**: 3D scene export and blueprint generation
- **`XetoGenerator.vue`**: Xeto configuration generation tools

### Plugin System
Located in `plugins/` directory:
- **`WiringDiagramUtils.js`**: Konva.js utilities for wiring diagram rendering
- **`KonvaGrid.js`**: Grid-based 2D editing system
- **`PathRouter.js`**: Duct path routing algorithms
- **`DeviceLayoutManager.js`**: Component positioning and layout management

### State Management Patterns
- Uses Vue 2 data properties and computed values for state management
- Event bus pattern (`$nuxt.$emit/$on`) for component communication
- Props and events for parent-child component communication
- Local storage for persisting user preferences and temporary data

### Development Environment Setup
- Environment variables in `.env` file (especially `LOCAL_DEV=true`)
- Vuetify configured with dark theme by default
- Hot module replacement enabled for rapid development
- Development mode exposes global `window.ahu3dInstance` for debugging

### File Organization Best Practices
- Components organized by functionality in `components/` directory
- Plugins provide reusable utilities and managers
- Static assets organized by component type in `static/assets/`
- Mock data for development in `static/mock-data/`
- Component-specific subfolders (e.g., `TabTest/`) for related components