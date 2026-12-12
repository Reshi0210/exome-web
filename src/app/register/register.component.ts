import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { RegisterService } from '../services/register.service';
import { User } from '../models/user.model';
import { UserDto } from '../models/user-dto';




@Component({
    selector: 'app-register',
    templateUrl: './register.component.html',
    styleUrls: ['./register.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class RegisterComponent  {

  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  
  registrationError: string;
  isSubmitted = false;
  isLoading: boolean = false;

  constructor(
    private registerService: RegisterService,
    private router: Router
  ) { }

  user:UserDto=new UserDto();

  onSubmit() {
    this.isSubmitted = true;
  
    // Verifica que las contraseñas coincidan
    if (this.password !== this.confirmPassword) {
      this.registrationError = 'The passwords do not match.';
      return;
    }
  
    // Activa el spinner
    this.isLoading = true;
  
    // Llena el objeto usuario
    this.user.email = this.email;
    this.user.name = this.username;
    this.user.password = this.password;
  
    // Realiza la petición al servicio
    this.registerService.registerUser(this.user).subscribe({
      next: (response) => {
        this.isLoading = false; // Detiene el spinner
        if(response.code!=404){
          alert("account create, check your Email")
          this.router.navigate(['/login']); // Redirige al login
      }
      else{
        this.registrationError = response.backendMessage
      }
      },
      error: (err) => {
        this.isLoading = false; // Detiene el spinner
        console.log(err)
        this.registrationError = 'Register failed. Please try again.';
      }
    });
  }
}