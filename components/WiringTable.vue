<template>
  <div class="table-container">

    <!-- Add/Edit Cable Form -->
    <v-expand-transition>
      <div v-if="showAddForm" class="add-cable-form mb-2">
        <v-card dark class="form-card">
          <v-card-title class="form-title mb-2 mt-n1">
            {{ editingCableIndex !== null ? 'Edit Cable' : 'Add New Cable' }}
          </v-card-title>
          <v-card-text>
            <v-form ref="cableForm">
              <v-row>
                <v-col cols="12" sm="6">
                  <v-text-field
                    v-model="newCable.id"
                    label="Cable ID"
                    dark
                    :disabled="editingCableIndex !== null"
                    :rules="[v => !!v || 'Cable ID is required']"
                    hide-details
                    dense
                  ></v-text-field>
                </v-col>
                <v-col cols="12" sm="6">
                  <v-select
                    v-model="newCable.idTag"
                    label="Component"
                    dark
                    :items="unconnectedComponents"
                    :disabled="editingCableIndex !== null"
                    item-text="display"
                    item-value="id"
                    :rules="[v => !!v || 'Component is required']"
                    hide-details
                    dense
                  >
                    <template v-slot:selection="{ item }">
                      {{ formatComponentName(item) }}
                    </template>
                    <template v-slot:item="{ item }">
                      {{ formatComponentName(item) }}
                    </template>
                  </v-select>
                </v-col>
              </v-row>
              <v-row>
                <v-col cols="12" sm="6">
                  <v-text-field
                    v-model="newCable.equipment"
                    label="Equipment Type"
                    dark
                    hide-details
                    dense
                  ></v-text-field>
                </v-col>
                <v-col cols="12" sm="6">
                  <v-text-field
                    v-model="newCable.pointName"
                    label="Point Name"
                    dark
                    :rules="[v => !!v || 'Point Name is required']"
                    hide-details
                    dense
                  ></v-text-field>
                </v-col>
              </v-row>

              <!-- Wires Section with Color Field -->
              <div class="wires-section mt-7">
                <div class="section-header ml-1 mb-2">
                  <v-row no-gutters>
                    <h3>Add Wire</h3>
                    <v-btn small color="primary" @click="addWire" icon style="margin-top:-2px" class="ml-1">
                      <v-icon>mdi-plus</v-icon>
                    </v-btn>
                  </v-row>
                </div>
                
                <v-row v-for="(wire, index) in newCable.wires" :key="index" class="wire-row">
                  <v-col cols="12" sm="3">
                    <v-select
                      v-model="wire.fieldWiring"
                      label="Field Wiring"
                      dark
                      :items="wireColors"
                    ></v-select>
                  </v-col>
                  <v-col cols="12" sm="3">
                    <v-select
                      v-model="wire.color"
                      label="Wire Color"
                      dark
                      :items="wireColors"
                    ></v-select>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <v-text-field
                      v-model="wire.panelWiringId"
                      label="Panel Wiring"
                      dark
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="2" class="d-flex align-center justify-center">
                    <v-btn class="mt-4 ml-n6" color="error" @click="removeWire(index)" icon>
                      <v-icon>mdi-delete</v-icon>
                    </v-btn>
                  </v-col>
                </v-row>
              </div>

            </v-form>
          </v-card-text>
          <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn class="mb-1" color="error" text @click="toggleAddForm">Cancel</v-btn>
            <v-btn 
              class="mb-1"
              color="success" 
              @click="saveCable"
              :disabled="!isCableFormValid"
            >
              {{ editingCableIndex !== null ? 'Update Cable' : 'Add Cable' }}
            </v-btn>
          </v-card-actions>
        </v-card>
      </div>
    </v-expand-transition>

    <!-- Existing Data Table -->
    <div class="table-wrapper">
      <v-data-table
        :headers="headers"
        :items="tableItems"
        :items-per-page="-1"
        class="field-wiring-table dark-theme"
        dense
        hide-default-footer
        :sort-by="['idTag']"
        :sort-desc="[false]"
      >
        <!-- ID Tag Cell -->
        <template v-slot:[`item.idTag`]="{ item }">
          <div class="cell-wrapper">
            <div v-if="editingItem && editingItem.cableId === item.cableId && editingField === 'idTag'" class="edit-wrapper">
              <v-text-field
                v-model="editingItem.idTag"
                dense
                dark
                class="edit-field"
                @blur="saveEdit"
                @keyup.enter="saveEdit"
                @keyup.esc="cancelEdit"
                autofocus
              ></v-text-field>
            </div>
            <div v-else @dblclick="startEdit(item, 'idTag')" class="cell-content">
              {{ item.idTag }}
            </div>
          </div>
        </template>
        
        <!-- Point Name Cell -->
        <template v-slot:[`item.pointName`]="{ item }">
          <div class="cell-wrapper">
            <div v-if="editingItem && editingItem.cableId === item.cableId && editingField === 'pointName'" class="edit-wrapper">
              <v-text-field
                v-model="editingItem.pointName"
                dense
                dark
                class="edit-field"
                @blur="saveEdit"
                @keyup.enter="saveEdit"
                @keyup.esc="cancelEdit"
                autofocus
              ></v-text-field>
            </div>
            <div v-else @dblclick="startEdit(item, 'pointName')" class="cell-content">
              <!-- {{ item.idTag }}  -->
              {{ item.pointName }}
            </div>
          </div>
        </template>
        
        <!-- Field Wiring Cell -->
        <template v-slot:[`item.fieldWiring`]="{ item }">
          <div class="cell-wrapper wiring-cell">
            <div class="wiring-display">
              <div 
                v-for="(wireColor, index) in item.fieldWiring" 
                :key="`field-${item.cableId}-${index}`"
                class="wire-color-box" 
                :class="getWireColorClass(item.fieldWiring[index], item.cableId, index)"
                @dblclick="startSingleWireEdit(item, 'fieldWiring', index)"
              >
                <div v-if="isEditingWire(item.cableId, 'fieldWiring', index)" class="single-wire-edit-wrapper">
                  <v-text-field
                    v-model="currentWireEdit.value"
                    dense
                    dark
                    hide-details
                    @blur="saveSingleWireEdit"
                    @keyup.enter="saveSingleWireEdit"
                    @keyup.esc="cancelSingleWireEdit"
                    autofocus
                  ></v-text-field>
                </div>
                <span v-else>{{ wireColor || '' }}</span>
              </div>
            </div>
          </div>
        </template>

        <!-- Panel Wiring Cell -->
        <template v-slot:[`item.panelWiring`]="{ item }">
          <div class="cell-wrapper wiring-cell">
            <div class="wiring-display">
              <div 
                v-for="(panelId, index) in item.panelWiring" 
                :key="`panel-${item.cableId}-${index}`"
                class="panel-id-box"
                @dblclick="startSingleWireEdit(item, 'panelWiring', index)"
              >
                <div v-if="isEditingWire(item.cableId, 'panelWiring', index)" class="single-wire-edit-wrapper">
                  <v-text-field
                    v-model="currentWireEdit.value"
                    dense
                    dark
                    hide-details
                    @blur="saveSingleWireEdit"
                    @keyup.enter="saveSingleWireEdit"
                    @keyup.esc="cancelSingleWireEdit"
                    autofocus
                  ></v-text-field>
                </div>
                <span v-else>{{ panelId || '' }}</span>
              </div>
            </div>
          </div>
        </template>
        
        <!-- Actions Column -->
        <template v-slot:[`item.actions`]="{ item }">
          <div class="actions-cell">
            <v-tooltip bottom>
              <template v-slot:activator="{ on, attrs }">
                <v-btn
                  v-bind="attrs"
                  v-on="on"
                  icon
                  small
                  color="primary"
                  @click="editCable(item)"
                >
                  <v-icon small>mdi-pencil</v-icon>
                </v-btn>
              </template>
              <span>Edit Cable</span>
            </v-tooltip>
            
            <v-tooltip bottom>
              <template v-slot:activator="{ on, attrs }">
                <v-btn
                  v-bind="attrs"
                  v-on="on"
                  icon
                  small
                  color="error"
                  @click="confirmDeleteCable(item)"
                >
                  <v-icon small>mdi-delete</v-icon>
                </v-btn>
              </template>
              <span>Delete Cable</span>
            </v-tooltip>
          </div>
        </template>
      </v-data-table>
    </div>
    
    <!-- Delete Confirmation Dialog -->
    <v-dialog v-model="deleteDialog" max-width="400px">
      <v-card dark>
        <v-card-title>Delete Cable</v-card-title>
        <v-card-text>
          Are you sure you want to delete the cable "{{ deleteItem ? deleteItem.idTag : '' }}"?
          This action cannot be undone.
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="error" text @click="deleteDialog = false">Cancel</v-btn>
          <v-btn @click="deleteCable">Delete</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
