<template>
  <div class="diagram-wrapper">
    <div ref="konvaContainer" class="konva-container"></div>
  </div>
</template>

<script>
import { WiringDiagramUtils } from '~/plugins/WiringDiagramUtils';

export default {
  props: {
    ahu3d: { type: Object, default: () => {} },
    wiringData: {
      type: Object,
      required: true
    },
    darkMode: {
      type: Boolean,
      default: true
    },
    size: {
      default: () => ({
        width: 0,
        height: 0,
        percentage: 0.6
      })
    },
    gridSize: {
      type: Number,
      default: 15
    },
    defaultCornerRadius: {
      type: Number,
      default: 5
    },
  },
  watch: {
    ahu3d: {
      handler(newVal) {
        this.initDiagram();
      },
    },
    darkMode: {
      handler(newVal) {
        if (this.diagramUtils) {
          this.diagramUtils.setDarkMode(newVal);
        }
      }
    },
    size: {
      handler() {
        this.$nextTick(() => {
          if (this.diagramUtils) {
            this.diagramUtils.resizeStage();
          }
        });
      },
      deep: true
    },
  },
  data() {
    return {
      diagramUtils: null,
      cornerRadius: this.defaultCornerRadius,
      configs: {      
        darkMode: true,
        enableWireBundling: true,
        bundleSpacing: 20,
        bundleMergeOffset: 50,
        bundleSplitOffset: 50,
        cornerRadius: 5,
        gridSize: 25,
        centeringFactor: 0.5,
        wireSpacing: 5,
        wireThickness: 2,
      }
    };
  },
  mounted() {
    console.log('WiringDiagram mounted, container:', this.$refs.konvaContainer);
    console.log('Container dimensions:', 
      this.$refs.konvaContainer.offsetWidth, 
      this.$refs.konvaContainer.offsetHeight);
    console.log('Wiring data:', this.wiringData);
    
    this.initDiagram();
    window.addEventListener('resize', this.handleResize);

    this.$nuxt.$on('changeWireSpacing', this.changeWire('wireSpacing'));
    this.$nuxt.$on('changeWireThickness', this.changeWire('wireThickness'));
  },
  beforeDestroy() {
    this.$nuxt.$off('changeWireSpacing', this.changeWire('wireSpacing'));
    this.$nuxt.$off('changeWireThickness', this.changeWire('wireThickness'));

    window.removeEventListener('resize', this.handleResize);
    if (this.diagramUtils) {
      this.diagramUtils.destroy();
    }
  },
  methods: {
    changeWire(key) {
      return (value) => {
        console.log("changeWire activated:", key, value);
        if (this.configs && this.diagramUtils) {
          this.configs[key] = value;
          // this.diagramUtils.updateConfig(key, value);
          this.initDiagram();
        }
      };
    },
    initDiagram() {
      const container = this.$refs.konvaContainer;
      if (!container) {
        console.error("Konva container not found in initDiagram");
        return;
      }
      
      // Destroy previous instance if it exists
      if (this.diagramUtils) {
        try {
          this.diagramUtils.destroy();
        } catch (error) {
          console.error("Error destroying previous diagramUtils:", error);
        }
      }

      console.log("initDiagram configs:", this.configs);
      
      try {
        this.diagramUtils = new WiringDiagramUtils(this.configs);

        console.log("initDiagram step 1");

        if (process.env.NODE_ENV === "development") {
          // Filter out cables with no wires
          // this.wiringData.cables = this.wiringData.cables.filter(cable => cable.wires.length > 0);
        }

        const portionNumber = this.wiringData.panelRows || 1; // You can change this to any number you want

        const dividedWiringData = this.divideWiringData(this.wiringData, portionNumber);
        
        // Initialize the first diagram
        if (dividedWiringData.length > 0) {
          this.diagramUtils.initKonva(container, dividedWiringData[0]);
        } else {
          console.warn("No wiring data available to render");
        }

        // Create additional diagrams
        for (let i = 1; i < dividedWiringData.length; i++) {
          this.diagramUtils.createAdditionalDiagram(dividedWiringData[i], i);
        }

        console.log("initDiagram step 2");

        if(this.ahu3d) {
          this.ahu3d.wiringDiagram = this.diagramUtils.layer;
        }

        this.$nextTick(() => {
          // Force a reflow to get accurate dimensions
          const container = this.$refs.konvaContainer;
          if (container && this.diagramUtils) {
            this.diagramUtils.resizeStage();
            this.diagramUtils.fitToContainer();
          }
        });
      } catch (error) {
        console.error("Error in initDiagram:", error);
      }
    },

    divideWiringData(wiringData, portionNumber) {
      if (!wiringData || !wiringData.cables || wiringData.cables.length === 0) return [];
      
      // Determine if we have components data available
      const hasComponentsData = wiringData.components && 
                              Array.isArray(wiringData.components.all) && 
                              wiringData.components.all.length > 0;
      
      // Alphabetical sorting based on either components or cables
      if (hasComponentsData) {
        // Sort components alphabetically
        const sortedComponents = [...wiringData.components.all].sort((a, b) => {
          return a.toLowerCase().localeCompare(b.toLowerCase());
        });
        
        // Create a mapping of components to their cables
        const componentToCablesMap = {};
        
        // Map each cable to its component
        wiringData.cables.forEach(cable => {
          const componentId = cable.idTag;
          if (!componentToCablesMap[componentId]) {
            componentToCablesMap[componentId] = [];
          }
          componentToCablesMap[componentId].push(cable);
        });
        
        // Calculate how many components per diagram
        const componentsPerDiagram = Math.ceil(sortedComponents.length / portionNumber);
        const dividedData = [];
        
        // Create diagrams with alphabetically sorted components
        for (let i = 0; i < portionNumber; i++) {
          const start = i * componentsPerDiagram;
          const end = Math.min(start + componentsPerDiagram, sortedComponents.length);
          
          // If we've distributed all components, don't create empty diagrams
          if (start >= sortedComponents.length) break;
          
          const diagramComponents = sortedComponents.slice(start, end);
          
          // Get all cables for the components in this diagram
          let diagramCables = [];
          diagramComponents.forEach(componentId => {
            if (componentToCablesMap[componentId]) {
              diagramCables = diagramCables.concat(componentToCablesMap[componentId]);
            }
          });
          
          // Create a new diagram with only the cables for this set of components
          dividedData.push({
            ...wiringData,
            cables: diagramCables,
            components: {
              ...wiringData.components,
              // Filter connected and unconnected lists to only include components in this diagram
              connected: wiringData.components.connected 
                ? wiringData.components.connected.filter(id => diagramComponents.includes(id))
                : [],
              unconnected: wiringData.components.unconnected
                ? wiringData.components.unconnected.filter(id => diagramComponents.includes(id))
                : [],
              all: diagramComponents
            }
          });
        }
        
        return dividedData;
      } 
      else {
        // Sort cables alphabetically by idTag
        const sortedCables = [...wiringData.cables].sort((a, b) => {
          return a.idTag.toLowerCase().localeCompare(b.idTag.toLowerCase());
        });
        
        const portionSize = Math.ceil(sortedCables.length / portionNumber);
        const dividedData = [];

        for (let i = 0; i < portionNumber; i++) {
          const start = i * portionSize;
          const end = Math.min(start + portionSize, sortedCables.length);
          
          // If we've distributed all cables, don't create empty diagrams
          if (start >= sortedCables.length) break;
          
          dividedData.push({
            ...wiringData,
            cables: sortedCables.slice(start, end)
          });
        }

        return dividedData;
      }
    },

    // Helper method to shuffle an array using Fisher-Yates algorithm
    shuffleArray(array) {
      const newArray = [...array];
      for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
      }
      return newArray;
    },
    
    handleResize() {
      if (this.diagramUtils) {
        this.diagramUtils.resizeStage();
      }
    },
    
    fitToContainer() {
      if (this.diagramUtils) {
        this.diagramUtils.fitToContainer();
      }
    },

    // Export diagram as PNG
    exportDiagram() {
      if (!this.diagramUtils || !this.diagramUtils.stage) return null;
      
      return this.diagramUtils.stage.toDataURL();
    },
    
    // Method to manually reload the diagram
    reloadDiagram() {
      this.initDiagram();
    }
  }
};
</script>

<style scoped>
.konva-container {
  width: 100%;
  height: 100%; /* Make sure this is explicitly set */
  min-height: 300px;
  overflow: hidden;
  cursor: grab;
}

.diagram-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}
</style>