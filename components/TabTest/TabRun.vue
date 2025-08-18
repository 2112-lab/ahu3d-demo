<template>
  <div>

    <v-row no-gutters justify="center" class="mt-n1">
      <div class="mt-1 mr-3">
        <v-btn 
          class="mr-2" 
          :disabled="runState != 'running' && runState != 'paused'"
          @click="
            runState = 'stopped'; 
            ahuItemGoIndex = 0; 
            $emit('ahuIndexChanged', ahuItemGoIndex);
            $emit('runStateChanged', runState);
          "
        >
          Stop
        </v-btn>
        <v-btn 
          class="mr-2" 
          :disabled="runState != 'running'" 
          @click="
            runState = 'paused';
            $emit('runStateChanged', runState);
          "
        >
          Pause
        </v-btn>
        <v-btn 
          @click="execGo" 
          :disabled="
            dirPath == '' &&
            (
              export3dAHUs == true ||
              exportDiagrams == true ||
              exportXetos == true ||
              exportEdges == true ||
              exportGenerate == true
            ) ||
            ahuItems.length == 0
          "
        >
          Go
        </v-btn>
      </div>
    </v-row>

    <v-row class="mt-0">
      <v-col class="pr-4">
        <v-slider
          v-model="delay"
          class="align-center"
          :max="10"
          :min="0"
          hide-details
          label="Delay"
        >
          <template v-slot:append>
            <v-text-field
              v-model="delay"
              class="mt-0 pt-0"
              hide-details
              single-line
              style="width: 74px;"
              outlined
              dense
              suffix="sec"
            ></v-text-field>
          </template>
        </v-slider>
      </v-col>
    </v-row>

    <v-row no-gutters class="mt-2 mx-0">
      <v-text-field
        :value="dirPath"
        dense
        @click="selectDirectory"
        hide-details
        style="width:180px"
        class="mt-0"
        label="Dir Path:"
      ></v-text-field>
    </v-row>

    <v-row no-gutters class="mt-6 mb-6 mx-0">
      <v-text-field
        v-model="dirPrefix"
        dense
        :suffix="(dirPrefix != '' ? '-' : '') + formattedTimestamp"
        hide-details
        style="width:180px"
        class="mt-0"
        label="Dir Prefix:"
      ></v-text-field>
    </v-row>

    <v-row no-gutters class="mt-6 mb-7 mx-0">
      <v-text-field
        v-model="filePrefix"
        dense
        :suffix="(filePrefix != '' ? '-' : '') + formattedTimestamp"
        hide-details
        style="width:180px"
        class="mt-0"
        label="File Prefix:"
      ></v-text-field>
    </v-row>

    <v-row class="mt-4" no-gutters>
      <v-checkbox
        class="mt-0"
        v-model="export3dAHUs"
        label="Auto-Save 3D AHUs"
        dense
        style="width: 200px;"
      />
      <v-spacer/>
      <v-btn small :disabled="JSON.stringify(generateJson) == '{}'" @click="prepareDownload('ahu')">
        Download
      </v-btn>
    </v-row>

    <v-row class="mt-0" no-gutters>
      <v-checkbox
        class="mt-0"
        v-model="exportDiagrams"
        label="Auto-Save Diagrams"
        dense
        style="width: 200px;"
      />
      <v-spacer/>
      <v-btn small :disabled="JSON.stringify(generateJson) == '{}'" @click="prepareDownload('grid')">
        Download
      </v-btn>
    </v-row>

    <v-row class="mt-0" no-gutters>
      <v-checkbox
        class="mt-0"
        v-model="exportXetos"
        label="Auto-Save Xetos"
        dense
        style="width: 200px;"
      />
      <v-spacer/>
      <v-btn small :disabled="JSON.stringify(generateJson) == '{}'" @click="prepareDownload('xeto')">
        Download
      </v-btn>
    </v-row>

    <v-row class="mt-0" no-gutters>
      <v-checkbox
        class="mt-0"
        v-model="exportEdges"
        label="Auto-Save Edges"
        dense
        style="width: 200px;"
      />
      <v-spacer/>
      <v-btn small :disabled="JSON.stringify(generateJson) == '{}'" @click="prepareDownload('edges')">
        Download
      </v-btn>
    </v-row>

    <v-row class="mt-0" no-gutters>
      <v-checkbox
        class="mt-0"
        v-model="exportGenerate"
        label="Auto-Save Generate"
        dense
        style="width: 200px;"
      />
      <v-spacer/>
      <v-btn small :disabled="JSON.stringify(generateJson) == '{}'" @click="prepareDownload('generate')">
        Download
      </v-btn>
    </v-row>

    <v-row class="mt-0" no-gutters>
      <v-checkbox
        class="mt-0"
        v-model="exportBlueprint"
        label="Auto-Save 2D Blueprint"
        dense
        style="width: 200px;"
      />
      <v-spacer/>
      <v-btn small :disabled="JSON.stringify(generateJson) == '{}'" @click="prepareDownload('blueprint')">
        Download
      </v-btn>
    </v-row>

    <v-row class="mt-0" no-gutters>
      <v-checkbox
        class="mt-0"
        v-model="exportWiring"
        label="Auto-Save 2D Wiring"
        dense
        style="width: 200px;"
      />
      <v-spacer/>
      <v-btn small :disabled="JSON.stringify(generateJson) == '{}'" @click="prepareDownload('wiring')">
        Download
      </v-btn>
    </v-row>
    
  </div>
