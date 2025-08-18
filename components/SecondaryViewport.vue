<template>
  <div style="z-index:1" v-show="size.width != 0">
      <div
        :style="{ right: getRightPosition }"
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

            <div >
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
                    @click="$emit('swapViews')"
                    :disabled="isSwapDisabled"
                  >
                    <v-icon color="white"> mdi-swap-horizontal </v-icon> 
                  </v-btn>
                </template>
                <span>Swap Viewports</span>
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
                    disabled
                  >
                    <v-icon color="white"> mdi-fullscreen </v-icon> 
                  </v-btn>
                </template>
                <span>Fullscreen</span>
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
                    disabled
                  >
                    <v-icon color="white"> mdi-magnify-plus-outline </v-icon> 
                  </v-btn>
                </template>
                <span>Zoom In</span>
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
                    disabled
                  >
                    <v-icon color="white"> mdi-magnify-minus-outline </v-icon> 
                  </v-btn>
                </template>
                <span>Zoom Out</span>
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
                    @click="$emit('openBlueprintExportWindow')"
                  >
                    <v-icon color="white"> mdi-export </v-icon> 
                  </v-btn>
                </template>
                <span>Open Export Window</span>
              </v-tooltip>

            </div>

          </div>
          <div :style="'width:' + size.width + 'px; height:' + (size.height) + 'px;'" style="border:1px solid #fff0;">
            <div
              id="secondaryKonvaContainer"
              v-show="viewportsMode == 0" 
              style="border:1px solid #fff0; height:100%; width:100%;" 
              class="ma-1"
            >
            </div>
            <div
              id="secondaryViewport"
              v-show="viewportsMode == 1"
              style="border:1px solid #fff0; height:100%; width:100%;"
            ></div>
          </div>
        </v-row>        

      </div>    

  </div>
</template>

<script>

export default {
  components: {
  },
  props: {
    size: {
      default: () => ({
        width: 0,
        height: 0
      })
    },
    viewportsMode: {
      default: () => (0)
    },
    isSwapDisabled: {
      default: () => (false)
    },
  },
  watch: {
  },
  computed: {
    getRightPosition() {
      return this.trayDrawer ? `calc(${(400 - 10)}px)` : `calc(${(400 - 42 - this.size.width)}px)`;      
    },
  },
  data() {
    return {
      zoom: 45,
      apiTray: {},
      selectedLine: null,
      trayDrawer: true,
      toolbarHeight: 200,
      navbarHeight: 64,
    }
  },
  mounted() {

    if(process.env.NODE_ENV === "development") {
      // this.trayDrawer = false;
    }

    // this.rightPosition = ((window.innerWidth - 700) * 0.30) + "px";

    // this.rightPosition = this.getRightPosition();
  },
  methods: {
    // getRightPosition() {
    //   return this.trayDrawer ? `calc(${(this.size.width)}px)` : `calc(${(400 - this.size.width)}px)`;
    // },
  }
}
</script>

<style scoped lang="scss">
.tray {
  padding: 1rem;
}

.button-actions {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
}

.tab-button {
  position: absolute;
  left: -30px; /* Adjust this value as needed */
  top: 30px;
  transform: translateY(-50%);

  width: 30px; /* Width of the square */
  height: 40px; /* Height of the square, same as width */

  /* Additional styling */
  display: flex;
  justify-content: center;
  align-items: center;

  background: #222;
}

.trayButton {
  width:30px;
  height:30px;
}

.drawer-wrapper {
  height: auto; /* Adjust height based on content */
}

.toggle-drawer {
  position: absolute;
  top: 80px;
  z-index: 0;
  background: #222;
  border:1px solid #fff0;
  display: inline-block;
  transition: right 0.3s ease;
  border-top-left-radius: 6px;
  border-bottom-left-radius: 6px;
}

.toggle-button {
  transition: right 0.3s ease;
  border-top-left-radius: 6px;
  border-bottom-left-radius: 6px;
}
</style>