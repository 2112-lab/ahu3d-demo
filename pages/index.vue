<template>  
  <!-- Main application container with light background -->
  <v-app id="appContainer" style="background-color:#f5f5f5;">
    
    <!-- Top navigation bar -->
    <v-app-bar 
      color="#fff"
      style="
        font-family:'Amazon Ember', 'Helvetica Neue', 'Helvetica', 'Arial', sans-serif; 
        position:relative; 
        z-index:1; 
        height: 64px !important; 
        min-height: 64px !important; 
        max-height: 64px !important;
      "
    >
      <!-- App title with link to home -->
      <v-toolbar-title style="width:230px; border:0px solid green">
        <router-link to="/" style="text-decoration: none; color: inherit;">
          <span class="rubik-mono-one-regular">Ahu3D Demo</span>
        </router-link>
      </v-toolbar-title>

    </v-app-bar>
    
    <!-- Main content area - flexible layout with primary viewport and right sidebar -->    
    <v-card elevation="4"  style="position: fixed; top: 84px; left: 20px; bottom: 20px; width: calc(100% - 440px); z-index: 100;">      
      <div 
        id="scene-container" 
        ref="sceneContainer"
        style="height:calc(100% - 64px); border:1px solid #0000"
      >
        <!-- Primary 3D viewport -->
        <div id="primaryViewport" style="width: 100%; height: 100%; border:1px solid #0000">
          <!-- Content for the scene container - Ahu3D will attach here -->
        </div>
      </div>   
    </v-card>    

    <!-- API Examples Panel - Right Sidebar -->
    <div style="position: fixed; top: 84px; right: 10px; bottom: 20px; width: 380px; z-index: 100;">
      <v-card 
        elevation="4" 
        style="height: 100%; background: rgba(255, 255, 255, 0.95); backdrop-filter: blur(10px); display: flex; flex-direction: column;"
      >
        <!-- Header -->
        <v-card-title class="py-3">
          <v-icon class="mr-2">mdi-api</v-icon>
          <span class="text-h6">API Examples</span>
          <v-spacer></v-spacer>
        </v-card-title>
        
        <v-divider></v-divider>
        
        <!-- Content -->
        <div style="flex: 1; overflow-y: auto; padding: 16px;">
          <!-- Xeto JSON Card -->
          <v-card 
            elevation="4" 
            class="mb-4"
            style="background: rgba(255, 255, 255, 0.95); backdrop-filter: blur(10px);"
          >
            <v-card-subtitle 
              class="d-flex align-center cursor-pointer py-3" 
              @click="expandedSections.xetoJson = !expandedSections.xetoJson"
            >
              <v-icon small class="mr-2" color="primary">mdi-code-json</v-icon>
              <span class="font-weight-medium">Xeto JSON</span>
              <v-spacer></v-spacer>
              <v-icon :class="{ 'rotate-180': expandedSections.xetoJson }">
                mdi-chevron-down
              </v-icon>
            </v-card-subtitle>
            <v-expand-transition>
              <v-card-text v-show="expandedSections.xetoJson" class="pt-0">
                <div class="card-description text-caption text--secondary mb-3">
                  Edit and apply Xeto JSON configuration for the 3D scene
                </div>
                <!-- Xeto JSON Editor -->
                <textarea 
                  class="jsonDisplay" 
                  style="width: 100%; height: 470px; border: 1px solid #ccc; overflow-y: auto; overflow-x: hidden; font-size: 11px;" 
                  v-model="xetoJsonData"
                >
                </textarea>

                <v-btn 
                  color="info"
                  @click.stop="loadAppliedXeto"
                  block
                  elevation="2"
                  class="mt-2"
                >
                  <v-icon small class="mr-1">mdi-code-json</v-icon>
                  Apply and Load
                </v-btn>

              </v-card-text>
            </v-expand-transition>
          </v-card>

          <!-- Component Effects Card -->
          <v-card 
            elevation="4" 
            class="mb-4"
            style="background: rgba(255, 255, 255, 0.95); backdrop-filter: blur(10px);"
          >
            <v-card-subtitle 
              class="d-flex align-center cursor-pointer py-3" 
              @click="expandedSections.componentEffects = !expandedSections.componentEffects"
            >
              <v-icon small class="mr-2" color="success">mdi-creation-outline</v-icon>
              <span class="font-weight-medium">Component Effects</span>
              <v-spacer></v-spacer>
              <v-icon :class="{ 'rotate-180': expandedSections.componentEffects }">
                mdi-chevron-down
              </v-icon>
            </v-card-subtitle>
            <v-expand-transition>
              <v-card-text v-show="expandedSections.componentEffects" class="pt-0">
                <div class="card-description text-caption text--secondary mb-3">
                  Apply visual effects like glow to selected components
                </div>

                <v-row no-gutters align="center">
                  <v-col cols="8">
                    <v-select
                      v-model="selectedComponents"
                      :items="loadedComponents"
                      label="Select Components"
                      multiple
                      outlined
                      hide-details
                      @change="detectGlowStatus"
                      dense
                      class="mb-0"
                    >
                      <template v-slot:selection="{ item, index }">
                        <v-chip small v-if="index === 0">
                          <span>{{ item }}</span>
                        </v-chip>
                        <span
                          v-if="index === 1"
                          class="grey--text text-caption"
                        >
                          (+{{ selectedComponents.length - 1 }} others)
                        </span>
                      </template>
                    </v-select>
                  </v-col>
                </v-row>

                <v-btn 
                  color="success"
                  @click="changeGlowStatus"
                  block
                  :disabled="!selectedComponent"
                  elevation="2"
                  class="mt-6"
                >
                  <v-icon small class="mr-1">mdi-creation-outline</v-icon>
                  Toggle Glow
                </v-btn>
                
              </v-card-text>
            </v-expand-transition>
          </v-card>

          <!-- Shift Component Card -->
          <v-card 
            elevation="4" 
            class="mb-4"
            style="background: rgba(255, 255, 255, 0.95); backdrop-filter: blur(10px);"
          >
            <v-card-subtitle 
              class="d-flex align-center cursor-pointer py-3" 
              @click="expandedSections.shiftComponent = !expandedSections.shiftComponent"
            >
              <v-icon small class="mr-2" color="info">mdi-swap-horizontal</v-icon>
              <span class="font-weight-medium">Shift Component</span>
              <v-spacer></v-spacer>
              <v-icon :class="{ 'rotate-180': expandedSections.shiftComponent }">
                mdi-chevron-down
              </v-icon>
            </v-card-subtitle>
            <v-expand-transition>
              <v-card-text v-show="expandedSections.shiftComponent" class="pt-0">
                <div class="card-description text-caption text--secondary mb-3">
                  Move components within the AHU assembly sequence
                </div>
                
                <v-select
                  v-model="selectedComponent"
                  :items="loadedComponents"
                  label="Select Component"
                  outlined
                  hide-details
                  dense
                  class="mb-3"
                >
                </v-select>
                
                <v-row no-gutters class="mt-6 mb-4">
                  <v-col cols="6" class="pr-2">
                    <v-text-field
                      v-model="shiftOffset"
                      label="Offset"
                      type="number"
                      outlined
                      dense
                      hide-details
                    ></v-text-field>
                  </v-col>
                  <v-col cols="6" class="pl-2 d-flex align-center">
                    <v-checkbox
                      v-model="shiftWrap"
                      label="Wrap"
                      dense
                      hide-details
                    ></v-checkbox>
                  </v-col>
                </v-row>
                
                <v-btn 
                  color="info" 
                  @click="shiftComponent"
                  block
                  :disabled="!selectedComponent"
                  elevation="2"
                >
                  <v-icon small class="mr-1">mdi-swap-horizontal</v-icon>
                  Shift Component
                </v-btn>
              </v-card-text>
            </v-expand-transition>
          </v-card>
        </div>
      </v-card>
    </div>

  </v-app>
  </template>
  
  <script>
  // Import the main Ahu3D library
  import Ahu3D from '@2112-lab/ahu3d';

  export default {
    data() {
      return {
        // Main Ahu3D instance that manages the 3D scene
        ahu3d: null,
        
        // Mock Xeto data for development and testing
        // These are preloaded configuration files for different AHU configurations
        mockXetoArray: [
          require("~/static/mock-data/xeto/sensor-prototype-2.json"),
        ],
        
        // Component library containing 3D models and metadata
        library: {},
        
        // UI state
        expandedSections: {              // Track which card sections are expanded
          xetoJson: true,                // Xeto JSON card (start expanded)
          componentEffects: false,       // Component Effects card
          shiftComponent: false,         // Shift Component card
        },
        
        // UI layout dimensions
        navbarHeight: 64,       // Height of the top navigation bar
        toolbarHeight: 200,     // Height of the bottom toolbar area (no longer used)
        drawerWidth: 400,       // Width of the right drawer panel
        
        // Component selection and manipulation state
        selectedLibraryItem: 'Fan',  // Currently selected component type
        xetoJsonData: '',            // Current Xeto configuration JSON
        mockXetoIndexSelected: 0,    // Index of selected mock Xeto data
        
        // Component management
        loadedComponents: [],        // List of components loaded in the scene
        selectedComponents: [],      // Currently selected components
        selectedComponent: null,     // Primary selected component
        translateValue: 0,           // Y-translation value for component positioning
        componentSizeFactor: 1,      // Scaling factor for component size
        
        // Visualization settings (only keeping what's used)
        isGlow: false,               // Whether components should glow
        isGlowIndeterminate: false,  // Whether glow state is indeterminate
        
        // Viewport configuration (only keeping what's used)
        primaryViewportWidth: 0,      // Width of primary viewport
        primaryViewportHeight: 0,     // Height of primary viewport
        
        // AHU object and visualization
        ahuObject: null,              // Current AHU object with all configuration
        
        // Component manipulation settings
        shiftOffset: 1,               // Amount to shift components by
        shiftWrap: true,              // Whether to wrap components when shifting
        insertIndex: 0,               // Index to insert components at
      };
    },
    
    // Lifecycle hook - called after the instance has been mounted
    async mounted() {

      // Calculate viewport dimensions - account for the right panel and padding
      const rightPanelWidth = 420; // 380px panel + 40px padding
      const totalHorizontalOffset = rightPanelWidth + 40; // Additional padding
      
      this.primaryViewportWidth = window.innerWidth - totalHorizontalOffset;
      this.primaryViewportHeight = window.innerHeight - 40; // Account for top/bottom padding (no navbar)

      // Configure Ahu3D instance
      const ahu3dConfigs = {
        scene: {
          renderer: {
            size: {
              width: this.primaryViewportWidth,
              height: this.primaryViewportHeight,
            }
          },
        },
        ui: {
          showTooltip: true,    // Show tooltips on hover
          showSelector: true,   // Show selection highlight
          showGrid: false       // Hide grid
        }
      };

      // Initialize Ahu3D instance
      // In development, store global reference for debugging
      if (process.env.NODE_ENV === "development") {
        if (window.ahu3dInstance) {
          window.ahu3dInstance.dispose();
        }
        window.ahu3dInstance = new Ahu3D(ahu3dConfigs);
        this.ahu3d = window.ahu3dInstance;
      } 
      else {
        this.ahu3d = new Ahu3D(ahu3dConfigs);
      } 
  
      // Attach 3D scene to the DOM element
      this.ahu3d.attachScene("#primaryViewport");

      // Handle window resize events
      window.addEventListener("resize", () => {
        this.resize3dViewport();
      });
  
      // Define component assets configuration
      let assetConfigs = {
        assetsPath: "/assets/", // Path to component assets (models and metadata)
        componentList: [        // List of all available component types
          "AirFilter", 
          // "AirFlowSensor", // 3d model isn't a sensor
          "CoolingCoil", 
          "Damper", 
          "DwyerOutside", 
          "Fan", 
          "FanHorizontal", 
          "FanPropeller", 
          "GenericSensor", // sensor
          "HeatingCoil", 
          "HumiditySensor", // sensor
          "SmokeDetector", // sensor
          "TemperatureSensor", // sensor
        ]
      };
  
      // Load component library
      this.library = await this.ahu3d.loadLibrary(assetConfigs);
      console.log("this.library:", this.library);
      
      // Load mock Xeto data
      this.displayMockXeto(0);

      // Initialize with default Xeto configuration
      await this.loadAppliedXeto(true);

      // Subscribe to JSON display change events
      this.$nuxt.$on("changeJsonDisplay", (xetoJson) => {
        console.log("index.vue changeJsonDisplay activated:", xetoJson);
        this.xetoJsonData = JSON.stringify(xetoJson, null, 2);
      });

    },
    
    // Lifecycle hook - called before the instance is destroyed
    beforeDestroy() {
      this.$nuxt.$off("changeJsonDisplay");

      // Remove window resize handler
      window.addEventListener("resize", () => {
        this.resize3dViewport();
      });

    },
    
    // Methods section - contains all component methods
    methods: {

      /**
       * Shifts a component's position in the AHU assembly
       * Uses the selected component and applies the configured shift offset
       * Can optionally wrap the component to the beginning if it reaches the end
       */
      shiftComponent() {
        if (!this.selectedComponent) {
          console.error("No component selected");
          return;
        }
      
        console.log("shiftComponent started");
        
        try {
          // Parse the current Xeto JSON configuration
          const xetoData = JSON.parse(this.xetoJsonData);
      
          // Call the Ahu3D library's shiftComponent method with our parameters
          this.ahu3d.shiftComponent(xetoData, this.selectedComponent, this.shiftOffset, this.shiftWrap);          
          
          // Update the UI with the modified JSON data
          this.xetoJsonData = JSON.stringify(xetoData, null, 2);
          
          // Reload the 3D visualization with the updated configuration
          this.loadAppliedXeto();
        } 
        catch (error) {
          console.error("shiftComponent Error shifting component:", error);
        }
      },

      /**
       * Detects glow status of selected components
       * Updates UI state based on whether components have glow effect
       */
      detectGlowStatus() {
        let foundGlow = false;
        let foundNoGlow = false;

        // Get list of all component mesh IDs
        const meshIDs = Object.keys(this.ahuObject["3d"].components.meshes);

        // Check each selected component
        for(const selectedComponent of this.selectedComponents) {
          // Find full component ID from partial name
          const fullComponentID = meshIDs.filter(child => child.includes(selectedComponent))[0];
            if(fullComponentID) {
              console.log("detectGlowStatus fullComponentID:", fullComponentID);
              const component = this.ahu3d.components[fullComponentID];
              // Check if component has glow effect
              if(component.userData.colorQueue) {
                foundGlow = true;
              }
              else if(component.userData.colorQueue == undefined) {
                foundNoGlow = true;
              }
            }
        }
        
        // Update UI state based on findings
        if(foundGlow && foundNoGlow) {
          // Some components glow, some don't - indeterminate state
          this.isGlowIndeterminate = true;
          this.isGlow = false;
        }
        else {
          // All components have same glow state
          this.isGlowIndeterminate = false;
          this.isGlow = foundGlow;
        }
      },
      
      /**
       * Toggle glow effect on selected components
       * Adds or removes glow based on current state
       */      
      changeGlowStatus() {
        console.log("changeGlowStatus started:", this.isGlow);

        const meshIDs = Object.keys(this.ahuObject["3d"].components.meshes);

        this.isGlow = !this.isGlow;

        console.log("changeGlowStatus new value:", this.isGlow);

        // Process all selected components regardless of glow state
        for(const selectedComponent of this.selectedComponents) {
          console.log("changeGlowStatus selectedComponent:", selectedComponent);
          const fullComponentID = meshIDs.filter(child => child.includes(selectedComponent))[0];
          if(fullComponentID) {
            console.log("changeGlowStatus fullComponentID:", fullComponentID);
            // Apply or remove glow based on the toggled state
            if(this.isGlow) {
              this.ahu3d.setGlow(fullComponentID, ['red', 'green']);
            }
            else {
              this.ahu3d.removeGlow(fullComponentID);
            }
          }
        }

      },
      
      /**
       * Detects glow status of selected components
       * Updates UI state based on whether components have glow effect
       */
      detectGlowStatus() {
        
        // Check if AHU object and components are available
        if (!this.ahuObject || !this.ahuObject["3d"] || !this.ahuObject["3d"].components || !this.ahuObject["3d"].components.meshes) {
          console.warn("AHU object or component meshes not available");
          return;
        }
        
      },
      
      /**
       * Process and load Xeto configuration
       * Core method that connects Xeto JSON to 3D visualization
       */
      async loadAppliedXeto(initialize = false) {
        console.log("loadAppliedXeto started");

        // Validate JSON syntax
        try {
          const appliedXeto = JSON.parse(this.xetoJsonData);
          
          // Find AHU group in configuration
          let ahuGroup = appliedXeto.filter(child => child.spec.includes('AhuGroup'))[0];
          if(ahuGroup.ducts.length == 0) {
            return; // Exit if no ducts defined
          }

          // Set processing mode - "full3d" includes both 3D and flow processing
          let flowControlMode = "full3d";

          console.log("runAhu3D #2 starting");

          // Run Xeto configuration through Ahu3D processor
          const loadedMockXeto = await this.ahu3d.runAhu3D(appliedXeto, flowControlMode);

          // Extract mesh data based on processing mode
          let meshes = [];
          if(flowControlMode == "only3d") {
            meshes = loadedMockXeto;
          }
          else {
            this.ahuObject = loadedMockXeto;
            meshes = loadedMockXeto["3d"].components.meshes;
          }

          // Initialize component data on first load
          if(initialize) {
            // Build list of loaded components
            this.loadedComponents = [];
            for(const i in meshes) {
              const component = meshes[i]; 
              this.loadedComponents.push(i.split("::")[1]);
            }
            this.loadedComponents.sort();

            // Set initial component selection
            this.selectedComponents = [this.loadedComponents[0]];
            this.selectedComponent = this.loadedComponents[0];

          }
        } 
        catch (e) {
          alert('JSON is incorrectly formatted!');
          console.error(`Error: ${e.message}`);
        }      
      },
      
      /**
       * Load and display a mock Xeto configuration
       * Used for testing and development
       */
      displayMockXeto(index = 0) {
        this.xetoJsonData = JSON.stringify(this.mockXetoArray[index], null, 2);
        this.mockXetoIndexSelected = index;
      },
      
      /**
       * Handle window resize for 3D viewport
       * Updates renderer and camera to match new dimensions
       */
      resize3dViewport() {
        // Calculate new dimensions - account for the right panel, and padding
        const rightPanelWidth = 420; // 380px panel + 40px padding
        const totalHorizontalOffset = rightPanelWidth + 40; // Additional padding
        
        this.primaryViewportWidth = window.innerWidth - totalHorizontalOffset;
        this.primaryViewportHeight = window.innerHeight - 40; // Account for top/bottom padding (no navbar)

        // Update renderer size
        this.ahu3d.sceneHelper.renderer.setSize(this.primaryViewportWidth, this.primaryViewportHeight);

        // Update camera aspect ratio
        const primaryCamera = this.ahu3d.sceneHelper.cameras.primary;
        primaryCamera.aspect = this.primaryViewportWidth / this.primaryViewportHeight;
        primaryCamera.updateProjectionMatrix();
      },
    }
  }
  </script>
  
  <style>
    /* Import Rubik Mono One font for app title */
    @import url('https://fonts.googleapis.com/css2?family=Rubik+Mono+One&display=swap');
    .rubik-mono-one-regular {
      font-family: "Rubik Mono One", monospace;
      font-weight: 100;
      font-style: normal;
    }

    /* Prevent scroll bars on body */
    body{
      overflow: hidden;
    }

    /* Customize scrollbar appearance */
    /* width */
    ::-webkit-scrollbar {
      width: 6px;
      height: 6px;
    }

    /* Track */
    ::-webkit-scrollbar-track {
      background: #f5f5f5; 
    }
    
    /* Handle */
    ::-webkit-scrollbar-thumb {
      background: #ccc; 
    }

    /* Handle on hover */
    ::-webkit-scrollbar-thumb:hover {
      background: #999; 
    }

    /* Corner of scrollbars */
    ::-webkit-scrollbar-corner {
      background-color: #f5f5f5; /* Match light theme */
    }

    /* Card expansion animation */
    .rotate-180 {
      transform: rotate(180deg);
    }
    
    .v-icon {
      transition: transform 0.3s ease;
    }

    /* Card hover effects */
    .cursor-pointer:hover {
      background-color: rgba(0, 0, 0, 0.04);
    }

    .card-description {
      line-height: 1.4;
    }
    
    /* Page wrapper styles */
    #pageWrapper {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 40px;
      box-sizing: border-box; /* Ensure padding is included in height */
      overflow-y: auto; /* Enable scrolling if content overflows */
    }
  
    /* Title container styles */
    #titleContainer {
      text-align: center;
      line-height: 1;
    }
  
    /* Button style */
    #button {
      border:1px solid #ccc;
      width:30px;
      height:30px;
    }
  
    /* Input control style */
    .v-input__control{
      height:30px;
      width:500px;
      margin-left:5px;
    }

    /* Diagonal hatch pattern for visualization */
    .hatch-pattern {
      background-image: url("data:image/svg+xml,%3Csvg width='10' height='10' xmlns='http://www.w3.org/2000/svg'%3E%3Cdefs%3E%3Cpattern id='hatch' patternUnits='userSpaceOnUse' width='10' height='10'%3E%3Cpath d='M0,10 L10,0' stroke='%23333' stroke-width='1'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='10' height='10' fill='url(%23hatch)' /%3E%3C/svg%3E");
      background-size: 10px 10px;
      background-repeat: repeat;
    }    
    
    /* JSON display textarea style */
    .jsonDisplay {
      font-family: monospace;
      font-size: 12px;
      resize: none;
      color: #333;
      background: #ffffff;
      overflow-y: auto; /* Enable vertical scrolling */
    }

    /* Remove focus outline from textareas */
    textarea:focus {
        outline: none;
        border: none;
        box-shadow: none;
    }

    /* Prevent select overflow */
    .v-select .v-input__control {
      white-space: nowrap;
      text-overflow: ellipsis;
    }
  </style>