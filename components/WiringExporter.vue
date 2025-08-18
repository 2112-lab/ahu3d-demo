<template>
  <v-row justify="center">
    <v-dialog
      v-model="isExportWindowOpen"
      scrollable
      max-width="500px"
      @click:outside="closeWindow"
    >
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
            label="Image Format:"
          >
            <v-radio
              label="json"
              value="json"
            ></v-radio>
            <v-radio
              label="excel"
              value="excel"
            ></v-radio>
            <v-radio
              label="svg"
              value="svg"
            ></v-radio>
            <v-radio
              label="pdf"
              value="pdf"
            ></v-radio>
          </v-radio-group>

          <v-text-field
            v-model="imageParams.fileName"
            class="mt-2 mr-1"
            label="File Name"
          ></v-text-field>

          <div v-if="imageParams.fileType === 'svg' || imageParams.fileType === 'pdf'">
            <v-text-field
              v-model="imageParams.strokeColor"
              class="mt-4 mr-1"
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
          </div>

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
            @click="execExport"
          >
            Export
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-row>
</template>

<script>
import * as XLSX from 'xlsx';
import { Context } from "svgcanvas";
import jsPDF from "jspdf";
import "svg2pdf.js";
import { WiringDiagramUtils } from '~/plugins/WiringDiagramUtils';

export default {
  components: {},
  props: {
    ahu3d: {
      type: Object,
      default: null
    },
    isExportWindowOpen: {
      default: () => (false)
    },
    wiringData: {
      type: Object,
      default: () => ({})
    },
    size: {
      default: () => ({
        width: 0,
        height: 0,
        percentage: 0.6
      })
    },
  },
  data() {
    return {
      imageParams: {
        fileName: "wiring-export",
        fileType: "svg",
        strokeColor: "#000000",
        textColor: "#000000",
        backgroundColor: "#ffffff",
        scale: 1
      },
      exportDiagram: null
    }
  },
  mounted() {
    // If diagram instance is not provided, create a temporary one for export purposes
    if (this.wiringData) {
      // We'll create a diagram on demand when exporting
      this.prepareExportDiagram();
    }
  },
  beforeDestroy() {
    // Clean up temporary diagram if created
    if (this.exportDiagram) {
      this.exportDiagram.destroy();
      this.exportDiagram = null;
    }
  },
  methods: {
    prepareExportDiagram() {
      
      // Create a new diagram instance for export purposes
      this.exportDiagram = new WiringDiagramUtils({
        darkMode: false // Always use light mode for exports by default
      });
      
    },
    
    async execExport() {
      // Use provided diagram instance or create a temporary one if needed
      const diagram = this.ahu3d.wiringDiagram;

      this.imageParams.scale = Number(this.imageParams.scale)

      if(this.imageParams.scale < 0.5) {
        this.imageParams.scale = 0.5;
      }
      else if(this.imageParams.scale > 3) {
        this.imageParams.scale = 3;
      }
      
      if (!diagram && this.imageParams.fileType !== 'json' && this.imageParams.fileType !== 'excel') {
        console.error("No diagram instance available for export");
        return;
      }
      
      switch (this.imageParams.fileType) {
        case 'json':
          this.exportJson();
          break;
        case 'excel':
          this.exportExcel();
          break;
        case 'svg':
        case 'pdf':
          await this.exportVectorFormat(diagram);
          break;
      }
      
      this.closeWindow();
    },
    
    async exportVectorFormat(diagram) {
      if (!diagram) {
        console.error("Invalid diagram for vector export:", diagram);
        return;
      }
      
      try {

        await this.ahu3d.exportWiringDiagram((blob) => {
            if (blob) {

              const name = this.imageParams.fileName + "." + this.imageParams.fileType;
              const svgBlob = new Blob([blob], { type: 'image/svg+xml' });

              if(this.imageParams.fileType == "pdf") {
                this.exportPDF(svgBlob);
              }
              else if(this.imageParams.fileType == "svg") {
                
                this.invokeDownload(svgBlob, name, "image/svg+xml");
              }

            } 
            else {
              console.error("Failed to export wiring diagram");
            }
          }, this.imageParams); // <-- Pass imageParams here


      } catch (error) {
        console.error("Error exporting vector format:", error);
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
    
    exportJson() {
      const jsonData = JSON.stringify(this.wiringData, null, 2);
      const blob = new Blob([jsonData], { type: 'application/json;charset=utf-8' });
      this.downloadFile(blob, `${this.imageParams.fileName}.json`);
    },
    
    exportExcel() {
      const worksheet = XLSX.utils.json_to_sheet(this.convertWiringDataToTable());
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Wiring Data");
      
      const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([excelBuffer], { 
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      
      this.downloadFile(blob, `${this.imageParams.fileName}.xlsx`);
    },
    
    downloadFile(blob, fileName) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    },
    
    convertWiringDataToTable() {
      const tableData = [];
      
      if (this.wiringData && this.wiringData.cables && Array.isArray(this.wiringData.cables)) {
        this.wiringData.cables.forEach(cable => {
          if (cable.wires && Array.isArray(cable.wires) && cable.wires.length > 0) {
            cable.wires.forEach(wire => {
              tableData.push({
                'Cable ID': cable.id,
                'Cable Label': cable.label,
                'Equipment': cable.equipment,
                'ID Tag': cable.idTag,
                'Point Name': cable.pointName,
                'Markers': cable.markers,
                'Wire ID': wire.id,
                'Field Wiring': wire.fieldWiring,
                'Panel Wiring ID': wire.panelWiringId,
                'Wire Color': wire.color,
                'Wire Size': wire.size
              });
            });
          } else {
            tableData.push({
              'Cable ID': cable.id,
              'Cable Label': cable.label,
              'Equipment': cable.equipment,
              'ID Tag': cable.idTag,
              'Point Name': cable.pointName,
              'Markers': cable.markers,
              'Wire ID': '',
              'Field Wiring': '',
              'Panel Wiring ID': '',
              'Wire Color': '',
              'Wire Size': ''
            });
          }
        });
      }
      
      return tableData;
    },
    
    closeWindow() {
      this.$emit("closeWindow");
    }
  }
}
</script>

<style scoped lang="scss">
/* Hide the export container */
</style>