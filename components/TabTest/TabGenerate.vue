<template>
  <div>
    <v-row no-gutters class="mt-n1">
      <v-select
        v-model="algoType"
        :items="algoTypes"
        label="AHU Type"
        dense
        style="width:120px"
      ></v-select>
    <v-spacer/>
    <div class="mt-1">
      <v-btn @click="$emit('resetAHUs')" small class="mr-2">
        Reset
      </v-btn>
      <v-btn @click="generateAHUs" small>
        Create
      </v-btn>
    </div>
    </v-row>

    <v-row no-gutters>
      <div style="border:1px solid transparent; margin-top:6px" class="ml-n2">
        <span style="font-size:16px" class="mx-2">AHU Count:</span>
      </div>
      <v-text-field
        v-model="params.ahuCount"
        dense
        style="width:75px"
        class="mr-1"
      ></v-text-field>
    </v-row>

    <v-row no-gutters v-if="algoType == 'basic'">
      <span class="mt-2" style="width:120px"> Grid Range: </span>
      <v-text-field
        v-model="params.ahuRangeStart"
        dense
        style="width:15px"
        class="mr-3"
      ></v-text-field>
      <v-text-field
        v-model="params.ahuRangeEnd"
        dense
        style="width:15px"
        class="mr-1"
      ></v-text-field>
    </v-row>

    <v-row no-gutters>
      <span class="mt-2" style="width:120px"> Depth: </span>
      <v-text-field
        v-if="algoType == 'basic'"
        v-model="params.ahuMinDepth"
        dense
        style="width:15px"
        class="mr-3"
      ></v-text-field>
      <v-text-field
        v-model="params.ahuMaxDepth"
        dense
        style="width:15px"
        class="mr-1"
      ></v-text-field>
    </v-row>

    <v-row no-gutters>
      <span class="mt-2" style="width:120px"> Count: </span>
      <v-text-field
        v-model="params.edgeMinCount"
        dense
        style="width:15px"
        class="mr-3"
      ></v-text-field>
      <v-text-field
        v-model="params.edgeMaxCount"
        dense
        style="width:15px"
        class="mr-1"
      ></v-text-field>
    </v-row>

    <v-row no-gutters>
      <span class="mt-2" style="width:120px"> Connections: </span>
      <v-text-field
        v-if="algoType == 'basic'"
        v-model="params.edgeMinConnections"
        dense
        style="width:15px"
        class="mr-3"
      ></v-text-field>
      <v-text-field
        v-model="params.edgeMaxConnections"
        dense
        style="width:15px"
        class="mr-1"
      ></v-text-field>
    </v-row>

    <v-row no-gutters v-if="algoType == 'basic'">
      <span class="mt-2" style="width:120px"> Components: </span>
      <v-text-field
        v-model="params.edgeMinComponents"
        dense
        style="width:15px"
        class="mr-3"
      ></v-text-field>
      <v-text-field
        v-model="params.edgeMaxComponents"
        dense
        style="width:15px"
        class="mr-1"
      ></v-text-field>
    </v-row>

    <v-row no-gutters v-if="algoType == 'basic'">
      <span class="mt-2" style="width:120px"> Edge Sizes: </span>
      <v-text-field
        v-model="params.edgeSizes"
        dense
        style="width:15px"
        class="mr-3"
      ></v-text-field>
    </v-row>
    
    <v-row no-gutters v-if="algoType == 'basic'">
      <span class="mt-2" style="width:120px"> Edge Flow: </span>
      <v-text-field
        v-model="params.edgeFlow"
        dense
        style="width:15px"
        class="mr-3"
      ></v-text-field>
    </v-row>

    <!-- Collapsible Sections -->
    <v-expansion-panels mandatory>
      <!-- Duct Options -->
      <v-expansion-panel class="mt-3">
        <v-expansion-panel-header>
          <h4 class="my-0">Duct Options</h4>
        </v-expansion-panel-header>
        <v-expansion-panel-content>
          <v-row no-gutters>
            <v-col style="width:50%">
              <div class="mt-2" style="font-size:16px">
                Size:
              </div>
              <v-checkbox
                v-model="genOptions.ductSizes"
                label="small"
                value="small"
                class="mt-0"
                dense
              ></v-checkbox>
              <v-checkbox
                v-model="genOptions.ductSizes"
                label="medium"
                value="medium"
                class="mt-n2"
                dense
              ></v-checkbox>
              <v-checkbox
                v-model="genOptions.ductSizes"
                label="large"
                value="large"
                class="mt-n2"
                dense
              ></v-checkbox>
            </v-col>
            <v-col style="width:50%">
              <div class="mt-2" style="font-size:16px">
                Ends:
              </div>
              <v-checkbox
                v-model="genOptions.ductEnds"
                label="insert"
                value="insert"
                class="mt-0"
                dense
              ></v-checkbox>
              <v-checkbox
                v-model="genOptions.ductEnds"
                label="cap"
                value="cap"
                class="mt-n2"
                dense
              ></v-checkbox>
              <v-checkbox
                v-model="genOptions.ductEnds"
                label="none"
                value="none"
                class="mt-n2"
                dense
              ></v-checkbox>
            </v-col>
          </v-row>

          <v-row no-gutters>
            <v-col style="width:50%">
              <div class="mt-2" style="font-size:16px">
                Flow:
              </div>
              <v-checkbox
                v-model="genOptions.ductFlowDirections"
                label="startToEnd"
                value="startToEnd"
                class="mt-0"
                dense
              ></v-checkbox>
              <v-checkbox
                v-model="genOptions.ductFlowDirections"
                label="endToStart"
                value="endToStart"
                class="mt-n2"
                dense
              ></v-checkbox>
            </v-col>
            <v-col style="width:50%"></v-col>
          </v-row>
        </v-expansion-panel-content>
      </v-expansion-panel>

      <!-- Joint Options -->
      <v-expansion-panel>
        <v-expansion-panel-header>
          <h4 class="my-0">Joint Options</h4>
        </v-expansion-panel-header>
        <v-expansion-panel-content>
          <v-row no-gutters>
            <v-col style="width:50%">
              <div class="mt-2" style="font-size:16px">
                Style:
              </div>
              <v-checkbox
                v-model="genOptions.jointStyles"
                label="orthogonal"
                value="orthogonal"
                class="mt-0"
                dense
              ></v-checkbox>
              <v-checkbox
                v-model="genOptions.jointStyles"
                label="diagonal"
                value="diagonal"
                class="mt-n2"
                dense
              ></v-checkbox>
              <v-checkbox
                v-model="genOptions.jointStyles"
                label="arc"
                value="arc"
                class="mt-n2"
                dense
              ></v-checkbox>
            </v-col>
            <v-col style="width:50%">
              <div class="mt-2" style="font-size:16px">
                Direction:
              </div>
              <v-checkbox
                v-model="genOptions.jointDirections"
                label="inwards"
                value="inwards"
                class="mt-0"
                dense
              ></v-checkbox>
              <v-checkbox
                v-model="genOptions.jointDirections"
                label="outwards"
                value="outwards"
                class="mt-n2"
                dense
              ></v-checkbox>
            </v-col>
          </v-row>

          <v-row no-gutters>
            <v-col style="width:50%">
              <div class="mt-2" style="font-size:16px">
                Context:
              </div>
              <v-checkbox
                v-model="genOptions.jointContexts"
                label="global"
                value="global"
                class="mt-0"
                dense
              ></v-checkbox>
              <v-checkbox
                v-model="genOptions.jointContexts"
                label="adjacent"
                value="adjacent"
                class="mt-n2"
                dense
              ></v-checkbox>
            </v-col>
          </v-row>

          <v-row no-gutters>
            <v-col style="width:50%">
              <div class="mt-2" style="font-size:16px">
                yStyle:
              </div>
              <v-checkbox
                v-model="genOptions.jointYStyles"
                label="orthogonal"
                value="orthogonal"
                class="mt-0"
                dense
              ></v-checkbox>
              <v-checkbox
                v-model="genOptions.jointYStyles"
                label="diagonal"
                value="diagonal"
                class="mt-n2"
                dense
              ></v-checkbox>
            </v-col>
            <v-col style="width:50%">
              <div class="mt-2" style="font-size:16px">
                yDirection:
              </div>
              <v-checkbox
                v-model="genOptions.jointYDirections"
                label="inwards"
                value="inwards"
                class="mt-0"
                dense
              ></v-checkbox>
              <v-checkbox
                v-model="genOptions.jointYDirections"
                label="outwards"
                value="outwards"
                class="mt-n2"
                dense
              ></v-checkbox>
            </v-col>
          </v-row>
        </v-expansion-panel-content>
      </v-expansion-panel>

      <!-- Wiring Options section -->
      <v-expansion-panel>
        <v-expansion-panel-header>
          <h4 class="my-0">Wiring Options</h4>
        </v-expansion-panel-header>
        <v-expansion-panel-content>
          <v-row no-gutters class="mb-2">
            <div class="mt-2 mb-1" style="width:100%">Device Connections (%):</div>
            <v-col cols="12">
              <v-range-slider
                v-model="wiringOptions.deviceConnections"
                min="10"
                max="100"
                step="10"
              >
                <template v-slot:prepend>
                  <div class="mt-1">
                    {{ wiringOptions.deviceConnections[0] }}
                  </div>
                </template>
                <template v-slot:append>
                  <div class="mt-1">
                    {{ wiringOptions.deviceConnections[1] }}
                  </div>
                </template>
              </v-range-slider>
            </v-col>
          </v-row>

          <v-row no-gutters class="mb-2">
            <div class="mt-2 mb-1" style="width:100%">Wire Number:</div>
            <v-col cols="12">
              <v-range-slider
                v-model="wiringOptions.wireNumber"
                min="1"
                max="4"
                step="1"
              >
                <template v-slot:prepend>
                  <div class="mt-1">
                    {{ wiringOptions.wireNumber[0] }}
                  </div>
                </template>
                <template v-slot:append>
                  <div class="mt-1">
                    {{ wiringOptions.wireNumber[1] }}
                  </div>
                </template>
              </v-range-slider>
            </v-col>
          </v-row>
          
          <v-row no-gutters class="mb-2">
            <div class="mt-2 mb-1" style="width:100%">Panel Rows:</div>
            <v-col cols="12">
              <v-range-slider
                v-model="wiringOptions.panelRows"
                min="1"
                max="3"
                step="1"
              >
                <template v-slot:prepend>
                  <div class="mt-1">
                    {{ wiringOptions.panelRows[0] }}
                  </div>
                </template>
                <template v-slot:append>
                  <div class="mt-1">
                    {{ wiringOptions.panelRows[1] }}
                  </div>
                </template>
              </v-range-slider>
            </v-col>
          </v-row>

          <v-row no-gutters class="mb-3 mt-1">
            <v-col cols="6">
              <v-checkbox
                v-model="wiringOptions.randomizeColors"
                label="Randomize Wire Colors"
                class="mt-0 mb-4"
                dense
                hide-details
              ></v-checkbox>
            </v-col>
            <v-col cols="6">
              <v-checkbox
                v-model="wiringOptions.randomizePositions"
                label="Randomize Cable Positions"
                class="mt-0 mb-4"
                dense
                hide-details
                :label-class="{ 'text-wrap': true }"
              ></v-checkbox>
            </v-col>
          </v-row>
        </v-expansion-panel-content>
      </v-expansion-panel>

      <!-- Miscellaneous -->
      <v-expansion-panel>
        <v-expansion-panel-header>
          <h4 class="my-0">Miscellaneous</h4>
        </v-expansion-panel-header>
        <v-expansion-panel-content>
          <v-row no-gutters>
            <v-col style="width:50%">
              <div class="mt-2" style="font-size:16px">
                Helpers
              </div>
              <v-checkbox
                v-model="genOptions.helpers"
                label="enabled"
                value="enabled"
                class="mt-0"
                dense
              ></v-checkbox>
            </v-col>
          </v-row>
        </v-expansion-panel-content>
      </v-expansion-panel>
    </v-expansion-panels>
    
  </div>
