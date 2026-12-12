import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { RegisterService } from '../services/register.service';

@Component({
    selector: 'app-activate-message',
    templateUrl: './activate-message.component.html',
    styleUrls: ['./activate-message.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class ActivateMessageComponent implements OnInit {

  loading: boolean = true;
  successMessage: string = '';
  errorMessage: string = '';

  constructor(private route: ActivatedRoute, private registerServcie:RegisterService, private router: Router) {}

  ngOnInit(): void {
    // Obtener el parámetro token de la URL
    const token = this.route.snapshot.queryParamMap.get('token');
    console.log(token);
    if (token) {
      this.activateUser(token);
    } else {
      this.loading = false;
      this.errorMessage = 'Invalid activation token.';
    }
  }

  activateUser(token: string): void {
    
    this.registerServcie.ActivateUser(token).subscribe({
      next: () => {
        this.loading = false;
        this.successMessage = 'User activated successfully!';
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err?.error || 'Failed to activate the user. or already activated';
      }
    });
  }



  cancel(): void {
    // Redirigir al login
    this.router.navigate(['/login']);
  }

  
}