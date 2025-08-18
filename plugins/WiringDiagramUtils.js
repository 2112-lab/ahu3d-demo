import Konva from 'konva';
import { PathRouter } from './PathRouter';

/**
 * Enhanced WiringDiagramUtils class that incorporates orthogonal path routers
 */
export class WiringDiagramUtils {
  constructor(config = {}) {
    this.stage = null;
    this.layer = null;
    this.devicePositions = [];
    this.terminalPositions = [];
    this.junctionPoints = {};  // New: store junction points by unique ID
    this.cables = [];
    this.isDragging = false;
    this.lastPointerPosition = null;
    this.darkMode = config.darkMode !== undefined ? config.darkMode : true;
    this.container = null;
    
    // Store routing configuration
    this.gridSize = config.gridSize || 15;
    this.cornerRadius = config.cornerRadius || 10;
    this.centeringFactor = config.centeringFactor || 0.5;
    this.wireSpacingX = 5;
    this.wireThickness = config.wireThickness || 5;
    this.pathSpacing = config.pathSpacing || 30; // Spacing between horizontal paths

    this.baseYQueue = [];
    
    // Initialize
    this.initPathRouter();
  }

  
  /**
   * Initialize the appropriate path router
   */
  initPathRouter() {
    const routerConfig = {
      gridSize: this.gridSize,
      cornerRadius: this.cornerRadius,
      centeringFactor: this.centeringFactor,
      pathSpacing: this.pathSpacing,
    };

    this.pathRouter = new PathRouter(routerConfig);
  }

// Initialize the Konva stage
initKonva(container, wiringData) {
  // Make sure container exists
  if (!container) {
    console.error('Konva container not found');
    return;
  }
  
  this.container = container;
  
  // Get container dimensions with fallbacks
  const width = container.offsetWidth || 600;
  const height = container.offsetHeight || 400;
  
  console.log('Initializing Konva with width, height:', width, height);
  
  // Initialize the stage
  this.stage = new Konva.Stage({
    container: container,
    width: width,
    height: height
  });
  
  // Add a layer
  this.layer = new Konva.Layer();
  this.stage.add(this.layer);
  
  // Setup zooming
  this.stage.on('wheel', this.handleWheel.bind(this));
  this.stage.on('mousedown', this.handleMouseDown.bind(this));
  this.stage.on('mouseup', this.handleMouseUp.bind(this));
  this.stage.on('mousemove', this.handleMouseMove.bind(this));
  this.stage.on('touchstart', this.handleTouchStart.bind(this));
  this.stage.on('touchend', this.handleTouchEnd.bind(this));
  this.stage.on('touchmove', this.handleTouchMove.bind(this));
  
  // Process the data if it exists
  if (wiringData) {
    // Store original data
    this.cables = wiringData.cables || [];
    
    // Store components data if available
    this.components = wiringData.components || { all: [], connected: [], unconnected: [] };
    
    // Initialize all required positions
    this.initializePositions();
    
    // Automatically set up junction points based on terminal positions
    // without changing the terminal positions themselves
    this.setupJunctionPoints();
    
    // Draw the diagram
    this.drawDiagram();
  } else {
    console.warn('No wiring data available');
  }
}
  
/**
 * Setup junction points based on data with automatic positioning
 * Junction points will be placed at the center of wire terminals, 100 units above
 */
setupJunctionPoints() {
  this.junctionPoints = {};
  
  // Step 1: Map all terminals to their devices and wires
  const deviceTerminalMap = {};
  
  // Go through all cables to build the device-terminal relationships
  this.cables.forEach(cable => {
    const deviceId = cable.idTag;
    
    // Initialize array for this device if it doesn't exist
    if (!deviceTerminalMap[deviceId]) {
      deviceTerminalMap[deviceId] = [];
    }
    
    // Add all terminals for this device
    cable.wires.forEach(wire => {
      deviceTerminalMap[deviceId].push(wire.panelWiringId);
    });
  });
  
  // Step 2: For each device, calculate the average x-position of its terminals
  Object.keys(deviceTerminalMap).forEach(deviceId => {
    const terminalIds = deviceTerminalMap[deviceId];
    
    // Find all terminals for this device
    const terminals = terminalIds.map(terminalId => 
      this.terminalPositions.find(t => t.id === terminalId)
    ).filter(t => t !== undefined);
    
    // Skip if no terminals found
    if (terminals.length === 0) {
      console.warn(`No terminals found for device ${deviceId}`);
      return;
    }
    
    // Calculate average x-position of all terminals for this device
    const avgX = terminals.reduce((sum, term) => sum + term.x, 0) / terminals.length;
    
    // Get y-position for the junction (100 units above the terminal row)
    // All terminals are in a single row at the same y-coordinate
    const terminalY = terminals[0].y;
    const junctionY = terminalY - 60; // Increased from 60 to 100 for more space between junction points and terminals
    
    // Create the junction point
    const junctionId = `junction-${deviceId}`;
    this.junctionPoints[junctionId] = {
      x: avgX,
      y: junctionY,
      terminals: terminalIds
    };
  });
}
  
// Initialize device and terminal positions
initializePositions() {
  // Reset positions arrays
  this.devicePositions = [];
  this.terminalPositions = [];
  
  // Create array to hold all devices
  let allDevices = [];
  
  // First prepare the connected devices
  const connectedDevices = this.cables.map((cable) => {
    return {
      id: cable.idTag,
      equipment: cable.equipment,
      isConnected: true,
      // Store original order for possible restoration
      originalIndex: this.cables.indexOf(cable)
    };
  });
  
  // Add connected devices to all devices array
  allDevices = [...connectedDevices];
  
  // Add devices from components.all that aren't already included
  if (this.components && this.components.all) {
    // Get IDs of devices that already have cables
    const existingDeviceIds = new Set(connectedDevices.map(device => device.id));
    
    // Add devices from components.all that aren't already included
    const unconnectedDevices = this.components.all
      .filter(deviceId => !existingDeviceIds.has(deviceId))
      .map(deviceId => {
        return {
          id: deviceId,
          equipment: deviceId.split("::")[1] || deviceId,
          isConnected: false
        };
      });
    
    // Add unconnected devices to all devices array
    allDevices = [...allDevices, ...unconnectedDevices];
  }
  
  // Sort ALL devices alphabetically by idTag
  allDevices.sort((a, b) => {
    return a.id.localeCompare(b.id);
  });
  
  // Position all devices with equal spacing
  allDevices.forEach((device, index) => {
    device.x = 100 + (index * 180); // Apply equal spacing
    device.y = 90;
  });
  
  // Set the device positions
  this.devicePositions = allDevices;
  
  // Rest of the function remains unchanged
  // Initialize terminal positions in a single horizontal row
  const terminalSpacing = 65; // Original space between terminals
  let positionX = 100; // Starting X position
  
  // Calculate the dynamic padding based on cables and wiring complexity
  const terminalToDevicePadding = this.calculateDynamicPadding();
  
  // Calculate the baseY position with dynamic padding
  const baseY = terminalToDevicePadding;

  this.baseYQueue.push(baseY);
  
  // Collect all terminal IDs from all cables/wires
  const allTerminals = [];
  this.cables.forEach(cable => {
    cable.wires.forEach(wire => {
      const terminalId = wire.panelWiringId;
      // Only add unique terminal IDs
      if (!allTerminals.find(t => t === terminalId)) {
        allTerminals.push(terminalId);
      }
    });
  });
  
  // Sort terminals for consistent ordering (same as the original)
  allTerminals.sort();
  
  // Create positions for each terminal in a single row (same layout as original)
  allTerminals.forEach((terminalId, index) => {
    this.terminalPositions.push({
      id: terminalId,
      x: positionX + (index * terminalSpacing),
      y: baseY,
      columnIndex: index
    });
  });
}

/**
 * Specialized initialization for additional diagram positions
 * This ensures consistent layout between diagrams
 * @param {number} yOffset - The vertical offset from the previous diagrams
 */
initializeAdditionalDiagramPositions(yOffset) {
  // Reset positions arrays
  this.devicePositions = [];
  this.terminalPositions = [];
  
  // Create array to hold all devices
  let allDevices = [];
  
  // First prepare the connected devices
  const connectedDevices = this.cables.map((cable) => {
    return {
      id: cable.idTag,
      equipment: cable.equipment,
      isConnected: true,
      // Store original order for possible restoration
      originalIndex: this.cables.indexOf(cable)
    };
  });
  
  // Add connected devices to all devices array
  allDevices = [...connectedDevices];
  
  // Add devices from components.all that aren't already included
  if (this.components && this.components.all) {
    // Get IDs of devices that already have cables
    const existingDeviceIds = new Set(connectedDevices.map(device => device.id));
    
    // Add devices from components.all that aren't already included
    const unconnectedDevices = this.components.all
      .filter(deviceId => !existingDeviceIds.has(deviceId))
      .map(deviceId => {
        return {
          id: deviceId,
          equipment: deviceId.split("::")[1] || deviceId,
          isConnected: false
        };
      });
    
    // Add unconnected devices to all devices array
    allDevices = [...allDevices, ...unconnectedDevices];
  }
  
  // Sort ALL devices alphabetically by idTag
  allDevices.sort((a, b) => {
    return a.id.localeCompare(b.id);
  });
  
  // Position all devices with equal spacing
  allDevices.forEach((device, index) => {
    device.x = 100 + (index * 180); // Apply equal spacing
    device.y = 90 + yOffset; // Apply yOffset
  });
  
  // Set the device positions
  this.devicePositions = allDevices;
  
  // Initialize terminal positions in a single horizontal row
  const terminalSpacing = 65; // Keep consistent with first diagram
  let positionX = 100; // Same starting X

  // Calculate dynamic padding for the additional diagram
  const terminalToDevicePadding = this.calculateDynamicPadding();
  
  const baseY = terminalToDevicePadding + yOffset;

  this.baseYQueue.push(baseY);
  
  // Collect all terminal IDs from all cables/wires
  const allTerminals = [];
  this.cables.forEach(cable => {
    cable.wires.forEach(wire => {
      const terminalId = wire.panelWiringId;
      // Only add unique terminal IDs
      if (!allTerminals.find(t => t === terminalId)) {
        allTerminals.push(terminalId);
      }
    });
  });
  
  // Sort terminals for consistent ordering
  allTerminals.sort();
  
  // Create positions for each terminal in a single row
  allTerminals.forEach((terminalId, index) => {
    this.terminalPositions.push({
      id: terminalId,
      x: positionX + (index * terminalSpacing),
      y: baseY,
      columnIndex: index
    });
  });
}
  
