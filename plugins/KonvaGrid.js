import Konva from 'konva';

class KonvaGrid {
  constructor() {
    this.stage = null;
    this.gridLayer = null;
    this.dotsLayer = null;
    this.ductsLayer = null;
    this.dots = [];
    this.ducts = [];
    this.startDot = null;
    this.jsonDisplay = '';
    this.edgeTuple = [];
    
    this.gridSize = 8;
    this.cellSize = 30;
    this.labelSize = 15;
    this.topPadding = 5;
  }

  initializeStage() {
    const gridWidth = this.gridSize * this.cellSize;
    const gridHeight = this.gridSize * this.cellSize;
    const width = gridWidth + this.labelSize;
    const height = gridHeight + this.labelSize + this.topPadding;

    this.stage = new Konva.Stage({
      container: 'gridArea',
      width: width,
      height: height,
    });

    this.gridLayer = new Konva.Layer();
    this.dotsLayer = new Konva.Layer();
    this.ductsLayer = new Konva.Layer();
  }

  drawGrid() {
    const gridWidth = this.gridSize * this.cellSize;
    const gridHeight = this.gridSize * this.cellSize;
    const width = gridWidth + this.labelSize;
    const height = gridHeight + this.labelSize + this.topPadding;
  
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
  
    this.gridLayer.add(new Konva.Rect({
      x: this.labelSize,
      y: this.labelSize + this.topPadding,
      width: gridWidth,
      height: gridHeight,
      stroke: '#ccc',
      strokeWidth: 2,
    }));
  
    this.gridLayer.batchDraw();
  }  

  gridCoordToPixel(coord) {
    const col = coord.charCodeAt(0) - 65; // 'A' starts at 65
    const row = parseInt(coord.substring(1)) - 1;
    const x = col * this.cellSize + this.labelSize + this.cellSize / 2;
    const y = row * this.cellSize + this.labelSize + this.topPadding + this.cellSize / 2;
    return { x, y };
  }

  drawFromJson(json) {
    json.forEach(edge => {
      const startPixel = this.gridCoordToPixel(edge.edgeStart);
      const endPixel = this.gridCoordToPixel(edge.edgeEnd);

      this.addDot(startPixel.x, startPixel.y);
      this.addDot(endPixel.x, endPixel.y);
      this.addDuct({ x: startPixel.x, y: startPixel.y }, { x: endPixel.x, y: endPixel.y }, edge);
    });
  }

  addDot(x, y) {
    for (const dot of this.dots) {
      if (dot.attrs.x === x && dot.attrs.y === y) {
        return;
      }
    }
    const dot = new Konva.Circle({
      x: x,
      y: y,
      radius: 5,
      fill: 'white',
      stroke: 'black',    // Add this line for the black outline
      strokeWidth: 1,     // Add this line for a thin outline
      draggable: true,
      id: `dot-${this.dots.length}`,
    });
  
    this.dots.push(dot);
    this.dotsLayer.add(dot);
    this.dotsLayer.batchDraw();
  }  

  addDuct(startDot, endDot, edge) {
    const midX = (startDot.x + endDot.x) / 2;
    const midY = (startDot.y + endDot.y) / 2;

    const line1 = new Konva.Line({
      points: [startDot.x, startDot.y, midX, midY],
      stroke: 'red',
      strokeWidth: 2,
    });

    const line2 = new Konva.Line({
      points: [midX, midY, endDot.x, endDot.y],
      stroke: 'red',
      strokeWidth: 2,
    });

    const xScale = 0.0001;
    const yScale = 0.0001;
    const arrow = new Konva.Arrow({
      x: midX,
      y: midY,
      points: [(midX * xScale), (midY * yScale), (endDot.x * xScale), (endDot.y * yScale)],
      stroke: 'red',
      fill: 'red',
      strokeWidth: 2,
      pointerLength: edge.isReversed ? -5 : 5,
      pointerWidth: edge.isReversed ? -5 : 5,
    });

    this.ductsLayer.add(line1);
    this.ductsLayer.add(line2);
    this.ductsLayer.add(arrow);
    this.ductsLayer.batchDraw();
  }
}

export default KonvaGrid;