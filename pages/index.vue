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
              @delete-component="deleteComponent"
              @shift-component="shiftComponent"
              @set-selected-component-opacity="setSelectedComponentOpacity"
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
  // Import Three.js GLTF loader for handling 3D models
  import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

  export default {
    data() {
      return {
        // Main Ahu3D instance that manages the 3D scene
        ahu3d: null,
        
        // Mock Xeto data for development and testing
        // These are preloaded configuration files for different AHU configurations
        mockXetoArray: [
          require("~/static/mock-data/xeto/sensor-prototype-2.json"),
          // Additional mock configurations are commented out
          // require("~/static/mock-data/xeto/sizing-prototype-2.json"),
          // require("~/static/mock-data/xeto/sizing-prototype-3.json"),
          // require("~/static/mock-data/xeto/sizing-prototype-4.json"),
          // require("~/static/mock-data/xeto/sizing-prototype-5.json"),
          // require("~/static/mock-data/xeto/sizing-prototype-6.json"),
        ],
        
        // Component library containing 3D models and metadata
        library: {},
        
        // UI layout dimensions
        navbarHeight: 64,       // Height of the top navigation bar
        toolbarHeight: 200,     // Height of the bottom toolbar area
        drawerWidth: 400,       // Width of the right drawer panel
        
        // Navigation button configuration for different modes
        navBtns: {
          Xeto: {
            contextBtns: ["New", "Load", "Save", "Import", "Export"],
          },
        },
        
        // Component selection and manipulation state
        selectedLibraryItem: 'Fan',  // Currently selected component type
        libraryJsonData: '',         // JSON representation of the selected library item
        xetoJsonData: '',            // Current Xeto configuration JSON
        sandboxMode: "Xeto",         // Current active mode (Xeto, Component, Wiring, etc.)
        mockXetoIndexSelected: 0,    // Index of selected mock Xeto data
        mode: 'none',                // Current editing mode
        ahuItem: {},                 // Current AHU item for testing
        
        // Component management
        loadedComponents: [],        // List of components loaded in the scene
        selectedComponents: [],      // Currently selected components
        selectedComponent: null,     // Primary selected component
        loadedEdges: [],             // List of edges (connections) between components
        selectedEdge: null,          // Currently selected edge
        translateValue: 0,           // Y-translation value for component positioning
        componentSizeFactor: 1,      // Scaling factor for component size
        
        // Auto-loading flag 
        isAutoLoad: true,            // Whether to automatically load changes to Xeto data
        
        // Component transparency setting
        selectedComponentOpacity: 1, // Opacity for selected components (0-1)
        
        // Duct and joint configuration
        activeDuctBlock: null,       // Currently active duct block
        ductFlowDirection: "startToEnd", // Direction of air flow in ducts
        ductSize: "medium",          // Size of the ducts
        ductEnds: "none",            // Type of duct ends
        jointStyle: "orthogonal",    // Style of duct joints (orthogonal, diagonal, arc)
        jointDirection: "inwards",   // Direction of duct joints
        jointContext: "adjacent",    // Context for joint calculations
        jointYStyle: "orthogonal",   // Style for Y-axis joints
        jointYDirection: "inwards",  // Direction for Y-axis joints
        changedDuctBlock: null,      // Reference to changed duct block
        
        // Visualization settings
        jointOpacity: 1,             // Opacity of joints
        proxyOpacity: 1,             // Opacity of proxy geometry
        vertexHelperOpacity: 0,      // Opacity of vertex helper objects
        jointWireframe: false,       // Whether to show joints as wireframes
        jointProxyHelpers: false,    // Whether to show joint proxy helpers
        jointVertexHelpers: false,   // Whether to show joint vertex helpers
        ductOpacity: 1,              // Opacity of ducts
        endsOpacity: 1,              // Opacity of duct ends
        componentOpacity: 1,         // Opacity of components
        showComponents: true,        // Whether to show components
        isGlow: false,               // Whether components should glow
        isGlowIndeterminate: false,  // Whether glow state is indeterminate
        
        // Viewport configuration
        secondaryViewportWidth: 394,  // Width of secondary viewport
        secondaryViewportHeight: 394, // Height of secondary viewport
        secondaryViewportSize: {      // Size settings for secondary viewport
          width: 0,
          height: 0,
          percentage: 0.30,           // Secondary viewport takes 30% of available space
        },
        wiringViewportSize: {         // Size settings for wiring viewport
          width: 0,
          height: 0,
          percentage: 0.30            // Wiring viewport takes 30% of available space
        },
        secondaryViewportMode: 0,     // Mode of secondary viewport (0=hidden, 1=visible)
        wiringViewportMode: 0,        // Mode of wiring viewport (0=hidden, 2=visible)
        primaryViewportWidth: 0,      // Width of primary viewport
        primaryViewportHeight: 0,     // Height of primary viewport
        
        // AHU object and visualization
        ahuObject: null,              // Current AHU object with all configuration
        ahuObjectStringified: null,   // Stringified version of AHU object for display
        isBlueprintExportWindowOpen: false, // Whether blueprint export window is open
        
        // Component manipulation settings
        shiftOffset: 1,               // Amount to shift components by
        shiftWrap: true,              // Whether to wrap components when shifting
        insertIndex: 0,               // Index to insert components at

        // Wiring mode and data
        wiringMode: 'Diagram',        // Current wiring view mode (Diagram or Table)
        
        // Wiring display settings
        wiringDisplayMode: 'wiring',  // Display mode for wiring view
        resetWiringViewport: false,   // Flag to reset wiring viewport
      };
    },
    
    // Watch for changes to reactive data properties
    watch: {
      // Update when xetoJsonData changes
      xetoJsonData() {
        this.queryXetoJsonData();
      },

      // Handle wiring viewport mode changes
      wiringViewportMode(newMode) {
        if (newMode === 2) {
          // Wiring viewport is now visible, trigger resize after DOM update
          this.$nextTick(() => {
            window.dispatchEvent(new Event('resize'));
          });
        }
      },
    },
    
    // Lifecycle hook - called after the instance has been mounted
    async mounted() {


      // Development mode specific settings
      if(process.env.NODE_ENV === "development") {
        this.sandboxMode = "Xeto"; // Default to Test mode in development
        // Uncomment to adjust wiring viewport settings in development
        // this.wiringViewportSize.percentage = 0.6;
        // this.wiringMode = 'Table';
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
      
      // Update library JSON display with selected component
      const libraryItem = this.ahu3d.library[this.selectedLibraryItem];
      this.libraryJsonData = JSON.stringify(libraryItem, null, 2);

      // Load mock Xeto data
      this.displayMockXeto(0);

      // Initialize with default Xeto configuration
      await this.loadAppliedXeto(true);

      // Development mode specific configurations
      if(process.env.NODE_ENV === "development") {
        // Uncomment these to customize visualization in development mode
        
        // Show vertex helpers
        // this.vertexHelperOpacity = 1;
        // this.ahu3d.utils.setVertexHelperOpacity(1);

        // Adjust duct opacity
        // this.ductOpacity = 0.4;
        // this.ahu3d.utils.setDuctOpacity(this.ductOpacity);

        // Adjust joint opacity
        // this.jointOpacity = 0.4;
        // this.ahu3d.utils.setJointOpacity(this.jointOpacity);

        // Show joint vertex helpers
        // this.jointVertexHelpers = true;
        // this.ahu3d.utils.setJointVertexHelpers(this.jointVertexHelpers);

        // Enable joint wireframe mode
        // this.jointOpacity = 0;
        // this.ahu3d.utils.setJointOpacity(this.jointOpacity);
        // this.jointWireframe = true;
        // this.ahu3d.utils.setJointWireframe(this.jointWireframe);

        // Hide components
        // this.componentOpacity = 0;
        // this.ahu3d.utils.setComponentOpacity(this.componentOpacity);

        // Add glow effect to specific components
        // this.ahu3d.setGlow('Fan-0', ['red', 'green']);
        // this.ahu3d.setGlow('AirFilter-2', ['purple', 'orange']);
      }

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
       * Removes a component from the AHU assembly
       * Deletes the currently selected component and updates connections
       */
      deleteComponent() {
        console.log("deleteComponent started");
      
        // Parse the current Xeto JSON configuration
        const xeto = JSON.parse(this.xetoJsonData);
      
        // Call the Ahu3D library's deleteComponent method to remove the component
        const newXeto = this.ahu3d.deleteComponent(xeto, this.selectedComponent);
      
        // Update the UI with the modified JSON data
        this.xetoJsonData = JSON.stringify(newXeto, null, 2);
      
        // Reload the 3D visualization with the updated configuration
        this.loadAppliedXeto();
      },
      
      /**
       * Sends the current Xeto configuration to a Lambda function
       * Used for server-side processing or generation of GLB files
       */
      async sendPostRequest() {
      
        // Define Lambda endpoint URLs for different environments
        const lambdaUrls = {
          dev: "https://udzoc7s7s64ieq34fovprxoblu0tleuw.lambda-url.us-east-1.on.aws/",
          prod: "https://qejfalhvvxxbxxy2ihsw5oemjm0tzbyd.lambda-url.us-east-1.on.aws/",
        }
      
        const lambdaUrl = process.env.NODE_ENV === "development" ? lambdaUrls.dev : lambdaUrls.prod;
      
        console.log("sendPostRequest started lambdaUrl:", lambdaUrl);
      
        // Get the current Xeto configuration
        const appliedXeto = JSON.parse(this.xetoJsonData, null, 2);
      
        // Prepare payload for Lambda
        const payload = {
          "xeto": appliedXeto,
          "outputMode": "onlyglb"  // Only request GLB output format
        };
      
        try {
          // Send POST request to Lambda function
          const response = await this.$axios.post(lambdaUrl, payload, {
            headers: {
              "Content-Type": "application/json"
            }
          });
      
          console.log("Lambda Response:", response.data);
          // Clear current scene and process the returned GLB data
          this.ahu3d.sceneHelper.clearScene();
          this.processResponse(response.data); 
        } catch (error) {
          console.error("Error sending POST request:", error);
        }
      },
      
      /**
       * Process GLB data returned from Lambda
       * Converts base64 data to GLB models and adds them to the scene
       */
      processResponse(responseData) {
        const loader = new GLTFLoader();
        
        // Process each GLB model in the response
        Object.entries(responseData).forEach(([key, base64String]) => {
          console.log(`Processing: ${key}`);
      
          // Convert base64 to ArrayBuffer
          const binary = atob(base64String);
          const arrayBuffer = new ArrayBuffer(binary.length);
          const uint8Array = new Uint8Array(arrayBuffer);
      
          for (let i = 0; i < binary.length; i++) {
            uint8Array[i] = binary.charCodeAt(i);
          }
      
          // Create a Blob URL from the binary data
          const blob = new Blob([arrayBuffer], { type: "model/gltf-binary" });
          const blobUrl = URL.createObjectURL(blob);
      
          // Load the GLB into Three.js Scene
          loader.load(blobUrl, (gltf) => {
            const model = gltf.scene;
            // Position randomly to avoid overlapping models
            model.position.set(Math.random() * 5, 0, Math.random() * 5);
            model.name = "glb";
            this.ahu3d.sceneHelper.addToScene(model);
            console.log(`Added ${key} to scene`);
          }, 
          undefined,
          (error) => console.error(`Error loading ${key}:`, error));
        });
      },
      
      /**
       * Reset scene visualization settings to default values
       */
      resetSceneTab() {
        this.jointOpacity = 1;
        this.proxyOpacity = 1;
        this.vertexHelperOpacity = 0;
        this.jointWireframe = false;
        this.ductOpacity = 1;
        this.showComponents = true;
        this.endsOpacity = 1;
      },

      /**
       * Swap between different viewport modes
       * Handles toggling between primary, secondary, and wiring viewports
       */
      swapViews(requestedViewport) {
        console.log("swapViews started with:", requestedViewport);
        
        if (requestedViewport === 'wiring') {
          // Toggle wiring viewport
          if (this.wiringViewportMode === 0) {
            this.wiringViewportMode = 2;
            this.secondaryViewportMode = 0; // Ensure secondary viewport is hidden
          } 
          else if (this.wiringViewportMode === 2) {
            this.wiringViewportMode = 0;
          }
        } 
        else {
          // Toggle secondary viewport
          if (this.secondaryViewportMode === 0) {
            this.secondaryViewportMode = 1;
            this.wiringViewportMode = 0; // Ensure wiring viewport is hidden
          } 
          else if (this.secondaryViewportMode === 1) {
            this.secondaryViewportMode = 0;
          }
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
       * Parse Xeto JSON data to extract joint and style configuration
       * Updates UI state to match current configuration
       */
      queryXetoJsonData() {
        console.log("queryXetoJsonData started")
        
        let xetoJsonData = JSON.parse(this.xetoJsonData);
        // Look for AhuGroup block to extract settings
        for(let ahuBlock of xetoJsonData) {
          if(ahuBlock.spec.includes('AhuGroup')) {
            // Extract joint style settings
            if(ahuBlock.blockStyle.joints.style == "orthogonal" || ahuBlock.blockStyle.joints.style == "diagonal" || ahuBlock.blockStyle.joints.style == "arc") {
              this.jointStyle = ahuBlock.blockStyle.joints.style;
            }
            // Extract joint direction settings
            if(ahuBlock.blockStyle.joints.direction == "inwards" || ahuBlock.blockStyle.joints.direction == "outwards") {
              this.jointDirection = ahuBlock.blockStyle.joints.direction;
            }
            // Extract joint context settings
            if(ahuBlock.blockStyle.joints.context == "global" || ahuBlock.blockStyle.joints.direction == "adjacent") {
              this.jointContext = ahuBlock.blockStyle.joints.context;
            }
            // Extract Y-axis joint style settings
            if(ahuBlock.blockStyle.joints.yStyle == "orthogonal" || ahuBlock.blockStyle.joints.yStyle == "diagonal") {
              this.jointYStyle = ahuBlock.blockStyle.joints.yStyle;
            }
            // Extract Y-axis joint direction settings
            if(ahuBlock.blockStyle.joints.yDirection == "inwards" || ahuBlock.blockStyle.joints.yDirection == "outwards") {
              this.jointYDirection = ahuBlock.blockStyle.joints.yDirection;
            }
            break;
          }
        } 
      },
      
      /**
       * Change joint style in Xeto configuration
       * Updates the 3D model after applying changes
       */
      changeJointStyle(e) {
        console.log("changeJointStyle started:", e);
        let xetoJsonData = JSON.parse(this.xetoJsonData);
        for(let ahuBlock of xetoJsonData) {
          if(ahuBlock.spec.includes('AhuGroup')) {
            ahuBlock.blockStyle.joints.style = e;
            break;
          }
        }        
        this.xetoJsonData = JSON.stringify(xetoJsonData, null, 2);
        this.loadAppliedXeto();
      },
      
      /**
       * Change joint direction in Xeto configuration
       * Updates the 3D model after applying changes
       */
      changeJointDirection(e) {
        console.log("changeJointDirection started:", e);
        let xetoJsonData = JSON.parse(this.xetoJsonData);
        for(let ahuBlock of xetoJsonData) {
          if(ahuBlock.spec.includes('AhuGroup')) {
            ahuBlock.blockStyle.joints.direction = e;
            break;
          }
        }        
        this.xetoJsonData = JSON.stringify(xetoJsonData, null, 2);
        this.loadAppliedXeto();
      },
      
      /**
       * Change joint context in Xeto configuration
       * Updates the 3D model after applying changes
       */
      changeJointContext(e) {
        console.log("changeJointContext started:", e);
        let xetoJsonData = JSON.parse(this.xetoJsonData);
        for(let ahuBlock of xetoJsonData) {
          if(ahuBlock.spec.includes('AhuGroup')) {
            ahuBlock.blockStyle.joints.context = e;
            break;
          }
        }        
        this.xetoJsonData = JSON.stringify(xetoJsonData, null, 2);
        this.loadAppliedXeto();
      },
      
      /**
       * Change Y-axis joint style in Xeto configuration
       * Updates the 3D model after applying changes
       */
      changeJointYStyle(e) {
        console.log("changeJointYStyle started:", e);
        let xetoJsonData = JSON.parse(this.xetoJsonData);
        for(let ahuBlock of xetoJsonData) {
          if(ahuBlock.spec.includes('AhuGroup')) {
            ahuBlock.blockStyle.joints.yStyle = e;
            break;
          }
        }        
        this.xetoJsonData = JSON.stringify(xetoJsonData, null, 2);
        this.loadAppliedXeto();
      },
      
      /**
       * Change Y-axis joint direction in Xeto configuration
       * Updates the 3D model after applying changes
       */
      changeJointYDirection(e) {
        console.log("changeJointYDirection started:", e);
        let xetoJsonData = JSON.parse(this.xetoJsonData);
        for(let ahuBlock of xetoJsonData) {
          if(ahuBlock.spec.includes('AhuGroup')) {
            ahuBlock.blockStyle.joints.yDirection = e;
            break;
          }
        }        
        this.xetoJsonData = JSON.stringify(xetoJsonData, null, 2);
        this.loadAppliedXeto();
      },
      
      /**
       * Toggle visibility of joint proxy helpers
       * Used for debugging joint geometry
       */
      setJointProxyHelpers(e) {
        this.ahu3d.utils.setJointProxyHelpers(e);
      },
      
      /**
       * Toggle visibility of joint vertex helpers
       * Used for debugging joint geometry
       */
      setJointVertexHelpers(e) {
        this.ahu3d.utils.setJointVertexHelpers(e);
      },
      
      /**
       * Set opacity of joints
       * Also toggles wireframe mode at extreme opacity values
       */
      setJointOpacity(e) {
        console.log("setJointOpacity e:", e);
        this.ahu3d.utils.setJointOpacity(e);
        // Auto-enable wireframe for low opacity, disable for high opacity
        if(e <= 0.2) {
          this.jointWireframe = true;
        }
        else if(e >= 0.8) {
          this.jointWireframe = false;
        }
      },
      
      /**
       * Set opacity of proxy geometry
       * Used for debugging and visualization
       */
      setProxyOpacity(e) {
        this.ahu3d.utils.setProxyOpacity(e);
      },
      
      /**
       * Set opacity of vertex helpers
       * Used for debugging and visualization
       */
      setVertexHelperOpacity(e) {
        this.ahu3d.utils.setVertexHelperOpacity(e);
      },
      
      /**
       * Set opacity of ducts
       * Controls visibility of duct geometry
       */
      setDuctOpacity(e) {
        console.log("setDuctOpacity e:", e);
        this.ahu3d.utils.setDuctOpacity(e);
      },
      
      /**
       * Set opacity of duct ends
       * Controls visibility of duct end geometry
       */
      setEndsOpacity(e) {
        console.log("setEndsOpacity e:", e);
        this.ahu3d.utils.setEndsOpacity(e);
      },
      
      /**
       * Set opacity of components
       * Controls visibility of all components
       */
      setComponentOpacity(e) {
        console.log("setComponentOpacity e:", e);
        this.ahu3d.utils.setComponentOpacity(e);
      },
      
      /**
       * Set opacity of selected components only
       * Controls transparency of currently selected components
       */
      setSelectedComponentOpacity(opacity) {
        console.log("setSelectedComponentOpacity opacity:", opacity, "selectedComponents:", this.selectedComponents);
        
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
       * Toggle visibility of components
       * Shows or hides all components
       */
      setShowComponents(e) {
        console.log("setShowComponents e:", e);
        this.ahu3d.utils.setShowComponents(e);
      },
      
      /**
       * Toggle wireframe mode for joints
       * Useful for seeing internal structure
       */
      setJointWireframe(e) {
        console.log("setJointWireframe e:", e);
        this.ahu3d.utils.setJointWireframe(e);
      },
      
      /**
       * Toggle helper geometry for joints
       * Shows construction geometry for debugging
       */
      setJointHelpers(e) {
        console.log("setJointHelpers e:", e);
        this.ahu3d.utils.setJointHelpers(e);
      },
      
      /**
       * Update active duct block and associated properties
       * Called when a duct is selected in the UI
       */
      changeActiveDuctBlock(e) {
        console.log("activeDuctBlock caught:", e);
        this.activeDuctBlock = e;

        // Update UI state to match selected duct
        if(this.activeDuctBlock != null) {
          this.ductSize = this.activeDuctBlock.graphicLocation.size;
          this.ductEnds = this.activeDuctBlock.blockStyle.ductEnds;
          this.ductFlowDirection = this.activeDuctBlock.blockStyle.flowDirection;
        }        
      },
      
      /**
       * Change flow direction for active duct
       * Updates the Xeto model and emits event for other components
       */
      changeDuctFlow(e) {
        console.log("activeDuctBlock changeDuctFlow started:", e);
        this.activeDuctBlock.blockStyle.flowDirection = e;
        this.$nuxt.$emit('changeDuctFlow', this.activeDuctBlock);        
      },
      
      /**
       * Change size for active duct
       * Updates the Xeto model and emits event for other components
       */
      changeDuctSize(e) {
        console.log("activeDuctBlock changeDuctSize started:", e);
        this.activeDuctBlock.graphicLocation.size = e;
        this.$nuxt.$emit('changeDuctSize', this.activeDuctBlock);
      },
      
      /**
       * Change end type for active duct
       * Updates the Xeto model and emits event for other components
       */
      changeDuctEnds(e) {
        console.log("activeDuctBlock changeDuctEnds started:", e);
        this.activeDuctBlock.blockStyle.ductEnds = e;
        this.$nuxt.$emit('changeDuctEnds', this.activeDuctBlock);
      },
      
      /**
       * Auto-load Xeto configuration if enabled
       * Called when Xeto data changes
       */
      autoLoad() {
        console.log("autoLoad started");
        if(this.isAutoLoad) {
          this.loadAppliedXeto();
        }
      },
      
      /**
       * Toggle component selection in multi-select mode
       * Adds or removes component from selection
       */
      toggleComponentSelection(component) {
        const index = this.selectedComponents.indexOf(component);
        if (index === -1) {
          // Add to selection if not already selected
          this.selectedComponents.push(component);
        } else {
          // Remove from selection if already selected
          this.selectedComponents.splice(index, 1);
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
       * Apply Y-translation to a single component
       * Moves component up or down in the 3D view
       */
      setTranslateY(componentId, value) {
        console.log("setTranslateY started");
        let translation = this.ahu3d.translateY(componentId, value);
        console.log(`${componentId} translation:`, translation);
      },
      
      /**
       * Load an AHU item from the Test panel
       * Updates Xeto JSON and renders the 3D model
       */
      async loadAhuItem(ahuXeto) {
        console.log("index.vue loadAhuItem:", ahuXeto);
        // Emit event to update JSON display
        this.$nuxt.$emit('changeJsonDisplay', ahuXeto);

        console.log("runAhu3D #1 starting");
        
        // Run the Xeto configuration through Ahu3D
        this.ahuObject = await this.ahu3d.runAhu3D(ahuXeto, "full3d");
        
        // Notify other components that AHU has loaded
        setTimeout(() => {
          this.$nuxt.$emit('ahuLoaded', [])
        }, 50);
      },
      
      /**
       * Validate JSON syntax
       * Returns true if valid, displays error if invalid
       */
      checkJson(jsonInput) {
        console.log("checkJson started");
        try {
          JSON.parse(jsonInput);
          this.error = null;
          return true;
        } 
        catch (e) {
          alert('JSON is incorrectly formatted!');
          this.error = `Error: ${e.message}`;
          return false;
        }
      },
      
      /**
       * Process and load Xeto configuration
       * Core method that connects Xeto JSON to 3D visualization
       */
      async loadAppliedXeto(initialize = false) {
        console.log("loadAppliedXeto started");

        // Validate JSON syntax
        if(this.checkJson(this.xetoJsonData)) {
          const appliedXeto = JSON.parse(this.xetoJsonData, null, 2);
          
          // Find AHU group in configuration
          let ahuGroup = appliedXeto.filter(child => child.spec.includes('AhuGroup'))[0];
          if(ahuGroup.ducts.length == 0) {
            return; // Exit if no ducts defined
          }

          // Set processing mode - "all" includes both 3D and flow processing
          let flowControlMode = "full3d";

          console.log("runAhu3D #2 starting");

          // Run Xeto configuration through Ahu3D processor
          const loadedMockXeto = await this.ahu3d.runAhu3D(appliedXeto, flowControlMode);

          // Reset visualization settings
          this.resetSceneTab();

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
            // Convert the object to a string for display (truncated for performance)
            const ahuObjectStringifiedTemp = JSON.stringify(this.ahuObject, null, 2);
            const midIndex = Math.floor(ahuObjectStringifiedTemp.length / 100);
            const firstHalf = ahuObjectStringifiedTemp.slice(0, midIndex);
            this.ahuObjectStringified = firstHalf + '\n... (more data) ...';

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
        this.libraryJsonData = JSON.stringify(libraryItem, null, 2);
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
        this.mode = 'none';
      },
      
      /**
       * Load a mock Xeto configuration
       * Placeholder for future functionality
       */
      async loadMockXeto(index = 0) {},
      
      /**
       * Trigger file upload dialog
       * Opens native file picker for JSON files
       */
      triggerFileUpload() {
        // Programmatically click the hidden file input
        this.$refs.fileInput.click();
      },
      
      /**
       * Process file selected by user
       * Loads and validates JSON file
       */
      onFileSelected(event) {
        const file = event.target.files[0];
        if (file) {
          // Check if the file is a JSON file
          if (file.type === "application/json") {
            const reader = new FileReader();

            // Read the file content
            reader.onload = (e) => {
              try {
                // Parse the JSON content
                this.jsonData = JSON.parse(e.target.result);
                console.log("onFileSelected Parsed JSON data:", this.jsonData);
                this.xetoJsonData = JSON.stringify(this.jsonData, null, 2);
                this.loadAppliedXeto();
              } catch (error) {
                console.error("Error parsing JSON:", error);
                this.$toast.error("Invalid JSON file");
              }
            };

            // Read the file as a text string
            reader.readAsText(file);
          } else {
            this.$toast.error("Please upload a valid JSON file.");
          }
        }
      },
      
      /**
       * Export current Xeto JSON to file
       * Downloads configuration for saving or sharing
       */      
      exportJson(jsonData) {
        // Use the JSON data passed from the XetoPanel component
        const json = jsonData;
        // Create a blob from the JSON text
        const blob = new Blob([json], { type: "application/json" });
        // Create a download URL for the blob
        const url = URL.createObjectURL(blob);
        // Create and trigger a download link
        const link = document.createElement('a');
        link.href = url;
        link.download = `instances-xeto.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        // Clean up the URL object
        URL.revokeObjectURL(url);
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
    }    /* JSON display textarea style */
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