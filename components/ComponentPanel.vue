<template>
    <div class="pt-2" style="height:198px; overflow-y: scroll; width:calc(100% - 395px)">
      <v-row no-gutters class="pb-4">
        <!-- Column 1 -->
        <v-col cols="6" class="pr-2">
  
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

              <span class="mt-3 ml-3">Glow State</span>
              <v-checkbox
                :value="isGlowLocal"
                :indeterminate="isGlowIndeterminate"
                @change="$emit('change-glow-status')"
                dense
                style="width:40px"
                class="mt-2"
              />
            </v-row>
          </div>
        </v-col>
        
        <!-- Column 2 -->
        <v-col cols="6" class="pl-2">
  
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