/**
 * DeviceLayoutManager
 * A separate class to handle the jumbling and positioning of devices
 * in a wiring diagram.
 */
export class DeviceLayoutManager {
    constructor(wiringDiagramUtils) {
      this.wiringDiagramUtils = wiringDiagramUtils;
      this._originalDevicePositions = null;
    }
  
    /**
     * Store the original device positions for later restoration
     */
    saveOriginalPositions() {
      if (!this._originalDevicePositions && this.wiringDiagramUtils.devicePositions.length > 0) {
        this._originalDevicePositions = JSON.parse(JSON.stringify(this.wiringDiagramUtils.devicePositions));
      }
    }
  
    /**
     * Jumbles device positions based on specified options
     * @param {Object} options - Configuration options for jumbling
     * @param {boolean} options.enabled - Whether jumbling is enabled
     * @param {string} options.mode - Jumbling mode: 'random', 'reverse', 'shift', or 'optimal'
     * @param {number} options.seed - Random seed for reproducible randomization
     * @param {boolean} options.preserveGrouping - Whether to preserve devices that share terminal groups
     * @param {boolean} options.animate - Whether to animate the transition (not implemented yet)
     */
    jumbleDevicePositions(options = {}) {
      // Reference to the main wiring diagram utils
      const wiringUtils = this.wiringDiagramUtils;
      
      // Default options
      const defaults = {
        enabled: true,
        mode: 'random',
        seed: Date.now(),
        preserveGrouping: false,
        animate: false
      };
      
      const settings = { ...defaults, ...options };
      
      // If jumbling is disabled, do nothing
      if (!settings.enabled) return;
      
      // Store original positions if we need to restore them later
      this.saveOriginalPositions();
      
      // Helper function for seeded random number generation
      const seededRandom = (() => {
        let seed = settings.seed;
        return () => {
          seed = (seed * 9301 + 49297) % 233280;
          return seed / 233280;
        };
      })();
      
      // Create a copy of device positions for manipulation
      const devices = [...wiringUtils.devicePositions];
      
      // If preserving grouping, determine device groups first based on terminals
      let deviceGroups = [];
      if (settings.preserveGrouping) {
        // Map from terminal group prefix to array of device IDs
        const terminalGroupToDevices = new Map();
        
        // Go through each device's cables to find their terminal groups
        wiringUtils.cables.forEach(cable => {
          const deviceId = cable.idTag;
          
          cable.wires.forEach(wire => {
            const terminalId = wire.panelWiringId;
            const groupMatch = terminalId.match(/^(.*?)([A-Z])$/);
            
            if (groupMatch) {
              const groupPrefix = groupMatch[1];
              
              if (!terminalGroupToDevices.has(groupPrefix)) {
                terminalGroupToDevices.set(groupPrefix, []);
              }
              
              if (!terminalGroupToDevices.get(groupPrefix).includes(deviceId)) {
                terminalGroupToDevices.get(groupPrefix).push(deviceId);
              }
            }
          });
        });
        
        // Convert map to array of device ID groups
        deviceGroups = Array.from(terminalGroupToDevices.values())
          .filter(group => group.length > 1); // Only consider groups with multiple devices
      }
      
      // Apply the selected jumbling mode
      switch (settings.mode) {
        case 'random':
          // Simple Fisher-Yates shuffle with seeded random
          if (settings.preserveGrouping && deviceGroups.length > 0) {
            // First, shuffle devices within each group
            deviceGroups.forEach(group => {
              // Get positions of devices in this group
              const groupPositions = devices
                .filter(device => group.includes(device.id))
                .map(device => ({ id: device.id, x: device.x, y: device.y }));
              
              // Shuffle positions within group
              for (let i = groupPositions.length - 1; i > 0; i--) {
                const j = Math.floor(seededRandom() * (i + 1));
                // Swap positions, but keep IDs in place
                [groupPositions[i].x, groupPositions[j].x] = [groupPositions[j].x, groupPositions[i].x];
              }
              
              // Apply shuffled positions back to devices
              groupPositions.forEach(pos => {
                const device = devices.find(d => d.id === pos.id);
                if (device) {
                  device.x = pos.x;
                }
              });
            });
            
            // Then shuffle the remaining devices
            const groupedDeviceIds = deviceGroups.flat();
            const ungroupedDevices = devices.filter(d => !groupedDeviceIds.includes(d.id));
            
            for (let i = ungroupedDevices.length - 1; i > 0; i--) {
              const j = Math.floor(seededRandom() * (i + 1));
              [ungroupedDevices[i].x, ungroupedDevices[j].x] = [ungroupedDevices[j].x, ungroupedDevices[i].x];
            }
          } else {
            // Shuffle all devices randomly
            for (let i = devices.length - 1; i > 0; i--) {
              const j = Math.floor(seededRandom() * (i + 1));
              [devices[i].x, devices[j].x] = [devices[j].x, devices[i].x];
            }
          }
          break;
          
        case 'reverse':
          // Reverse the order of devices
          const xPositions = devices.map(device => device.x);
          xPositions.sort((a, b) => a - b);
          
          // If preserving groups, reverse within groups
          if (settings.preserveGrouping && deviceGroups.length > 0) {
            deviceGroups.forEach(group => {
              const groupDevices = devices.filter(device => group.includes(device.id));
              groupDevices.sort((a, b) => a.x - b.x);
              
              // Reverse positions within the sorted group
              const sortedXPositions = groupDevices.map(device => device.x);
              groupDevices.forEach((device, index) => {
                device.x = sortedXPositions[groupDevices.length - 1 - index];
              });
            });
            
            // Reverse remaining ungrouped devices
            const groupedDeviceIds = deviceGroups.flat();
            const ungroupedDevices = devices.filter(d => !groupedDeviceIds.includes(d.id));
            ungroupedDevices.sort((a, b) => a.x - b.x);
            
            const sortedXPositions = ungroupedDevices.map(device => device.x);
            ungroupedDevices.forEach((device, index) => {
              device.x = sortedXPositions[ungroupedDevices.length - 1 - index];
            });
          } else {
            // Simple reversal of all devices
            devices.sort((a, b) => a.x - b.x);
            devices.forEach((device, index) => {
              device.x = xPositions[devices.length - 1 - index];
            });
          }
          break;
          
        case 'shift':
          // Shift devices by one position
          devices.sort((a, b) => a.x - b.x);
          const firstX = devices[0].x;
          
          // If preserving groups, shift within groups
          if (settings.preserveGrouping && deviceGroups.length > 0) {
            deviceGroups.forEach(group => {
              const groupDevices = devices.filter(device => group.includes(device.id));
              groupDevices.sort((a, b) => a.x - b.x);
              
              if (groupDevices.length > 1) {
                const firstGroupX = groupDevices[0].x;
                
                // Shift positions one to the left, wrap around
                for (let i = 0; i < groupDevices.length - 1; i++) {
                  groupDevices[i].x = groupDevices[i + 1].x;
                }
                groupDevices[groupDevices.length - 1].x = firstGroupX;
              }
            });
            
            // Shift remaining ungrouped devices
            const groupedDeviceIds = deviceGroups.flat();
            const ungroupedDevices = devices.filter(d => !groupedDeviceIds.includes(d.id));
            ungroupedDevices.sort((a, b) => a.x - b.x);
            
            if (ungroupedDevices.length > 1) {
              const firstUngroupedX = ungroupedDevices[0].x;
              
              for (let i = 0; i < ungroupedDevices.length - 1; i++) {
                ungroupedDevices[i].x = ungroupedDevices[i + 1].x;
              }
              ungroupedDevices[ungroupedDevices.length - 1].x = firstUngroupedX;
            }
          } else {
            // Simple shift of all devices
            for (let i = 0; i < devices.length - 1; i++) {
              devices[i].x = devices[i + 1].x;
            }
            devices[devices.length - 1].x = firstX;
          }
          break;
          
        case 'optimal':
          // Attempt to position devices optimally based on their terminal connections
          // This repositions devices to minimize wire crossings
          
          // First, calculate ideal positions based on terminal connections
          const deviceTerminalPositions = new Map();
          
          wiringUtils.cables.forEach(cable => {
            const deviceId = cable.idTag;
            const connectedTerminals = [];
            
            cable.wires.forEach(wire => {
              const terminal = wiringUtils.terminalPositions.find(t => t.id === wire.panelWiringId);
              if (terminal) {
                connectedTerminals.push(terminal);
              }
            });
            
            if (connectedTerminals.length > 0) {
              // Calculate average X position of connected terminals
              const avgTerminalX = connectedTerminals.reduce((sum, t) => sum + t.x, 0) / connectedTerminals.length;
              deviceTerminalPositions.set(deviceId, avgTerminalX);
            }
          });
          
          // Sort devices by their ideal positions
          devices.sort((a, b) => {
            const aPos = deviceTerminalPositions.get(a.id) || a.x;
            const bPos = deviceTerminalPositions.get(b.id) || b.x;
            return aPos - bPos;
          });
          
          // Reassign x positions based on the sorted order
          const sortedXPositions = wiringUtils.devicePositions.map(d => d.x).sort((a, b) => a - b);
          devices.forEach((device, index) => {
            device.x = sortedXPositions[index];
          });
          break;
          
        default:
          console.warn(`Unknown jumbling mode: ${settings.mode}`);
          return;
      }
      
      // Update the device positions in the wiring diagram utils
      wiringUtils.devicePositions = devices;
      
      // Redraw the diagram
      this.redrawDiagram();
    }
  
    /**
     * Restores the original device positions
     */
    restoreDevicePositions() {
      if (this._originalDevicePositions) {
        this.wiringDiagramUtils.devicePositions = JSON.parse(JSON.stringify(this._originalDevicePositions));
        this.redrawDiagram();
      }
    }
  
    /**
     * Helper method to redraw the diagram after changes
     */
    redrawDiagram() {
      const wiringUtils = this.wiringDiagramUtils;
      
      if (wiringUtils.layer) {
        wiringUtils.layer.destroyChildren();
        if (wiringUtils.pathRouter) {
          wiringUtils.pathRouter.reset();
        }
        wiringUtils.drawDiagram();
      }
    }
  }