  // Draw the wiring diagram
  drawDiagram() {
    const textColor = this.darkMode ? '#ffffff' : '#000000';
    const lineColor = this.darkMode ? '#aaaaaa' : '#666666';
    const panelStrokeColor = this.darkMode ? '#ffffff' : '#000000';
    const terminalFillColor = this.darkMode ? '#333333' : '#f0f0f0';
    
    // Exit early if no terminals
    if (this.terminalPositions.length === 0) {
      console.warn('No terminal positions to draw');
      return;
    }
    
    // Calculate dimensions for the terminal panel
    const leftmostTerminalX = Math.min(...this.terminalPositions.map(t => t.x - 40)); // Allow space for label
    const rightmostTerminalX = Math.max(...this.terminalPositions.map(t => t.x + 40));
    const terminalY = this.terminalPositions[0].y; // All terminals are at the same Y now
    
    // Define consistent padding for the terminal bin
    const panelPadding = 40;
    
    // Calculate terminal bin dimensions with equal padding
    const terminalBinX = leftmostTerminalX - panelPadding;
    const terminalBinWidth = (rightmostTerminalX - leftmostTerminalX) + (panelPadding * 2);
    const terminalBinCenterX = terminalBinX + (terminalBinWidth / 2);
    
    // Calculate device positions
    const deviceMaxX = Math.max(...this.devicePositions.map(d => d.x + 100)) + 50;
    const deviceMinX = Math.min(...this.devicePositions.map(d => d.x)) - 50;
    const deviceBinWidth = deviceMaxX - deviceMinX;
    
    // Center the device bin with the terminal bin
    const deviceBinX = terminalBinCenterX - (deviceBinWidth / 2);
    
    // // Draw field equipment panel with centered position
    // const deviceBin = new Konva.Rect({
    //   x: deviceBinX,
    //   y: 50,
    //   width: deviceBinWidth,
    //   height: 150,
    //   stroke: lineColor,
    //   strokeWidth: 1,
    //   dash: [5, 5],
    //   cornerRadius: 10
    // });
    // this.layer.add(deviceBin);
    
    // Draw panel box with equal padding on all sides
    const terminalBin = new Konva.Rect({
      x: terminalBinX - 10,
      y: terminalY - 55,
      width: terminalBinWidth + 20,
      height: 100, // Fixed height for single row
      stroke: panelStrokeColor,
      strokeWidth: 2,
      cornerRadius: 10
    });
    this.layer.add(terminalBin);
    
    // Update device positions to match the centered deviceBin
    const offsetX = deviceBinX - deviceMinX;
    this.devicePositions.forEach(device => {
      device.x += offsetX;
    });
    
    // Panel label - position relative to the dynamic panel
    const terminalBinLabel = new Konva.Text({
      x: terminalBinX + 10,
      y: terminalY - 35,
      text: 'Panel1',
      fontSize: 14,
      fontFamily: 'Arial',
      fill: textColor
    });
    this.layer.add(terminalBinLabel);
    
    // Draw equipment devices with updated positions
    this.devicePositions.forEach(device => {
      // Device rectangle
      const deviceRect = new Konva.Rect({
        x: device.x,
        y: device.y,
        width: 100,
        height: 60,
        stroke: lineColor,
        strokeWidth: 1,
        dash: [5, 5],
        cornerRadius: 5
      });

      let deviceId = device.id;
      deviceId = deviceId.split("::")[1] || deviceId;
      
      // Device label
      const deviceLabel = new Konva.Text({
        x: device.x + 10,
        y: device.y + 10,
        text: deviceId,
        fontSize: 12,
        fontFamily: 'Arial',
        fill: textColor
      });
      
      this.layer.add(deviceRect);
      this.layer.add(deviceLabel);
    });

    // Reset path router for new diagram
    this.pathRouter.reset();
    
    // Draw junction points first
    this.drawJunctionPoints(textColor);
    
    // Then draw wire connections using the junction-based approach
    this.drawJunctionBasedWiring();

    // Draw terminal connections AFTER wires so they appear on top
    this.terminalPositions.forEach((terminal, index) => {
      // Create the text object first to measure it
      const terminalLabel = new Konva.Text({
        text: terminal.id,
        fontSize: 12,
        fontFamily: 'Arial',
        fill: textColor
      });
      
      // Get the width of the text
      const textWidth = terminalLabel.width();
      
      // Terminal rectangle - positioned below the connection point
      // Keep the terminal's visual appearance the same, just change how wires connect
      const terminalRect = new Konva.Rect({
        x: terminal.x - textWidth/2 - 10,
        y: terminal.y,                    
        width: textWidth + 20,            
        height: 30,                       
        stroke: panelStrokeColor,
        strokeWidth: 1,
        cornerRadius: 3,
        fill: terminalFillColor
      });
      
      // Update text position based on the rectangle's position
      terminalLabel.position({
        x: terminal.x - textWidth/2,     
        y: terminal.y + 9                
      });
      
      this.layer.add(terminalRect);
      this.layer.add(terminalLabel);
    });

    // Render everything
    this.layer.draw();
  }
  
