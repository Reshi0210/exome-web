import { Component, OnInit,AfterViewInit } from '@angular/core';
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
export class AdminConfrontConfrontGenesComponent implements OnInit {

  constructor(private adminService: AdminUsersService) { }

  ngOnInit(): void {
  }

  ngAfterViewInit(): void {
    // Initialize Bootstrap tooltips
    const tooltipTriggerList = document.querySelectorAll('[data-bs-toggle="tooltip"]');
    tooltipTriggerList.forEach(tooltipTriggerEl => {
      new bootstrap.Tooltip(tooltipTriggerEl);
    });
  }

  faCogIcon = faCog;
  faFilterIcon = faFilter;
  faEraserIcon = faEraser;

  items:[];
  genes:GenesConfrontResponse[];
  listGenesDTO:GenesListDTO=new GenesListDTO();

  confrontGenes(){

        // Get the values from the textarea elements
        const targetGenes = (document.getElementById('target') as HTMLTextAreaElement).value;
        const coreGenes = (document.getElementById('core') as HTMLTextAreaElement).value;
    
        // Convert text areas' values to lists
        const targetList = this.parseGenes(targetGenes);
        const coreList = this.parseGenes(coreGenes);

        console.log("target",targetList)
        console.log("coreGenes",coreList)

        this.listGenesDTO.core=coreList;
        this.listGenesDTO.target=targetList;


        this.adminService.getConfrontedGenes(this.listGenesDTO).subscribe(data=>this.genes=data)


  }

  parseGenes(input: string): string[] {
    // Split the input string by commas and trim whitespace from each gene
    return input.split(',').map(gene => gene.trim()).filter(gene => gene.length > 0);
  }

}
