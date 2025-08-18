<template>
    <div class="mt-5">
      
      <div 
        ref="scrollContainer"
        style="
          background:#9992; 
          border:1px solid #9999; 
          height: 226px; 
          overflow-y:scroll; 
          scrollbar-width:thin; 
          margin-bottom: 20px;
        " 
        class="mx-3"
      >
        <v-simple-table v-if="ahuItems.length > 0" dense style="background:transparent;">
          <template v-slot:default>
            <tbody>
              <tr
                v-for="(item, i) in ahuItems"
                :key="i"
              >
                <td 
                  ref="ahuItems"
                  style="
                    border-radius:0px; 
                    border-color:transparent; 
                    padding:0px; cursor:pointer
                  " 
                  :style="
                    item.ahuId == ahuItems[ahuItemIndex]?.ahuId 
                    ? 
                    'border:1px solid #0003; background:#1976d233' : 'border:1px solid transparent'
                  "
                  @click="inspectItem(item); ahuItemIndex = i"
                >
                  <v-row 
                    no-gutters 
                    align="center" 
                    style="height:30px" 
                  >
                    <div style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 360px;" class="pl-2">
                      <span style="color:#1976d2">{{ item.ahuId }}:</span> {{ item.ahuEdges }}
                    </div>
                  </v-row>
                  
                </td>
              </tr>
            </tbody>
          </template>
        </v-simple-table>
  
        <div v-else class="pl-2 mt-1">
          No AHU Items are Available.
        </div>
      </div>
  
      <v-tabs
        v-model="componentTabIndex"
        height="40px"
        style="border-top:1px solid #9999; background:#333"
        hide-slider
      >
        <v-tab
          v-for="(componentTab, j) in componentTabs"
          :key="j"
          active-class="activeTab2"
          style="border-right:1px solid #9999;"
        >
          {{ componentTab }}
        </v-tab>
      </v-tabs>
  
      <div>
  
        <div 
          v-show="componentTabIndex == 0"
          style="
            overflow-y:scroll; 
            height:calc(100vh - 428px); 
            scrollbar-width:thin; 
          "
        >
          <div flat class="pa-6 pr-9">
            <TabGenerate 
              @generatedAHUs="displayAhuItems" 
              @resetAHUs="ahuItems = []"
              @generateJson="generateJson = $event"
              @genOptionsChanged="genOptions = $event"
            />
          </div>
        </div>      
  
        <div v-show="componentTabIndex == 1" style="height:calc(100%);">
          <div flat class="pt-6 px-6 pb-0 pr-9">
            <TabInspect 
              :ahuItem="ahuItem" 
              :ahu3d="ahu3d"
              :wiringData="wiringData"
              @loadAhuItem="$emit('loadAhuItem', $event)"
            />
          </div>
        </div>  
  
        <div 
          v-show="componentTabIndex == 2"
          style="
            overflow-y:scroll; 
            height:calc(100vh - 64px - 308px); 
            scrollbar-width:thin; 
          "
        >
          <div flat class="pa-6 pr-9">
            <TabRun 
              :ahuItems="ahuItems" 
              :ahu3d="ahu3d" 
              :library="library"
              @inspectItem="$emit('ahuItemSelected', $event)"
              @ahuIndexChanged="ahuItemIndex = $event"
              @runStateChanged="runState = $event;"
              :generateJson="generateJson"
              :selectedAhuItemIndex="ahuItemIndex"
              :isDuctEndsRandom="isDuctEndsRandom"
              :isFlowDirectionRandom="isFlowDirectionRandom"
              :isComponentPaddingRandom="isComponentPaddingRandom"
              :genOptions="genOptions"
            />
          </div>
        </div>    
  
      </div>
  
    </div>
</template>
  
