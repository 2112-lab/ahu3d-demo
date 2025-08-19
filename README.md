# Ahu3D Demo Application

A comprehensive 3D visualization demo for Air Handling Unit (AHU) systems using the `@2112-lab/ahu3d` library. This interactive web application demonstrates the capabilities of the Ahu3D engine for visualizing, configuring, and manipulating HVAC components in real-time.

## 🌟 Features

### 🎛️ Interactive 3D Visualization
- **Real-time 3D Rendering**: High-performance Three.js-based 3D scene with smooth camera controls
- **Component Library**: Pre-built 3D models for various HVAC components (fans, dampers, coils, sensors, etc.)
- **Dynamic Assembly**: Automatic duct system generation and component positioning
- **Visual Effects**: Component highlighting, glow effects, and interactive tooltips

### 📝 Xeto Configuration System
- **JSON-based Configuration**: Edit and apply Xeto JSON configurations in real-time
- **Live Preview**: See changes instantly reflected in the 3D scene
- **Multiple Examples**: Pre-loaded sensor and sizing prototype configurations
- **Validation**: Built-in JSON syntax validation and error handling

### 🔧 Component Manipulation
- **Component Shifting**: Dynamically reorder components within AHU assemblies
- **Wrap-around Support**: Option to wrap components when shifting beyond boundaries
- **Multi-selection**: Select and manipulate multiple components simultaneously
- **Effect Management**: Apply and remove visual effects like glow to highlight components

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn package manager

### Installation & Setup

```bash
# Clone the repository
git clone https://github.com/2112-lab/ahu3d-demo.git
cd ahu3d-demo

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:3000`

### Available Scripts

```bash
# Development server with hot reload
npm run dev

# Production build
npm run build
npm run start

# Static site generation
npm run generate

# Update Ahu3D library to latest version
npm run ahu
```

## 🏗️ Architecture Overview

### Core Technology Stack
- **Frontend**: Nuxt.js 2.x (Vue 2) with Vuetify for UI components
- **3D Engine**: Three.js with custom Ahu3D wrapper library
- **Build System**: Webpack 4.x with Nuxt.js build pipeline
- **State Management**: Vue 2 reactivity system with component-based state

### Key Components

#### Ahu3D Library Integration
The demo uses the `@2112-lab/ahu3d` npm package which provides:
- 3D scene management and rendering engine
- Component library loading and asset management
- Xeto configuration processing and validation
- Duct system generation algorithms
- Flow control and visualization systems

#### Development Mode Features
- **Local Module Development**: Set `LOCAL_DEV=true` in `.env` to use local module source
- **Debug Access**: Global `window.ahu3dInstance` available in development console
- **Hot Module Replacement**: Immediate feedback for code changes

## 📊 Component Library

### Available Components
The demo includes 3D models and configurations for:

#### Air Movement
- **Standard Fan**: Centrifugal fans for air circulation
- **Horizontal Fan**: Side-mounted fan configurations  
- **Propeller Fan**: Axial flow fans for high-volume applications

#### Air Treatment
- **Cooling Coil**: Heat exchange components for cooling
- **Heating Coil**: Heat exchange components for heating
- **Air Filter**: Filtration systems for air quality

#### Control Systems
- **Damper**: Airflow control and regulation
- **Generic Sensor**: Multi-purpose sensing components
- **Temperature Sensor**: Thermal monitoring
- **Humidity Sensor**: Moisture level detection
- **Smoke Detector**: Safety and fire detection
- **Dwyer Outside**: External pressure sensing
- **Air Flow Sensor**: Velocity and volume measurement

### Asset Structure
Each component includes:
- **3D Model** (`.glb`): High-quality 3D geometry and materials
- **Metadata** (`.json`): Configuration, dimensions, and connection points
- **Icon** (`.svg`): 2D representation for UI elements

## 🎮 Usage Guide

### 1. Xeto Configuration
The main interface allows you to:
- Edit JSON configurations directly in the textarea
- Apply changes to see immediate 3D updates
- Load from predefined example configurations
- Validate JSON syntax with error feedback

### 2. Component Manipulation
- **Select Components**: Choose from dropdown list of loaded components
- **Shift Position**: Move components with configurable offset values
- **Wrap Option**: Enable/disable wrapping when shifting beyond assembly bounds
- **Visual Effects**: Toggle glow effects on selected components

### 3. 3D Interaction
- **Camera Controls**: Mouse/touch navigation (orbit, pan, zoom)
- **Component Selection**: Click components to select and highlight
- **Tooltips**: Hover over components for detailed information
- **Responsive Design**: Automatic viewport resizing and optimization

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the project root:

```bash
# Use local Ahu3D module for development
LOCAL_DEV=true

# Other environment-specific settings
NODE_ENV=development
```

### Xeto Configuration Format
Xeto uses a JSON-based format for defining AHU systems:

```json
[
  {
    "spec": "AhuGroup",
    "ducts": [
      {
        "spec": "Duct",
        "components": [
          {"spec": "Fan", "type": "standard"},
          {"spec": "Damper", "position": "inlet"},
          {"spec": "CoolingCoil", "capacity": "5-ton"}
        ]
      }
    ]
  }
]
```

## 📁 Project Structure

### Key Directories

#### `/ahu3d/` - Nested Module Repository
- Contains the complete `@2112-lab/ahu3d` module source code
- Independent git repository with its own version control
- Used for local development when `LOCAL_DEV=true`

#### `/static/assets/` - Component Library
- 3D models, metadata, and icons for all HVAC components
- Organized by component type with consistent file naming
- Supports both `.glb` models and `.json` configuration files

#### `/static/mock-data/xeto/` - Example Configurations
- Pre-built Xeto JSON configurations for testing
- Includes sensor prototypes and sizing examples
- Used for demonstration and development purposes

#### `/pages/` - Application Views
- `index.vue`: Main single-page application interface
- Handles 3D viewport, UI controls, and API demonstrations

#### `/plugins/` - Vue.js Extensions
- Custom plugins for enhanced functionality
- Device layout management and utility functions

## 🤝 Contributing

### Development Workflow
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Make changes and test thoroughly
4. Commit with descriptive messages
5. Push to your fork and create a pull request

### Testing
- Test all Xeto configurations with the provided examples
- Verify 3D rendering across different browsers
- Ensure responsive design works on various screen sizes
- Validate component manipulation features

## 📄 License

This project is licensed under the terms specified in the `license.txt` file.

## 🔗 Related Projects

- **@2112-lab/ahu3d**: Core 3D visualization library
- **Three.js**: 3D graphics foundation
- **Nuxt.js**: Vue.js application framework
- **Vuetify**: Material Design component library

## 📞 Support

For questions, issues, or contributions:
- Create an issue in the GitHub repository
- Check the Ahu3D library documentation
- Review the example configurations in `/static/mock-data/xeto/`
