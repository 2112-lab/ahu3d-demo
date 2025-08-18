<template>
  <div style="z-index:2;" v-show="size.width != 0">

    <div v-if="ahu3d">
      <WiringExporter 
        :ahu3d="ahu3d"
        :isExportWindowOpen="isExportWindowOpen"
        :wiringData="wiringData"
        @closeWindow="isExportWindowOpen = false"
        :size="size"
      />
    </div>

    <div
      :style="{ right: getRightPosition, top: getTopPosition }"
      class="toggle-drawer"
      ref="drawer"
    >
      <div
        style="position: absolute; top: 46px; left:-28px; z-index:3; background:#222; height:58px; width:28px; border:1px solid #fff0"
        @click.stop="trayDrawer = !trayDrawer"
        class="toggle-button"
      >
        <v-row no-gutters align="center" style="height:100%; margin-left:-2px; border:1px solid #fff0">
          <v-icon v-if="trayDrawer" color="white" size="29" > mdi-chevron-right</v-icon>
          <v-icon v-if="!trayDrawer" color="white" size="29"> mdi-chevron-left</v-icon> 
        </v-row>
        
      </div>

      <v-row no-gutters>
        <div style="width:28px; margin-left:6px">

          <div>
            <!-- Add sizing buttons similar to SecondaryViewport -->
            <v-tooltip bottom color="#111" >
              <template v-slot:activator="{ on, attrs }">
                <v-btn
                  v-bind="attrs"
                  v-on="on"
                  tile
                  outlined
                  icon
                  color="#fffa"
                  class="mt-2 trayButton"
                  @click="$emit('changeSize', 0.30)"
                >
                  <v-icon size="12" color="white"> 30% </v-icon> 
                </v-btn>
              </template>
              <span>30% Viewport Space</span>
            </v-tooltip>

            <v-tooltip bottom color="#111" >
              <template v-slot:activator="{ on, attrs }">
                <v-btn
                  v-bind="attrs"
                  v-on="on"
                  tile
                  outlined
                  icon
                  color="#fffa"
                  class="mt-1 trayButton"
                  @click="$emit('changeSize', 0.60)"
                >
                <v-icon size="12" color="white"> 60% </v-icon> 
                </v-btn>
              </template>
              <span>60% Viewport Space</span>
            </v-tooltip>

            <v-tooltip bottom color="#111">
              <template v-slot:activator="{ on, attrs }">
                <v-btn
                  v-bind="attrs"
                  v-on="on"
                  tile
                  outlined
                  icon
                  color="#fffa"
                  class="mt-1 trayButton"
                  @click="toggleDisplayMode"
                  :disabled="isSwapDisabled"
                >
                  <v-icon color="white"> mdi-swap-horizontal </v-icon> 
                </v-btn>
              </template>
              <span>Swap Viewport</span>
            </v-tooltip>

            <v-tooltip bottom color="#111" >
              <template v-slot:activator="{ on, attrs }">
                <v-btn
                  v-bind="attrs"
                  v-on="on"
                  tile
                  outlined
                  icon
                  color="#fffa"
                  class="mt-1 trayButton"
                  @click="$emit('setWiringMode', 'Diagram')"
                  :disabled="viewportsMode == 2 || displayMode == '3d'"
                >
                  <v-icon color="white"> mdi-shape-polygon-plus </v-icon> 
                </v-btn>
              </template>
              <span>Panel Mode</span>
            </v-tooltip>

            <v-tooltip bottom color="#111" >
              <template v-slot:activator="{ on, attrs }">
                <v-btn
                  v-bind="attrs"
                  v-on="on"
                  tile
                  outlined
                  icon
                  color="#fffa"
                  class="mt-1 trayButton"
                  @click="$emit('setWiringMode', 'Table')"
                  :disabled="viewportsMode == 2 || displayMode == '3d'"
                >
                  <v-icon color="white"> mdi-table </v-icon> 
                </v-btn>
              </template>
              <span>Table Mode</span>
            </v-tooltip>

            <!-- Add Cable button moved from WiringTable component -->
            <v-tooltip bottom color="#111">
              <template v-slot:activator="{ on, attrs }">
                <v-btn
                  v-bind="attrs"
                  v-on="on"
                  tile
                  outlined
                  icon
                  color="#fffa"
                  class="mt-1 trayButton"
                  @click="addCable"
                  :disabled="displayMode == '3d'"
                >
                  <v-icon color="white"> mdi-vector-polyline-plus </v-icon> 
                </v-btn>
              </template>
              <span>Add Cable</span>
            </v-tooltip>

            <v-tooltip bottom color="#111">
              <template v-slot:activator="{ on, attrs }">
                <v-btn
                  v-bind="attrs"
                  v-on="on"
                  tile
                  outlined
                  icon
                  color="#fffa"
                  class="mt-1 mb-2 trayButton"
                  @click="isExportWindowOpen = true"
                >
                  <v-icon color="white"> mdi-export </v-icon> 
                </v-btn>
              </template>
              <span>Open Export Window</span>
            </v-tooltip>

          </div>

        </div>
        
        <div :style="'width:' + size.width + 'px; height:' + (size.height) + 'px; overflow: auto;'" style="border:1px solid #fff0;" class="">
          
          <!-- 3D View Container -->
          <div
            id="wiringViewport3D"
            v-if="displayMode === '3d'"
          ></div>
          
          <!-- Wiring Content -->
          <div 
            v-if="displayMode !== '3d'" 
            style="padding-left:6px"
            class="wiring-container"
          >
            <div v-if="wiringMode == 'Table' && !resetWiringViewport" style="height: 100%;">
              <WiringTable :ahu3d="ahu3d" :wiringData="wiringData" />
            </div>
            <div v-if="wiringMode == 'Diagram' && !resetWiringViewport" style="height: 100%;">
              <WiringDiagram 
                :ahu3d="ahu3d"
                :wiringData="wiringData" 
                :darkMode="true"
                :gridSize="15"
                :defaultCornerRadius="15"
                :size="size"
              />
            </div>
          </div>
          
        </div>
      </v-row>        
    </div>    
  </div>