  /**
   * Draw junction points
   */
  drawJunctionPoints(textColor) {
    Object.keys(this.junctionPoints).forEach(junctionId => {
      const junction = this.junctionPoints[junctionId];
      
      // // Create a blue dot at the junction point
      // const junctionDot = new Konva.Circle({
      //   x: junction.x,
      //   y: junction.y,
      //   radius: 6,
      //   fill: '#0066FF',
      //   stroke: this.darkMode ? '#FFFFFF' : '#000000',
      //   strokeWidth: 1
      // });
      // this.layer.add(junctionDot);
      
      // Add a label for the junction (optional)
      // const junctionLabel = new Konva.Text({
      //   x: junction.x + 10,
      //   y: junction.y - 15,
      //   text: junctionId,
      //   fontSize: 10,
      //   fontFamily: 'Arial',
      //   fill: textColor
      // });
      // this.layer.add(junctionLabel);
    });
  }

calculatePaths(randomSeed) {
  this.initPathRouter();
  const terminalWires = [];
  const deviceWires = [];
  
  // Create a map to store wire colors by terminal ID
  const wireColorMap = {};
  
  // First, identify all wires and their colors
  this.cables.forEach(cable => {
    cable.wires.forEach(wire => {
      wireColorMap[wire.panelWiringId] = this.getWireColor(wire.color || wire.fieldWiring || 'gray');
    });
  });
  
  // Sort junctions by x-coordinate to get spatial ordering
  const junctionEntries = Object.entries(this.junctionPoints).map(([id, junction]) => {
    // Extract device ID from the junction ID
    const deviceId = id.replace('junction-', '');
    return {
      id,
      junction,
      x: junction.x,
      deviceId
    };
  }).sort((a, b) => a.x - b.x);
  
  // Filter junctions to only include those for connected devices if components.connected is available
  let filteredJunctionEntries = junctionEntries;
  if (this.components && Array.isArray(this.components.connected)) {
    // Create a set for faster lookups
    const connectedDevices = new Set(this.components.connected);
    
    // Only include junctions for devices that are in the connected list
    filteredJunctionEntries = junctionEntries.filter(entry => 
      connectedDevices.has(entry.deviceId)
    );
  }
  
  // Skip if no junctions to process
  if (filteredJunctionEntries.length === 0) return;
  
  // Find the median element index
  const medianIndex = Math.floor(filteredJunctionEntries.length / 2);
  
  // Create the new order - starting from median and alternating outward
  const newOrder = [];
  newOrder.push(filteredJunctionEntries[medianIndex]); // Start with median
  
  // Alternate adding left and right elements
  for (let i = 1; i <= Math.max(medianIndex, filteredJunctionEntries.length - medianIndex - 1); i++) {
    // Add left element if it exists
    if (medianIndex - i >= 0) {
      newOrder.push(filteredJunctionEntries[medianIndex - i]);
    }
    
    // Add right element if it exists
    if (medianIndex + i < filteredJunctionEntries.length) {
      newOrder.push(filteredJunctionEntries[medianIndex + i]);
    }
  }

  // Seeded shuffle function
  const seededShuffle = (array, seed) => {
    const random = () => {
      const x = Math.sin(seed++) * 10000;
      return x - Math.floor(x);
    };
    
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  };

  // Only shuffle if randomSeed is provided
  if (randomSeed !== undefined) {
    seededShuffle(newOrder, randomSeed);
  }
  
  // Process junctions in the new order
  newOrder.forEach((entry, index) => {
    const junctionId = entry.id;
    const junction = entry.junction;
    
    // Find the device associated with this junction
    const deviceId = junctionId.replace('junction-', '');
    const device = this.devicePositions.find(d => d.id === deviceId);
    
    if (!device) {
      console.warn(`Could not find device for junction: ${junctionId}`);
      return;
    }
    
    // Create exact junction point coordinates
    const junctionPoint = {
      x: junction.x,
      y: junction.y
    };
    
    // Draw the wire from device to junction using PathRouter
    const deviceConnectionPoint = {
      x: device.x + 50, // Center of the device
      y: device.y + 60  // Bottom of the device
    };
    
    const routeOptions = {
      isDeviceToJunction: true
    };
    
    // Calculate path using exact junction point
    const routedPoints = this.pathRouter.calculatePath(
      deviceConnectionPoint,
      junctionPoint,
      routeOptions
    );

    // Connect to the next junction in the processing order if it's not the last one
    if (index < newOrder.length - 1) {
      const nextEntry = newOrder[index + 1];
      const nextJunction = nextEntry.junction;
      
      // Create a horizontal connection between junctions if needed
      const horizontalConnectionOptions = {
        isJunctionToJunction: true,
        preferHorizontal: true
      };
      
      // You can add junction-to-junction connections here if desired
      // For simplicity, we're just focusing on the processing order
    }

    const adjustPathDiagonals = function (routedPoints) {
      const originalX1 = routedPoints[0]; // 1
      const originalY1 = routedPoints[1];

      const originalX2 = routedPoints[2]; // 2
      const originalY2 = routedPoints[3];

      const originalX3 = routedPoints[4]; // 3
      const originalY3 = routedPoints[5];

      const originalX4 = routedPoints[6]; // 4
      const originalY4 = routedPoints[7];

      const originalX5 = routedPoints[8]; // 5
      const originalY5 = routedPoints[9];

      const originalX6 = routedPoints[10]; // 6
      const originalY6 = routedPoints[11];

      const d = Math.abs(originalX3 - originalX4);

      // Let's calculate if we can one big diagonal
      if (d < Math.abs(originalY6 - originalY1) / 2) {
        if (Math.abs(originalY5 - originalY1) > Math.abs(originalY3 - originalY6)) {
          routedPoints[3] -= d;
          routedPoints[5] -= d;
        } else {
          routedPoints[7] += d;
          routedPoints[9] += d;
        }
      } else {
        let moveDistanceY = (originalY1 - originalY2) / 3;

        if (moveDistanceY < -10 && Math.abs(originalX2 - originalX4) > Math.abs(moveDistanceY) * 2) {
          const xMoveFactor = originalX2 > originalX4 ? 1 : -1;
          routedPoints[4] += moveDistanceY * xMoveFactor;
          routedPoints[3] += moveDistanceY;
        }

        moveDistanceY = (originalY6 - originalY4) / 3;

        console.log("drawJunctionBasedWiring moveDistanceY", moveDistanceY);

        if (moveDistanceY > 10 && Math.abs(originalX2 - originalX4) > Math.abs(moveDistanceY) * 2) {
          console.log("drawJunctionBasedWiring moveDistanceY reset");

          const xMoveFactor = originalX2 > originalX4 ? 1 : -1;
          routedPoints[6] += moveDistanceY * xMoveFactor;
          routedPoints[9] += moveDistanceY;
        }
      }

      return routedPoints;
    }

    // First, keep a copy of the original points for reference
    
    const deviceWireOffsetX = routedPoints[routedPoints.length-2] - junctionPoint.x; 
    
    const terminalCount = junction.terminals.length;
    const totalWidth = (terminalCount - 1) * this.wireSpacingX;
    const startOffset = totalWidth / 2;
    
    // Draw lines from junction to terminals
    junction.terminals.forEach((terminalId, termIdx) => {
      const terminal = this.terminalPositions.find(t => t.id === terminalId);
      if (!terminal) return;

      const offset = startOffset - (termIdx * this.wireSpacingX);
      
      const wireColor = wireColorMap[terminalId] || (this.darkMode ? '#FFFFFF' : '#000000');
      
      const terminalConnectionPoint = {
        x: terminal.x,
        y: terminal.y - 10 // Connect at the top of the terminal
      };

      const junctionEndPoint = {
        x: junction.x + deviceWireOffsetX,
        y: junction.y
      };

      const start = terminalConnectionPoint;
      const end = junctionEndPoint;
      
      // Calculate the middle points for terminal connection path
      const midX = start.x + (end.x - start.x) * 0.5;
      const midY1 = start.y - 30;
      const midY2 = end.y + 20;
      
      const terminalRoutedPoints = [
        start.x, start.y,
        start.x, midY1,
        midX, midY1,
        midX, midY2,
        end.x, midY2,
        end.x, end.y
      ];
      
      const terminalPathData = this.createSVGPath(terminalRoutedPoints, this.cornerRadius);
      
      const wireOffset = offset;

      terminalWires.push({
        data: terminalPathData,
        stroke: wireColor,
        strokeWidth: this.wireThickness,
        lineCap: 'round',
        lineJoin: 'round',
        fillEnabled: false,
        offsetX: wireOffset
      });

      // Clone the routedPoints array
      const clonedRoutedPoints = [...routedPoints];

      // Add diagonals
      adjustPathDiagonals(clonedRoutedPoints);
      
      // Get the offset points and use them for the path
      const offsetPoints = this.offsetPointsAlongNormal(clonedRoutedPoints, wireOffset);

      // Offset end points
      offsetPoints[offsetPoints.length-1] = (terminalConnectionPoint.y) - 35;
      offsetPoints[1] = (deviceConnectionPoint.y) + 8;

      const deviceWirePathData = this.createSVGPath(offsetPoints, this.cornerRadius); 

      deviceWires.push({
        data: deviceWirePathData,
        stroke: wireColor,
        strokeWidth: this.wireThickness,
        lineCap: 'round',
        lineJoin: 'round',
        fillEnabled: false,
        originalPoints: offsetPoints,
        deviceId: deviceId
      });
    });
  });

  return {
    terminalWires,
    deviceWires
  };
}

/**
 * Draw wires using junction-based routing with automated positioning
 * This method implements a robust heuristic algorithm to solve cable path intersections:
 * 1. Generates initial cable paths without shuffling
 * 2. Detects intersections between diagonal with same polarity and vertical cable segments
 * 3. Uses bounding boxes to identify overlapping segments
 * 4. Groups segments by polarity (positive/negative slope for diagonals)
 * 5. Allows overlaps between segments of different polarity but prevents same-polarity overlaps
 * 6. Retries with different random seeds until a valid configuration is found
 */
drawJunctionBasedWiring() {
  let randomSeed = undefined;
  let intersectingDiagonalGroups = [];
  let intersectingVerticalGroups = [];
  let terminalWires = [];
  let deviceWires = [];
  let attempts = 100;

  do {
    const result = this.calculatePaths(randomSeed);
    terminalWires = result.terminalWires;
    deviceWires = result.deviceWires;

    // Detect both types of intersections
    intersectingDiagonalGroups = this.detectIntersectingDiagonalGroups(deviceWires);
    intersectingVerticalGroups = this.detectIntersectingVerticalGroups(deviceWires);
    console.log('intersectingDiagonalGroups', intersectingDiagonalGroups);
    console.log('intersectingVerticalGroups', intersectingVerticalGroups);

    if (randomSeed === undefined) {
      randomSeed = 42;
    } else {
      randomSeed++;
    }

    attempts--;
  } while ((intersectingDiagonalGroups.length > 0 || intersectingVerticalGroups.length > 0) && attempts > 0);

  // Draw the final result
  terminalWires.forEach(wire => {
    this.layer.add(new Konva.Path(wire));
  });

  deviceWires.forEach(wire => {
    this.layer.add(new Konva.Path(wire));
  });

  this.layer.draw();
}

/**
 * Detects intersecting diagonal cable segments and groups them by polarity
 * The algorithm works as follows:
 * 1. Identifies diagonal segments in each cable path
 * 2. Creates bounding boxes around each diagonal segment
 * 3. Groups segments by their slope polarity (positive/negative)
 * 4. Detects intersections between segments of the same polarity
 * 5. Returns indices of intersecting groups that need to be resolved
 */
detectIntersectingDiagonalGroups(deviceWires) {
  // Track diagonal segments by device
  const deviceDiagonalSegments = {};

  // First pass: collect all diagonal segments by device
  deviceWires.forEach(wire => {
    if (wire.originalPoints && wire.deviceId) {
      if (!deviceDiagonalSegments[wire.deviceId]) {
        deviceDiagonalSegments[wire.deviceId] = [];
      }

      for (let i = 0; i < wire.originalPoints.length - 2; i += 2) {
        const x1 = wire.originalPoints[i];
        const y1 = wire.originalPoints[i + 1];
        const x2 = wire.originalPoints[i + 2];
        const y2 = wire.originalPoints[i + 3];

        // Check if this is a diagonal segment (both x and y change)
        const isDiagonal = Math.abs(x2 - x1) > 1 && Math.abs(y2 - y1) > 1;

        if (isDiagonal) {
          const minX = Math.min(x1, x2);
          const maxX = Math.max(x1, x2);
          const minY = Math.min(y1, y2);
          const maxY = Math.max(y1, y2);

          // Determine diagonal orientation (positive/negative slope)
          const isPositiveSlope = (x2 > x1 && y2 < y1) || (x2 < x1 && y2 > y1);

          // Store segment info with slope type
          deviceDiagonalSegments[wire.deviceId].push({
            start: { x: x1, y: y1 },
            end: { x: x2, y: y2 },
            bbox: { minX, maxX, minY, maxY },
            isPositiveSlope
          });
        }
      }
    }
  });

  // Function to check if two bboxes intersect
  const doBboxesIntersect = (bbox1, bbox2) => {
    return !(
      bbox1.maxX < bbox2.minX ||
      bbox1.minX > bbox2.maxX ||
      bbox1.maxY < bbox2.minY ||
      bbox1.minY > bbox2.maxY
    );
  };

  // Function to unite two intersecting bboxes
  const uniteBboxes = (bbox1, bbox2) => {
    return {
      minX: Math.min(bbox1.minX, bbox2.minX),
      maxX: Math.max(bbox1.maxX, bbox2.maxX),
      minY: Math.min(bbox1.minY, bbox2.minY),
      maxY: Math.max(bbox1.maxY, bbox2.maxY)
    };
  };

  // Helper to group intersecting segments within a list
  function groupIntersectingSegments(segments) {
    const groups = [];
    const processed = new Set();
    for (let i = 0; i < segments.length; i++) {
      if (processed.has(i)) continue;
      const group = [segments[i]];
      processed.add(i);
      let foundNewIntersection;
      do {
        foundNewIntersection = false;
        for (let j = 0; j < segments.length; j++) {
          if (processed.has(j)) continue;
          const intersects = group.some(groupSegment => doBboxesIntersect(groupSegment.bbox, segments[j].bbox));
          if (intersects) {
            group.push(segments[j]);
            processed.add(j);
            foundNewIntersection = true;
          }
        }
      } while (foundNewIntersection);
      groups.push(group);
    }
    return groups;
  }

  // Collect all group united bboxes for each slope type (across all devices)
  const positiveGroupsAll = [];
  const negativeGroupsAll = [];

  Object.entries(deviceDiagonalSegments).forEach(([deviceId, segments]) => {
    if (segments.length === 0) return;
    // Separate by slope type
    const positiveSegments = segments.filter(s => s.isPositiveSlope);
    const negativeSegments = segments.filter(s => !s.isPositiveSlope);
    // Group intersecting segments within device for each slope type
    const positiveGroups = groupIntersectingSegments(positiveSegments);
    const negativeGroups = groupIntersectingSegments(negativeSegments);
    // For each group, compute united bbox and store
    positiveGroups.forEach(group => {
      if (group.length === 0) return;
      const unitedBbox = group.reduce((acc, segment) => acc === null ? segment.bbox : uniteBboxes(acc, segment.bbox), null);
      positiveGroupsAll.push({ deviceId, bbox: unitedBbox });
    });
    negativeGroups.forEach(group => {
      if (group.length === 0) return;
      const unitedBbox = group.reduce((acc, segment) => acc === null ? segment.bbox : uniteBboxes(acc, segment.bbox), null);
      negativeGroupsAll.push({ deviceId, bbox: unitedBbox });
    });
  });

  // Find intersecting positive group pairs
  const positiveIntersectingPairs = [];
  for (let i = 0; i < positiveGroupsAll.length; i++) {
    for (let j = i + 1; j < positiveGroupsAll.length; j++) {
      if (doBboxesIntersect(positiveGroupsAll[i].bbox, positiveGroupsAll[j].bbox)) {
        positiveIntersectingPairs.push([positiveGroupsAll[i], positiveGroupsAll[j]]);
      }
    }
  }
  // Find intersecting negative group pairs
  const negativeIntersectingPairs = [];
  for (let i = 0; i < negativeGroupsAll.length; i++) {
    for (let j = i + 1; j < negativeGroupsAll.length; j++) {
      if (doBboxesIntersect(negativeGroupsAll[i].bbox, negativeGroupsAll[j].bbox)) {
        negativeIntersectingPairs.push([negativeGroupsAll[i], negativeGroupsAll[j]]);
      }
    }
  }

  // Build sets of yellow indices for coloring
  const positiveYellow = new Set();
  positiveIntersectingPairs.forEach(([a, b], idx) => {
    const i = positiveGroupsAll.indexOf(a);
    const j = positiveGroupsAll.indexOf(b);
    if (i !== -1) positiveYellow.add(i);
    if (j !== -1) positiveYellow.add(j);
  });
  const negativeYellow = new Set();
  negativeIntersectingPairs.forEach(([a, b], idx) => {
    const i = negativeGroupsAll.indexOf(a);
    const j = negativeGroupsAll.indexOf(b);
    if (i !== -1) negativeYellow.add(i);
    if (j !== -1) negativeYellow.add(j);
  });

  // Draw all positive group boxes
  positiveGroupsAll.forEach((entry, idx) => {
    const bbox = entry.bbox;
    if (bbox) {
      const boundingBox = new Konva.Rect({
        x: bbox.minX,
        y: bbox.minY,
        width: bbox.maxX - bbox.minX,
        height: bbox.maxY - bbox.minY,
        stroke: positiveYellow.has(idx) ? '#FFFF00' : '#0000FF',
        strokeWidth: 1,
        dash: [5, 5],
        name: 'diagonalGroupBox'  // Add specific name for these boxes
      });
      // this.layer.add(boundingBox);
    }
  });
  // Draw all negative group boxes
  negativeGroupsAll.forEach((entry, idx) => {
    const bbox = entry.bbox;
    if (bbox) {
      const boundingBox = new Konva.Rect({
        x: bbox.minX,
        y: bbox.minY,
        width: bbox.maxX - bbox.minX,
        height: bbox.maxY - bbox.minY,
        stroke: negativeYellow.has(idx) ? '#FFFF00' : '#FF0000',
        strokeWidth: 1,
        dash: [5, 5],
        name: 'diagonalGroupBox'  // Add specific name for these boxes
      });
      // this.layer.add(boundingBox);
    }
  });

  return [...Array.from(positiveYellow), ...Array.from(negativeYellow)];
}

/**
 * Detects intersecting vertical cable segments
 * The algorithm works as follows:
 * 1. Identifies vertical segments in each cable path
 * 2. Creates bounding boxes around each vertical segment
 * 3. Groups segments that share the same x-coordinate
 * 4. Detects intersections between segments in the same group
 * 5. Returns indices of intersecting groups that need to be resolved
 */
detectIntersectingVerticalGroups(deviceWires) {
  // Track vertical segments by device
  const deviceVerticalSegments = {};

  // First pass: collect all vertical segments by device
  deviceWires.forEach(wire => {
    if (wire.originalPoints && wire.deviceId) {
      if (!deviceVerticalSegments[wire.deviceId]) {
        deviceVerticalSegments[wire.deviceId] = [];
      }

      for (let i = 0; i < wire.originalPoints.length - 2; i += 2) {
        const x1 = wire.originalPoints[i];
        const y1 = wire.originalPoints[i + 1];
        const x2 = wire.originalPoints[i + 2];
        const y2 = wire.originalPoints[i + 3];

        // Check if this is a vertical segment (x stays the same, y changes)
        const isVertical = Math.abs(x2 - x1) < 1 && Math.abs(y2 - y1) > 1;

        if (isVertical) {
          const minY = Math.min(y1, y2);
          const maxY = Math.max(y1, y2);

          deviceVerticalSegments[wire.deviceId].push({
            start: { x: x1, y: y1 },
            end: { x: x2, y: y2 },
            bbox: { x: x1, minY, maxY }
          });
        }
      }
    }
  });

  // Function to check if two vertical segments intersect
  const doVerticalsIntersect = (seg1, seg2) => {
    // Check if x-coordinates are close enough (within 1 unit)
    if (Math.abs(seg1.bbox.x - seg2.bbox.x) > 1) return false;
    
    // Check if y-ranges overlap
    return !(seg1.bbox.maxY < seg2.bbox.minY || seg2.bbox.maxY < seg1.bbox.minY);
  };

  // Function to unite two intersecting vertical segments
  const uniteVerticals = (seg1, seg2) => {
    return {
      x: (seg1.bbox.x + seg2.bbox.x) / 2, // Average x position
      minY: Math.min(seg1.bbox.minY, seg2.bbox.minY),
      maxY: Math.max(seg1.bbox.maxY, seg2.bbox.maxY)
    };
  };

  // Helper to group intersecting segments within a list
  function groupIntersectingSegments(segments) {
    const groups = [];
    const processed = new Set();
    for (let i = 0; i < segments.length; i++) {
      if (processed.has(i)) continue;
      const group = [segments[i]];
      processed.add(i);
      let foundNewIntersection;
      do {
        foundNewIntersection = false;
        for (let j = 0; j < segments.length; j++) {
          if (processed.has(j)) continue;
          const intersects = group.some(groupSegment => doVerticalsIntersect(groupSegment, segments[j]));
          if (intersects) {
            group.push(segments[j]);
            processed.add(j);
            foundNewIntersection = true;
          }
        }
      } while (foundNewIntersection);
      groups.push(group);
    }
    return groups;
  }

  // Collect all group united bboxes for each device
  const verticalGroupsAll = [];

  Object.entries(deviceVerticalSegments).forEach(([deviceId, segments]) => {
    if (segments.length === 0) return;
    
    // Group intersecting segments within device
    const groups = groupIntersectingSegments(segments);
    
    // For each group, compute united bbox and store
    groups.forEach(group => {
      if (group.length === 0) return;
      const unitedBbox = group.reduce((acc, segment) => 
        acc === null ? segment.bbox : uniteVerticals(acc, segment.bbox), null);
      verticalGroupsAll.push({ deviceId, bbox: unitedBbox });
    });
  });

  // Find intersecting vertical group pairs
  const intersectingPairs = [];
  for (let i = 0; i < verticalGroupsAll.length; i++) {
    for (let j = i + 1; j < verticalGroupsAll.length; j++) {
      if (doVerticalsIntersect(verticalGroupsAll[i], verticalGroupsAll[j])) {
        intersectingPairs.push([verticalGroupsAll[i], verticalGroupsAll[j]]);
      }
    }
  }

  // Build set of yellow indices for coloring
  const yellowIndices = new Set();
  intersectingPairs.forEach(([a, b]) => {
    const i = verticalGroupsAll.indexOf(a);
    const j = verticalGroupsAll.indexOf(b);
    if (i !== -1) yellowIndices.add(i);
    if (j !== -1) yellowIndices.add(j);
  });

  // Draw all vertical group boxes (for debugging)
  verticalGroupsAll.forEach((entry, idx) => {
    const bbox = entry.bbox;
    if (bbox) {
      const boundingBox = new Konva.Rect({
        x: bbox.x - 1,
        y: bbox.minY,
        width: 2,
        height: bbox.maxY - bbox.minY,
        stroke: yellowIndices.has(idx) ? '#FFFF00' : '#00FF00',
        strokeWidth: 1,
        dash: [5, 5],
        name: 'verticalGroupBox'
      });
      // this.layer.add(boundingBox);
    }
  });

  return Array.from(yellowIndices);
}
  