<script>
export default {
computed: {
},
props: {
    ahu3d: { type: Object, default: () => {} },
    library: { type: Object, default: () => {} },
    wiringData: { type: Object, default: () => ({}) }
},
watch: {
    runState() {
      console.log("runState changed");
      if(this.runState == 'running') {
          this.scrollToHighlightedItem();
          if(this.ahuItems[this.ahuItemIndex].ahuXeto === undefined) {
            this.ahuItems[this.ahuItemIndex].ahuXeto = this.convertAhuData(this.ahuItems[this.ahuItemIndex]);
          }
          this.$emit('loadAhuItem', this.ahuItems[this.ahuItemIndex].ahuXeto);
      }
    },
    ahuItemIndex() {
      console.log("ahuItemIndex changed");
      if(this.runState == 'running') {
          this.scrollToHighlightedItem();
      }
      if(this.ahuItems[this.ahuItemIndex].ahuXeto === undefined) {
        this.ahuItems[this.ahuItemIndex].ahuXeto = this.convertAhuData(this.ahuItems[this.ahuItemIndex]);
      }
      // this.ahuItem = this.ahuItems[this.ahuItemIndex];
      this.$emit('loadAhuItem', this.ahuItems[this.ahuItemIndex].ahuXeto);
    },
    ahuItems() {
      console.log("ahuItems changed:", this.ahuItems);
      this.ahuItem = this.ahuItems[this.ahuItemIndex];
      this.inspectItem(this.ahuItem);
      if(this.ahuItems[this.ahuItemIndex].ahuXeto === undefined) {
          this.ahuItems[this.ahuItemIndex].ahuXeto = this.convertAhuData(this.ahuItems[this.ahuItemIndex]);
      }
      this.$emit('loadAhuItem', this.ahuItems[this.ahuItemIndex].ahuXeto);
    },
},
data() {
    return {
      trayDrawer: true,
      componentTabIndex: 0,
      componentTabs: [ 'generate' , 'inspect' , 'run' ],
      ahuItems: [],
      ahuItem: {},
      ahuItemIndex: 0,
      runState: 'stopped',
      generateJson: {},
      isDuctEndsRandom: false,
      isFlowDirectionRandom: false,
      isComponentPaddingRandom: false,
      isHelpersRandom: false,
      genOptions: {
        jointStyles: ["orthogonal", "diagonal", "arc"],
        jointDirections: ["inwards", "outwards"],
        jointContexts: ["adjacent"],
        jointYStyles: ["orthogonal", "diagonal"],
        jointYDirections: ["inwards", "outwards"],
        ductFlowDirections: ["startToEnd", "endToStart"],
        ductSizes: ["small", "medium", "large"],
        ductEnds: ["insert", "cap", "none"],
        helpers: [],
      },
    }
},
mounted() {
//   console.log("TabTest this.library:", this.library);
},
methods: {
    generateRandomComponents() {
      const libEntryKeys = Object.keys(this.library);

      let componentLibEntryKeys = [];
      for(const libEntry of libEntryKeys){
        // Include all components from the library
        componentLibEntryKeys.unshift(libEntry);
      }

      // Prepend the string to all components
      const prefixedComponents = componentLibEntryKeys.map(component => `r:novo.graphics::${component}`);

      const count = Math.floor(Math.random() * 4) + 1;
      const randomizedComponents = prefixedComponents.sort(() => 0.5 - Math.random()).slice(0, count);
      return randomizedComponents;
    },
    getRandomGenOptions(options) {
      return this.genOptions[options][
        Math.floor(Math.random() * this.genOptions[options].length)
      ];
    },
    convertAhuData(ahuData) {   
      // Function to parse coordinate string and return numeric values
      function parseCoordinate(coordinate) {
          const letter = coordinate.match(/[A-Z]+/)[0];
          const number = parseInt(coordinate.match(/\d+/)[0], 10);
          return { letter, number };
      }

      // Function to compare coordinates and return the smaller/larger one
      function compareCoordinates(coord1, coord2, getSmaller = true) {
          const parsedCoord1 = parseCoordinate(coord1);
          const parsedCoord2 = parseCoordinate(coord2);

          if (parsedCoord1.letter < parsedCoord2.letter) return getSmaller ? coord1 : coord2;
          if (parsedCoord1.letter > parsedCoord2.letter) return getSmaller ? coord2 : coord1;
          
          // Letters are equal, compare numbers
          if (parsedCoord1.number < parsedCoord2.number) return getSmaller ? coord1 : coord2;
          if (parsedCoord1.number > parsedCoord2.number) return getSmaller ? coord2 : coord1;

          // Both are equal
          return coord1;
      }

      // Initialize variables to store min/max coordinates
      let minCoordinate = 'J10'; // Set to maximum possible
      let maxCoordinate = 'A1';  // Set to minimum possible

      // Iterate through edges to find the bounds
      ahuData.ahuEdges.forEach(edge => {
          minCoordinate = compareCoordinates(minCoordinate, edge.edgeStart, true);
          maxCoordinate = compareCoordinates(maxCoordinate, edge.edgeEnd, false);
      });

      // Initialize the result array
      let result = [];

      // Add the AHU group object with dynamic bounds
      result.push({
        graphicLocation: {
          start: minCoordinate,
          end: maxCoordinate
        },
        ducts: ahuData.ahuEdges.map(edge => "r:novo.graphics::" + edge.edgeId),
        id: "r:novo.graphics::" + ahuData.ahuId,
        spec: "r:novo.graphics::AhuGroup",
        blockStyle: {
          ductEnds: "none",
          flowDirection: "startToEnd",
          componentPadding: {
            startSpace: 250,
            endSpace: 250
          },
          joints: {
            style: this.getRandomGenOptions("jointStyles"),
            direction: this.getRandomGenOptions("jointDirections"), 
            context: this.getRandomGenOptions("jointContexts"),
            yStyle: this.getRandomGenOptions("jointYStyles"),
            yDirection: this.getRandomGenOptions("jointYDirections"),
            padding: 250
          }
        },
      });

      // Add each edge as a separate object with components
      ahuData.ahuEdges.forEach(edge => {
          result.push({
            graphicLocation: {
                start: edge.edgeStart,
                end: edge.edgeEnd,
                size: this.getRandomGenOptions("ductSizes")
            },
            components: this.generateRandomComponents(),
            id: "r:novo.graphics::" + edge.edgeId,
            spec: "r:novo.graphics::DuctEdge",
            blockStyle: this.randomizeEdgeBlockStyle(ahuData.ahuEdges, edge),
          });
      });

      console.log("convertAhuData result:", result);

      let ductsList = result.filter(child => child.spec.includes('DuctEdge'));

      console.log("convertAhuData ductsList:", ductsList);

      let componentBlocks = [];
      for(const ductBlock of ductsList) {
          for(const i in ductBlock.components) {

          ductBlock.components[i] = ductBlock.components[i].split('-')[0];

          const repeatComponentCount = ductsList.filter(child => child.components.includes(ductBlock.components[i])).length - 1;
          
          componentBlocks.unshift({
              id: ductBlock.components[i] + '-' + repeatComponentCount,
              spec: 'r:novo.graphics::Component',
              componentId: ductBlock.components[i],
              blockStyle: this.randomizeComponentBlockStyle(),
          });
          ductBlock.components[i] = componentBlocks[0].id;
          }
      }

      for(const componentBlock of componentBlocks) {
          result.push(componentBlock);
      }

      return result;

    },
    randomizeEdgeBlockStyle(ahuEdges, edge) {
      console.log("randomizeEdgeBlockStyle ahuEdges:", ahuEdges);
      console.log("randomizeEdgeBlockStyle edge:", edge);

      const startIntersections = ahuEdges.filter(child => 
        edge.edgeStart === child.edgeStart &&
        edge != child ||
        edge.edgeStart === child.edgeEnd &&
        edge != child
      ); // Find intersections at the start of the segment.

      const endIntersections = ahuEdges.filter(child => 
        edge.end === child.edgeStart &&
        edge != child ||
        edge.end === child.edgeEnd &&
        edge != child
      ); // Find intersections at the end of the segment.

      // Randomly select a value for ductEnds and flowDirection
      const ductEnds = this.getRandomGenOptions("ductEnds");
      const flowDirection = this.getRandomGenOptions("ductFlowDirections");

      const startSpace = this.isComponentPaddingRandom ? Math.floor(Math.random() * 251) : 250;
      const endSpace = this.isComponentPaddingRandom ? Math.floor(Math.random() * 251) : 250;

      let helpersArrowColor;
      let helpersTextValue = "";

      const orientation = this.ahu3d.utils.getOrientation(edge.edgeStart, edge.edgeEnd);

      console.log("randomizeEdgeBlockStyle orientation:", orientation);
      console.log("randomizeEdgeBlockStyle intersections:", startIntersections, endIntersections);

      if(orientation === 'east' && flowDirection == 'startToEnd') {
        if(startIntersections == 0) {
          helpersArrowColor = "#00FF00";
          helpersTextValue = "Supply Air";
        }
        else {
          helpersArrowColor = "#FF0000";
          helpersTextValue = "Return Air";
        }
      }
      else if(orientation === 'east' && flowDirection == 'endToStart') {
        if(startIntersections == 0) {
          helpersArrowColor = "#FF0000";
          helpersTextValue = "Return Air";
        }
        else {
          helpersArrowColor = "#00FF00";
          helpersTextValue = "Supply Air";
        }
      }
      else if(orientation === 'west' && flowDirection == 'startToEnd') {
        if(startIntersections == 0) {
          helpersArrowColor = "#00FF00";
          helpersTextValue = "Supply Air";
        }
        else {
          helpersArrowColor = "#FF0000";
          helpersTextValue = "Return Air";
        }
      }
      else if(orientation === 'west' && flowDirection == 'endToStart') {
        if(startIntersections == 0) {
          helpersArrowColor = "#FF0000";
          helpersTextValue = "Return Air";
        }
        else {
          helpersArrowColor = "#00FF00";
          helpersTextValue = "Supply Air";
        }
      }

      else if(orientation === 'south' && flowDirection == 'startToEnd') {
        if(startIntersections == 0) {
          helpersArrowColor = "#00FF00";
          helpersTextValue = "Supply Air";
        }
        else {
          helpersArrowColor = "#FF0000";
          helpersTextValue = "Return Air";
        }
      }
      else if(orientation === 'south' && flowDirection == 'endToStart') {
        if(startIntersections == 0) {
          helpersArrowColor = "#FF0000";
          helpersTextValue = "Return Air";
        }
        else {
          helpersArrowColor = "#00FF00";
          helpersTextValue = "Supply Air";
        }
      }
      else if(orientation === 'north' && flowDirection == 'startToEnd') {
        if(startIntersections == 0) {
          helpersArrowColor = "#00FF00";
          helpersTextValue = "Supply Air";
        }
        else {
          helpersArrowColor = "#FF0000";
          helpersTextValue = "Return Air";
        }
      }
      else if(orientation === 'north' && flowDirection == 'endToStart') {
        if(startIntersections == 0) {
          helpersArrowColor = "#FF0000";
          helpersTextValue = "Return Air";
        }
        else {
          helpersArrowColor = "#00FF00";
          helpersTextValue = "Supply Air";
        }
      }

      console.log("randomizeEdgeBlockStyle ductEnds:", ductEnds);

      const helpersArrowPadding = this.genOptions.helpers.length > 0 ? Math.floor(Math.random() * 251) : 0;      

      const helpersValue = this.genOptions.helpers.length > 0 && !ductEnds.includes("cap") ? {
        arrow: {
          display: true,
          material: {
            opacity: 0.5,
            color: helpersArrowColor
          },
          padding: helpersArrowPadding
        },
        text: {
          display: true,
          value: helpersTextValue,
          material: {
            opacity: 1,
            color: "#FFFFFF"
          },
          padding: 0
        }
      } : {
        arrow: {
          display: false,
          material: {
            opacity: 0.5,
            color: helpersArrowColor
          },
          padding: helpersArrowPadding
        },
        text: {
          display: false,
          value: "",
          material: {
            opacity: 1,
            color: "#FFFFFF"
          },
          padding: 0
        }
      };

      // Create the blockStyle object with the randomized values
      const blockStyle = {
          ductEnds: ductEnds,
          flowDirection: flowDirection,
          componentPadding: {
            startSpace: startSpace,
            endSpace: endSpace
          },
          helpers: helpersValue,
      };

      return blockStyle;
    },
    randomizeComponentBlockStyle() {

      const flowDirectionOptions = this.isDuctEndsRandom ? ["startToEnd", "endToStart"]: ["startToEnd"];

      // Randomly select a value for flowDirection
      const flowDirection = flowDirectionOptions[Math.floor(Math.random() * flowDirectionOptions.length)];

      const startSpace = this.isComponentPaddingRandom ? Math.floor(Math.random() * 251) : 250;
      const endSpace = this.isComponentPaddingRandom ? Math.floor(Math.random() * 251) : 250;

      // Create the blockStyle object with the randomized values
      const blockStyle = {
          flowDirection: flowDirection,
          componentPadding: {
          startSpace: startSpace,
          endSpace: endSpace
          }
      };

      return blockStyle;
    },
    scrollToHighlightedItem() {
      this.$nextTick(() => {
          const container = this.$refs.scrollContainer;
          const items = this.$refs.ahuItems;
          const highlightedItem = items[this.ahuItemIndex];

          if (highlightedItem && container) {
          const itemTop = highlightedItem.offsetTop;
          const itemHeight = highlightedItem.offsetHeight;
          const containerHeight = container.clientHeight;

          // Scroll to the very top if the highlighted item is the first item
          if (this.ahuItemIndex === 0) {
              container.scrollTop = 0;
          } 
          else if (itemTop < container.scrollTop) {
              // If the item is above the visible area, scroll up
              container.scrollTop = itemTop;
          } 
          else if (itemTop + itemHeight > container.scrollTop + containerHeight) {
              // If the item is below the visible area, scroll down
              container.scrollTop = itemTop + itemHeight - containerHeight;
          }
          }
      });
    },
    displayAhuItems(event) {
      // console.log("displayAhuItems event:", event);
      this.ahuItems = JSON.parse(event);
    },
    inspectItem(item) {
      console.log("inspectItem item:", JSON.parse(JSON.stringify(item)));
      this.ahuItem = item;
      this.$emit("ahuItemSelected", item);
      this.componentTabIndex = 1;
    }
}
}
</script>

<style>
    .theme--dark.v-tabs > .v-tabs-bar {
        background-color: #2a2a2a;
    }
</style>
  
<style scoped>
    .activeTab2 {
        background: #333;
    }
    .v-tabs .v-tab--active:hover::before, .v-tabs .v-tab--active::before {
        opacity: 0.0;
    }
</style>