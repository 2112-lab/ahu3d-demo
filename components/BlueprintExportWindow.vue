<template>
  <v-row justify="center">
    <v-dialog
      v-model="isBlueprintExportWindowOpen"
      scrollable
      max-width="400px"
      @click:outside="closeWindow"
    >
      <!-- <template v-slot:activator="{ on, attrs }">
        <v-btn
          color="primary"
          dark
          v-bind="attrs"
          v-on="on"
        >
          Open Dialog
        </v-btn>
      </template> -->
      <v-card>
        <v-card-title>Export Options</v-card-title>
        <v-divider></v-divider>
        <v-card-text style="height: 300px;">

          <v-radio-group
            v-model="imageParams.fileType"
            mandatory
            row
            dense
            class="mt-4 ml-n1 mb-0"
            style=""
            label="Image Format:"
          >
            <v-radio
              label="svg"
              value="svg"
            ></v-radio>
            <v-radio
              label="pdf"
              value="pdf"
            ></v-radio>
            <v-radio
              label="png"
              value="png"
            ></v-radio>
          </v-radio-group>

          <v-text-field
            v-model="imageParams.fileName"
            class="mt-2 mr-1"
            label="File Name"
          ></v-text-field>

          <v-text-field
            v-model="imageParams.strokeColor"
            class="mt-2 mr-1"
            label="Stroke Color"
          ></v-text-field>

          <v-text-field
            v-model="imageParams.textColor"
            class="mt-4 mr-1"
            label="Text Color"
          ></v-text-field>

          <v-text-field
            v-model="imageParams.backgroundColor"
            class="mt-4 mr-1"
            label="Background Color"
          ></v-text-field>

          <v-text-field
            v-model="imageParams.scale"
            class="mt-4 mr-1"
            label="Scale Factor"
          ></v-text-field>

        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-btn
            color="blue darken-1"
            text
            @click="closeWindow"
          >
            Close
          </v-btn>
          <v-btn
            color="blue darken-1"
            text
            @click="exportImage"
          >
            Export
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-row>
</template>

<script>

import jsPDF from "jspdf";
import "svg2pdf.js";

export default {
  components: {
  },
  props: {
    isBlueprintExportWindowOpen: {
      default: () => ( false )
    },
    ahu3d: {
      default: () => ( null )
    },
    ahuObject: {
      default: () => ( {} )
    },
  },
  watch: {
  },
  computed: {
  },
  data() {
    return {
      dialogm1: '',
      dialog: true,
      imageParams: {
        fileName: "blueprint-export",
        fileType: "svg",
        strokeColor: "#000000",
        textColor: "#000000",
        backgroundColor: "#ffffff",
        scale: 1
      },
      pdfOptions: {
        scale: 0.25, // Scale SVG to 80%
        x: 0, // Offset from left
        y: 0, // Offset from top
        preserveAspectRatio: true, // Maintain SVG aspect ratio
        useCSS: true // Apply inline styles
      }
    }
  },
  mounted() {
  },
  methods: {
    exportImage() {
      const layer = this.ahuObject["2d"].layers.secondary;
      
      this.imageParams.scale = Number(this.imageParams.scale)

      if(this.imageParams.scale < 0.5) {
        this.imageParams.scale = 0.5;
      }
      else if(this.imageParams.scale > 3) {
        this.imageParams.scale = 3;
      }
      
      if(this.imageParams.fileType == "png") {
        this.ahu3d.exportBlueprintAsRaster(layer, this.imageParams);
      }
      else {
        console.log("exportImage layer:", layer);
        this.ahu3d.exportBlueprintAsVector(layer, this.imageParams, this.pdfOptions)
          .then((svg) => {
            const name = this.imageParams.fileName + "." + this.imageParams.fileType;
            const svgBlob = new Blob([svg], { type: 'image/svg+xml' });

            console.log("exportImage svgBlob:", svgBlob);
            console.log("exportImage fileType:", this.imageParams.fileType);

            if(this.imageParams.fileType == "pdf") {
              this.exportPDF(svgBlob);
            }
            else if(this.imageParams.fileType == "svg") {
              
              this.invokeDownload(svgBlob, name, "image/svg+xml");
            }
            
            this.closeWindow;
            
          })
          .catch(err => {
            console.error("Error exporting blueprint:", err);
          });
      }

    },
    async exportPDF(svgBlob) {
      try {
        // Convert SVG blob to SVG string
        const svgString = await svgBlob.text();
        
        // Create an SVG DOM element
        const parser = new DOMParser();
        const svgDoc = parser.parseFromString(svgString, 'image/svg+xml');
        const svgElement = svgDoc.documentElement;
        
        // Get SVG dimensions
        const svgWidth = parseFloat(svgElement.getAttribute('width') || 600);
        const svgHeight = parseFloat(svgElement.getAttribute('height') || 400);
        
        // Create PDF with appropriate dimensions
        const pdf = new jsPDF({
          orientation: svgWidth > svgHeight ? 'landscape' : 'portrait',
          unit: 'pt',
          format: [svgWidth, svgHeight]
        });
        
        // Convert SVG to PDF using svg2pdf.js
        await pdf.svg(svgElement, {
          x: 0,
          y: 0,
          width: svgWidth,
          height: svgHeight
        });
        
        // Save the PDF
        const pdfBlob = pdf.output('blob');
        this.invokeDownload(pdfBlob, `${this.imageParams.fileName}.pdf`, 'pdf');
      } 
      catch (error) {
        console.error("Error converting SVG to PDF:", error);
      }
    },
    invokeDownload(content, name, blobType) {
      console.log("exportImage invokeDownload:", content, name, blobType);
      const blob = new Blob([content], { type: blobType });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    },
    closeWindow() {
      this.$emit("closeWindow");      
    }
  }
}
</script>

<style scoped lang="scss">
</style>