export default {
  props: {
    ahu3d: { 
      type: Object, 
      default: () => ({}) 
    },
    wiringData: {
      type: Object,
      default: () => ({
        cables: [],
        componentAssociations: {},
        panelAssociations: {}
      })
    },
    tableHeight: {
      type: String,
      default: '300px' // Default fixed height
    }
  },
  data() {
    return {
      headers: [
        { 
          text: 'ID Tag',
          align: 'center',
          value: 'idTag',
          class: 'header-cell',
          width: '20%'
        },
        { 
          text: 'Point Name',
          align: 'center',
          value: 'pointName',
          class: 'header-cell',
          width: '20%'
        },
        { 
          text: 'Field Wiring',
          align: 'center',
          value: 'fieldWiring',
          class: 'header-cell',
          width: '20%'
        },
        { 
          text: 'Panel Wiring',
          align: 'center',
          value: 'panelWiring',
          class: 'header-cell',
          width: '20%'
        },
        {
          text: 'Actions',
          align: 'center',
          value: 'actions',
          class: 'header-cell',
          width: '10%',
          sortable: false
        }
      ],
      
      // Editing state
      editingItem: null,
      editingField: null,
      hasUnsavedChanges: false,
      
      // Wire color options
      wireColors: ['White', 'Black', 'Red', 'Brown', 'Blue', 'Green', 'Yellow', 'Orange', 'Purple', 'Gray', 'Teal'],
      
      // Available panel wirings
      availablePanelWirings: ['I1-9B', 'I1-9A', 'I1-10A', 'I1-10B', 'I1-11A', 'I1-11B', 'I1-12A', 'I1-12B'],
      
      // Add/Edit cable form
      showAddForm: false,
      editingCableIndex: null,
      newCable: {
        id: '',
        label: 'Cable',
        equipment: 'Switch',
        idTag: '',
        pointName: '',
        markers: '',
        wires: [
          {
            id: '',
            fieldWiring: 'White',
            panelWiringId: '',
            color: 'White',
            size: '18-2'
          }
        ]
      },
      
      // Equipment types and Wire sizes
      equipmentTypes: [
        "AirFilter", "AirFlowSensor", 
        "CoolingCoil", "Damper", "Fan", "GenericSensor", "HeatingCoil", 
        "TemperatureSensor", "DwyerOutside", "FanPropeller", "FanHorizontal", 
        "HumiditySensor", "SmokeDetector"
      ],
      wireSizes: ['18-2', '18-3', '18-4', '16-2', '16-3', '16-4', '14-2', '14-3'],
      
      // Delete dialog
      deleteDialog: false,
      deleteItem: null,
      currentWireEdit: {
        cableId: null,
        field: null,
        index: null,
        value: null,
        originalValue: null
      },
    };
  },
  computed: {
    // Check if cableSystem is available through ahu3d
    cableSystem() {
      return this.ahu3d && this.ahu3d.cableSystem ? this.ahu3d.cableSystem : null;
    },
    
    tableItems() {
      // Return empty array if no cableSystem is available
      if (!this.cableSystem) return [];
      
      // Build table items from the CableSystem data
      const cables = this.cableSystem.getAllCables();
      
      return cables.map(cable => {
        // Create a base item for each cable
        const baseItem = {
          idTag: cable.idTag,
          pointName: cable.pointName,
          fieldWiring: [],
          panelWiring: [],
          cableId: cable.id
        };
        
        // Add wiring information
        if (cable.wires && cable.wires.length > 0) {
          cable.wires.forEach(wire => {
            // Add wire information to arrays
            baseItem.fieldWiring.push(wire.fieldWiring);
            baseItem.panelWiring.push(wire.panelWiringId);
          });
        }
        
        return baseItem;
      });
    },
    
    // Unconnected components for selection in add cable form
    unconnectedComponents() {
      if (!this.wiringData || !this.wiringData.components) {
        return [];
      }
      
      // Use the unconnected components list if available
      if (Array.isArray(this.wiringData.components.unconnected)) {
        return this.wiringData.components.unconnected.map(componentId => {
          return {
            id: componentId,
            display: this.formatComponentName(componentId)
          };
        });
      }
      
      // Fallback to an empty array if no unconnected components
      return [];
    },
    
    // Check if the cable form is valid
    isCableFormValid() {
      return (
        this.newCable.id.trim() !== '' &&
        this.newCable.idTag.trim() !== '' && 
        this.newCable.pointName.trim() !== '' &&
        this.newCable.wires.length > 0
      );
    }
  },
  watch: {
    // Watch for changes in the wiringData prop
    wiringData: {
      handler(newVal) {
        if (newVal && newVal.cables && this.cableSystem) {
          this.cableSystem.loadWiringData(newVal);
        }
      },
      deep: true,
      immediate: true
    },
    
    // Watch for component selection and update point name
    'newCable.idTag': function(newVal) {
      if (newVal) {
        this.updatePointNameFromComponent();
      }
    }
  },
  mounted() {
    // Check if cableSystem exists in ahu3d, otherwise wait for it
    if (this.cableSystem) {
      // Initialize with data if available
      this.initializeWithData();
    }
    
    // Listen for add cable event
    this.$nuxt.$on('addCable', this.toggleAddForm);
  },
  beforeDestroy() {
    this.$nuxt.$off('addCable', this.toggleAddForm);
  },
  methods: {
    // Initialize with wiringData
    initializeWithData() {
      if (this.wiringData && this.wiringData.cables && this.wiringData.cables.length > 0) {
        this.cableSystem.loadWiringData(this.wiringData);
      } else if (this.cableSystem.getAllCables().length === 0) {
        // Initialize with sample data if no cables exist
        this.initializeSampleData();
      }
    },
    
    // Initialize with sample data
    initializeSampleData() {
      // This would typically be loaded from an API
      const sampleData = {
        cables: [
          {
            id: "SCHP1-CS",
            label: "Current Switch Cable",
            equipment: "Switch",
            idTag: "SCHP1-CS",
            pointName: "SCHP-1 Curr. Switch",
            markers: "SCHP1-CS",
            wires: [
              {
                id: "SCHP1-CS-Wire-1",
                fieldWiring: "White",
                panelWiringId: "I1-9B",
                color: "White",
                size: "18-2"
              },
              {
                id: "SCHP1-CS-Wire-2",
                fieldWiring: "Black",
                panelWiringId: "I1-9A",
                color: "Black",
                size: "18-2"
              }
            ]
          },
          {
            id: "SCHP2-CS",
            label: "Current Switch Cable",
            equipment: "Switch",
            idTag: "SCHP2-CS",
            pointName: "SCHP-2 Curr. Switch",
            markers: "SCHP2-CS",
            wires: [
              {
                id: "SCHP2-CS-Wire-1",
                fieldWiring: "White",
                panelWiringId: "I1-10B",
                color: "White",
                size: "18-2"
              },
              {
                id: "SCHP2-CS-Wire-2",
                fieldWiring: "Black",
                panelWiringId: "I1-10A",
                color: "Black",
                size: "18-2"
              }
            ]
          }
        ]
      };
      
      // Load sample data into CableSystem
      this.cableSystem.loadWiringData(sampleData);
      
      // Emit updated data to parent
      this.emitUpdatedData();
    },
    
    // Add a new wire to the current cable form
    addWire() {
      const wireId = this.newCable.id 
        ? `${this.newCable.id}-Wire-${this.newCable.wires.length + 1}`
        : `temp-Wire-${this.newCable.wires.length + 1}`;
        
      // Get suggested color based on position in cable
      const suggestedFieldWiring = this.suggestWireColor(this.newCable.wires.length);
      const suggestedColor = suggestedFieldWiring; // Default color matches field wiring initially
      
      // Get the panel wiring ID from existing wires in this cable
      let uniquePanelWiringId = '';
      
      if (this.newCable.wires.length > 0) {
        // Get reference panel ID from the first wire in the cable 
        const referenceWire = this.newCable.wires[0];
        if (referenceWire.panelWiringId) {
          // Extract the prefix and number parts, but increment the letter
          const match = referenceWire.panelWiringId.match(/^([A-Za-z0-9-]+)(\d+)([A-Za-z])$/);
          if (match) {
            const prefix = match[1]; // e.g., "I1-"
            const number = match[2]; // e.g., "9" 
            
            // Find highest letter used in the current wires
            const letterCodes = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split('');
            const usedLetterCodes = new Set();
            
            // Check letters used in current cable
            this.newCable.wires.forEach(wire => {
              const wireMatch = wire.panelWiringId.match(/^([A-Za-z0-9-]+)(\d+)([A-Za-z])$/);
              if (wireMatch && wireMatch[2] === number) {
                usedLetterCodes.add(wireMatch[3]);
              }
            });
            
            // Find first unused letter for the same number
            for (const letter of letterCodes) {
              if (!usedLetterCodes.has(letter)) {
                uniquePanelWiringId = `${prefix}${number}${letter}`;
                break;
              }
            }
          }
        }
      }
      
      // If we couldn't determine a panel ID from existing wires, use the standard method
      if (!uniquePanelWiringId) {
        uniquePanelWiringId = this.findUniquePanelWiringId('letter');
      }
        
      this.newCable.wires.push({
        id: wireId,
        fieldWiring: suggestedFieldWiring,
        panelWiringId: uniquePanelWiringId,
        color: suggestedColor,
        size: this.newCable.wires[0]?.size || this.suggestWireSize()
      });
    },
    
    // Find a unique panel wiring ID that's not used in any cable
    findUniquePanelWiringId(incrementType = 'number') {
      if (!this.availablePanelWirings || this.availablePanelWirings.length === 0) {
        return '';
      }
      
      // Get panel wiring IDs already used in the current cable being edited
      const usedInCurrentCable = new Set(
        this.newCable.wires.map(wire => wire.panelWiringId)
      );
      
      // Get panel wiring IDs used in any existing cable
      const allUsedPanelWirings = new Set();
      
      if (this.cableSystem) {
        const allCables = this.cableSystem.getAllCables();
        allCables.forEach(cable => {
          if (cable.wires) {
            cable.wires.forEach(wire => {
              if (wire.panelWiringId) {
                allUsedPanelWirings.add(wire.panelWiringId);
              }
            });
          }
        });
      }
      
      // Extract pattern from first available panel wiring
      const firstPanel = this.availablePanelWirings[0];
      const match = firstPanel.match(/^([A-Za-z0-9-]+)(\d+)([A-Za-z])$/);
      
      if (match) {
        const prefix = match[1]; // "I1-"
        const number = parseInt(match[2], 10); // e.g., "9" from "I1-9B"
        
        // Strategy depends on increment type
        if (incrementType === 'number') {
          // Find highest number currently used
          let maxNumber = number;
          this.availablePanelWirings.forEach(panel => {
            const panelMatch = panel.match(/^([A-Za-z0-9-]+)(\d+)([A-Za-z])$/);
            if (panelMatch) {
              const panelNumber = parseInt(panelMatch[2], 10);
              maxNumber = Math.max(maxNumber, panelNumber);
            }
          });
          
          // Also check all used panel wirings from actual cables
          allUsedPanelWirings.forEach(panel => {
            const panelMatch = panel.match(/^([A-Za-z0-9-]+)(\d+)([A-Za-z])$/);
            if (panelMatch) {
              const panelNumber = parseInt(panelMatch[2], 10);
              maxNumber = Math.max(maxNumber, panelNumber);
            }
          });
          
          // Try to find an unused ID with incrementing numbers
          // Always use 'A' as the letter suffix for new cables
          for (let num = maxNumber + 1; num <= maxNumber + 20; num++) {
            const newPanel = `${prefix}${num}A`; // Always use "A" for new cables
            if (!usedInCurrentCable.has(newPanel) && !allUsedPanelWirings.has(newPanel)) {
              console.log("Found unique panel wiring ID with incremented number:", newPanel);
              return newPanel;
            }
          }
        } else { // incrementType === 'letter'
          // Find the available letter codes
          const letterCodes = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split('');
          
          // Find existing letter codes for the same number
          const usedLetterCodes = new Set();
          
          // Check available panel wirings first
          this.availablePanelWirings.forEach(panel => {
            const panelMatch = panel.match(/^([A-Za-z0-9-]+)(\d+)([A-Za-z])$/);
            if (panelMatch && panelMatch[2] === match[2]) {
              usedLetterCodes.add(panelMatch[3]);
            }
          });
          
          // Check currently used panel wirings
          allUsedPanelWirings.forEach(panel => {
            const panelMatch = panel.match(/^([A-Za-z0-9-]+)(\d+)([A-Za-z])$/);
            if (panelMatch && panelMatch[2] === match[2]) {
              usedLetterCodes.add(panelMatch[3]);
            }
          });
          
          // Find first unused letter for the same number
          for (const letter of letterCodes) {
            const newPanel = `${prefix}${number}${letter}`;
            if (!usedInCurrentCable.has(newPanel) && !allUsedPanelWirings.has(newPanel) && !usedLetterCodes.has(letter)) {
              console.log("Found unique panel wiring ID with incremented letter:", newPanel);
              return newPanel;
            }
          }
          
          // If all letters are used for this number, try the next number with 'A'
          for (let num = number + 1; num <= number + 10; num++) {
            const newPanel = `${prefix}${num}A`;
            if (!usedInCurrentCable.has(newPanel) && !allUsedPanelWirings.has(newPanel)) {
              console.log("Found unique panel wiring ID with new number and reset letter:", newPanel);
              return newPanel;
            }
          }
        }
      }
      
      // Try any available panel wiring not already used (fallback)
      for (const panel of this.availablePanelWirings) {
        if (!usedInCurrentCable.has(panel) && !allUsedPanelWirings.has(panel)) {
          return panel;
        }
      }
      
      // Last resort: generate a completely new ID with timestamp
      const timestamp = new Date().getTime().toString().slice(-3);
      return `I1-${timestamp}A`;
    },
    
    // Remove a wire from the current cable form
    removeWire(index) {
      if (this.newCable.wires.length > 1) {
        this.newCable.wires.splice(index, 1);
      }
    },
    
    // Toggle add/edit cable form
    toggleAddForm() {
      this.showAddForm = !this.showAddForm;
      
      if (this.showAddForm && this.editingCableIndex === null) {
        // Only pre-populate when adding a new cable (not editing)
        this.prepopulateCableForm();
      } else if (!this.showAddForm) {
        // Reset form when closing
        this.resetCableForm();
      }
    },
    
    // Pre-populate the cable form with suggested values
    prepopulateCableForm() {
      if (!this.cableSystem) return;
      
      // Generate a unique cable ID based on existing cables
      const cablePrefix = "CABLE-";
      const existingIds = this.cableSystem.getAllCables().map(cable => cable.id);
      let uniqueIndex = 1;
      
      // Find the next available index
      while (existingIds.includes(`${cablePrefix}${uniqueIndex}`)) {
        uniqueIndex++;
      }
      
      // Generate a timestamp-based unique ID as an alternative
      const timestamp = new Date().getTime().toString().slice(-6);
      
      // Select the first available component as default, if any are available
      const defaultComponentId = this.unconnectedComponents.length > 0 
        ? this.unconnectedComponents[0].id 
        : `TAG-${timestamp}`;
      
      // Initialize a new cable object first to be able to use findUniquePanelWiringId
      this.newCable = {
        id: `${cablePrefix}${uniqueIndex}`,
        label: `Cable ${uniqueIndex}`,
        equipment: this.suggestEquipmentType(),
        idTag: defaultComponentId,
        pointName: `Point ${uniqueIndex}`,
        markers: `${cablePrefix}${uniqueIndex}`,
        wires: []
      };
      
      // Now add the first wire with a unique panel wiring ID
      const wireId = `${cablePrefix}${uniqueIndex}-Wire-1`;
      const fieldWiring = this.suggestWireColor(0);
      
      // Use findUniquePanelWiringId to get a unique panel wiring ID
      // Use 'number' for the incrementType to increment the number for a new cable
      const panelWiringId = this.findUniquePanelWiringId('number');
      
      this.newCable.wires.push({
        id: wireId,
        fieldWiring: fieldWiring,
        panelWiringId: panelWiringId,
        color: fieldWiring,
        size: this.suggestWireSize()
      });

      // Update the point name based on the selected component
      this.$nextTick(() => {
        this.updatePointNameFromComponent();
      });
    },
    
    // Save the cable (add new or update existing)
    saveCable() {
      if (!this.isCableFormValid || !this.cableSystem) return;
      
      // Set markers to match ID if empty
      if (!this.newCable.markers) {
        this.newCable.markers = this.newCable.id;
      }
      
      // Update wire IDs if needed
      this.newCable.wires.forEach((wire, index) => {
        wire.id = `${this.newCable.id}-Wire-${index + 1}`;
        // If color is empty, then use fieldWiring as fallback
        if (!wire.color) {
          wire.color = wire.fieldWiring;
        }
      });
      
      if (this.editingCableIndex !== null) {
        // Update existing cable using CableSystem
        this.cableSystem.updateCable(this.newCable.id, {
          label: this.newCable.label,
          equipment: this.newCable.equipment,
          idTag: this.newCable.idTag,
          pointName: this.newCable.pointName,
          markers: this.newCable.markers
        });
        
        // Update each wire or add new ones
        const existingCable = this.cableSystem.getCable(this.newCable.id);
        const existingWireIds = existingCable.wires.map(wire => wire.id);
        
        // For each wire in the form
        this.newCable.wires.forEach(wireData => {
          if (existingWireIds.includes(wireData.id)) {
            // Update existing wire
            this.cableSystem.updateWire(this.newCable.id, wireData.id, wireData);
          } else {
            // Add new wire
            this.cableSystem.addWireToCable(this.newCable.id, wireData);
          }
        });
        
        // Remove wires that are no longer in the form
        const newWireIds = this.newCable.wires.map(wire => wire.id);
        existingWireIds.forEach(wireId => {
          if (!newWireIds.includes(wireId)) {
            this.cableSystem.removeWireFromCable(this.newCable.id, wireId);
          }
        });
      } else {
        // Create a new cable using CableSystem
        this.cableSystem.createCable(this.newCable);
      }
      
      // Mark changes
      this.hasUnsavedChanges = true;
      
      // Emit updated data to parent
      this.emitUpdatedData();
      
      // Reset and close form
      this.resetCableForm();
      this.showAddForm = false;
    },
    
    // Edit an existing cable
    editCable(item) {
      if (!this.cableSystem) return;
      
      const cable = this.cableSystem.getCable(item.cableId);
      
      if (cable) {
        // Find the index in the cables array
        const cableIndex = this.cableSystem.getAllCables().findIndex(c => c.id === cable.id);
        
        // Clone the cable for editing (convert to plain object)
        this.newCable = JSON.parse(JSON.stringify(cable.toObject()));
        this.editingCableIndex = cableIndex;
        
        // Show the form
        this.showAddForm = true;
      }
    },
    
    // Confirm deletion of a cable
    confirmDeleteCable(item) {
      this.deleteItem = item;
      this.deleteDialog = true;
    },
    
    // Delete a cable
    deleteCable() {
      if (this.deleteItem && this.cableSystem) {
        const cableId = this.deleteItem.cableId;
        
        // Store a copy of the wiring data before deletion
        const beforeCount = this.cableSystem.getAllCables().length;
        
        // Use CableSystem to remove the cable
        const wasRemoved = this.cableSystem.removeCable(cableId);
        
        // Verify the cable was removed
        const afterCount = this.cableSystem.getAllCables().length;
        
        if (wasRemoved && beforeCount > afterCount) {
          // Mark changes
          this.hasUnsavedChanges = true;
          
          // Ensure the UI updates before emitting 
          this.$nextTick(() => {
            // Get fresh data after deletion is complete
            const updatedData = this.cableSystem.getWiringDataObject();
            
            // Emit to parent via prop update
            this.$emit('update:wiringData', updatedData);
            
            // Global emit to notify all components about the change
            this.$nuxt.$emit("wiringDataChanged", updatedData);
          });
        } else {
          console.warn(`Cable removal issue - was removed: ${wasRemoved}, before: ${beforeCount}, after: ${afterCount}`);
        }
      }
      
      // Close dialog
      this.deleteDialog = false;
      this.deleteItem = null;
    },

    // Improved method for direct interaction with CableSystem
    modifyCableSystem(operation, data = {}) {
      if (!this.cableSystem) return false;
      
      let success = false;
      let result = null;
      
      // Perform the requested operation
      switch (operation) {
        case 'add-cable':
          result = this.cableSystem.createCable(data.cable);
          success = !!result;
          break;
          
        case 'update-cable':
          result = this.cableSystem.updateCable(data.cableId, data.updates);
          success = !!result;
          break;
          
        case 'delete-cable':
          success = this.cableSystem.removeCable(data.cableId);
          break;
          
        case 'add-wire':
          result = this.cableSystem.addWireToCable(data.cableId, data.wire);
          success = !!result;
          break;
          
        case 'update-wire':
          result = this.cableSystem.updateWire(data.cableId, data.wireId, data.updates);
          success = !!result;
          break;
          
        case 'delete-wire':
          success = this.cableSystem.removeWireFromCable(data.cableId, data.wireId);
          break;
      }
      
      // If operation was successful, emit the updated data
      if (success) {
        this.hasUnsavedChanges = true;
        
        // Let Vue update the UI before emitting
        this.$nextTick(() => {
          this.emitUpdatedData();
        });
      }
      
      return success;
    },
    
    // Handle inline editing of a single field
    startEdit(item, field) {
      // Make a deep copy of the item to edit
      this.editingItem = JSON.parse(JSON.stringify(item));
      this.editingField = field;
    },
    
    // Save inline edits
    saveEdit() {
      if (!this.editingItem || !this.cableSystem) return;
      
      const cable = this.cableSystem.getCable(this.editingItem.cableId);
      
      if (cable) {
        // If editing idTag or pointName, update the cable properties
        if (this.editingField === 'idTag' || this.editingField === 'pointName') {
          this.cableSystem.updateCable(this.editingItem.cableId, {
            [this.editingField]: this.editingItem[this.editingField]
          });
        }
        
        // Mark changes
        this.hasUnsavedChanges = true;
        
        // Emit updated data to parent
        this.emitUpdatedData();
      }
      
      // Clear editing state
      this.editingItem = null;
      this.editingField = null;
    },
    
    // Cancel inline editing
    cancelEdit() {
      this.editingItem = null;
      this.editingField = null;
    },
    
    // Start editing a single wire
    startSingleWireEdit(item, field, index) {
      if (!this.cableSystem) return;
      
      // Cancel any existing edit
      if (this.editingItem || this.currentWireEdit.cableId) {
        this.cancelEdit();
        this.cancelSingleWireEdit();
      }
      
      // Get the actual wire value from the CableSystem
      const cable = this.cableSystem.getCable(item.cableId);
      let value = '';
      
      if (cable && cable.wires[index]) {
        if (field === 'fieldWiring') {
          value = cable.wires[index].fieldWiring;
        } else if (field === 'panelWiring') {
          value = cable.wires[index].panelWiringId;
        }
      }
      
      // Set current wire edit details
      this.currentWireEdit = {
        cableId: item.cableId,
        field: field,
        index: index,
        value: value,
        originalValue: value
      };
    },
    
    // Save single wire edit
    saveSingleWireEdit() {
      if (!this.currentWireEdit.cableId || !this.cableSystem) return;
      
      const cable = this.cableSystem.getCable(this.currentWireEdit.cableId);
      
      if (cable && cable.wires[this.currentWireEdit.index]) {
        const wireId = cable.wires[this.currentWireEdit.index].id;
        
        // Create update object
        const wireUpdate = {};
        
        if (this.currentWireEdit.field === 'fieldWiring') {
          // Update fieldWiring property
          wireUpdate.fieldWiring = this.currentWireEdit.value;
          // Also update color for visual consistency if they were the same before
          if (cable.wires[this.currentWireEdit.index].fieldWiring === 
              cable.wires[this.currentWireEdit.index].color) {
            wireUpdate.color = this.currentWireEdit.value;
          }
        } else if (this.currentWireEdit.field === 'panelWiring') {
          // Update panelWiringId property
          wireUpdate.panelWiringId = this.currentWireEdit.value;
        }
        
        // Update the wire using CableSystem
        this.cableSystem.updateWire(this.currentWireEdit.cableId, wireId, wireUpdate);
        
        // Mark changes
        this.hasUnsavedChanges = true;
        
        // Emit updated data to parent
        this.emitUpdatedData();
      }
      
      // Clear edit state
      this.cancelSingleWireEdit();
    },
    
    // Cancel single wire edit
    cancelSingleWireEdit() {
      this.currentWireEdit = {
        cableId: null,
        field: null,
        index: null,
        value: null,
        originalValue: null
      };
    },
    
    // Check if currently editing a wire
    isEditingWire(cableId, field, index) {
      return this.currentWireEdit.cableId === cableId && 
            this.currentWireEdit.field === field && 
            this.currentWireEdit.index === index;
    },
    
    // Get wire color class
    getWireColorClass(fieldWiring, cableId, index) {
      if (!this.cableSystem) return '';
      
      // First check if we can find the actual wire color by looking up the cable
      if (cableId) {
        const cable = this.cableSystem.getCable(cableId);
        if (cable && cable.wires && cable.wires[index] && cable.wires[index].color) {
          // Use the actual wire color from the wires array
          return this.getColorClass(cable.wires[index].color);
        }
      }
      
      // Fallback to using the fieldWiring if we can't find the actual color
      return this.getColorClass(fieldWiring);
    },
    
    // Helper method to get the CSS class for a color
    getColorClass(color) {
      if (!color) return '';
      const colorMap = {
        'White': 'white-bg',
        'Black': 'black-bg',
        'Red': 'red-bg',
        'Brown': 'brown-bg',
        'Blue': 'blue-bg',
        'Green': 'green-bg',
        'Yellow': 'yellow-bg',
        'Orange': 'orange-bg',
        'Purple': 'purple-bg',
        'Gray': 'gray-bg'
      };
      return colorMap[color] || '';
    },
    
    // Suggest equipment type based on distribution
    suggestEquipmentType() {
      if (!this.cableSystem) return 'Switch';
      
      const allCables = this.cableSystem.getAllCables();
      if (allCables.length === 0) return 'Switch';
      
      // Count equipment types
      const equipmentCounts = {};
      this.equipmentTypes.forEach(type => {
        equipmentCounts[type] = 0;
      });
      
      // Count existing equipment
      allCables.forEach(cable => {
        if (cable.equipment && equipmentCounts[cable.equipment] !== undefined) {
          equipmentCounts[cable.equipment]++;
        }
      });
      
      // Find least used equipment type for better distribution
      let leastUsedType = this.equipmentTypes[0];
      let minCount = Infinity;
      
      for (const [type, count] of Object.entries(equipmentCounts)) {
        if (count < minCount) {
          minCount = count;
          leastUsedType = type;
        }
      }
      
      return leastUsedType;
    },
    
    // Suggest wire color based on index
    suggestWireColor(index) {
      // Common color patterns for multi-wire cables
      const commonPatterns = [
        ['White', 'Black', 'Red'], // 3-wire standard
        ['White', 'Black'], // 2-wire standard
        ['White', 'Black', 'Red', 'Green'], // 4-wire standard
        ['Red', 'Black', 'White', 'Green', 'Orange'] // 5-wire
      ];
      
      // Pick a pattern based on index to maintain consistency
      const patternIndex = this.cableSystem ? 
        this.cableSystem.getAllCables().length % commonPatterns.length : 0;
      const selectedPattern = commonPatterns[patternIndex];
      
      // Return appropriate color from pattern or default to a common color
      return index < selectedPattern.length ? 
        selectedPattern[index] : this.wireColors[index % this.wireColors.length];
    },
    
    // Suggest panel wiring based on usage
    suggestPanelWiring() {
      if (!this.availablePanelWirings || this.availablePanelWirings.length === 0) {
        return ''; // No panels available
      }
      
      if (!this.cableSystem) return this.availablePanelWirings[0];
      
      // Count usage of each panel wiring
      const panelUsageCounts = {};
      this.availablePanelWirings.forEach(panel => {
        // Initialize count to 0
        panelUsageCounts[panel] = 0;
      });
      
      // Count existing panel associations using CableSystem
      this.availablePanelWirings.forEach(panel => {
        const cablesForPanel = this.cableSystem.getCablesByPanel(panel);
        panelUsageCounts[panel] = cablesForPanel.length;
      });
      
      // Find least used panel for better distribution
      let leastUsedPanel = this.availablePanelWirings[0];
      let minUsage = Infinity;
      
      for (const [panel, count] of Object.entries(panelUsageCounts)) {
        if (count < minUsage) {
          minUsage = count;
          leastUsedPanel = panel;
        }
      }
      
      return leastUsedPanel;
    },
    
    // Suggest wire size based on equipment type
    suggestWireSize() {
      // Map of equipment types to recommended wire sizes
      const wireSizeMap = {
        'Fan': '16-3',       // Fans often need 3-wire with ground
        'Switch': '18-2',    // Switches typically use 2-wire
        'Sensor': '18-2',    // Most sensors use 2-wire
        'Thermometer': '18-3', // Thermometers often need 3-wire
        'Pressure': '18-2',  // Pressure sensors typically 2-wire
        'FlowMeter': '18-3', // Flow meters may need 3-wire
        'Humidity': '18-2'   // Humidity sensors typically 2-wire
      };
      
      // Return wire size based on selected equipment or default
      return wireSizeMap[this.newCable.equipment] || '18-2';
    },
    
    // Emit updated data to parent component and notify all components
    emitUpdatedData() {
      if (!this.cableSystem) return;
      
      // Get the current wiring data object
      const updatedData = this.cableSystem.getWiringDataObject();
      
      // Update the components mapping based on current cables
      if (!updatedData.components) {
        updatedData.components = {
          all: [],
          connected: [],
          unconnected: []
        };
      }
      
      // Get all connected components from cables
      const connectedComponents = [];
      this.cableSystem.getAllCables().forEach(cable => {
        if (cable.idTag && !connectedComponents.includes(cable.idTag)) {
          connectedComponents.push(cable.idTag);
        }
      });
      
      // Ensure the "all" list includes both connected and unconnected components
      const allComponents = [...new Set([
        ...connectedComponents,
        ...(updatedData.components.all || [])
      ])];
      
      // Calculate the unconnected components list
      const unconnectedComponents = allComponents.filter(component => 
        !connectedComponents.includes(component)
      );
      
      // Update the components in the wiring data
      updatedData.components = {
        all: allComponents,
        connected: connectedComponents,
        unconnected: unconnectedComponents
      };
      
      // Ensure reactive changes are detected with a deep copy
      const finalData = JSON.parse(JSON.stringify(updatedData));
      
      // Emit to parent via prop update
      this.$emit('update:wiringData', finalData);
      
      // Global emit to notify all components about the change
      this.$nuxt.$emit("wiringDataChanged", finalData);
    },
    
    // Format component name for display
    formatComponentName(componentId) {
      if (!componentId) return '';
      
      // If componentId is an object (from the items array)
      if (typeof componentId === 'object' && componentId.id) {
        componentId = componentId.id;
      }
      
      // Extract component name from ID pattern like "r:novo.graphics::FanHorizontal-0"
      if (typeof componentId === 'string') {
        if (componentId.includes('::')) {
          return componentId.split('::')[1];
        }
      }
      
      return String(componentId);
    },
    
    // Helper to format camel case strings
    formatCamelCase(str) {
      if (!str) return '';
      return str
        // Insert space before capital letters
        .replace(/([A-Z])/g, ' $1')
        // Replace first character with uppercase
        .replace(/^./, function(str) { return str.toUpperCase(); })
        .trim();
    },
    
    // Update point name based on selected component
    updatePointNameFromComponent() {
      if (!this.newCable.idTag) return;
      
      // Generate a point name based on the selected component
      const formattedName = this.formatComponentName(this.newCable.idTag);
      if (formattedName) {
        this.newCable.pointName = `${formattedName} Point`;
        
        // Also update the equipment type based on component name
        if (this.newCable.idTag.includes('::')) {
          const parts = this.newCable.idTag.split('::');
          if (parts.length > 1) {
            const nameWithIndex = parts[1];
            const dashIndex = nameWithIndex.lastIndexOf('-');
            if (dashIndex > 0) {
              const componentType = nameWithIndex.substring(0, dashIndex);
              this.newCable.equipment = componentType;
            }
          }
        }
      }
    },

    // Reset the cable form to default values
    resetCableForm() {
      this.newCable = {
        id: '',
        label: 'Cable',
        equipment: 'Switch',
        idTag: '',
        pointName: '',
        markers: '',
        wires: [
          {
            id: '',
            fieldWiring: 'White',
            panelWiringId: '',
            color: 'White',
            size: '18-2'
          }
        ]
      };
      this.editingCableIndex = null;
    },
  }
};
</script>

