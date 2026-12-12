import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { RegisterService } from '../services/register.service';
import { Router } from '@angular/router';

@Component({
    selector: 'app-password-change-request',
    templateUrl: './password-change-request.component.html',
    styleUrls: ['./password-change-request.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class PasswordChangeRequestComponent   {


  email: string;
  registrationError: string;
  isSubmitted = false;
  isLoading: boolean = false;

  constructor(
    private registerService: RegisterService,
    private router: Router
  ) { }


  onSubmit() {
    this.isSubmitted = true;
  
 
    // Activa el spinner
    this.isLoading = true;
  
    // Realiza la petición al servicio
    this.registerService.requestChangePass(this.email).subscribe({
      next: (response) => {
        this.isLoading = false; // Detiene el spinner
        alert("Check your Email")
        this.router.navigate(['/login']); // Redirige al login
      },
      error: (err) => {
        this.isLoading = false; // Detiene el spinner
        console.log(err)
        this.registrationError = 'mail not found.';
      }
    });
  }
}