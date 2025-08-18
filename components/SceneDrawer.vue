<template>
    <div>
      <v-row no-gutters class="ma-3 mt-4">
        <h3>Joint Display</h3>
        <br>
      </v-row>
      <div class="mt-2 ml-4">
        <v-slider
          v-model="jointOpacity"
          step="0.1"
          min="0"
          max="1"
          thumb-label
          ticks
          style="width:350px;"
          @input="setJointOpacity"
          label="Joint Opacity"
        ></v-slider>
        <v-slider
          v-model="proxyOpacity"
          step="0.1"
          min="0"
          max="1"
          thumb-label
          ticks
          style="width:350px;"
          @input="setProxyOpacity"
          label="Proxy Opacity"
          class="mt-2"
        ></v-slider>
        <v-slider
          v-model="vertexHelperOpacity"
          step="0.1"
          min="0"
          max="1"
          thumb-label
          ticks
          style="width:350px;"
          @input="setVertexHelperOpacity"
          label="Vertex Helper Opacity"
          class="mt-2"
        ></v-slider>
        <v-checkbox
          v-model="jointWireframe"
          label="Show Wireframe"
          dense
          @change="setJointWireframe"
          style="width:250px"
          class="mt-2"
        />
      </div>
      <v-row no-gutters class="ma-3">
        <h3>Duct Display</h3>
        <br>
      </v-row>
      <div class="mt-2 ml-4">
        <v-slider
          v-model="ductOpacity"
          step="0.1"
          min="0"
          max="1"
          thumb-label
          ticks
          style="width:350px;"
          @input="setDuctOpacity"
          label="Opacity"
        ></v-slider>
      </div>
      <v-row no-gutters class="ma-3">
        <h3>Component Display</h3>
        <br>
      </v-row>
      <div class="mt-2 ml-4">
        <v-checkbox
          class="mt-0"
          v-model="showComponents"
          @change="setShowComponents"
          label="Show Components"
          dense
          style="width:125px"
        />
      </div>
      <v-row no-gutters class="ma-3 mt-7">
        <h3>Ends Display</h3>
        <br>
      </v-row>
      <div class="mt-2 ml-4">
        <v-slider
          v-model="endsOpacity"
          step="0.1"
          min="0"
          max="1"
          thumb-label
          ticks
          style="width:350px;"
          @input="setEndsOpacity"
          label="Opacity"
        ></v-slider>
      </div>
    </div>
  </template>
  
  <script>
  export default {
    props: {
      jointOpacity: {
        type: Number,
        required: true
      },
      proxyOpacity: {
        type: Number,
        required: true
      },
      vertexHelperOpacity: {
        type: Number,
        required: true
      },
      jointWireframe: {
        type: Boolean,
        required: true
      },
      ductOpacity: {
        type: Number,
        required: true
      },
      showComponents: {
        type: Boolean,
        required: true
      },
      endsOpacity: {
        type: Number,
        required: true
      }
    },
    methods: {
      setJointOpacity(value) {
        this.$emit('set-joint-opacity', value);
      },
      setProxyOpacity(value) {
        this.$emit('set-proxy-opacity', value);
      },
      setVertexHelperOpacity(value) {
        this.$emit('set-vertex-helper-opacity', value);
      },
      setJointWireframe(value) {
        this.$emit('set-joint-wireframe', value);
      },
      setDuctOpacity(value) {
        this.$emit('set-duct-opacity', value);
      },
      setShowComponents(value) {
        this.$emit('set-show-components', value);
      },
      setEndsOpacity(value) {
        this.$emit('set-ends-opacity', value);
      }
    }
  }
  </script>