</template>

<script>
export default {
  props: {
    ahu3d: { type: Object, default: () => {} },
    wiringMode: {
      default: () => ("Diagram")
    },
    size: {
      default: () => ({
        width: 0,
        height: 0,
        percentage: 0.6
      })
    },
    secondaryViewportSize: {
      default: () => ({
        width: 0,
        height: 0,
        percentage: 0.6
      })
    },
    viewportsMode: {
      default: () => (0)
    },
    isSwapDisabled: {
      default: () => (false)
    },
    // Add prop for wiring data
    wiringData: {
      type: Object,
      default: () => ({
        cables: []
      })
    }
  },
  watch: {
    displayMode(newMode) {
      this.$emit('displayModeChanged', newMode);
      
      // When switching to 3D or split mode, we need to notify parent to add the 3D scene
      if (newMode === '3d' || newMode === 'split') {
        this.$nextTick(() => {
          this.$emit('show3DInWiring', true);
        });
      } else {
        this.$emit('show3DInWiring', false);
      }
    },
    viewportsMode(newMode, oldMode) {
      if (newMode === 2 && oldMode !== 2) {
        // Wiring viewport is now visible
        this.$nextTick(() => {
          window.dispatchEvent(new Event('resize'));
          this.forceWiringRefresh();
        });
      }
    },
    wiringData() {
      this.forceWiringRefresh();
    }
  },
  computed: {
    getRightPosition() {
      return this.trayDrawer ? `calc(${(400 - 10)}px)` : `calc(${(400 - 42 - this.size.width)}px)`;      
    },
    getTopPosition() {
      const baseOffset = 80;
      const topOffset = this.secondaryViewportSize.height;
      const additionalPadding = 10;

      return `calc(${baseOffset}px + ${topOffset}px + ${additionalPadding}px)`;
    }
  },
  data() {
    return {
      isExportWindowOpen: false,
      zoom: 45,
      apiTray: {},
      trayDrawer: false,
      toolbarHeight: 200,
      navbarHeight: 64,
      // Add display mode property
      displayMode: 'wiring', // 'wiring', '3d', or 'split'
      resetWiringViewport: false, // Flag to force refresh wiring diagram
    }
  },
  mounted() {
    this.$nuxt.$on('addCable', this.handleAddCable);

    if (process.env.NODE_ENV === "development") {
      // this.trayDrawer = false;
    }
  },
  beforeDestroy() {
    this.$nuxt.$off('addCable', this.handleAddCable);
  },
  methods: {
    addCable() {
      this.$emit('setWiringMode', 'Table');
      this.$nextTick(() => {
        this.$nuxt.$emit('addCable');
      });
    },
    handleAddCable() {
      console.log("Add Cable clicked from viewport component");
      this.$emit('toggleAddCableForm');
    },
    // Add method to toggle between display modes
    toggleDisplayMode() {
      // Simple toggle between wiring and 3D
      this.displayMode = this.displayMode === 'wiring' ? '3d' : 'wiring';
      
      // Emit the display mode change
      this.$emit('displayModeChanged', this.displayMode);
      
      // Emit the swapViews event to trigger parent component handler
      this.$emit('swapViews', 'wiring');
    },

    forceWiringRefresh() {
      if (this.displayMode === 'wiring' || this.displayMode === 'split') {
        this.$nextTick(() => {
          // Force a redraw by toggling a property
          this.resetWiringViewport = true;
          this.$nextTick(() => {
            this.resetWiringViewport = false;
          });
        });
      }
    },

    // Add method to calculate styles for viewport containers
    getViewportStyle(type) {
      if (this.displayMode === 'split') {
        // For split mode, each container gets half width
        const halfWidth = (this.size.width / 2) - 6; // Subtracting padding
        
        if (type === '3d') {
          return {
            width: `${halfWidth}px`, 
            height: `${this.size.height - 12}px`,
            float: 'left',
            marginRight: '6px'
          };
        } else {
          return {
            width: `${halfWidth}px`, 
            height: `${this.size.height - 12}px`,
            float: 'right'
          };
        }
      } else {
        // For non-split modes, the visible container gets full width
        return {
          width: `${this.size.width - 12}px`, 
          height: `${this.size.height - 12}px`
        };
      }
    }
  }
}
</script>

<style scoped lang="scss">
.trayButton {
  width:30px;
  height:30px;
}

.toggle-drawer {
  position: absolute;
  z-index: 1;
  background: #222;
  border:1px solid #fff0;
  display: inline-block;
  transition: right 0.3s ease, top 0.3s ease;
  border-top-left-radius: 6px;
  border-bottom-left-radius: 6px;
}

.toggle-button {
  transition: right 0.3s ease;
  border-top-left-radius: 6px;
  border-bottom-left-radius: 6px;
}

.wiring-container {
  visibility: visible !important;
  display: block !important;
  height: 100%;
}

/* Add this to ensure the WiringViewport blocks all click events */
.wiring-viewport-blocker {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1;
}

/* When viewport is active */
div[v-show="size.width != 0"] {
}
</style>