</template>

<script>
import html2canvas from 'html2canvas';
export default {
  props: {
    ahu3d: { type: Object, default: () => {} },
    ahuItems: { type: Array, default: () => [] },
    generateJson: { type: Object, default: () => {} },
    selectedAhuItemIndex: { type: Number, default: () => 0 },
    isDuctEndsRandom: { type: Boolean, default: () => false },
    isFlowDirectionRandom: { type: Boolean, default: () => false },
    isComponentPaddingRandom: { type: Boolean, default: () => false },
    library: { type: Object, default: () => {} },
    genOptions: { 
      type: Object, default: () => ({
        jointStyles: ["orthogonal", "diagonal", "arc"],
        jointDirections: ["inwards", "outwards"],
        jointContexts: ["adjacent"],
        jointYStyles: ["orthogonal", "diagonal"],
        jointYDirections: ["inwards", "outwards"],
        ductFlowDirections: ["startToEnd", "endToStart"],
        ductSizes: ["small", "medium", "large"],
        ductEnds: ["insert", "cap", "none"],
      })
    },
  },
  watch: {
    selectedAhuItemIndex() {
      this.ahuItemGoIndex = this.selectedAhuItemIndex;
    },
  },
  data() {
    return {
      dataType: 'xeto',
      ahuNum: 1,
      delay: 1,
      export3dAHUs: true,
      exportDiagrams: true,
      exportXetos: true,
      exportEdges: true,
      exportGenerate: true,
      exportBlueprint: true,
      exportWiring: true,
      dirPath: '',
      dirPrefix: '',
      filePrefix: '',
      ahuItemGoIndex: 0,
      progressFieldWidth: '200px',
      runState: 'stopped',
      dirHandle: null,
      formattedTimestamp: null,
      runTimestamp: null, // Add this line - timestamp that stays fixed during a run
      xetoObject: null,
      edgeObject: null,
      isAhuLoading: false,
    };
  },
  mounted() {
    this.$nuxt.$on("ahuLoaded", () => {
      console.log("ahuLoaded triggered");

      if (this.ahu3d && this.ahu3d.ahuObject && this.ahu3d.ahuObject.resources && this.ahu3d.ahuObject.resources.components) {
        console.log("Creating wiring data with valid AHU object");
        this.createWiringData(this.ahu3d.ahuObject);
      } else {
        console.warn("AHU object not fully initialized yet, skipping wiring data creation");
      }

      if(this.isAhuLoading) {

        if(this.export3dAHUs) {
          this.prepareDownload('ahu');
        }

        if(this.exportWiring) {
          this.prepareDownload('blueprint');
        }

        if(this.exportWiring) {
          this.prepareDownload('wiring');
        }

        this.isAhuLoading = false;
      }
    });
    
    this.formattedTimestamp = this.getFormattedTimestamp(); // Initial call to set the current timestamp

    this.intervalId = setInterval(() => {
      if(this.runState == 'stopped') {
        this.formattedTimestamp =  this.getFormattedTimestamp();
      }
    }, 1000);

    this.$nuxt.$on('createWiringData', this.createWiringData);

  },
  beforeDestroy() {
    this.$nuxt.$off("ahuLoaded");
    clearInterval(this.intervalId);
    this.$nuxt.$off('createWiringData', this.createWiringData);
  },
  methods: {
    prepareDownload(type) {
      let filePrefix = this.filePrefix;
      if(this.filePrefix != '') {
        filePrefix += '-';
      }
    
      let content = '';
      let name = '';
      const id = this.ahuItems[this.ahuItemGoIndex].ahuId;
      const timestamp = this.formattedTimestamp;
      const useFolder = this.dirPath !== ''; // Check if directory is selected
    
      if(type == 'ahu') {
        this.ahu3d.sceneHelper.rendererToBlob(async (blob) => {
          content = blob;
          name = `${filePrefix}${timestamp}_AHU-${this.ahuItemGoIndex + 1}-Scene.png`;
          
          if (useFolder) {
            const files = [{ name: name, content: blob }];
            this.downloadToFolder(timestamp, files);
          } else {
            this.invokeDownload(content, name, "image/png");
          }
        });
      }
      else if(type == 'grid') {
        let element = document.getElementById('gridArea');
        if (element) {
          html2canvas(element).then(canvas => {
            canvas.toBlob(blob => {
              content = blob;
              name = `${filePrefix}${timestamp}_${id}-Grid.png`;
              
              if (useFolder) {
                const files = [{ name: name, content: blob }];
                this.downloadToFolder(timestamp, files);
              } 
              else {
                this.invokeDownload(content, name, "image/png");
              }
            }, 'image/png');
          }).catch(err => {
            console.error('Error capturing the element:', err);
          });
        } 
        else {
          console.error("Element not found!");
        }
      }
      else if(type == 'xeto') {
        if(this.ahuItems[this.ahuItemGoIndex].ahuXeto === undefined) {
          content = this.convertAhuData(this.ahuItems[this.ahuItemGoIndex]);
        }
        else {
          content = this.ahuItems[this.ahuItemGoIndex].ahuXeto;
        }
        const jsonContent = JSON.stringify(content, null, 2);
        name = `${filePrefix}${timestamp}_${id}-Xeto.json`;
        
        if (useFolder) {
          const files = [{ 
            name: name, 
            content: new Blob([jsonContent], { type: 'application/json' }) 
          }];
          this.downloadToFolder(timestamp, files);
        } else {
          this.invokeDownload(jsonContent, name, "application/json");
        }
      }
      else if(type == 'edges') {
        content = this.ahuItems[this.ahuItemGoIndex].ahuEdges;
        const jsonContent = JSON.stringify(content, null, 2);
        name = `${filePrefix}${timestamp}_${id}-Edges.json`;
        
        if (useFolder) {
          const files = [{ 
            name: name, 
            content: new Blob([jsonContent], { type: 'application/json' }) 
          }];
          this.downloadToFolder(timestamp, files);
        } else {
          this.invokeDownload(jsonContent, name, "application/json");
        }
      }
      else if(type == 'generate') {
        content = this.generateJson;
        const jsonContent = JSON.stringify(content, null, 2);
        name = `${filePrefix}${timestamp}_0-Gen.json`;
        
        if (useFolder) {
          const files = [{ 
            name: name, 
            content: new Blob([jsonContent], { type: 'application/json' }) 
          }];
          this.downloadToFolder(timestamp, files);
        } else {
          this.invokeDownload(jsonContent, name, "application/json");
        }
      }
      else if(type == 'blueprint') {
        const layer = this.ahu3d.ahuObject["2d"]?.layers?.secondary;
        if (!layer) {
          console.error("Blueprint layer not found!");
          return;
        }
        console.log("Exporting layer with elements:", layer.getChildren().length);
        const imageParams = {
          fileName: "ahu2d",
          fileType: "svg",
          strokeColor: "#000000",
          textColor: "#000000",
          backgroundColor: "#ffffff"
        }

        const pdfOptions = {
          scale: 0.25,
          x: 0,
          y: 0,
          preserveAspectRatio: true,
          useCSS: true
        }

        // Use callback pattern to match the wiring diagram flow
        this.ahu3d.exportBlueprintAsVector(layer, imageParams, pdfOptions)
          .then((svg) => {
            console.log("exported blueprint svg");
            name = `${filePrefix}${timestamp}_${id}-Blueprint.svg`;
            const blob = new Blob([svg], { type: 'image/svg+xml' });
            
            if (useFolder && blob) {
              const files = [{ 
                name: name, 
                content: blob
              }];
              this.downloadToFolder(timestamp, files);
            } else if (blob) {
              this.invokeDownload(blob, name, "image/svg+xml");
            }
          })
          .catch(err => {
            console.error("Error exporting blueprint:", err);
          });
      }
      else if(type == 'wiring') {
        this.ahu3d.exportWiringDiagram((blob) => {
          name = `${filePrefix}${timestamp}_${id}-Wiring.svg`;
          
          if (useFolder) {
            const files = [{ name: name, content: blob }];
            this.downloadToFolder(timestamp, files);
          } else {
            this.invokeDownload(blob, name, "image/svg+xml");
          }
        });
      }
    },
    invokeDownload(content, name, blobType) {
      console.log("invokeDownload:", content, name, blobType);
      const blob = new Blob([content], { type: blobType });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    },
    async selectDirectory() {
      try {
        // Request access to a directory
        this.dirHandle = await window.showDirectoryPicker({
          startIn: 'downloads',
          id: 'download-folder'
        });

        // Store the selected directory name or path as needed
        this.dirPath = this.dirHandle.name; // or use directoryHandle.name

        // Optionally, store the entire directory handle for future use
        this.selectedDirectoryHandle = this.dirHandle;

        // You can now perform operations with the directoryHandle, such as reading/writing files
      } 
      catch (err) {
        console.error("Error selecting directory:", err);
      }
    },
    async execGo() { 
      console.log("execGo started");

      if(this.runState != 'paused') {
        this.ahuItemGoIndex = 0;
        // Freeze the timestamp for this run cycle
        this.runTimestamp = this.getFormattedTimestamp();
      }

      if(this.ahuItemGoIndex == this.ahuItems.length - 1) {
        this.ahuItemGoIndex = 0;
        this.$emit("ahuIndexChanged", this.ahuItemGoIndex);
      }

      this.runState = 'running';
      this.$emit('runStateChanged', this.runState);

      if(this.exportGenerate) {
        let filePrefix = this.filePrefix;
        if(this.filePrefix != '') {
          filePrefix += '-';
        }

        let files = [];
        files.push({ 
          name: `${filePrefix}${this.runTimestamp}_0-Gen.json`, 
          content: JSON.stringify(this.generateJson, null, 2)
        });

        this.downloadToFolder(this.runTimestamp, files); 

        if(!this.export3dAHUs && !this.exportDiagrams && !this.exportXetos && !this.exportEdges) {
          return
        }
      }      

      for(let i = this.ahuItemGoIndex; i < this.ahuItems.length; i++) {
        await this.generateAndExport(i);     
      }

      if(this.runState == 'running') {
        this.runState = 'stopped';
        this.ahuItemGoIndex = 0;
        this.$emit("ahuIndexChanged", this.ahuItemGoIndex);
        this.$emit('runStateChanged', this.runState);
      }
    },
    async generateAndExport(i) {
      console.log("generateAndExport started");
      if(this.runState == 'stopped' || this.runState == 'paused') {
          return;
      }

      this.ahuItemGoIndex = i;
      this.$emit("ahuIndexChanged", this.ahuItemGoIndex);

      let filePrefix = this.filePrefix;
      if(this.filePrefix != '') {
        filePrefix += '-';
      }
        
      const item = this.ahuItems[i];
      if(item.ahuXeto == undefined) {
        item.ahuXeto = this.convertAhuData(item);
        console.log(`TabRun convertAhuData ${item.ahuId}:`, item);
      }
      this.$emit("inspectItem", item);
      this.$emit('loadAhuItem', item.ahuXeto);

      this.xetoObject = item.ahuXeto;
      this.edgeObject = item.ahuEdges;

      let files = [];

      if(this.exportXetos) {
        files.push({ 
          name: `${filePrefix}${this.runTimestamp}_${item.ahuId}-Xeto.json`, 
          content: new Blob([JSON.stringify(this.xetoObject, null, 2)], { type: 'application/json' }) 
        });
      }
      if(this.exportEdges) {
        files.push({ 
          name: `${filePrefix}${this.runTimestamp}_${item.ahuId}-Edges.json`, 
          content: new Blob([JSON.stringify(this.edgeObject, null, 2)], { type: 'application/json' }) 
        });
      }

      if(files.length > 0) {
        this.downloadToFolder(this.runTimestamp, files); 
      }

      this.isAhuLoading = true;

      while(this.isAhuLoading) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      if(this.exportDiagrams) {
        this.gridToPNG(filePrefix, item.ahuId);
      }

      if(this.delay > 0) {
        await new Promise(resolve => setTimeout(resolve, this.delay * 1000)); // Sleep for n(this.delay) seconds
      }
      else {
        await new Promise(resolve => setTimeout(resolve, 50)); // Sleep for n(this.delay) seconds
      }
    },
    gridToPNG(filePrefix, id) {
      let element = document.getElementById('gridArea');
      if (element) {
        html2canvas(element).then(canvas => {
          canvas.toBlob(blob => {
            const files = [
              { name: `${filePrefix}${this.runTimestamp}_${id}-Grid.png`, content: blob },
            ];
            this.downloadToFolder(this.runTimestamp, files);
          }, 'image/png');
        }).catch(err => {
          console.error('Error capturing the element:', err);
        });
      } 
      else {
        console.error("Element not found!");
      }
    },
    async downloadToFolder(folderName, files) {
      folderName = this.dirPrefix + (this.dirPrefix != '' ? '-' : '') + folderName;
      try {
        // Check if the File System Access API is available
        if (!('showDirectoryPicker' in window)) {
          console.error("File System Access API is not supported in this browser.");
          return;
        }

        // Create a new directory within the chosen directory
        const newFolderHandle = await this.dirHandle.getDirectoryHandle(folderName, { create: true });

        // Iterate over the files to add them to the directory
        for (const file of files) {
          const fileHandle = await newFolderHandle.getFileHandle(file.name, { create: true });
          const writable = await fileHandle.createWritable();
          await writable.write(file.content);
          await writable.close();
        }

      } 
      catch (error) {
        console.error("Error saving files:", error);
      }
    },
    getFormattedTimestamp() {
      const date = new Date(); // Current date and time
      const year = date.getFullYear(); // Get full year
      const month = date.getMonth() + 1; // Get month (0-indexed, so add 1)
      const day = date.getDate(); // Get day of the month
      const hours = date.getHours(); // Get hours
      const minutes = date.getMinutes(); // Get minutes
      const seconds = date.getSeconds(); // Get seconds

      // Pad single digits with zero
      const formattedMonth = month < 10 ? `0${month}` : month;
      const formattedDay = day < 10 ? `0${day}` : day;
      const formattedHours = hours < 10 ? `0${hours}` : hours;
      const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
      const formattedSeconds = seconds < 10 ? `0${seconds}` : seconds;

      // Return formatted string
      return `${year}-${formattedMonth}-${formattedDay}_${formattedHours}-${formattedMinutes}-${formattedSeconds}`;
    },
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

      function getRandomJointStyle() {
        const sizes = ["orthogonal", "diagonal", "arc"];
        return sizes[Math.floor(Math.random() * sizes.length)];
      } 
      
      function getRandomJointDirection() {
        const sizes = ["inwards", "outwards"];
        return sizes[Math.floor(Math.random() * sizes.length)];
      } 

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

      function getRandomSize() {
        const sizes = ["small", "medium", "large"];
        return sizes[Math.floor(Math.random() * sizes.length)];
      }  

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
          blockStyle: this.randomizeEdgeBlockStyle(),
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
    randomizeEdgeBlockStyle() {

      const ductEnds = this.getRandomGenOptions("ductEnds");
      const flowDirection = this.getRandomGenOptions("ductFlowDirections");

      const startSpace = this.isComponentPaddingRandom ? Math.floor(Math.random() * 251) : 250;
      const endSpace = this.isComponentPaddingRandom ? Math.floor(Math.random() * 251) : 250;

      // Create the blockStyle object with the randomized values
      const blockStyle = {
        ductEnds: ductEnds,
        flowDirection: flowDirection,
        componentPadding: {
          startSpace: startSpace,
          endSpace: endSpace
        }
      };

      return blockStyle;
    },
    randomizeComponentBlockStyle() {

      const flowDirection = this.getRandomGenOptions("ductFlowDirections");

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
    createWiringData(ahuObject) {
      try {
        console.log("createWiringData ahuObject:", ahuObject);
        if (!ahuObject || !ahuObject.resources || !ahuObject.resources.components) {
          console.warn("Invalid AHU object structure for wiring data creation");
          return;
        }
        
        // Get wiring options from localStorage with fallback defaults
        let wiringOptions;
        try {
          wiringOptions = JSON.parse(localStorage.getItem('wiringOptions')) || {
            deviceConnections: [70, 100],
            wireNumber: [2, 4],
            panelRows: [1, 2],
            randomizeColors: true,
            randomizePositions: false
          };
          console.log("createWiringData wiringOptions:", wiringOptions);
        } catch (error) {
          console.error("Error parsing wiringOptions from localStorage:", error);
          wiringOptions = {
            deviceConnections: [70, 100],
            wireNumber: [2, 4],
            panelRows: [1, 2],
            randomizeColors: true,
            randomizePositions: false
          };
        }
        
        const componentIds = Object.keys(ahuObject.resources.components);
        if (componentIds.length === 0) {
          console.warn("No components found in AHU object");
          return;
        }

        let cableIndex = 1;
        let cableId, equipment, pointName, label, wireId, panelWiringId, wireSize, wireNumber;
        const wireMinMax = wiringOptions.wireNumber;
        
        const wireColors = [
          'Red',
          'Green',
          'Blue',
          'Yellow',
          'Orange',
          'Purple',
          'Grey',
          'Brown'
        ];
        const wireSizes = ["16-4", "18-2"];
        const wiringData = {
          cables: [],
          components: {
            all: componentIds,
            connected: [],
            unconnected: []
          }
        };

        // Add all components to connected list by default
        wiringData.components.connected = [...componentIds];

        wiringOptions.deviceConnections[0] = Number(wiringOptions.deviceConnections[0]);
        wiringOptions.deviceConnections[1] = Number(wiringOptions.deviceConnections[1]);

        const deviceConnectionsMinMax = [
          Math.min(100, Math.max(0, (wiringOptions.deviceConnections[0] || 70) / 100)), 
          Math.min(100, Math.max(0, (wiringOptions.deviceConnections[1] || 100) / 100))
        ];
        // Ensure at least 50% chance of connection to get some wiring data
        const connectionChance = Math.max(0.5, deviceConnectionsMinMax[0] + Math.random() * (deviceConnectionsMinMax[1] - deviceConnectionsMinMax[0]));

        console.log("createWiringData deviceConnectionsMinMax:", deviceConnectionsMinMax);
        console.log("createWiringData connectionChance:", connectionChance);
        
        // Limit processing to prevent hanging
        const maxComponents = 50; 
        const componentsToProcess = componentIds.slice(0, maxComponents);
      
        // Ensure at least one component is processed
        let processedAny = false;
        for(const componentId of componentsToProcess) {
          // Determine if we should skip creating this cable entirely
          if (Math.random() > connectionChance && processedAny) {
            console.log(`Skipping cable creation for component ${componentId} (connection probability: ${connectionChance})`);
            continue;
          }

          processedAny = true;
          cableId = `SCHP${cableIndex}-CS`;
          equipment = componentId.includes("Sensor") ? "Sensor" : "Control";
          pointName = `${componentId.split("::")[1] || componentId} equipment`;
          label = `${equipment} Cable`;
          wiringData.cables.push({
            id: cableId,
            label: label,
            equipment: equipment,
            idTag: componentId,
            pointName: pointName,
            markers: cableId,
            wires: []
          });

          // Ensure wireMinMax is valid and at least 1 wire is created
          const validWireMinMax = [
            Math.max(1, Math.min(4, wireMinMax[0] || 2)),
            Math.max(2, Math.min(4, wireMinMax[1] || 4))
          ];
          
          wireNumber = Math.max(2, Math.floor(Math.random() * 
            (validWireMinMax[1] - validWireMinMax[0] + 1)) + validWireMinMax[0]);
        
          // Make sure we don't request more unique colors than available
          const actualWireNumber = Math.min(wireNumber, wireColors.length);
        
          // Create a copy of the colors array to shuffle
          const availableColors = [...wireColors];
        
          // Shuffle the colors array to randomize selection while maintaining uniqueness
          for (let i = availableColors.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [availableColors[i], availableColors[j]] = [availableColors[j], availableColors[i]];
          }
        
          for(let wireIndex = 1; wireIndex < actualWireNumber + 1; wireIndex++) {
            wireId = `${cableId}-Wire-${wireIndex}`;
            panelWiringId = `I1-${cableIndex}${String.fromCharCode(wireIndex + 64)}`;
            wireSize = wireSizes[Math.floor(Math.random() * wireSizes.length)];
          
            // Select a unique color from our shuffled array
            const wireColor = wiringOptions.randomizeColors ? 
              availableColors[wireIndex - 1] : 'White';
          
            wiringData.cables[wiringData.cables.length - 1].wires.push({
              id: wireId,
              fieldWiring: wireColor,
              panelWiringId: panelWiringId,
              color: wireColor,
              size: wireSize
            });
          }
          
          cableIndex++;
          
          // Safety check to avoid too many cables
          if (cableIndex > 100) break;
        }

        // After the loop that creates all cables
        let totalWiresCreated = wiringData.cables.reduce((sum, cable) => sum + cable.wires.length, 0);

        // If no wires were created, add at least one wire to the first cable
        if (totalWiresCreated === 0 && wiringData.cables.length > 0) {
          console.warn("No wires were created. Adding a default wire to prevent empty diagram.");
          
          const firstCable = wiringData.cables[0];
          const wireId = `${firstCable.id}-Wire-1`;
          const panelWiringId = `I1-1A`;
          
          firstCable.wires.push({
            id: wireId,
            fieldWiring: 'Red',
            panelWiringId: panelWiringId,
            color: 'Red',
            size: "16-4"
          });
        }

        // If no cables were created at all, create one default cable to prevent empty diagram
        if (wiringData.cables.length === 0 && componentsToProcess.length > 0) {
          console.warn("No cables were created. Adding a default cable to prevent empty diagram.");
          
          const defaultComponentId = componentsToProcess[0];
          const defaultCableId = "SCHP1-CS";
          const defaultEquipment = defaultComponentId.includes("Sensor") ? "Sensor" : "Control";
          const defaultPointName = `${defaultComponentId.split("::")[1] || defaultComponentId} equipment`;
          
          wiringData.cables.push({
            id: defaultCableId,
            label: `${defaultEquipment} Cable (Default)`,
            equipment: defaultEquipment,
            idTag: defaultComponentId,
            pointName: defaultPointName,
            markers: defaultCableId,
            wires: [{
              id: `${defaultCableId}-Wire-1`,
              fieldWiring: 'Red',
              panelWiringId: 'I1-1A',
              color: 'Red',
              size: "16-4"
            }]
          });
        }

        // Ensure panelRows is valid
        const validPanelRows = [
          Math.max(1, Math.min(3, wiringOptions.panelRows[0] || 1)),
          Math.max(1, Math.min(3, wiringOptions.panelRows[1] || 2))
        ];
        
        const panelRows = Math.floor(Math.random() * 
          (validPanelRows[1] - validPanelRows[0] + 1)) + validPanelRows[0];
        
        console.log("createWiringData panelRows:", panelRows);
        wiringData.panelRows = panelRows;

        console.log("createWiringData wiringData:", wiringData);

        this.ahu3d.updateComponentsInWiringData(wiringData);
        
        this.$nuxt.$emit("wiringDataChanged", wiringData);
      } 
      catch (error) {
        console.error("Error in createWiringData:", error);
        // Provide fallback minimal wiring data to prevent UI from breaking
        const fallbackData = {
          cables: [],
          panelRows: 1
        };
        this.$nuxt.$emit("wiringDataChanged", fallbackData);
      }
    }
  }
};
</script>

<style lang="scss">
.custom-text-field .v-input__control {
  min-height: 32px; /* Adjust the minimum height */
  padding: 4px 8px; /* Adjust the padding */
}

.custom-text-field .v-input__slot {
  font-size: 14px; /* Adjust the font size if needed */
}
</style>

