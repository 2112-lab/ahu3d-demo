<template>
  <div>
    <v-row no-gutters class="mt-1 mb-3">
      <v-radio-group v-model="dataType" @change="updateJsonDisplay" dense row class="mt-0">
        <v-radio
          label="xeto"
          value="xeto"
        ></v-radio>
        <v-radio
          label="edges"
          value="edges"
        ></v-radio>
        <v-radio
          label="wires"
          value="wires"
        ></v-radio>
      </v-radio-group>
      <v-spacer/>
      <v-btn small @click="exportJson">
        Export
      </v-btn>
    </v-row>

    <textarea v-if="dataType == 'xeto'" id="jsonDisplay" style="border:2px solid #ccc;" class="pa-1 pl-2" v-model="xetoDisplay"/>
    <textarea v-if="dataType == 'edges'" id="jsonDisplay" style="border:2px solid #ccc;" class="pa-1 pl-2" v-model="edgesDisplay"/>
    <textarea v-if="dataType == 'wires'" id="jsonDisplay" style="border:2px solid #ccc;" class="pa-1 pl-2" v-model="wiresDisplay"/>
    
  </div>
</template>

<script>
import { importComponentLibEntries } from '@/plugins/importComponentLibEntries';
export default {
  props: {
    sceneHelper: { type: Object, default: () => {} },
    ahuItem: { type: Object, default: () => {} },
    ahu3d: { type: Object, default: () => {} },
    wiringData: { type: Object, default: () => ({}) }
  },
  watch: {
    ahuItem() {
      this.updateJsonDisplay();
      this.dataType = 'xeto';
    },
    wiringData: {
      handler(newVal) {
        if (this.dataType === 'wires') {
          this.wiresDisplay = JSON.stringify(newVal, null, 2);
        }
      },
      deep: true
    }
  },
  data() {
    return {
      dataType: 'xeto',
      xetoDisplay: '',
      edgesDisplay: '',
      wiresDisplay: '',
      libEntries: importComponentLibEntries(),
    };
  },
  mounted() {
    this.updateJsonDisplay();
  },
  methods: {
    exportJson() {
      let content = '';
      let name = '';
      if(this.dataType == 'xeto') {
        content = this.xetoDisplay;
        name = 'xeto.json';
      }
      else if(this.dataType == 'edges') {
        content = this.edgesDisplay;
        name = 'edges.json';
      }
      else if(this.dataType == 'wires') {
        content = this.wiresDisplay;
        name = 'wires.json';
      }
      const blob = new Blob([content], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    },
    updateJsonDisplay() {
      if(this.dataType == 'xeto') {
        this.xetoDisplay = JSON.stringify(this.ahuItem.ahuXeto, null, 2);
      }
      else if(this.dataType == 'edges') {
        this.edgesDisplay = JSON.stringify(this.ahuItem.ahuEdges, null, 2);
      }
      else if(this.dataType == 'wires') {
        this.wiresDisplay = JSON.stringify(this.wiringData, null, 2);
      }
    },
  },
};
</script>

<style lang="scss" scoped>
#jsonDisplay {
  width: 356px;
  height: calc(100vh - 533px);
  font-family: monospace;
  font-size: 12px;
  resize: none;
  overflow-y: scroll; 
  scrollbar-width: thin;
  color:white;
}
textarea:focus {
    outline: none;
    border: none;
    box-shadow: none;
}
</style>

