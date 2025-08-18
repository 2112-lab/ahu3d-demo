<template>
  <div>
    <div 
      class="pb-2" 
      style="z-index:50; position:absolute; right:690px; display:flex; flex-direction:column; align-items:flex-end;"
      :style="`bottom: ${toolbarHeight - 132}px`"
    >
      <v-row no-gutters justify="end">
        <v-btn 
          small 
          outlined 
          class="mb-2 mr-2" 
          @click="setMode('addDots')" 
          :style="mode === 'addDots' ? 'border:2px solid white; background:#fff3' : ''"
        >
          Add Dots
        </v-btn>
        <v-btn 
          small 
          outlined 
          class="mb-2" 
          @click="setMode('addDucts')" 
          :style="mode === 'addDucts' ? 'border:2px solid white; background:#fff3' : ''"
        >
          Add Edge
        </v-btn>
      </v-row>
      <v-row no-gutters justify="end" class="mb-2">
        <!-- Hidden file input -->
        <input
          ref="fileInput"
          type="file"
          accept=".json"
          style="display: none"
          @change="onFileSelected"
        />
        <!-- Vuetify button to trigger file upload -->
        <v-btn class="mr-2" small outlined @click="triggerFileUpload">
          Import JSON
        </v-btn>        
        <v-btn small outlined @click="exportJson">
          Export JSON
        </v-btn>
      </v-row>      <v-row no-gutters justify="end">
        <v-btn small outlined @click="$emit('reset-scene')" class="mr-2">
          Reset
        </v-btn>
        <v-checkbox
          :input-value="isAutoLoad"
          @change="$emit('update:is-auto-load', $event)"
          label="Auto Load"
          dense
          style="width:112px"
          class="mt-0"
        />
      </v-row>
    </div>

    <v-row no-gutters class="pr-2" style="width:calc(100vw - 695px); height:190px; overflow-y: scroll;">
      <v-col class="mb-5">
        <h3>
          Joint Options
        </h3>
        <v-radio-group
          class="mt-0"
          :value="jointStyle" 
          @change="$emit('update:joint-style', $event)"
          row
          dense
          :disabled="!xetoJsonData" 
          style="height:10px"
          label="Style:"
        >
          <v-radio
            label="orthogonal"
            value="orthogonal"
          ></v-radio>
          <v-radio
            label="diagonal"
            value="diagonal"
          ></v-radio>
          <v-radio
            label="arc"
            value="arc"
          ></v-radio>
        </v-radio-group>
        <v-radio-group 
          :value="jointDirection" 
          @change="$emit('update:joint-direction', $event)"
          row
          dense
          :disabled="!xetoJsonData" 
          style="height:15px"
          label="Direction:"
        >
          <v-radio
            label="inwards"
            value="inwards"
          ></v-radio>
          <v-radio
            label="outwards"
            value="outwards"
          ></v-radio>
        </v-radio-group>
        <v-radio-group 
          :value="jointContext" 
          @change="$emit('update:joint-context', $event)"
          row
          dense
          :disabled="!xetoJsonData" 
          style="height:15px"
          label="Context:"
        >
          <v-radio
            label="global"
            value="global"
          ></v-radio>
          <v-radio
            label="adjacent"
            value="adjacent"
          ></v-radio>
        </v-radio-group>
        <v-radio-group 
          :value="jointYStyle" 
          @change="$emit('update:joint-y-style', $event)"
          row
          dense
          :disabled="!xetoJsonData" 
          style="height:15px"
          label="yStyle:"
        >
          <v-radio
            label="orthogonal"
            value="orthogonal"
          ></v-radio>
          <v-radio
            label="diagonal"
            value="diagonal"
          ></v-radio>
        </v-radio-group>
        <v-radio-group 
          :value="jointYDirection" 
          @change="$emit('update:joint-y-direction', $event)"
          row
          dense
          :disabled="!xetoJsonData" 
          style="height:15px"
          label="yDirection:"
        >
          <v-radio
            label="inwards"
            value="inwards"
          ></v-radio>
          <v-radio
            label="outwards"
            value="outwards"
          ></v-radio>
        </v-radio-group>
      </v-col>
      <v-col>
        <h3>
          Duct Options
        </h3>
        <v-radio-group
          class="mt-0"
          :value="ductFlowDirection" 
          @change="$emit('update:duct-flow-direction', $event)"
          row
          dense
          :disabled="activeDuctBlock == null" 
          style="height:15px"
          label="Flow:"
        >
          <v-radio
            label="startToEnd"
            value="startToEnd"
          ></v-radio>
          <v-radio
            label="endToStart"
            value="endToStart"
          ></v-radio>
        </v-radio-group>
        <v-radio-group 
          :value="ductSize" 
          @change="$emit('update:duct-size', $event)"
          row
          dense
          :disabled="activeDuctBlock == null" 
          style="height:15px"
          label="Size:"
        >
          <v-radio
            label="small"
            value="small"
          ></v-radio>
          <v-radio
            label="medium"
            value="medium"
          ></v-radio>
          <v-radio
            label="large"
            value="large"
          ></v-radio>
        </v-radio-group>
        <v-radio-group 
          :value="ductEnds" 
          @change="$emit('update:duct-ends', $event)"
          row
          dense
          :disabled="activeDuctBlock == null" 
          style="height:15px"
          label="Duct Ends:"
        >
          <v-radio
            label="insert"
            value="insert"
          ></v-radio>
          <v-radio
            label="cap"
            value="cap"
          ></v-radio>
          <v-radio
            label="none"
            value="none"
          ></v-radio>
        </v-radio-group>
      </v-col>
      <v-col>
      </v-col>
    </v-row>
  </div>
</template>

<script>
export default {
  name: 'XetoPanel',
  props: {
    mode: {
      type: String,
      default: 'none'
    },
    toolbarHeight: {
      type: Number,
      required: true
    },
    isAutoLoad: {
      type: Boolean,
      default: true
    },
    xetoJsonData: {
      type: [String, Object],
      default: null
    },
    jointStyle: {
      type: String,
      default: 'orthogonal'
    },
    jointDirection: {
      type: String,
      default: 'inwards'
    },
    jointContext: {
      type: String,
      default: 'adjacent'
    },
    jointYStyle: {
      type: String,
      default: 'orthogonal'
    },
    jointYDirection: {
      type: String,
      default: 'inwards'
    },
    activeDuctBlock: {
      type: Object,
      default: null
    },
    ductFlowDirection: {
      type: String,
      default: 'startToEnd'
    },
    ductSize: {
      type: String,
      default: 'medium'
    },
    ductEnds: {
      type: String,
      default: 'none'
    }
  },
  methods: {
    setMode(mode) {
      this.$emit('update:mode', mode);
    },
    triggerFileUpload() {
      this.$refs.fileInput.click();
    },
    onFileSelected(event) {
      this.$emit('file-selected', event);
    },    exportJson() {
      if (!this.xetoJsonData) {
        console.warn('No data available to export');
        return;
      }
      
      try {
        // Only emit the event for the parent component to handle the export
        this.$emit('export-json', this.xetoJsonData);
      } catch (error) {
        console.error('Error exporting JSON:', error);
      }
    }
  }
}
</script>