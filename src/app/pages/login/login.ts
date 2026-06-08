import { Component, ChangeDetectorRef  } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { LoginRequest } from '../../models/auth.model';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {
  loginData: LoginRequest = {
    username: '',
    password: ''
  };

  errorMessage = '';
  isLoading = false;
  showPassword = false;

  constructor(private authService: AuthService, private router: Router, private cdr: ChangeDetectorRef) {}

  onLogin() {
    if (!this.loginData.username || !this.loginData.password) {
      this.errorMessage = 'Please fill in all fields';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.login(this.loginData).subscribe({
      next: (response) => {
        // Save user metrics securely to browser state storage
        localStorage.setItem('token', response.token ?? '');
        localStorage.setItem('user', JSON.stringify(response));
        localStorage.setItem('userID', response.userID?.toString() ?? '');

        this.isLoading = false;
        this.cdr.detectChanges();        // ← force UI update

        // Structured redirection based on identity role mapping
        if (response.roleName === 'Admin') {
          this.router.navigate(['/admin']);
        } else {
          this.router.navigate(['/']);
        }
      },
      error: (err) => {
        // 💡 FORCE the spinning wheel state to turn off immediately 
        this.isLoading = false; 

        console.error('Login engine catch details:', err);

        // Explicit HTTP Status checks that survive production minification drops
        if (err.status === 401) {
          this.errorMessage = err.error?.message || 'Invalid username or password.';
        } else if (err.status === 500) {
          this.errorMessage = 'The server encountered an error. Please try again later.';
        } else if (err.status === 0) {
          this.errorMessage = 'Cannot reach the server. Please check your internet connection or CORS configurations.';
        } else {
          this.errorMessage = err.error?.message || 'An unexpected authentication error occurred.';
        }
      }
    }); 
  }
}