</template>

<script>
export default {
  props: {
    sceneHelper: { type: Object, default: () => {} },
  },
  data() {
    return {
      dataType: 'xeto',
      params: {
        ahuCount: 10,
        ahuRangeStart: 'A1',
        ahuRangeEnd: 'H8',
        ahuMinDepth: 2,
        ahuMaxDepth: 6,
        edgeMinCount: 2,
        edgeMaxCount: 6,
        edgeMinConnections: 8,
        edgeMaxConnections: 12,
        edgeMinComponents: 2,
        edgeMaxComponents: 4,
        edgeSizes: 1,
        edgeFlow: 0
      },
      output: '',
      algoTypes: ['basic', 'maze'],
      algoType: 'maze',
      generateJson: {},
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
      // New wiring options
      wiringOptions: {
        deviceConnections: [70, 100],
        wireNumber: [2, 4],
        panelRows: [1, 2],
        randomizeColors: true,
        randomizePositions: false
      }
    };
  },
  watch: {
    genOptions: {
      handler(newVal, oldVal) {
        console.log('genOptions changed:', { newVal, oldVal });
        this.$emit('genOptionsChanged', newVal);
      },
      deep: true,
    },
    wiringOptions: {
      handler(newVal, oldVal) {
        console.log('wiringOptions changed:', { newVal, oldVal });
        localStorage.setItem('wiringOptions', JSON.stringify(newVal));
      },
      deep: true,
    }
  },
  mounted() {
    localStorage.setItem('wiringOptions', JSON.stringify(this.wiringOptions));
    // if(process.env.NODE_ENV == 'development') {
    //   this.algoType = 'basic';
    // }
  },
  methods: {
    generateAHUs() {
      console.log("TabGenerate generateAHUs started");
      if(this.algoType == 'basic') {
        this.generateBasicAHUs();
      }
      else if(this.algoType == 'maze') {
        this.generateMazeAHUs();
      }
    },
    generateBasicAHUs() {
      const {
        ahuCount,
        ahuRangeStart,
        ahuRangeEnd,
        ahuMinDepth,
        ahuMaxDepth,
        edgeMinCount,
        edgeMaxCount,
        edgeMinConnections,
        edgeMaxConnections,
        edgeMinComponents,
        edgeMaxComponents,
        edgeSizes,
        edgeFlow
      } = this.params;

      this.generateJson = {
        ahuCount: ahuCount,
        ahuRangeStart: ahuRangeStart,
        ahuRangeEnd: ahuRangeEnd,
        ahuMinDepth: ahuMinDepth,
        ahuMaxDepth: ahuMaxDepth,
        edgeMinCount: edgeMinCount,
        edgeMaxCount: edgeMaxCount,
        edgeMinConnections: edgeMinConnections,
        edgeMaxConnections: edgeMaxConnections,
        edgeMinComponents: edgeMinComponents,
        edgeMaxComponents: edgeMaxComponents,
        edgeSizes: edgeSizes,
        edgeFlow: edgeFlow
      };
      this.$emit('generateJson', this.generateJson);

      try {
        const result = this.makeBasicItems(
          ahuCount,
          ahuRangeStart,
          ahuRangeEnd,
          ahuMinDepth,
          ahuMaxDepth,
          edgeMinCount,
          edgeMaxCount,
          edgeMinConnections,
          edgeMaxConnections,
          edgeMinComponents,
          edgeMaxComponents,
          edgeSizes,
          edgeFlow
        );
        this.output = JSON.stringify(result, null, 2);
        // console.log("TabGenerate this.output:", this.output);
        this.$emit('generatedAHUs', this.output)

      } catch (error) {
        this.output = 'An error occurred: ' + error.message;
      }
    },
    makeBasicItems(
      ahuCount = 10,
      ahuRangeStart = 'A1',
      ahuRangeEnd = 'H8',
      ahuMinDepth = 2,
      ahuMaxDepth = 6,
      edgeMinCount = 2,
      edgeMaxCount = 6,
      edgeMinConnections = 1,
      edgeMaxConnections = 4,
      edgeMinComponents = 2,
      edgeMaxComponents = 4,
      edgeSizes = 1,
      edgeFlow = 0
    ) {
      function getRandomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
      }

      function coordToXY(coord) {
        return [coord.charCodeAt(0) - 65, parseInt(coord.slice(1)) - 1];
      }

      function xyToCoord(x, y) {
        return String.fromCharCode(65 + x) + (y + 1);
      }

      function isValidCoord(x, y, startX, startY, endX, endY) {
        return x >= startX && x <= endX && y >= startY && y <= endY;
      }

      function createEdge(id, start, end) {
        return {
          edgeId: `Edge-${id}`,
          edgeStart: start,
          edgeEnd: end,
          edgeSize: getRandomInt(0, edgeSizes),
          edgeFlow: getRandomInt(0, edgeFlow),
          componentsCount: getRandomInt(edgeMinComponents, edgeMaxComponents)
        };
      }

      function fanningBias(x, y, startX, startY, endX, endY) {
        const centerX = (startX + endX) / 2;
        const centerY = (startY + endY) / 2;
        const distanceFromCenter = Math.sqrt(
          Math.pow(x - centerX, 2) + Math.pow(y - centerY, 2)
        );
        return (
          distanceFromCenter /
          Math.sqrt(Math.pow(endX - startX, 2) + Math.pow(endY - startY, 2))
        );
      }

      function expansionBias(x, y, startX, startY, endX, endY) {
        const maxDistance = Math.max(endX - startX, endY - startY);
        const distanceFromStart = Math.sqrt(
          Math.pow(x - startX, 2) + Math.pow(y - startY, 2)
        );
        return distanceFromStart / maxDistance;
      }

      function generateAHU(id, rangeStart, rangeEnd, startFromCenter = false) {
        const [startX, startY] = coordToXY(rangeStart);
        const [endX, endY] = coordToXY(rangeEnd);
        const grid = Array(endY - startY + 1)
          .fill()
          .map(() => Array(endX - startX + 1).fill(0));
        const edges = [];
        const stack = [];
        let currentX, currentY;

        if (startFromCenter) {
          currentX = Math.floor((startX + endX) / 2);
          currentY = Math.floor((startY + endY) / 2);
        } else {
          currentX = startX;
          currentY = startY;
        }

        let edgeId = 1;
        let depth = 0;
        let collinearCount = 0;
        let lastDirection = null;
        const targetDepth = getRandomInt(ahuMinDepth, ahuMaxDepth);
        const targetEdgeCount = getRandomInt(edgeMinCount, edgeMaxCount);

        function addEdge(x1, y1, x2, y2) {
          const start = xyToCoord(x1, y1);
          const end = xyToCoord(x2, y2);
          const edge = createEdge(edgeId++, start, end);
          edges.push(edge);
        }

        while (depth < targetDepth && edges.length < targetEdgeCount) {
          grid[currentY - startY][currentX - startX] = 1;
          const neighbors = [
            [currentX + 1, currentY, 'right'],
            [currentX - 1, currentY, 'left'],
            [currentX, currentY + 1, 'down'],
            [currentX, currentY - 1, 'up']
          ].filter(
            ([x, y]) =>
              isValidCoord(x, y, startX, startY, endX, endY) &&
              grid[y - startY][x - startX] === 0
          );

          if (neighbors.length > 0) {
            neighbors.sort((a, b) => {
              const biasA =
                fanningBias(a[0], a[1], startX, startY, endX, endY) +
                expansionBias(a[0], a[1], startX, startY, endX, endY);
              const biasB =
                fanningBias(b[0], b[1], startX, startY, endX, endY) +
                expansionBias(b[0], b[1], startX, startY, endX, endY);
              return biasB - biasA;
            });

            let [nextX, nextY, direction] = neighbors[0];

            if (direction === lastDirection) {
              collinearCount++;
              if (collinearCount >= 3) {
                const orthogonalNeighbors = neighbors.filter(
                  ([, , dir]) => dir !== direction
                );
                if (orthogonalNeighbors.length > 0) {
                  [nextX, nextY, direction] = orthogonalNeighbors[0];
                  collinearCount = 0;
                }
              }
            } else {
              collinearCount = 0;
            }

            addEdge(currentX, currentY, nextX, nextY);
            stack.push([currentX, currentY]);
            currentX = nextX;
            currentY = nextY;
            lastDirection = direction;
            depth++;
          } else if (stack.length > 0) {
            [currentX, currentY] = stack.pop();
            depth--;
            collinearCount = 0;
            lastDirection = null;
          } else {
            break;
          }
        }

        return {
          ahuId: `AHU-${id}`,
          ahuEdges: edges
        };
      }

      const ahus = [];
      const generatedAHUs = new Set();
      const centerGenerationCount = Math.floor(ahuCount * 0.2);

      for (let i = 0; i < ahuCount; i++) {
        let attempts = 0;
        let ahu;
        const startFromCenter = i < centerGenerationCount;
        do {
          ahu = generateAHU(
            i + 1,
            ahuRangeStart,
            ahuRangeEnd,
            startFromCenter
          );
          attempts++;
        } while (generatedAHUs.has(JSON.stringify(ahu)) && attempts < 10);

        if (!generatedAHUs.has(JSON.stringify(ahu))) {
          ahus.push(ahu);
          generatedAHUs.add(JSON.stringify(ahu));
        } else {
          console.log(`Failed to generate unique AHU after ${attempts} attempts`);
        }
      }

      return ahus;
    },
    generateMazeAHUs() {

      console.log("TabGenerate generateMazeAHUs started");

      let ahuItems = [];

      // Maze param mapping
      const width = 15;
      const height = 15;
      const cellSize = 30;
      const ahuDepth = this.params.ahuMaxDepth; // 4
      const edgeConnections = this.params.edgeMaxConnections; // 4
      const edgeReach = 1; // 1
      const minEdges = this.params.edgeMinCount; // 8
      const maxEdges = this.params.edgeMaxCount; // 12

      this.generateJson = {
        ahuDepth: ahuDepth,
        edgeConnections: edgeConnections,
        edgeReach: edgeReach,
        minEdges: minEdges,
        maxEdges: maxEdges
      };
      this.$emit('generateJson', this.generateJson);

      for(let i = 0; i < this.params.ahuCount; i++) {
        const mazeSvg = this.makeMazeItems(width, height, cellSize, ahuDepth, edgeConnections, edgeReach, minEdges, maxEdges);
        // console.log("TabGenerate mazeItems:");
        // console.log(mazeSvg);

        let gridCoords = this.convertSvgToGridCoords(mazeSvg);

        ahuItems.push (
          {
            "ahuId": `AHU-${i+1}`,
            "ahuEdges" : this.convertGridCoordsToEdges(gridCoords)
          }
        );
      }      

      this.output = JSON.stringify(ahuItems, null, 2);

      this.$emit('generatedAHUs', this.output)
    },
    convertSvgToGridCoords(mazeSvg) {
      function parseSVG(svgString) {
        // Use DOMParser to parse the SVG string into a document
        const parser = new DOMParser();
        const svgDoc = parser.parseFromString(svgString, 'image/svg+xml');
        
        // Get all the line elements from the parsed SVG document
        const lines = svgDoc.getElementsByTagName('line');
        
        return convertLines(lines);
      }

      function svgToGrid(x, y) {
        const cellSize = 30;
        
        // Calculate column and row
        const column = String.fromCharCode(65 + Math.floor(x / cellSize) - 5);
        const row = Math.floor(y / cellSize) - 4;
        
        return `${column}${row}`;
      }

      function convertLines(lines) {
        const convertedLines = [];

        for (const line of lines) {
          const x1 = parseInt(line.getAttribute('x1'));
          const y1 = parseInt(line.getAttribute('y1'));
          const x2 = parseInt(line.getAttribute('x2'));
          const y2 = parseInt(line.getAttribute('y2'));

          const startGrid = svgToGrid(x1, y1);
          const endGrid = svgToGrid(x2, y2);

          convertedLines.push({
            start: startGrid,
            end: endGrid
          });
        }

        return convertedLines;
      }

      // Parse the SVG string and convert to grid coordinates
      const svgCoordinates = parseSVG(mazeSvg);
      return svgCoordinates;
    },
    convertGridCoordsToEdges(gridCoords) {
      // Function to generate a random integer between min and max (inclusive)
      function getRandomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
      }

      const ahuEdges = gridCoords.map((edge, index) => {
        return {
          edgeId: `Edge-${index + 1}`,
          edgeStart: edge.start,
          edgeEnd: edge.end,
          edgeSize: 0,          // Default value
          edgeFlow: 0,          // Default value
          componentsCount: getRandomInt(1, 4) // Random number between 1 and 4
        };
      });

      return ahuEdges;
    },
    makeMazeItems(width, height, cellSize, ahuDepth, edgeConnections, edgeReach, minEdges, maxEdges) {
      const grid = Array(height).fill().map(() => Array(width).fill(0));
      const lines = [];
    
      function isValid(x, y) {
        return x >= 0 && x < width && y >= 0 && y < height;
      }
    
      function getOppositeDirection(x, y) {
        const centerX = Math.floor(width / 2);
        const centerY = Math.floor(height / 2);
        return [Math.sign(centerX - x), Math.sign(centerY - y)];
      }
    
      function addLine(x1, y1, x2, y2) {
        if (grid[y1][x1] < edgeConnections && grid[y2][x2] < edgeConnections) {
          lines.push({
            x1: x1 * cellSize + cellSize / 2,
            y1: y1 * cellSize + cellSize / 2,
            x2: x2 * cellSize + cellSize / 2,
            y2: y2 * cellSize + cellSize / 2
          });
          grid[y1][x1]++;
          grid[y2][x2]++;
          return true;
        }
        return false;
      }
    
      function bfs() {
        const queue = [{x: Math.floor(width / 2), y: Math.floor(height / 2), depth: 0}];
        const visited = new Set();
        
        while (queue.length > 0 && lines.length < maxEdges) {
          const {x, y, depth} = queue.shift();
          const key = `${x},${y}`;
          if (visited.has(key)) continue;
          visited.add(key);
    
          const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]];
          const [oppositeX, oppositeY] = getOppositeDirection(x, y);
          
          directions.sort(() => Math.random() - 0.5);
          directions.sort((a, b) => {
            const scoreA = Math.abs(a[0] - oppositeX) + Math.abs(a[1] - oppositeY);
            const scoreB = Math.abs(b[0] - oppositeX) + Math.abs(b[1] - oppositeY);
            return (scoreA - scoreB) * edgeReach + (Math.random() - 0.5);
          });
    
          for (const [dx, dy] of directions) {
            if (lines.length >= maxEdges) break;
            const nx = x + dx;
            const ny = y + dy;
            if (isValid(nx, ny) && !visited.has(`${nx},${ny}`) && depth < ahuDepth) {
              if (addLine(x, y, nx, ny)) {
                queue.push({x: nx, y: ny, depth: depth + 1});
              }
            }
          }
        }
      }
    
      bfs();
    
      // Ensure minEdges is met
      while (lines.length < minEdges) {
        for (let y = 0; y < height && lines.length < minEdges; y++) {
          for (let x = 0; x < width && lines.length < minEdges; x++) {
            const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]];
            for (const [dx, dy] of directions) {
              const nx = x + dx;
              const ny = y + dy;
              if (isValid(nx, ny)) {
                if (addLine(x, y, nx, ny)) {
                  break;
                }
              }
            }
          }
        }
      }
    
      const svgWidth = width * cellSize;
      const svgHeight = height * cellSize;
      let svg = `<svg width="${svgWidth}" height="${svgHeight}" xmlns="http://www.w3.org/2000/svg">`;
      
      lines.forEach((line, index) => {
        const color = index % 2 === 0 ? "black" : "red";
        svg += `<line x1="${line.x1}" y1="${line.y1}" x2="${line.x2}" y2="${line.y2}" stroke="${color}" stroke-width="2" />`;
      });
      
      svg += '</svg>';
      return svg;
    },
    
  }
};
</script>

<style lang="scss">
</style>