  /**
   * Creates an SVG path string with rounded corners
   * @param {Array} points - Array of x,y coordinates [x1,y1,x2,y2,...]
   * @param {Number} radius - Corner radius
   * @return {String} SVG path data string
   */
  createSVGPath(points, radius) {
    if (points.length < 4) {
      return `M${points[0]},${points[1]} L${points[points.length-2]},${points[points.length-1]}`;
    }
   
    // Remove duplicated points first
    const cleanPoints = [];
    for (let i = 0; i < points.length; i += 2) {
      if (i === 0 || 
          points[i] !== points[i-2] || 
          points[i+1] !== points[i-1]) {
        cleanPoints.push(points[i], points[i+1]);
      }
    }
    
    let path = `M${cleanPoints[0]},${cleanPoints[1]} `;
   
    // Process each segment
    for (let i = 2; i < cleanPoints.length - 2; i += 2) {
      const x0 = cleanPoints[i - 2]; // Previous point x
      const y0 = cleanPoints[i - 1]; // Previous point y
      const x1 = cleanPoints[i];     // Current point x
      const y1 = cleanPoints[i + 1]; // Current point y
      const x2 = cleanPoints[i + 2]; // Next point x
      const y2 = cleanPoints[i + 3]; // Next point y
      
      // Calculate direction vectors
      const dx0 = x1 - x0;
      const dy0 = y1 - y0;
      const dx1 = x2 - x1;
      const dy1 = y2 - y1;
      
      // Detect if this is a genuine corner where direction changes
      const isCorner = (Math.sign(dx0) !== Math.sign(dx1) || Math.sign(dy0) !== Math.sign(dy1) ||
                       (dx0 !== 0 && dx1 === 0) || (dx0 === 0 && dx1 !== 0) ||
                       (dy0 !== 0 && dy1 === 0) || (dy0 === 0 && dy1 !== 0));
      
      if (!isCorner) {
        path += `L${x1},${y1} `;
        continue;
      }
      
      // Check if this is a strictly orthogonal (90 degree) corner
      const isOrthogonal = (Math.abs(dx0) > 0 && Math.abs(dy0) === 0 && Math.abs(dx1) === 0 && Math.abs(dy1) > 0) ||
                           (Math.abs(dx0) === 0 && Math.abs(dy0) > 0 && Math.abs(dx1) > 0 && Math.abs(dy1) === 0);
      
      // Enforce a minimum radius
      const actualRadius = Math.max(radius, 2);
      
      // Calculate segment lengths
      const len0 = Math.sqrt(dx0 * dx0 + dy0 * dy0);
      const len1 = Math.sqrt(dx1 * dx1 + dy1 * dy1);
      
      // Limit the radius based on segment lengths (don't curve more than half the segment length)
      const maxRadius = Math.min(len0, len1) / 2;
      const curveRadius = Math.min(actualRadius, maxRadius);
      
      if (isOrthogonal) {
        // For orthogonal corners, use explicit arc commands which work better
        
        // Determine the sweep flag based on the turn direction
        const sweepFlag = (dx0 * dy1 - dy0 * dx1) > 0 ? 1 : 0;
        
        // Calculate the points where the arc begins and ends
        const startX = x1 - dx0 * (curveRadius / len0);
        const startY = y1 - dy0 * (curveRadius / len0);
        const endX = x1 + dx1 * (curveRadius / len1);
        const endY = y1 + dy1 * (curveRadius / len1);
        
        // Add line to where the arc starts, then the arc command
        path += `L${startX.toFixed(1)},${startY.toFixed(1)} A${curveRadius.toFixed(1)},${curveRadius.toFixed(1)} 0 0 ${sweepFlag} ${endX.toFixed(1)},${endY.toFixed(1)} `;
      } else {
        // For non-orthogonal corners, use cubic bezier curves for smoother transitions
        
        // Calculate the offset from the corner for the start and end of the curve
        const offset0 = curveRadius / len0;
        const offset1 = curveRadius / len1;
        
        // Calculate the points for the curve
        const p0x = x1 - dx0 * offset0;
        const p0y = y1 - dy0 * offset0;
        const p1x = x1 + dx1 * offset1;
        const p1y = y1 + dy1 * offset1;
        
        // Calculate control points for cubic Bezier curve
        const controlScale = 0.5; // Adjust this value to control curve smoothness
        
        // Control point 1 - positioned along the first segment
        const cp1x = p0x + (x1 - p0x) * controlScale;
        const cp1y = p0y + (y1 - p0y) * controlScale;
        
        // Control point 2 - positioned along the second segment
        const cp2x = p1x + (x1 - p1x) * controlScale;
        const cp2y = p1y + (y1 - p1y) * controlScale;
        
        // Add to path: line to start of curve, then cubic bezier
        path += `L${p0x.toFixed(1)},${p0y.toFixed(1)} C${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p1x.toFixed(1)},${p1y.toFixed(1)} `;
      }
    }
    
    // Add the final line
    const lastX = cleanPoints[cleanPoints.length - 2];
    const lastY = cleanPoints[cleanPoints.length - 1];
    path += `L${lastX},${lastY}`;
    
    return path;
  }
  
