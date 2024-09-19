import { Component, OnInit, AfterViewInit } from '@angular/core';
import { faPlusSquare, faPenSquare, faCog, faFilter, faEraser, faTimes } from '@fortawesome/free-solid-svg-icons';
import * as bootstrap from 'bootstrap';
import { GenesConfrontResponse } from 'src/app/models/genesConfrontResponse.model';
import { GenesListDTO } from 'src/app/models/GenesListDTO.model';
import { AdminUsersService } from 'src/app/services/admin-users.service';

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
  listGenesDTO: GenesListDTO = new GenesListDTO();
  loading = false;
  errorMessage: string = '';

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

    // Validate input
    if (!this.validateGenes(targetGenes) || !this.validateGenes(coreGenes)) {
      this.errorMessage = 'Invalid input. Genes must be in uppercase and separated by commas.';
      this.loading = false;
      return;
    }

    // Convert text areas' values to lists
    const targetList = this.parseGenes(targetGenes);
    const coreList = this.parseGenes(coreGenes);

    console.log("target", targetList);
    console.log("coreGenes", coreList);

    this.listGenesDTO.core = coreList;
    this.listGenesDTO.target = targetList;

    this.adminService.getConfrontedGenes(this.listGenesDTO).subscribe({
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
}