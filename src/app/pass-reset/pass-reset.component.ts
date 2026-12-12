import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { RegisterService } from '../services/register.service';

@Component({
    selector: 'app-pass-reset',
    templateUrl: './pass-reset.component.html',
    styleUrls: ['./pass-reset.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class PassResetComponent  {


  password: string;
  confirmPassword: string;
  isSubmitted = false;
  isLoading: boolean = false;
  successMessage: string = '';
  errorMessage: string = '';
  token:string

  constructor(
  private route: ActivatedRoute, private registerServcie:RegisterService, private router: Router
  ) { }


  onSubmit() {
    this.isSubmitted = true;
  
    // Verifica que las contraseñas coincidan
    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'The passwords do not match.';
      return;
    }
  
        // Obtener el parámetro token de la URL
        const token = this.route.snapshot.queryParamMap.get('token');
        console.log(token);
        if (token) {
          this.resetPass(token);
          this.isLoading=true;
        } else {
          this.isLoading = false;
          this.errorMessage = 'Invalid activation token.';
        }
  }
  
  
    // Realiza la petición al servicio
    resetPass(token: string): void {
    
      this.registerServcie.passReset(this.password,token).subscribe({
        next: () => {
          this.isLoading = false;
          this.successMessage = 'Pass reseted successfully!';
          alert("'Pass reseted successfully!'")
          this.router.navigate(['/login']);
        },
        error: (err) => {
          this.isLoading = false;
          this.errorMessage = err?.error || 'Sorry somthing went wrong';
        }
      });
    }
    
  
 
}