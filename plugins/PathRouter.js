// Grid cell size for path routing
const GRID_SIZE = 15;

/**
 * Simple priority queue implementation for A* algorithm
 */
class PriorityQueue {
  constructor() {
    this.elements = [];
  }
  
  enqueue(element, priority) {
    this.elements.push({ element, priority });
    this.elements.sort((a, b) => a.priority - b.priority);
  }
  
  dequeue() {
    return this.elements.shift().element;
  }
  
  isEmpty() {
    return this.elements.length === 0;
  }
  
  includes(element) {
    return this.elements.some(item => 
      item.element.x === element.x && item.element.y === element.y
    );
  }
}

/**
 * Enhanced PathRouter class to calculate non-overlapping orthogonal paths
 * with support for junction points
 */
export class PathRouter {
  constructor(config = {}) {
    
    this.occupiedPaths = []; // Tracks used path segments to avoid overlaps
    this.grid = {}; // Virtual grid for path finding
    this.startPoint = null; // Store original start point
    this.endPoint = null; // Store original end point
    this.yCenterPositions = new Set(); // Track used Y positions in the center section
    this.minYCenter = null; // Will be set during calculation

    this.gridSize = config.gridSize || GRID_SIZE;
    this.cornerRadius = config.cornerRadius || 5; // Corner radius for rounded paths
    this.centeringFactor = config.centeringFactor || 0.5; // How strongly to enforce centering (0-1)
    this.pathSpacing = config.pathSpacing || 30; // Spacing between horizontal paths
  }

  /**
   * Reset the router state
   */
  reset() {
    this.occupiedPaths = [];
    this.grid = {};
    this.startPoint = null;
    this.endPoint = null;
    this.yCenterPositions = new Set();
    this.minYCenter = null;
  }

/**
 * Calculate a path between two points while avoiding overlaps
 * @param {Object} start - Start point {x, y}
 * @param {Object} end - End point {x, y}
 * @param {Object} options - Additional routing options
 * @return {Array} - Array of points for the path
 */
calculatePath(start, end, options = {}) {
  // Store the original points
  this.startPoint = start;
  this.endPoint = end;
  
  // Initialize options with defaults
  const routingOptions = {
    isTerminalToJunction: options.isTerminalToJunction || false
  };
  
  // Special case for terminal-to-junction connections
  if (routingOptions.isTerminalToJunction) {
    // For terminals connecting to junctions, create a northward path
    // This creates a wire that goes up from terminal and then to junction
    const midX = start.x + (end.x - start.x) * 0.5;
    
    // Calculate the middle points for a smooth path
    // The terminal starts at the top, moving upward
    const midY1 = start.y - 30; // Go up from terminal
    const midY2 = end.y + 20;   // Approach junction from below
    
    return [
      start.x, start.y,
      start.x, midY1,
      midX, midY1,
      midX, midY2,
      end.x, midY2,
      end.x, end.y
    ];
  }
  
  // Use the simplified path finding algorithm
  const path = this.findSimplePath(start, end);
  
  // Mark this path as occupied
  this.markPathOccupied(path);
  
  // Apply corner radius if needed
  return this.cornerRadius > 0 
    ? this.applyCornerRadius(path) 
    : this.flattenPoints(path);
}

  /**
   * Convert screen coordinates to grid coordinates
   */
  pointToGrid(point) {
    return {
      x: Math.floor(point.x / this.gridSize),
      y: Math.floor(point.y / this.gridSize)
    };
  }

  /**
   * Convert grid coordinates back to screen coordinates
   */
  gridToPoint(gridPoint) {
    return {
      x: (gridPoint.x + 0.5) * this.gridSize, // Center of the grid cell
      y: (gridPoint.y + 0.5) * this.gridSize
    };
  }

  /**
   * Mark a path as occupied to avoid overlaps
   */
  markPathOccupied(path) {
    for (let i = 0; i < path.length - 1; i++) {
      const current = path[i];
      const next = path[i + 1];
      
      const key = `${current.x},${current.y}-${next.x},${next.y}`;
      const reverseKey = `${next.x},${next.y}-${current.x},${current.y}`;
      
      this.occupiedPaths.push(key);
      this.occupiedPaths.push(reverseKey); // Also mark the reverse direction
    }
  }

  /**
   * Check if a path segment is already occupied
   */
  isPathOccupied(from, to) {
    const key = `${from.x},${from.y}-${to.x},${to.y}`;
    return this.occupiedPaths.includes(key);
  }

