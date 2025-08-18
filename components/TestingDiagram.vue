<template>
  <div style="width:280px; height:280px">
    <div style="padding:5px; font-size:13px;">
      <div id="gridArea"></div>
    </div>
  </div>
</template>
  
  <script>
  import KonvaGrid from '~/plugins/KonvaGrid';
  export default {
    props: {
      ahuItem: { type: Object, default: () => {} },
    },
    watch: {
      ahuItem() {
        this.KonvaGrid.dotsLayer.destroyChildren();
        this.KonvaGrid.ductsLayer.destroyChildren();
        this.KonvaGrid.dots = [];
        this.KonvaGrid.ducts = [];
        this.KonvaGrid.ductBlocks = [];
        this.KonvaGrid.mode = 'none';
        this.KonvaGrid.startDot = null;
        this.KonvaGrid.dotsLayer.batchDraw();
        this.KonvaGrid.ductsLayer.batchDraw();
  
        this.KonvaGrid.drawFromJson(this.ahuItem.ahuEdges);
      },
    },
    data() {
      return {
        stage: null,
        gridLayer: null,
        dotsLayer: null,
        ductsLayer: null,
        mode: 'none',
        dots: [],
        ducts: [],
        ductBlocks: [],
        startDot: null,
        jsonDisplay: '',
        edgeTuple: [],
      }
    },
    mounted() {
      this.KonvaGrid = new KonvaGrid(this.$refs.drawer);
      this.KonvaGrid.initializeStage();
      this.KonvaGrid.drawGrid();
      this.KonvaGrid.stage.add(this.KonvaGrid.gridLayer);
      this.KonvaGrid.stage.add(this.KonvaGrid.ductsLayer);
      this.KonvaGrid.stage.add(this.KonvaGrid.dotsLayer);
  
      // const mockJson = {
      //   "ahuId": "AHU-1",
      //   "ahuEdges": [
      //     {
      //       "edgeId": "Edge-1",
      //       "edgeStart": "D4",
      //       "edgeEnd": "E4",
      //       "edgeSize": 0,
      //       "edgeFlow": 0,
      //       "componentsCount": 4
      //     },
      //     {
      //       "edgeId": "Edge-2",
      //       "edgeStart": "E4",
      //       "edgeEnd": "E6",
      //       "edgeSize": 0,
      //       "edgeFlow": 0,
      //       "componentsCount": 3
      //     }
      //   ]
      // };
  
      // this.KonvaGrid.drawFromJson(mockJson.ahuEdges);
    },
    methods: {
    }
  }
  </script>
  
  <style scoped>
  </style>