  /**
   * Creates an SVG path string without smoothing corners
   * @param {Array} points - Array of x,y coordinates [x1,y1,x2,y2,...]
   * @param {Number} radius - Unused parameter kept for API consistency
   * @return {String} SVG path data string
   */
  createSVGPathNoSmooth(points, radius) {
    if (points.length < 4) {
      return `M${points[0]},${points[1]} L${points[points.length-2]},${points[points.length-1]}`;
    }
   
    // Remove duplicated points first
    const cleanPoints = [];
    for (let i = 0; i < points.length; i += 2) {
      if (i === 0 || 
          points[i] !== points[i-2] || 
          points[i+1] !== points[i-1]) {
        cleanPoints.push(points[i], points[i+1]);
      }
    }
    
    let path = `M${cleanPoints[0]},${cleanPoints[1]} `;
   
    // Simply connect all points with straight lines
    for (let i = 2; i < cleanPoints.length; i += 2) {
      path += `L${cleanPoints[i]},${cleanPoints[i+1]} `;
    }
    
    return path;
  }

  /**
   * Helper to remove consecutive duplicate points
   * @param {Array} points - Array of x,y coordinates [x1,y1,x2,y2,...]
   * @return {Array} Filtered array of points
   */
  _removeDuplicatePoints(points) {
    if (points.length < 4) return points;
    const filtered = [points[0], points[1]];
    for (let i = 2; i < points.length; i += 2) {
      if (points[i] !== filtered[filtered.length - 2] ||
          points[i + 1] !== filtered[filtered.length - 1]) {
        filtered.push(points[i], points[i + 1]);
      }
    }
    return filtered;
  }