  /**
   * Create a centered orthogonal path when pathfinding fails
   * This ensures the horizontal segment is at the vertical midpoint
   */
  createCenteredOrthogonalPath(start, end) {
    // Calculate the midpoint between start and end y-coordinates using centering factor
    const midY = start.y + (end.y - start.y) * this.centeringFactor;
    
    return [
      start.x, start.y,
      start.x, midY,
      end.x, midY,
      end.x, end.y
    ];
  }

  /**
   * New simplified path finding algorithm
   * 1. From junction point, go up to y-center section
   * 2. Move horizontally to x-coordinate of device
   * 3. Move up to the bottom of the device
   */
  findSimplePath(start, end) {
    // Initialize the y-center value if not already set
    if (this.minYCenter === null) {
      // Set minYCenter to be halfway between device bottom and terminal top
      // Assuming device is above terminal
      // this.minYCenter = Math.min(start.y, end.y) + 
      //   Math.abs(start.y - end.y) * this.centeringFactor;

      this.minYCenter = end.y - 50;
    }
    
    // Find a unique y-position for the horizontal segment
    let yCenterPosition = this.getUniqueYCenterPosition();
    
    // Create the path with 4 points: start, up to y-center, across to device x, down to device
    const path = [
      // Point 1: Start point (usually junction)
      { x: start.x, y: start.y },
      
      // Point 2: Go up/down to the y-center line
      { x: start.x, y: yCenterPosition },
      
      // Point 3: Move horizontally to the device's x-coordinate
      { x: end.x, y: yCenterPosition },
      
      // Point 4: Move up/down to the end point (device)
      { x: end.x, y: end.y }
    ];
    
    return path;
  }

  /**
   * Get a unique y-position for the horizontal segment to prevent overlaps
   */
  getUniqueYCenterPosition() {
    // Start from the base y-center position
    let yPos = this.minYCenter;
    
    // Find a y-position that's not already used
    while (this.yCenterPositions.has(yPos)) {
      yPos -= this.pathSpacing; // Move up by spacing amount
    }
    
    // Mark this position as used
    this.yCenterPositions.add(yPos);
    
    return yPos;
  }

  /**
   * Apply corner radius to path
   * @param {Array} path - Array of points {x, y}
   * @return {Array} - Flattened array of points [x1, y1, x2, y2, ...]
   */
  applyCornerRadius(path) {
    if (path.length < 3) {
      return this.flattenPoints(path);
    }
    
    const roundedPath = [];
    
    // Add first point
    roundedPath.push(path[0]);
    
    // Process middle points to add rounded corners
    for (let i = 1; i < path.length - 1; i++) {
      const prev = path[i - 1];
      const current = path[i];
      const next = path[i + 1];
      
      // If we have an angle, apply rounding
      if ((prev.x !== next.x) && (prev.y !== next.y)) {
        // Calculate corner approach vectors
        const cornerRadius = Math.min(
          this.cornerRadius,
          Math.abs(current.x - prev.x) / 2,
          Math.abs(current.y - next.y) / 2,
          Math.abs(current.x - next.x) / 2,
          Math.abs(current.y - prev.y) / 2
        );
        
        // First approach point
        const approach1 = {
          x: prev.x === current.x 
            ? current.x 
            : (prev.x < current.x ? current.x - cornerRadius : current.x + cornerRadius),
          y: prev.y === current.y 
            ? current.y 
            : (prev.y < current.y ? current.y - cornerRadius : current.y + cornerRadius)
        };
        
        // Second approach point
        const approach2 = {
          x: next.x === current.x 
            ? current.x 
            : (next.x < current.x ? current.x - cornerRadius : current.x + cornerRadius),
          y: next.y === current.y 
            ? current.y 
            : (next.y < current.y ? current.y - cornerRadius : current.y + cornerRadius)
        };
        
        roundedPath.push(approach1);
        roundedPath.push(approach2);
      } else {
        // No angle, just add the point
        roundedPath.push(current);
      }
    }
    
    // Add last point
    roundedPath.push(path[path.length - 1]);
    
    return this.flattenPoints(roundedPath);
  }

  /**
   * Convert array of point objects to flat array [x1, y1, x2, y2, ...]
   */
  flattenPoints(points) {
    const flat = [];
    for (const point of points) {
      flat.push(point.x, point.y);
    }
    return flat;
  }
}