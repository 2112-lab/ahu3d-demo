<template>
    <div class="pt-2" style="height:198px; overflow-y: scroll; width:calc(100% - 395px)">
      <v-row no-gutters class="pb-4">
        <!-- Column 1 -->
        <v-col cols="6" class="pr-2">
          <!-- Component Evaluation -->
          <div class="mb-4 mt-2">
            <v-row no-gutters align="center" class="mt-n1">
              <span class="mt-2 mr-2">Component Evaluation:</span>
              <div class="" style="width:250px;">
                <v-select
                  v-model="selectedLibraryItemLocal"
                  :items="Object.keys(library).sort()"
                  label="Selected Library Item"
                  outlined
                  dense
                  hide-details
                  @input="openJson"
                ></v-select>
              </div>
              <v-radio-group
                v-model="componentSizeFactorLocal"
                mandatory
                row
                dense
                class="mt-2 ml-2"
                style="width:300px;"
              >
                <v-radio
                  label="Small"
                  :value="0.5"
                ></v-radio>
                <v-radio
                  label="Medium"
                  :value="1"
                ></v-radio>
                <v-radio
                  label="Large"
                  :value="1.5"
                ></v-radio>
              </v-radio-group>
              <v-btn 
                outlined 
                class="mr-2 mt-2" 
                style="border:1px solid #fff4;"
                height="36px"
                :disabled="selectedLibraryItemLocal == null"
                @click="$emit('load-component')"
              >
                Load
              </v-btn>
              <v-btn 
                outlined
                class="mt-2"
                style="border:1px solid #fff4;"
                height="36px"
                @click="$emit('reset-scene')"
              >
                Reset
              </v-btn>
            </v-row>
          </div>
  
          <!-- Component Effects -->
          <div class="mt-4">
            <v-row no-gutters>
              <span class="mr-2 mt-2">Component Effects:</span>
              <div>
                <v-select
                  v-model="selectedComponentsLocal"
                  :items="loadedComponents"
                  label="Select Components"
                  multiple
                  outlined
                  hide-details
                  @change="$emit('detect-glow-status')"
                  dense
                  class="mb-3"
                  style="width:300px;"
                >
                  <template v-slot:selection="{ item, index }">
                    <v-chip small v-if="index === 0">
                      <span>{{ item }}</span>
                    </v-chip>
                    <span
                      v-if="index === 1"
                      class="grey--text text-caption"
                    >
                      (+{{ selectedComponentsLocal.length - 1 }} others)
                    </span>
                  </template>
                </v-select>
              </div>
              <span class="mt-2 ml-5">Y-Translate</span>
              <div style="width:200px">
                <v-slider
                  v-model="translateValueLocal"
                  step="200"
                  :max="0"
                  :min="-2000"
                  @input="$emit('set-multiple-translate-y', translateValueLocal)"
                  thumb-label
                  class="mx-2 mt-2"
                ></v-slider>
              </div>
              <span class="mt-3 ml-3">Glow State</span>
              <v-checkbox
                :value="isGlowLocal"
                :indeterminate="isGlowIndeterminate"
                @change="$emit('change-glow-status')"
                dense
                style="width:40px"
                class="mt-2"
              />
              <span class="mt-2 ml-5">Transparency</span>
              <div style="width:200px">
                <v-slider
                  v-model="selectedComponentOpacityLocal"
                  step="0.1"
                  :max="1"
                  :min="0"
                  @input="$emit('set-selected-component-opacity', selectedComponentOpacityLocal)"
                  thumb-label
                  class="mx-2 mt-2"
                ></v-slider>
              </div>
            </v-row>
          </div>
        </v-col>
        
        <!-- Column 2 -->
        <v-col cols="6" class="pl-2">
          <!-- Add Component -->
          <div class="mb-4">
            <v-row no-gutters align="center" class="mt-n1">
              <span class="mt-2 mr-2">Add Component:</span>
              <div style="width:250px;">
                <v-select
                  v-model="selectedLibraryItemLocal"
                  :items="Object.keys(library).sort()"
                  label="Selected Library Item"
                  outlined
                  dense
                  hide-details
                  class="mt-2"
                ></v-select>
              </div>
              <div style="width:150px;" class="ml-2">
                <v-select
                  v-model="selectedEdgeLocal"
                  :items="loadedEdges"
                  label="Select Edge"
                  outlined
                  hide-details
                  dense
                  class="mt-2"
                ></v-select>
              </div>
              <div style="width:100px;" class="ml-2">
                <v-text-field
                  v-model="insertIndexLocal"
                  label="Insert at"
                  type="number"
                  outlined
                  dense
                  hide-details
                  class="mt-2"
                ></v-text-field>
              </div>
              <v-btn color="green darken-4" class="ml-2 mt-4" @click="$emit('insert-component')">
                Add
              </v-btn>
            </v-row>
          </div>
  
          <!-- Remove Component -->
          <div class="mt-n2">
            <v-row no-gutters align="center">
              <span class="mr-2">Remove Component:</span>
              <div style="width:300px;">
                <v-select
                  v-model="selectedComponentLocal"
                  :items="loadedComponents"
                  label="Select Component"
                  outlined
                  hide-details
                  @change="$emit('detect-glow-status')"
                  dense
                >
                </v-select>
              </div>
              <v-btn color="red darken-4" class="ml-2 mt-2" @click="$emit('delete-component')">
                Remove
              </v-btn>
            </v-row>
          </div>
  
          <!-- Shift Component -->
          <div class="mt-0">
            <v-row no-gutters align="center">
              <span class="mt-2 mr-2">Shift Component:</span>
              <div style="width:250px;">
                <v-select
                  v-model="selectedComponentLocal"
                  :items="loadedComponents"
                  label="Select Component"
                  outlined
                  hide-details
                  dense
                  class="mt-2"
                >
                </v-select>
              </div>
              <div style="width:100px;" class="ml-2">
                <v-text-field
                  v-model="shiftOffsetLocal"
                  label="Offset"
                  type="number"
                  outlined
                  dense
                  hide-details
                  class="mt-2"
                ></v-text-field>
              </div>
              <v-checkbox
                v-model="shiftWrapLocal"
                label="Wrap"
                dense
                hide-details
                class="ml-2 mt-4"
                style="width:70px"
              ></v-checkbox>
              <v-btn color="blue darken-1" class="ml-5 mt-4" @click="$emit('shift-component')">
                Shift
              </v-btn>
            </v-row>
          </div>
        </v-col>
      </v-row>
    </div>
  </template>
  
  <script>
  export default {
    props: {
      library: {
        type: Object,
        required: true,
      },
      selectedLibraryItem: {
        type: String,
        default: 'Fan'
      },
      loadedComponents: {
        type: Array,
        default: () => []
      },
      selectedComponents: {
        type: Array,
        default: () => []
      },
      selectedComponent: {
        type: String,
        default: null
      },
      loadedEdges: {
        type: Array,
        default: () => []
      },
      selectedEdge: {
        type: String,
        default: null
      },
      translateValue: {
        type: Number,
        default: 0
      },
      componentSizeFactor: {
        type: Number,
        default: 1
      },
      isGlow: {
        type: Boolean,
        default: false
      },
      isGlowIndeterminate: {
        type: Boolean,
        default: false
      },
      shiftOffset: {
        type: Number,
        default: 1
      },
      shiftWrap: {
        type: Boolean,
        default: true
      },
      insertIndex: {
        type: Number,
        default: 0
      },
      selectedComponentOpacity: {
        type: Number,
        default: 1
      }
    },
    data() {
      return {
        selectedLibraryItemLocal: this.selectedLibraryItem,
        selectedComponentsLocal: this.selectedComponents,
        selectedComponentLocal: this.selectedComponent,
        selectedEdgeLocal: this.selectedEdge,
        translateValueLocal: this.translateValue,
        componentSizeFactorLocal: this.componentSizeFactor,
        isGlowLocal: this.isGlow,
        shiftOffsetLocal: this.shiftOffset,
        shiftWrapLocal: this.shiftWrap,
        insertIndexLocal: this.insertIndex,
        selectedComponentOpacityLocal: this.selectedComponentOpacity
      };
    },
    watch: {
      selectedLibraryItem(newVal) {
        this.selectedLibraryItemLocal = newVal;
      },
      selectedComponentsLocal(newVal) {
        this.$emit('update:selected-components', newVal);
      },
      selectedComponentLocal(newVal) {
        this.$emit('update:selected-component', newVal);
      },
      selectedEdgeLocal(newVal) {
        this.$emit('update:selected-edge', newVal);
      },
      translateValueLocal(newVal) {
        this.$emit('update:translate-value', newVal);
      },
      componentSizeFactorLocal(newVal) {
        this.$emit('update:component-size-factor', newVal);
      },
      isGlowLocal(newVal) {
        this.$emit('update:is-glow', newVal);
      },
      shiftOffsetLocal(newVal) {
        this.$emit('update:shift-offset', newVal);
      },
      shiftWrapLocal(newVal) {
        this.$emit('update:shift-wrap', newVal);
      },
      insertIndexLocal(newVal) {
        this.$emit('update:insert-index', newVal);
      },
      selectedComponentOpacityLocal(newVal) {
        this.$emit('update:selected-component-opacity', newVal);
      },
      selectedLibraryItemLocal(newVal) {
        this.$emit('update:selected-library-item', newVal);
      },
      // Watch parent props to update local data
      selectedComponents(newVal) {
        this.selectedComponentsLocal = newVal;
      },
      selectedComponent(newVal) {
        this.selectedComponentLocal = newVal;
      },
      selectedEdge(newVal) {
        this.selectedEdgeLocal = newVal;
      },
      translateValue(newVal) {
        this.translateValueLocal = newVal;
      },
      componentSizeFactor(newVal) {
        this.componentSizeFactorLocal = newVal;
      },
      isGlow(newVal) {
        this.isGlowLocal = newVal;
      },
      shiftOffset(newVal) {
        this.shiftOffsetLocal = newVal;
      },
      shiftWrap(newVal) {
        this.shiftWrapLocal = newVal;
      },
      insertIndex(newVal) {
        this.insertIndexLocal = newVal;
      },
      selectedComponentOpacity(newVal) {
        this.selectedComponentOpacityLocal = newVal;
      }
    },
    methods: {
      openJson() {
        this.$emit('open-json');
      }
    }
  }
  </script>