  /**
   * Offsets points along the normal of the line segments, maintaining constant offset distance
   * @param {Array} points - Flat array of x,y coordinates [x1,y1,x2,y2,...]
   * @param {Number} offset - Distance to offset the points (positive for one side, negative for other)
   * @return {Array} New array of offset points
   */
  offsetPointsAlongNormal(points, offset) {
    // Remove consecutive duplicate points first
    points = this._removeDuplicatePoints(points);
    if (points.length < 4) return points;
    const n = points.length;
    const result = [];
    const normals = [];
    // Helper: normal for segment
    const calcNormal = (x1, y1, x2, y2) => {
      const dx = x2 - x1, dy = y2 - y1;
      const len = Math.sqrt(dx * dx + dy * dy);
      if (len === 0) return { x: 0, y: 0 };
      return { x: -dy / len, y: dx / len };
    };
    // Precompute normals for each segment
    for (let i = 0; i < n - 2; i += 2) {
      normals.push(calcNormal(points[i], points[i + 1], points[i + 2], points[i + 3]));
    }
    // Helper: intersection of two lines (p1+v1*t1, p2+v2*t2)
    function lineIntersection(p1, v1, p2, v2) {
      const det = v1.x * v2.y - v1.y * v2.x;
      if (Math.abs(det) < 1e-8) return null; // Parallel
      const dx = p2.x - p1.x, dy = p2.y - p1.y;
      const t = (dx * v2.y - dy * v2.x) / det;
      return { x: p1.x + v1.x * t, y: p1.y + v1.y * t };
    }
    // First point: offset by first normal
    result.push(
      points[0] + normals[0].x * offset,
      points[1] + normals[0].y * offset
    );
    // Middle points
    for (let i = 2; i < n - 2; i += 2) {
      const prev = { x: points[i - 2], y: points[i - 1] };
      const curr = { x: points[i], y: points[i + 1] };
      const n1 = normals[(i / 2) - 1];
      const n2 = normals[i / 2];
      // Offset points
      const p1 = { x: prev.x + n1.x * offset, y: prev.y + n1.y * offset };
      const p2 = { x: curr.x + n2.x * offset, y: curr.y + n2.y * offset };
      // Direction vectors
      const v1 = { x: points[i] - points[i - 2], y: points[i + 1] - points[i - 1] };
      const v2 = { x: points[i + 2] - points[i], y: points[i + 3] - points[i + 1] };
      // Normalize
      const l1 = Math.sqrt(v1.x * v1.x + v1.y * v1.y);
      const l2 = Math.sqrt(v2.x * v2.x + v2.y * v2.y);
      if (l1 === 0 || l2 === 0) {
        result.push(p2.x, p2.y);
        continue;
      }
      v1.x /= l1; v1.y /= l1;
      v2.x /= l2; v2.y /= l2;
      // Angle between segments
      const dot = v1.x * v2.x + v1.y * v2.y;
      // If angle is too obtuse, use bevel
      if (dot > 0.9) {
        result.push(p2.x, p2.y);
      } else {
        // Otherwise, use miter (intersection)
        const mit = lineIntersection(p1, v1, p2, v2);
        if (mit) {
          result.push(mit.x, mit.y);
        } else {
          // fallback: bevel
          result.push(p2.x, p2.y);
        }
      }
    }
    // Last point: offset by last normal
    const last = n - 2;
    result.push(
      points[last] + normals[normals.length - 1].x * offset,
      points[last + 1] + normals[normals.length - 1].y * offset
    );
    return result;
  }

