<template>
  <!-- Main application container with dark background -->
  <v-app id="appContainer" style="background-color:#333;">

    <!-- Top navigation bar -->
    <v-app-bar 
      :height="navbarHeight"
      color="#222" 
      dark 
      style="font-family:'Amazon Ember', 'Helvetica Neue', 'Helvetica', 'Arial', sans-serif; position:relative; z-index:1"
    >
      <!-- App title with link to home -->
      <v-toolbar-title style="width:230px; border:0px solid green">
        <router-link to="/" style="text-decoration: none; color: inherit;">
          <span class="rubik-mono-one-regular">Ahu3D Sandbox</span>
        </router-link>
      </v-toolbar-title>

    </v-app-bar>

    <!-- Main content area - flexible layout with primary viewport and drawer -->
    <div style="display: flex; height: calc(100vh - 64px - 15px); width: 100%;">
      <!-- Left side - Primary viewport area -->
      <div 
        style="display: flex; flex-direction: column;"
        :style="'flex: 0 0 calc(100% - ' + this.drawerWidth + 'px)'"
      >         
        <!-- Primary 3D viewport - shown when secondaryViewportMode is 0 -->
        <div v-show="secondaryViewportMode == 0" id="primaryViewport">
          <!-- Content for the scene container - Ahu3D will attach here -->
        </div>
        
        <!-- Bottom Panel - Mode-specific controls -->
        <div 
          class="pt-0 pb-4 pl-4" 
          style="
            z-index:5; 
            border-top:1px solid #222; 
            background: #2a2a2a; 
            position:absolute; 
            bottom:0;
            width:100%;
          " 
          :style="'height:' + this.toolbarHeight + 'px'"
        >

          <div class="pt-2">
            <ComponentPanel
              :library="library"
              :selected-library-item="selectedLibraryItem"
              :loaded-components="loadedComponents"
              :selected-components="selectedComponents"
              :selected-component="selectedComponent"
              :loaded-edges="loadedEdges"
              :selected-edge="selectedEdge"
              :translate-value="translateValue"
              :component-size-factor="componentSizeFactor"
              :is-glow="isGlow"
              :is-glow-indeterminate="isGlowIndeterminate"
              :shift-offset="shiftOffset"
              :shift-wrap="shiftWrap"
              :insert-index="insertIndex"
              :selected-component-opacity="selectedComponentOpacity"
              @update:selected-library-item="selectedLibraryItem = $event"
              @update:selected-components="selectedComponents = $event"
              @update:selected-component="selectedComponent = $event"
              @update:selected-edge="selectedEdge = $event"
              @update:translate-value="translateValue = $event"
              @update:component-size-factor="componentSizeFactor = $event"
              @update:is-glow="isGlow = $event"
              @update:shift-offset="shiftOffset = $event"
              @update:shift-wrap="shiftWrap = $event"
              @update:insert-index="insertIndex = $event"
              @update:selected-component-opacity="selectedComponentOpacity = $event"
              @open-json="openJson"
              @load-component="loadComponent"
              @reset-scene="resetScene"
              @detect-glow-status="detectGlowStatus"
              @set-multiple-translate-y="setMultipleTranslateY"
              @change-glow-status="changeGlowStatus"
              @insert-component="insertComponent"
              @shift-component="shiftComponent"
            />
          </div>            

        </div>
      </div>
      
      <!-- Right drawer area - 400px width with context-sensitive content -->
      <div style="flex: 0 0 400px; border-left: 1px solid #222; width: 405px; background: #2a2a2a; z-index:5;" class="">
        
        <!-- Xeto JSON Drawer -->
        <div class="drawerArea">
          <v-row no-gutters class="ma-3">
            <h2 >Xeto JSON</h2>
            <br>
            <v-row no-gutters>
              <v-spacer/>
              <v-btn 
                class="" 
                outlined 
                :disabled="mockXetoIndexSelected == null" 
                @click="loadAppliedXeto"
              >
                Apply & Load
              </v-btn>
            </v-row>
          </v-row>          
          
          <!-- Xeto JSON Editor -->
          <textarea 
            class="jsonDisplay mx-2" 
            style="width:calc(100% - 15px); height:calc(100vh - 150px); border:1px solid #0004; overflow:auto; white-space:nowrap; position:relative; z-index:10;" 
            v-model="xetoJsonData"
          >
          </textarea>
        </div>

        
      </div>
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
        
        // UI layout dimensions
        navbarHeight: 64,       // Height of the top navigation bar
        toolbarHeight: 200,     // Height of the bottom toolbar area
        drawerWidth: 400,       // Width of the right drawer panel
        
        // Component selection and manipulation state
        selectedLibraryItem: 'Fan',  // Currently selected component type
        xetoJsonData: '',            // Current Xeto configuration JSON
        mockXetoIndexSelected: 0,    // Index of selected mock Xeto data
        
        // Component management
        loadedComponents: [],        // List of components loaded in the scene
        selectedComponents: [],      // Currently selected components
        selectedComponent: null,     // Primary selected component
        loadedEdges: [],             // List of edges (connections) between components
        selectedEdge: null,          // Currently selected edge
        translateValue: 0,           // Y-translation value for component positioning
        componentSizeFactor: 1,      // Scaling factor for component size
        
        // Component transparency setting
        selectedComponentOpacity: 1, // Opacity for selected components (0-1)
        
        // Visualization settings (only keeping what's used)
        isGlow: false,               // Whether components should glow
        isGlowIndeterminate: false,  // Whether glow state is indeterminate
        
        // Viewport configuration (only keeping what's used)
        secondaryViewportMode: 0,     // Mode of secondary viewport (0=hidden, 1=visible)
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


      // Development mode specific settings
      if(process.env.NODE_ENV === "development") {
        // Uncomment to adjust mode in development
        // this.sandboxMode = "Component";
      }

      // Calculate viewport dimensions
      this.primaryViewportWidth = window.innerWidth - this.drawerWidth;
      this.primaryViewportHeight = window.innerHeight - this.toolbarHeight - this.navbarHeight;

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
       * Inserts a new component into the AHU assembly
       * Adds the selected library component at the selected edge position
       * Can specify an explicit insertion index if needed
       */
      insertComponent() {
        console.log("insertComponent started:", this.selectedEdge);
        
        // Parse the current Xeto JSON configuration
        let xeto = JSON.parse(this.xetoJsonData);    
        
        // Convert insertIndex to a number if it's provided, otherwise use null
        const insertIndex = this.insertIndex !== '' && this.insertIndex !== undefined 
          ? parseInt(this.insertIndex) 
          : null;
      
        // Call the Ahu3D library's insertComponent method to add the component
        let newXeto = this.ahu3d.insertComponent(xeto, this.selectedLibraryItem, this.selectedEdge, insertIndex); 
        
        // Update the UI with the modified JSON data
        this.xetoJsonData = JSON.stringify(newXeto, null, 2);
        
        // Reload the 3D visualization with the updated configuration
        this.loadAppliedXeto();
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
       */      changeGlowStatus() {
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
        
        // Apply transparency to each selected component
        for (const selectedComponent of this.selectedComponents) {
          // Get list of all component mesh IDs
          const meshIDs = Object.keys(this.ahuObject["3d"].components.meshes);
          
          // Find full component ID from partial name
          const fullComponentID = meshIDs.filter(child => child.includes(selectedComponent))[0];
          
          if (fullComponentID) {
            // Use the Ahu3D API's setTransparency method for individual components
            this.ahu3d.setTransparency(fullComponentID, 1 - opacity); // Note: setTransparency uses 0=opaque, 1=transparent
          } else {
            console.warn(`Component ${selectedComponent} not found in meshes`);
          }
        }
      },
      
      /**
       * Apply Y-translation to multiple selected components
       * Moves components up or down in the 3D view
       */
      setMultipleTranslateY(value) {
        console.log("setMultipleTranslateY started");
        const meshIDs = Object.keys(this.ahuObject["3d"].components.meshes);
        for(const selectedComponent of this.selectedComponents) {
          const fullComponentID = meshIDs.filter(child => child.includes(selectedComponent))[0];
          if(fullComponentID) {
            console.log("setMultipleTranslateY fullComponentID:", fullComponentID);
            this.ahu3d.translateY(fullComponentID, value);
          }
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

            // Extract edges from Xeto configuration
            const appliedXetoEdges = appliedXeto.filter(child => child.spec.includes('Edge'));

            // Build list of loaded edges
            this.loadedEdges = [];
            for(const i in appliedXetoEdges) {
              const edge = appliedXetoEdges[i].id; 
              this.loadedEdges.push(edge.split("::")[1]);
            }
            this.loadedEdges.sort();

            // Set initial edge selection
            this.selectedEdge = this.loadedEdges[0];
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
       * Display JSON data for selected component type
       * Shows detailed information about component in the library pane
       */
      openJson() {
        const libraryItem = this.ahu3d.library[this.selectedLibraryItem];
        // For debugging/development purposes, could be displayed in a modal or console
        console.log("Library item JSON:", JSON.stringify(libraryItem, null, 2));
      },
      
      /**
       * Load single component from library
       * Displays component in 3D view for inspection
       */
      async loadComponent() {
        // Clear any existing content from scene
        this.ahu3d.sceneHelper.clearScene();
        
        // Get component definition from library
        const libraryItem = this.ahu3d.library[this.selectedLibraryItem];
        
        // Load component into scene
        const component = await this.ahu3d.loadComponent(libraryItem);

        // Adjust camera to fit component in view
        this.ahu3d.sceneHelper.fitAssemblyIntoView();

        // Apply size scaling factor
        component.scale.x *= this.componentSizeFactor;
        component.scale.y *= this.componentSizeFactor;
        component.scale.z *= this.componentSizeFactor;

        // Update bounding box dimensions to match new scale
        component.userData.component.object.boundingBox.dimensions.x *= this.componentSizeFactor;
        component.userData.component.object.boundingBox.dimensions.y *= this.componentSizeFactor;
        component.userData.component.object.boundingBox.dimensions.z *= this.componentSizeFactor;

        // Add extra Object3D utility methods
        this.ahu3d.utils.extendObject3D(component);
      },
      
      /**
       * Reset the 3D scene and component selection
       * Returns to clean slate for new configurations
       */
      resetScene() {
        this.componentSizeFactor = 1;
        this.selectedComponents = [];
        this.ahu3d.sceneHelper.clearScene();
      },
      
      /**
       * Handle window resize for 3D viewport
       * Updates renderer and camera to match new dimensions
       */
      resize3dViewport() {
        // Calculate new dimensions
        this.primaryViewportWidth = window.innerWidth - this.drawerWidth;
        this.primaryViewportHeight = window.innerHeight - this.toolbarHeight - this.navbarHeight;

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
      background: #333; 
    }
    
    /* Handle */
    ::-webkit-scrollbar-thumb {
      background: #555; 
    }

    /* Handle on hover */
    ::-webkit-scrollbar-thumb:hover {
      background: #555; 
    }

    /* Corner of scrollbars */
    ::-webkit-scrollbar-corner {
      background-color: #333; /* Match dark theme */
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
      border:1px solid #5555;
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
      background-image: url("data:image/svg+xml,%3Csvg width='10' height='10' xmlns='http://www.w3.org/2000/svg'%3E%3Cdefs%3E%3Cpattern id='hatch' patternUnits='userSpaceOnUse' width='10' height='10'%3E%3Cpath d='M0,10 L10,0' stroke='%23fff8' stroke-width='1'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='10' height='10' fill='url(%23hatch)' /%3E%3C/svg%3E");
      background-size: 10px 10px;
      background-repeat: repeat;
    }    
    
    /* JSON display textarea style */
    .jsonDisplay {
      width: 370px;
      height: calc(100vh - 200px); /* Adjusted to leave space for other UI elements */
      font-family: monospace;
      font-size: 12px;
      resize: none;
      color: white;
      background: #222;
      overflow-y: auto; /* Enable vertical scrolling */
    }

    /* Remove focus outline from textareas */
    textarea:focus {
        outline: none;
        border: none;
        box-shadow: none;
    }

    /* Drawer area sizing */
    .drawerArea {
      height:calc(100vh - 64px);
    }

    /* Prevent select overflow */
    .v-select .v-input__control {
      white-space: nowrap;
      text-overflow: ellipsis;
    }
  </style>