<template>
    <v-row justify="center">
        <v-col>
            <div class="mt-2" style="font-size:16px">
                2D Wires:
            </div>
            <div style="width:500px">
                <v-radio-group
                    mandatory
                    row
                    dense
                    class="mt-0 ml-0 mb-4"
                    style=""
                    label="Path Direction:"
                >
                    <v-radio
                        label="junctionToDevice"
                        value="junctionToDevice"
                    ></v-radio>
                    <v-radio
                        label="deviceToJunction"
                        value="deviceToJunction"
                    ></v-radio>
                </v-radio-group>
                <v-text-field
                    dense
                    v-model="wireSpacing"
                    class="mt-2 mr-1 mb-5"
                    label="Wire Spacing"
                    type="number"
                    min="0"
                    @input="changeWireSpacing"
                    @blur="validateWireSpacing"
                ></v-text-field>
                <v-text-field
                    dense
                    v-model="wireThickness"
                    class="mt-2 mr-1"
                    label="Wire Thickness"
                    type="number"
                    min="0"
                    @input="changeWireThickness"
                    @blur="validateWireThickness"
                ></v-text-field>
            </div>
           
        </v-col>
        <v-col>
            <div class="mt-2" style="font-size:16px">
                3D Wires:
            </div>
            <v-checkbox
                v-model="areWiresRendered"
                label="Is Rendered"
                class="mt-0"
                dense
                @change="change3dWiresRendered"
            ></v-checkbox>
        </v-col>      
    </v-row>
  </template>
 
  <script>
 
  export default {
    components: {
    },
    props: {
        ahu3d: { type: Object, default: () => {} },
    },
    watch: {
    },
    computed: {
    },
    data() {
        return {
            dialog: true,
            wireSpacing: 5,
            wireThickness: 2,
            areWiresRendered: true,
        }
    },
    mounted() {
    },
    methods: {
        change3dWiresRendered() {
            console.log("set3dWireVisibility pre-started:", this.areWiresRendered);
            this.ahu3d.set3dWireVisibility(this.areWiresRendered);
        },
        changeWireSpacing(e) {
            const value = this.parseNumericInput(e);
            this.$nuxt.$emit("changeWireSpacing", value);
        },
        changeWireThickness(e) {
            const value = this.parseNumericInput(e);
            this.$nuxt.$emit("changeWireThickness", value);
        },
        validateWireSpacing() {
            this.wireSpacing = this.parseNumericInput(this.wireSpacing);
        },
        validateWireThickness() {
            this.wireThickness = this.parseNumericInput(this.wireThickness);
        },
        parseNumericInput(value) {
            // Convert to number or default to 0 if NaN
            const parsedValue = parseFloat(value);
            return isNaN(parsedValue) ? 0 : parsedValue;
        },
        closeWindow() {
            this.$emit("closeWindow");      
        }
    }
  }
  </script>
 
  <style scoped lang="scss">
  </style>