  // Get wire color based on type
  getWireColor(color) {
    if (!color) return this.darkMode ? '#FFFFFF' : '#000000';
    
    // Updated color map for better visibility in dark mode
    const colorMap = {
      'white': this.darkMode ? '#FFFFFF' : '#F0F0F0',
      'black': this.darkMode ? '#444444' : '#000000',
      'red': '#FF0000',
      'blue': '#0066FF',
      'green': '#00FF00',
      'yellow': '#FFFF00',
      'purple': '#FF00FF',
      'orange': '#FFA500',
      'brown': '#8B4513',
      'gray': '#808080',
      'teal': '#008080',
      'power': '#FF0000',
      'com': '#444444',
      'out': '#FFFFFF'
    };
    
    return colorMap[color.toLowerCase()] || color;
  }


  
  // Resize the stage to fit the container
  resizeStage() {
    if (this.stage && this.container) {
      const containerWidth = this.container.offsetWidth || this.container.clientWidth;
      const containerHeight = this.container.offsetHeight || this.container.clientHeight;
      
      this.stage.width(containerWidth);
      this.stage.height(containerHeight);
      this.fitToContainer();
      this.stage.batchDraw();
    }
  }
  
  // Fit the diagram to the container
  fitToContainer() {
    if (!this.stage || !this.container) return;
    
    // Get container dimensions
    const containerWidth = this.container.offsetWidth;
    const containerHeight = this.container.offsetHeight;
    
    // Reset scale and position
    this.stage.scale({ x: 1, y: 1 });
    this.stage.position({ x: 0, y: 0 });
    
    // Calculate the bounds of all content across all layers
    let totalBounds = {
      x: Infinity,
      y: Infinity,
      width: 0,
      height: 0,
      right: 0,
      bottom: 0
    };
    
    // Get bounds from all layers
    this.stage.getLayers().forEach(layer => {
      const layerRect = layer.getClientRect();
      if (layerRect.width === 0 || layerRect.height === 0) return;
      
      totalBounds.x = Math.min(totalBounds.x, layerRect.x);
      totalBounds.y = Math.min(totalBounds.y, layerRect.y);
      totalBounds.right = Math.max(totalBounds.right, layerRect.x + layerRect.width);
      totalBounds.bottom = Math.max(totalBounds.bottom, layerRect.y + layerRect.height);
    });
    
    totalBounds.width = totalBounds.right - totalBounds.x;
    totalBounds.height = totalBounds.bottom - totalBounds.y;
    
    // If no layers with content, return
    if (totalBounds.width === 0 || totalBounds.height === 0) return;

    const yOffset = 30; // Offset for the top of the diagram
    
    // Calculate scale to fit
    const scaleX = containerWidth / (totalBounds.width + 100);
    const scaleY = containerHeight / (totalBounds.height + 200);
    const scale = Math.min(scaleX, scaleY, 1); // Limit to 1 to avoid enlarging
    
    // Set new scale
    this.stage.scale({ x: scale, y: scale });
    
    // Center the content
    const newX = (containerWidth - totalBounds.width * scale) / 2;
    const newY = (containerHeight - totalBounds.height * scale) / 2;
    
    this.stage.position({ 
      x: newX - totalBounds.x * scale, 
      y: newY - totalBounds.y * scale + yOffset * scale
    });
    
    this.stage.batchDraw();
  }
  
  /**
   * Fit just the layer content to the container
   * This is more precise than fitting the whole stage and better for exports
   */
  fitLayerToContainer() {
    if (!this.stage || !this.layer || !this.container) return;
    
    // Get container dimensions
    const containerWidth = this.container.offsetWidth;
    const containerHeight = this.container.offsetHeight;
    
    // Get the bounds of all content in the layer
    const layerRect = this.layer.getClientRect();
    
    // If no content or invalid dimensions, exit
    if (layerRect.width === 0 || layerRect.height === 0) return;
    
    // Reset scale to identity first to get accurate measurements
    this.stage.scale({ x: 1, y: 1 });
    this.stage.position({ x: 0, y: 0 });
    
    const padding = 40; // Padding around content
    
    // Calculate scale to fit with padding
    const scaleX = containerWidth / (layerRect.width + padding * 2);
    const scaleY = containerHeight / (layerRect.height + padding * 2);
    const scale = Math.min(scaleX, scaleY, 1); // Limit to 1 to avoid enlarging
    
    // Set new scale
    this.stage.scale({ x: scale, y: scale });
    
    // Center the content
    const newX = (containerWidth - layerRect.width * scale) / 2;
    const newY = (containerHeight - layerRect.height * scale) / 2;
    
    this.stage.position({
      x: newX - layerRect.x * scale,
      y: newY - layerRect.y * scale
    });
    
    this.stage.batchDraw();
  }
  