<style lang="scss">
  .v-data-table > .v-data-table__wrapper > table > tbody > tr > td {
    padding:0px;
  }
</style>

<style scoped lang="scss">
// Dark theme color variables
$dark-bg: #1E1E1E;
$dark-primary: #333333;
$dark-secondary: #222222;
$dark-accent: #444444;
$dark-border: #555555;
$text-light: #EEEEEE;
$text-dimmed: #BBBBBB;
$highlight: #7289DA; // Discord-like blue
$tag-color: #FF5555; // Bright red for tags

.table-container {
  width: 100%;
  height: 100%;
  position: relative;
}

.dark-theme {
  color: $text-light;
  
  &.field-wiring-table {
    background-color: $dark-bg;
    border-collapse: collapse;
    width: 100%;    
    
    ::v-deep .v-data-table__wrapper {
      background-color: $dark-bg;
      overflow-y: auto;
    }
    
    ::v-deep .v-data-table > .v-data-table__wrapper > table > tbody > tr:hover:not(.v-data-table__expanded__content):not(.v-data-table__empty-wrapper) {
      background-color: rgba(255, 255, 255, 0.05) !important;
    }
    
    ::v-deep .v-data-table > .v-data-table__wrapper > table > tbody > tr > td {
      color: $text-light !important;
      border-bottom-color: $dark-border !important;
    }
    
    ::v-deep .v-data-table > .v-data-table__wrapper > table > thead > tr > th {
      color: $text-light !important;
      background-color: $dark-primary !important;
      border-bottom-color: $dark-border !important;
      position: sticky;
      top: 0;
      z-index: 1;
    }


    ::v-deep .v-data-table__wrapper::-webkit-scrollbar {
      width: 8px;
      height: 8px;
    }

    ::v-deep .v-data-table__wrapper::-webkit-scrollbar-track {
      background: $dark-secondary;
      border-radius: 4px;
    }

    ::v-deep .v-data-table__wrapper::-webkit-scrollbar-thumb {
      background: $dark-accent;
      border-radius: 4px;
    }

    ::v-deep .v-data-table__wrapper::-webkit-scrollbar-thumb:hover {
      background: $highlight;
    }
  }

  .table-wrapper {
    max-width: 800px; /* Or whatever maximum width you want */
    margin: 0 auto; /* Center the table if desired */
    overflow-x: auto; /* Add horizontal scrollbar if needed */
  }
  
  .header-cell {
    font-weight: bold;
    color: $text-light;
  }
  
  .cell-wrapper {
    width: 100%;
    position: relative;
  }
  
  .edit-wrapper {
    width: 100%;
    padding: 0;
  }
  
  .cell-content {
    padding: 4px 8px;
    min-height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    
    &:hover {
      background-color: rgba(255, 255, 255, 0.05);
    }
  }
  
  .edit-field {
    padding: 0 !important;
    margin: 0 !important;
    width: 100% !important;
    max-width: none !important;
    
    ::v-deep input {
      color: white !important;
      width: 100% !important;
      text-align: center !important;
    }
    
    ::v-deep .v-select__selections {
      width: 100% !important;
      text-align: center !important;
    }
    
    ::v-deep .v-input__slot {
      margin-bottom: 0 !important;
      min-height: 28px !important;
      padding: 0 2px !important;
    }
    
    ::v-deep .v-text-field__details {
      display: none;
    }
    
    // Maintain parent container width
    ::v-deep .v-input__control {
      width: 100% !important;
    }
    
    // Fix select dropdown width
    ::v-deep .v-menu__content {
      width: auto !important;
      min-width: 100% !important;
    }
  }
  
  .wire-color-box {
    padding: 0px 8px;
    margin: 0 auto;
    text-align: center;
    border-radius: 2px;
    width: 80%;
    min-height: 22px;
    line-height: 20px;
    font-size: 11px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    
    &:hover {
      opacity: 0.9;
      box-shadow: 0 0 3px rgba(255, 255, 255, 0.3);
    }
  }
  
  // New styles for combined wiring display
  .wiring-display {
    display: flex;
    flex-direction: column;
    gap: 4px;
    width: 100%;
    padding: 4px;
  }

  .wiring-cell {
    min-height: 60px; // Adjusts height to accommodate multiple wires
  }

  .panel-id-box {
    padding: 0px 8px;
    margin: 0 auto;
    text-align: center;
    background-color: #2c2c2c;
    border: 1px solid #555;
    border-radius: 2px;
    width: 80%;
    min-height: 20px;
    line-height: 20px;
    font-size: 11px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .white-bg {
    background-color: #EEEEEE;
    color: #000000;
    border: 1px solid #999;
  }
  
  .black-bg {
    background-color: #000000;
    color: #FFFFFF;
    border: 1px solid #333;
  }
  
  .red-bg {
    background-color: #cf4040;
    color: white;
    border: 1px solid #a71c1c;
  }
  
  .brown-bg {
    background-color: #8c5a38;
    color: white;
    border: 1px solid #6e4016;
  }
  
  .blue-bg {
    background-color: #3b3bd6;
    color: white;
    border: 1px solid #2323a5;
  }
  
  .green-bg {
    background-color: #3fd63b;
    color: black;
    border: 1px solid #23a523;
  }
  
  .yellow-bg {
    background-color: #d6d63b;
    color: black;
    border: 1px solid #a5a523;
  }
  
  .orange-bg {
    background-color: #d68a3b;
    color: black;
    border: 1px solid #a56623;
  }
  
  .purple-bg {
    background-color: #9a3bd6;
    color: white;
    border: 1px solid #7023a5;
  }
  
  .gray-bg {
    background-color: #808080;
    color: white;
    border: 1px solid #606060;
  }
  
  // Additional colors for special wire types
  .power-bg {
    background-color: #cf4040; // Red for power
    color: white;
    border: 1px solid #a71c1c;
  }
  
  .com-bg {
    background-color: #000000; // Black for common
    color: white;
    border: 1px solid #333;
  }
  
  .out-bg {
    background-color: #EEEEEE; // White for output
    color: #000000;
    border: 1px solid #999;
  }
}

.wire-color-box, .panel-id-box {
  padding: 4px 8px;
  margin: 2px auto;
  text-align: center;
  border-radius: 2px;
  width: 80%;
  min-height: 28px;
  line-height: 20px;
  font-size: 11px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.wire-color-box:hover, .panel-id-box:hover {
  opacity: 0.9;
  box-shadow: 0 0 3px rgba(255, 255, 255, 0.3);
}

.single-wire-edit-wrapper {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 10;
  width: 100%;
  height: 100%;
}

.single-wire-edit-wrapper .v-text-field {
  height: 100%;
}

.single-wire-edit-wrapper .v-input__slot {
  min-height: 20px !important;
  margin-bottom: 0 !important;
}

.single-wire-edit-wrapper input {
  text-align: center !important;
  font-size: 11px !important;
  padding: 0 4px !important;
}

.single-wire-edit-wrapper .v-text-field__details {
  display: none;
}

/* Make wiring cells taller to accommodate multiple wires */
.wiring-cell {
  padding: 2px 0;
}

/* Override Vuetify's default text field styles to fit in the small space */
.single-wire-edit-wrapper ::v-deep .v-input__control {
  min-height: 16px !important;
  font-size: 11px;
  background:#000a;
  padding: 0;
  margin-top:-8px;
  margin-left:0px;
}

.single-wire-edit-wrapper ::v-deep .v-input__slot {
  padding: 0 !important;
}
</style>