<template>
  <div style="width:280px; height:280px">
    <div style="padding:5px; font-size:13px;">
      <div id="gridContainer">
        <div id="container" style=""></div>
      </div>
    </div>
  </div>
</template>


<script>
import Konva from 'konva';
// import { importComponentlibrary } from '@/plugins/importComponentlibrary';

export default {
  data() {
    return {
      stage: null,
      gridLayer: null,
      dotsLayer: null,
      ductsLayer: null,
      dots: [],
      ducts: [],
      ductBlocks: [],
      startDot: null,
      jsonDisplayData: '',
      edgeTuple: [],
      red: '#F44336',
      blue: '#42A5F5',
      activeColor: '#F44336',
      activeDuctBlock: null,
    };
  },
  props: {
    mode: { type: String, default: () => 'none' },
    library: { type: Object, default: () => {} },
    changedDuctBlock: { type: Object, default: () => {} },
    jointStyle: { type: String, default: () => 'orthogonal' },
    jointDirection: { type: String, default: () => 'inwards' },
    jointContext: { type: String, default: () => 'adjacent' },
    jointYStyle: { type: String, default: () => 'orthogonal' },
    jointYDirection: { type: String, default: () => 'inwards' },
    ductFlowDirection: { type: String, default: () => 'startToEnd' },
    ductSize: { type: String, default: () => 'medium' },
    ductEnds: { type: String, default: () => 'none' },
  },
  watch: {
    mode() {
      if(this.mode === 'none') {
        this.reset();
      }
    },
    activeDuctBlock() {
      console.log("XetoGenerator activeDuctBlock changed:", this.activeDuctBlock);
      this.$emit('activeDuctBlock', this.activeDuctBlock);
    },
    changedDuctBlock() {
      console.log("XetoGenerator changedDuctBlock changed:", this.changedDuctBlock);
      let ductBlock = this.ductBlocks.filter(child => child.id.includes(this.changedDuctBlock.id))[0];
      this.switchArrowDirection(ductBlock); 

      this.updateJsonDisplay();
    },
    // Watch for changes in joint style properties and update the JSON display
    jointStyle() {
      this.updateJsonDisplay();
    },
    jointDirection() {
      this.updateJsonDisplay();
    },
    jointContext() {
      this.updateJsonDisplay();
    },
    jointYStyle() {
      this.updateJsonDisplay();
    },
    jointYDirection() {
      this.updateJsonDisplay();
    },
    ductFlowDirection() {
      if (this.activeDuctBlock) {
        this.updateJsonDisplay();
      }
    },
    ductSize() {
      if (this.activeDuctBlock) {
        this.updateJsonDisplay();
      }
    },
    ductEnds() {
      if (this.activeDuctBlock) {
        this.updateJsonDisplay();
      }
    }
  },
  mounted() {
    console.log("XetoGenerator library:", this.library);
    this.initializeStage();
    this.drawGrid();
    this.stage.add(this.gridLayer);
    this.stage.add(this.ductsLayer);
    this.stage.add(this.dotsLayer);

    this.stage.on('click', this.handleClick);

    this.$nuxt.$on('changeDuctFlow', (ductBlock) => {
      console.log('XetoGenerator changeDuctFlow activated:', ductBlock);
      let foundDuctBlock = this.ductBlocks.filter(child => child.id.includes(ductBlock.id))[0];
      this.switchArrowDirection(foundDuctBlock); 

      this.updateJsonDisplay();
    });

    this.$nuxt.$on('changeDuctSize', (ductBlock) => {
      console.log('XetoGenerator changeDuctSize activated:', ductBlock);
      this.updateJsonDisplay();
    });

    this.$nuxt.$on('changeDuctEnds', (ductBlock) => {
      console.log('XetoGenerator changeDuctEnds activated:', ductBlock);
      this.updateJsonDisplay();
    });
  },
  beforeDestroy() {
    this.$nuxt.$off('changeDuctFlow');
    this.$nuxt.$off('changeDuctSize');
    this.$nuxt.$off('changeDuctEnds');
  },
  methods: {
    loadJson() {
      console.debug( `%cXetoGenerator this.edgeTuple:`, "color: #afa;")
      console.debug( JSON.stringify(JSON.parse(JSON.stringify(this.edgeTuple)), null, 2) );
      console.debug( `%cXetoGenerator this.jsonDisplayData:`, "color: #afa;")
      console.debug( JSON.stringify(JSON.parse(this.jsonDisplayData), null, 2) );
      this.$emit('generateAssembly', JSON.parse(this.jsonDisplayData));
      this.$emit('onClickCancel');
    },
    exportJson() {
      const json = this.jsonDisplayData;
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `instances-xeto.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    },
    initializeStage() {
      this.gridSize = 8;
      this.cellSize = 30;
      this.labelSize = 15;
      this.topPadding = 5;
      this.gridWidth = this.gridSize * this.cellSize;
      this.gridHeight = this.gridSize * this.cellSize;
      this.width = this.gridWidth + this.labelSize;
      this.height = this.gridHeight + this.labelSize + this.topPadding;

      this.stage = new Konva.Stage({
        container: 'container',
        width: this.width,
        height: this.height,
      });

      this.gridLayer = new Konva.Layer();
      this.dotsLayer = new Konva.Layer();
      this.ductsLayer = new Konva.Layer();
    },
    drawGrid() {
      const gridWidth = this.gridSize * this.cellSize;
      const gridHeight = this.gridSize * this.cellSize;
      const width = this.gridWidth + this.labelSize;
      const height = this.gridHeight + this.labelSize + this.topPadding;

      // Draw grid lines
      for (let i = 0; i <= this.gridSize; i++) {
        this.gridLayer.add(new Konva.Line({
          points: [i * this.cellSize + this.labelSize, this.labelSize + this.topPadding, i * this.cellSize + this.labelSize, height],
          stroke: '#e0e0e0',
          strokeWidth: 1,
        }));
        this.gridLayer.add(new Konva.Line({
          points: [this.labelSize, i * this.cellSize + this.labelSize + this.topPadding, width, i * this.cellSize + this.labelSize + this.topPadding],
          stroke: '#e0e0e0',
          strokeWidth: 1,
        }));
      }

      // Draw labels
      for (let i = 0; i < this.gridSize; i++) {
        this.gridLayer.add(new Konva.Text({
          x: i * this.cellSize + this.labelSize,
          y: this.topPadding,
          width: this.cellSize,
          text: String.fromCharCode(65 + i),
          fontSize: 14,
          fill: '#e0e0e0',
          stroke: 'black',
          strokeWidth: 0.25,
          align: 'center',
        }));
        this.gridLayer.add(new Konva.Text({
          x: 0,
          y: i * this.cellSize + this.labelSize + this.topPadding,
          width: this.labelSize,
          height: this.cellSize,
          text: (i + 1).toString(),
          fontSize: 14,
          fill: '#e0e0e0',
          stroke: 'black',
          strokeWidth: 0.25,
          align: 'center',
          verticalAlign: 'middle',
        }));
      }

      // Draw border
      this.gridLayer.add(new Konva.Rect({
        x: this.labelSize,
        y: this.labelSize + this.topPadding,
        width: gridWidth,
        height: gridHeight,
        stroke: '#ccc',
        strokeWidth: 2,
      }));

      this.gridLayer.batchDraw();
    },
    snapToGrid(x, y) {
      const gridX = Math.floor((x - this.labelSize) / this.cellSize);
      const gridY = Math.floor((y - this.labelSize - this.topPadding) / this.cellSize);
      return {
        x: gridX * this.cellSize + this.labelSize + this.cellSize / 2,
        y: gridY * this.cellSize + this.labelSize + this.topPadding + this.cellSize / 2,
      };
    },
    pixelToGridCoord(x, y) {
      const col = String.fromCharCode(65 + Math.floor((x - this.labelSize) / this.cellSize));
      const row = Math.floor((y - this.labelSize - this.topPadding) / this.cellSize) + 1;
      return `${col}${row}`;
    },
    addDot(x, y) {
      for(const dot of this.dots) {
        if(dot.attrs.x === x && dot.attrs.y === y) {
          return
        }
      }
      const dot = new Konva.Circle({
        x: x,
        y: y,
        radius: 5,
        fill: 'white',
        draggable: true,
        id: `dot-${this.dots.length}`,
      });

      dot.on('dragstart', () => {
        dot.fill(this.blue);
        this.dotsLayer.batchDraw();
      });

      dot.on('dragmove', () => {
        this.updateDucts(dot);
      });

      dot.on('dragend', () => {
        const pos = this.snapToGrid(dot.x(), dot.y());
        const width = this.stage.width();
        const height = this.stage.height();
        if (pos.x > 20 && pos.x < width && pos.y > 30 && pos.y < height) {
          dot.position(pos);
          dot.fill(this.blue);
          this.updateDucts(dot);
          // Only update JSON if there are already ducts connected to this dot
          const connectedDucts = this.ducts.filter(duct => 
            duct.startDot === dot || duct.endDot === dot
          );
          if (connectedDucts.length > 0) {
            this.updateJsonDisplay();
          }
        } else {
          dot.position(this.snapToGrid(dot.attrs.x, dot.attrs.y));
        }
        this.dotsLayer.batchDraw();
      });

      dot.on('mousedown', () => {
        if (this.mode === 'addDucts') {
          this.handleDotSelection(dot);
        }
      });

      this.dots.push(dot);
      this.dotsLayer.add(dot);
      this.dotsLayer.batchDraw();
    },
    handleDotSelection(dot) {      
      if (!this.startDot) {
        this.startDot = dot;
        this.startDot.fill(this.blue);

        this.edgeTuple.push({
          "startDot": this.pixelToGridCoord(this.startDot.x(), this.startDot.y())
        });

      } else if (this.startDot !== dot) {
        this.addDuct(this.startDot, dot);
        this.startDot.fill('white');

        this.edgeTuple.push({
          "startDot": this.pixelToGridCoord(this.startDot.x(), this.startDot.y()),
          "endDot": this.pixelToGridCoord(dot.x(), dot.y())
        });

        this.startDot = null;
      }
      this.dotsLayer.batchDraw();
      // this.updateJsonDisplay();
    },
    handleArrowClick(ductBlock) {
      console.log("XetoGenerator Arrow clicked for duct:", ductBlock);
      console.log("XetoGenerator this.ductsLayer:", this.ductsLayer);

      if(this.activeDuctBlock != null) {
        const oldArrow = this.ductsLayer.findOne(`#${this.activeDuctBlock.id}-arrow`); 
        const oldLine1 = this.ductsLayer.findOne(`#${this.activeDuctBlock.id}-line1`);
        const oldLine2 = this.ductsLayer.findOne(`#${this.activeDuctBlock.id}-line2`);
        if (oldArrow) {
          oldArrow.stroke(this.blue);
          this.ductsLayer.batchDraw(); // Redraw the layer to apply changes
        }
        if (oldLine1) {
          oldLine1.stroke(this.blue);
          this.ductsLayer.batchDraw(); // Redraw the layer to apply changes
        }
        if (oldLine2) {
          oldLine2.stroke(this.blue);
          this.ductsLayer.batchDraw(); // Redraw the layer to apply changes
        }
      }
      
      // Find the arrow associated with the ductBlock
      const arrow = this.ductsLayer.findOne(`#${ductBlock.id}-arrow`);
      const line1 = this.ductsLayer.findOne(`#${ductBlock.id}-line1`);
      const line2 = this.ductsLayer.findOne(`#${ductBlock.id}-line2`);
      if (arrow) {
        arrow.stroke(this.red);
        this.activeDuctBlock = ductBlock;
        this.ductsLayer.batchDraw(); // Redraw the layer to apply changes
      }
      if (line1) {
        line1.stroke(this.red);
        this.ductsLayer.batchDraw(); // Redraw the layer to apply changes
      }
      if (line2) {
        line2.stroke(this.red);
        this.ductsLayer.batchDraw(); // Redraw the layer to apply changes
      }
      
    },
    switchArrowDirection(ductBlock) {
      console.log("XetoGenerator switchArrowDirection ductBlock:", ductBlock);
      
      // Find the arrow associated with the ductBlock
      const arrow = this.ductsLayer.findOne(`#${ductBlock.id}-arrow`);
      
      if (arrow) {
        const points = arrow.points();
        
        // Reverse the points to switch the direction
        const reversedPoints = [points[2], points[3], points[0], points[1]];
        
        arrow.points(reversedPoints);
        this.ductsLayer.batchDraw(); // Redraw the layer to apply changes
      }
    },
    addDuct(startDot, endDot, edge) {
      const midX = (startDot.x() + endDot.x()) / 2;
      const midY = (startDot.y() + endDot.y()) / 2;

      const duct = new Konva.Line({
        points: [startDot.x(), startDot.y(), endDot.x(), endDot.y()],
        stroke: this.blue,
        strokeWidth: 2,
        id: `duct-${this.ducts.length}`,
      });

      const newDuct = { line: duct, startDot: startDot, endDot: endDot };

      this.ducts.push(newDuct);

      const newDuctBlock = {
        id: `r:novo.graphics::Duct-${this.ducts.length - 1}`,
        spec: 'r:novo.graphics::DuctEdge',
        graphicLocation: {
          start: this.pixelToGridCoord(newDuct.startDot.x(), newDuct.startDot.y()),
          end: this.pixelToGridCoord(newDuct.endDot.x(), newDuct.endDot.y()),
          size: this.ductSize || "medium"
        },
        blockStyle: {
          ductEnds: this.ductEnds || "none",
          flowDirection: this.ductFlowDirection || "startToEnd",
          componentPadding: {
            startSpace: 250,
            endSpace: 250
          }
        },
        components: this.generateRandomComponents(),
      };

      const xScale = 0.0001;
      const yScale = 0.0001;

      const line1 = new Konva.Line({
        id: `${newDuctBlock.id}-line1`,
        points: [startDot.x(), startDot.y(), midX, midY],
        stroke: this.blue,
        strokeWidth: 2,
      });

      const line2 = new Konva.Line({
        id: `${newDuctBlock.id}-line2`,
        points: [midX, midY, endDot.x(), endDot.y()],
        stroke: this.blue,
        strokeWidth: 2,
      });
      
      const arrow = new Konva.Arrow({
        id: `${newDuctBlock.id}-arrow`,  // Give the arrow a unique ID based on the ductBlock ID
        x: midX,
        y: midY,
        points: [(midX * xScale), (midY * yScale), (endDot.x() * xScale), (endDot.y() * yScale)],
        stroke: this.blue,
        fill: this.blue,
        strokeWidth: 4,
        pointerLength: 5,
        pointerWidth: 5,
      });

      // Add click event to the arrow
      arrow.on('click', () => {
        this.handleArrowClick(newDuctBlock);
      });

      this.ductsLayer.add(line1);
      this.ductsLayer.add(line2);
      this.ductsLayer.add(arrow);
      this.ductBlocks.push(newDuctBlock);

      this.ductsLayer.batchDraw();
      this.updateJsonDisplay();
    },
    updateDucts(dot) {
      this.ducts.forEach((duct) => {
        if (duct.startDot === dot) {
          duct.line.points([dot.x(), dot.y(), duct.endDot.x(), duct.endDot.y()]);
        } else if (duct.endDot === dot) {
          duct.line.points([duct.startDot.x(), duct.startDot.y(), dot.x(), dot.y()]);
        }
      });
      this.ductsLayer.batchDraw();
    }, 
    handleClick(e) {
      console.log("XetoGenerator handleClick started:", e);
      if (this.mode === 'addDots') {
        const pos = this.stage.getPointerPosition();
        const snappedPos = this.snapToGrid(pos.x, pos.y);
        const width = this.stage.width();
        const height = this.stage.height();
        if (snappedPos.x > 20 && snappedPos.x < width && snappedPos.y > 30 && snappedPos.y < height) {
          this.addDot(snappedPos.x, snappedPos.y);
        }
      }

      if (!e.target.attrs?.id?.includes("arrow") && this.activeDuctBlock) {       

        const arrow = this.ductsLayer.findOne(`#${this.activeDuctBlock.id}-arrow`);
        const line1 = this.ductsLayer.findOne(`#${this.activeDuctBlock.id}-line1`);
        const line2 = this.ductsLayer.findOne(`#${this.activeDuctBlock.id}-line2`);
        if (arrow) {
          arrow.stroke(this.blue);
          this.ductsLayer.batchDraw(); // Redraw the layer to apply changes
        }
        if (line1) {
          line1.stroke(this.blue);
          this.ductsLayer.batchDraw(); // Redraw the layer to apply changes
        }
        if (line2) {
          line2.stroke(this.blue);
          this.ductsLayer.batchDraw(); // Redraw the layer to apply changes
        }
        this.activeDuctBlock = null;

      }
    },
    generateRandomComponents() {
      const libEntryKeys = Object.keys(this.library);

      let componentLibEntryKeys = [];
      for(const libEntry of libEntryKeys){
        if(libEntry != "GenericSensor" && libEntry != "TemperatureSensor" && libEntry != "DwyerOutside" && libEntry != "HumiditySensor" && libEntry != "SmokeDetector") {
          componentLibEntryKeys.unshift(libEntry);
        }
      }

       // Prepend the string to all components
      const prefixedComponents = componentLibEntryKeys.map(component => `r:novo.graphics::${component}`);

      const count = Math.floor(Math.random() * 4) + 1;
      const randomizedComponents = prefixedComponents.sort(() => 0.5 - Math.random()).slice(0, count);

      return randomizedComponents;
    },
    calculateBoundingBox() {
      if (this.ducts.length === 0) return { start: 'A1', end: 'A1' };

      let minX = Infinity,
        minY = Infinity,
        maxX = -Infinity,
        maxY = -Infinity;
      this.ducts.forEach((duct) => {
        const points = duct.line.points();
        minX = Math.min(minX, points[0], points[2]);
        minY = Math.min(minY, points[1], points[3]);
        maxX = Math.max(maxX, points[0], points[2]);
        maxY = Math.max(maxY, points[1], points[3]);
      });

      return {
        start: this.pixelToGridCoord(minX, minY),
        end: this.pixelToGridCoord(maxX, maxY),
      };
    },
    updateJsonDisplay() {
      const data = this.generateJsonData();
      this.jsonDisplayData = JSON.stringify(data, null, 2);
      this.$emit('updateXetoJson', this.jsonDisplayData);
    },
    generateJsonData() {
      console.log("XetoGenerator this.ductBlocks:", this.ductBlocks);
      const boundingBox = this.calculateBoundingBox();

      const ahuBlock = {
        id: 'r:novo.graphics::Ahu-0',
        spec: 'r:novo.graphics::AhuGroup',
        graphicLocation: boundingBox,
        ducts: this.ductBlocks.map((duct) => duct.id),
        blockStyle: {
          ductEnds: this.ductEnds || "none",
          flowDirection: this.ductFlowDirection || "startToEnd",
          componentPadding: {
            startSpace: 250,
            endSpace: 250
          },
          joints: {
            style: this.jointStyle || "orthogonal",
            direction: this.jointDirection || "inwards", 
            context: this.jointContext || "adjacent",
            yStyle: this.jointYStyle || "orthogonal",
            yDirection: this.jointYDirection || "inwards",
            padding: 250
          }
        }
      };

      let componentBlocks = [];

      const componentUsage = {}; // Tracks how many times each component type has been used

      for (const ductBlock of this.ductBlocks) {
        for (const i in ductBlock.components) {
          // Extract the base component name (everything before the dash)
          const baseComponent = ductBlock.components[i].split('-')[0];

          // Ensure the baseComponent exists in the usage tracker
          if (!componentUsage[baseComponent]) {
            componentUsage[baseComponent] = 0;
          }

          // Generate a unique ID for this component
          const uniqueId = `${baseComponent}-${componentUsage[baseComponent]}`;
          
          // Increment the usage count for this component
          componentUsage[baseComponent] += 1;

          // Add the component block with the unique ID
          componentBlocks.unshift({
            id: uniqueId,
            spec: 'r:novo.graphics::Component',
            componentId: baseComponent,
            blockStyle: {
              componentPadding: {
                startSpace: 250,
                endSpace: 250,
              },
            },
          });

          // Update the ductBlock component reference to the unique ID
          ductBlock.components[i] = uniqueId;
        }
      }

      const jsonData = [ahuBlock, ...this.ductBlocks, ...componentBlocks];
      console.log("XetoGenerator jsonData:", jsonData);

      return jsonData;
    },
    reset() {
      this.dotsLayer.destroyChildren();
      this.ductsLayer.destroyChildren();
      this.dots = [];
      this.ducts = [];
      this.ductBlocks = [];
      this.mode = 'none';
      this.startDot = null;
      this.dotsLayer.batchDraw();
      this.ductsLayer.batchDraw();
      this.updateJsonDisplay();
    },
  },
};
</script>

<style scoped>
</style>