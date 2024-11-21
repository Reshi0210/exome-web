import { Component, OnInit, AfterViewInit } from '@angular/core';
import { faPlusSquare, faPenSquare, faCog, faFilter, faEraser, faTimes } from '@fortawesome/free-solid-svg-icons';
import * as bootstrap from 'bootstrap';
import { GenesConfrontResponse } from 'src/app/models/genesConfrontResponse.model';
import { Request } from 'src/app/models/Request.model';
import { AdminUsersService } from 'src/app/services/admin-users.service';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-admin-confront-confront-genes',
  templateUrl: './admin-confront-confront-genes.component.html',
  styleUrls: ['./admin-confront-confront-genes.component.css']
})
export class AdminConfrontConfrontGenesComponent implements OnInit, AfterViewInit {

  constructor(private adminService: AdminUsersService) { }

  faCogIcon = faCog;
  faFilterIcon = faFilter;
  faEraserIcon = faEraser;

  genes: GenesConfrontResponse[] = [];
  request:Request= new Request();
  loading = false;
  errorMessage: string = '';
  selectedFile: string = '';
  coreGenes: string = ''; // Para almacenar la primera columna como cadena separada por comas
  targetGenes:string='' // Para almacenar la primera columna como cadena separada por comas

  ngOnInit(): void {

  
  }

  ngAfterViewInit(): void {
    // Initialize Bootstrap tooltips
    const tooltipTriggerList = document.querySelectorAll('[data-bs-toggle="tooltip"]');
    tooltipTriggerList.forEach(tooltipTriggerEl => {
      new bootstrap.Tooltip(tooltipTriggerEl);
    });
  }

  confrontGenes(): void {
    this.loading = true; // Show loading spinner
    this.errorMessage = ''; // Reset error message

    // Get the values from the textarea elements
    const targetGenes = (document.getElementById('target') as HTMLTextAreaElement).value;
    const coreGenes = (document.getElementById('core') as HTMLTextAreaElement).value;


    // Convert text areas' values to lists
    const targetList = this.parseGenes(targetGenes);
    const coreList = this.parseGenes(coreGenes);

    console.log("target", targetList);
    console.log("coreGenes", coreList);

    this.request.sources= targetList;
    this.request.targets=coreList

    this.adminService.getConfrontedGenes(this.request).subscribe({
      next: (data) => {
        this.genes = data;
        this.loading = false; // Hide loading spinner
      },
      error: (error) => {
        console.error(error);
        this.loading = false; // Hide loading spinner
      }
    });
  }

  parseGenes(input: string): string[] {
    // Split the input string by commas and trim whitespace from each gene
    return input.split(',').map(gene => gene.trim()).filter(gene => gene.length > 0);
  }

  validateGenes(input: string): boolean {
    // Check if input is not empty and all genes consist of uppercase letters and numbers
    if (!input.trim()) return false;
    
    const genes = input.split(',').map(gene => gene.trim());
    return genes.every(gene => /^[A-Z0-9]+$/.test(gene));
  }

  onFileChange(event: any): void {
    const file = event.target.files[0]; // Obtiene el primer archivo seleccionado
    if (file) {
      this.selectedFile = file.name; // Asigna el nombre del archivo a la variable selectedFile

      // Usamos FileReader para leer el archivo
      const reader = new FileReader();
      reader.onload = (e: any) => {
        const data = e.target.result;
        const workbook = XLSX.read(data, { type: 'binary' });

        // Leemos la primera hoja del archivo
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];

        // Convertimos la hoja en un array de arrays
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });

        // Extraemos la primera columna (exceptuando la cabecera) y la convertimos en una cadena separada por comas
        const firstColumn = rows
          .slice(1) // Eliminamos la primera fila (cabecera)
          .map((row: any) => row[0]) // Obtenemos solo la primera columna
          .join(','); // Unimos los elementos con una coma

        // Asignamos la cadena al textarea
        this.coreGenes = firstColumn;

        console.log(this.coreGenes)
      };

      // Leemos el archivo como un binario
      reader.readAsBinaryString(file);
    }
  }

  onFileChanget(event: any): void {
    const file = event.target.files[0]; // Obtiene el primer archivo seleccionado
    if (file) {
      this.selectedFile = file.name; // Asigna el nombre del archivo a la variable selectedFile

      // Usamos FileReader para leer el archivo
      const reader = new FileReader();
      reader.onload = (e: any) => {
        const data = e.target.result;
        const workbook = XLSX.read(data, { type: 'binary' });

        // Leemos la primera hoja del archivo
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];

        // Convertimos la hoja en un array de arrays
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });

        // Extraemos la primera columna (exceptuando la cabecera) y la convertimos en una cadena separada por comas
        const firstColumn = rows
          .slice(1) // Eliminamos la primera fila (cabecera)
          .map((row: any) => row[0]) // Obtenemos solo la primera columna
          .join(','); // Unimos los elementos con una coma

        // Asignamos la cadena al textarea
        this.targetGenes = firstColumn;

        console.log(this.targetGenes)
      };

      // Leemos el archivo como un binario
      reader.readAsBinaryString(file);
    }
  }

  downloadExcel(): void {
    // Definir los encabezados del Excel
    const headers = ['Source', 'Target', 'Distance', 'P-value', 'Median Ratio'];

    // Mapea los datos de `this.genes` para que se ajusten a los encabezados
    const data = this.genes.map((gene) => [
      gene.source,
      gene.target,
      gene.distance,
      gene.pvalue,
      gene.medianRatio
    ]);

    // Combina los encabezados con los datos
    const wsData = [headers, ...data];

    // Crea un libro de trabajo de Excel
    const ws: XLSX.WorkSheet = XLSX.utils.aoa_to_sheet(wsData);
    const wb: XLSX.WorkBook = XLSX.utils.book_new();

    // Añade la hoja al libro
    XLSX.utils.book_append_sheet(wb, ws, 'Resultados');

    // Genera el archivo Excel y lo descarga
    XLSX.writeFile(wb, 'resultado_genes.xlsx');
  }



}