  // Event handlers for zoom and pan functionality
  handleWheel(e) {
    e.evt.preventDefault();
    
    const oldScale = this.stage.scaleX();
    
    const pointerPos = this.stage.getPointerPosition();
    const mousePointTo = {
      x: (pointerPos.x - this.stage.x()) / oldScale,
      y: (pointerPos.y - this.stage.y()) / oldScale
    };
    
    const newScale = e.evt.deltaY > 0 ? oldScale * 0.9 : oldScale * 1.1;
    
    this.stage.scale({ x: newScale, y: newScale });
    
    const newPos = {
      x: pointerPos.x - mousePointTo.x * newScale,
      y: pointerPos.y - mousePointTo.y * newScale
    };
    
    this.stage.position(newPos);
    this.stage.batchDraw();
  }

  handleMouseDown(e) {
    this.isDragging = true;
    this.lastPointerPosition = this.stage.getPointerPosition();
    this.stage.container().style.cursor = 'grabbing';
  }

  handleMouseUp(e) {
    this.isDragging = false;
    this.stage.container().style.cursor = 'grab';
  }

  handleMouseMove(e) {
    if (!this.isDragging) return;
    
    e.evt.preventDefault();
    const newPointerPosition = this.stage.getPointerPosition();
    const deltaX = newPointerPosition.x - this.lastPointerPosition.x;
    const deltaY = newPointerPosition.y - this.lastPointerPosition.y;
    
    this.stage.x(this.stage.x() + deltaX);
    this.stage.y(this.stage.y() + deltaY);
    this.stage.batchDraw();
    
    this.lastPointerPosition = newPointerPosition;
  }

  handleTouchStart(e) {
    if (e.evt.touches.length !== 1) return;
    
    this.isDragging = true;
    this.lastPointerPosition = this.stage.getPointerPosition();
  }

  handleTouchEnd(e) {
    this.isDragging = false;
  }

  handleTouchMove(e) {
    if (!this.isDragging) return;
    
    e.evt.preventDefault();
    const newPointerPosition = this.stage.getPointerPosition();
    const deltaX = newPointerPosition.x - this.lastPointerPosition.x;
    const deltaY = newPointerPosition.y - this.lastPointerPosition.y;
    
    this.stage.x(this.stage.x() + deltaX);
    this.stage.y(this.stage.y() + deltaY);
    this.stage.batchDraw();
    
    this.lastPointerPosition = newPointerPosition;
  }

  /**
   * Creates an additional diagram with new data and positions it below previous diagrams
   * All diagrams are added to the same layer for unified exports
   * @param {Object} newWiringData - The wiring data for the additional diagram
   * @param {number} diagramIndex - Index of the diagram (0-based)
   * @param {number} verticalGap - Optional vertical spacing between diagrams (default: 100)
   */
  createAdditionalDiagram(newWiringData, diagramIndex, verticalGap = 100) {
    if (!this.stage || !this.layer) {
      console.error('Cannot create additional diagram: stage or layer not initialized');
      return;
    }
    
    // Calculate vertical offset based on diagram heights
    let yOffset = 0;
    
    if (diagramIndex > 0) {
      // For diagrams after the first, calculate cumulative height
      const previousHeight = diagramIndex === 1 ? 
        (this.terminalPositions[0]?.y + 100) : // First diagram height estimate
        (this.baseYQueue[diagramIndex-1]); // Later diagrams
    
      // Add all previous heights plus gaps
      yOffset = previousHeight + ((diagramIndex - 1) * verticalGap);
    }
    
    // Store the original data for restoration later
    const originalTerminalPositions = [...this.terminalPositions];
    const originalDevicePositions = [...this.devicePositions];
    const originalJunctionPoints = {...this.junctionPoints};
    const originalCables = [...this.cables];
    const originalComponents = this.components ? {...this.components} : null;
    
    // Set the new data
    this.cables = newWiringData.cables || [];
    
    // Keep the same components data structure for consistent behavior
    if (newWiringData.components) {
      this.components = newWiringData.components;
    }
    
    // Use specialized initialization for the additional diagram with calculated positioning
    this.initializeAdditionalDiagramPositions(yOffset);
    
    // Save the horizontal center position of the first diagram if this is not the first diagram
    let referenceTerminalCenterX = null;
    if (diagramIndex > 0 && originalTerminalPositions.length > 0) {
      // Calculate the center of the original terminal panel
      const originalLeftmost = Math.min(...originalTerminalPositions.map(t => t.x - 40));
      const originalRightmost = Math.max(...originalTerminalPositions.map(t => t.x + 40));
      referenceTerminalCenterX = originalLeftmost + ((originalRightmost - originalLeftmost) / 2);
    }
    
    // Setup junction points
    this.setupJunctionPoints();
    
    // Adjust horizontal positioning to align with the first diagram if needed
    if (referenceTerminalCenterX !== null && this.terminalPositions.length > 0) {
      // Calculate the center of this new terminal panel
      const newLeftmost = Math.min(...this.terminalPositions.map(t => t.x - 40));
      const newRightmost = Math.max(...this.terminalPositions.map(t => t.x + 40));
      const newCenterX = newLeftmost + ((newRightmost - newLeftmost) / 2);
      
      // Calculate the offset needed to align centers
      const offsetX = referenceTerminalCenterX - newCenterX;
      
      // Apply the offset to all positions
      this.terminalPositions.forEach(terminal => {
        terminal.x += offsetX;
      });
      
      this.devicePositions.forEach(device => {
        device.x += offsetX;
      });
      
      // Update junction points as well
      Object.keys(this.junctionPoints).forEach(junctionId => {
        this.junctionPoints[junctionId].x += offsetX;
      });
    }
    
    // Draw the new diagram with aligned positions in the same layer
    this.drawDiagram();
    
    // Restore the original data without restoring the layer
    // This ensures we keep the drawn elements but can use original data for reference
    this.terminalPositions = originalTerminalPositions;
    this.devicePositions = originalDevicePositions;
    this.junctionPoints = originalJunctionPoints;
    this.cables = originalCables;
    this.components = originalComponents;
    
    // Calculate total height needed for all diagrams
    const lastBaseY = this.baseYQueue[this.baseYQueue.length - 1];
    const totalHeight = lastBaseY + 150; // Add padding below the last diagram
    
    // Ensure stage is tall enough
    this.stage.height(Math.max(this.stage.height(), totalHeight));
    
    // Adjust the view to see all diagrams
    this.fitToContainer();
    
    return this.layer; // Return the same layer as it now contains all diagrams
  }

  // Method to cleanup resources
  destroy() {
    if (this.stage) {
      this.stage.destroy();
      this.stage = null;
    }
  }

  // Method to update dark mode setting
  setDarkMode(darkMode) {
    this.darkMode = darkMode;
    if (this.layer) {
      this.layer.destroyChildren();
      this.drawDiagram();
    }
  }

  // Add this method to your WiringDiagramUtils class
  getDiagramHeight(diagramIndex) {
    if (diagramIndex >= this.baseYQueue.length) return 0;
    
    const baseY = this.baseYQueue[diagramIndex];
    const deviceY = diagramIndex === 0 ? 90 : 90 + (this.baseYQueue[diagramIndex - 1] + 100);
    
    // Calculate height from top of devices to bottom of terminals plus padding
    return (baseY + 70) - deviceY;
  }

  /**
   * Calculate dynamic spacing between terminals and devices
   * @param {Array} cables - The cable data
   * @returns {number} - The calculated padding
   */
  calculateDynamicPadding() {
    // Base padding value
    let basePadding = 220;
    
    // Calculate height of all cable paths in totality
    const cableFactor = (this.cables.length) * this.pathSpacing;

    const deviceRectHeight = 70; // Height of the device rectangle
    
    // Add padding based on the number of cable and device rectangles
    let dynamicPadding = basePadding + cableFactor + deviceRectHeight;
    
    return dynamicPadding;
  }

}