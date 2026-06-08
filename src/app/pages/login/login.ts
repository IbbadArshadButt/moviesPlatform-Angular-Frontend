import { Component } from '@angular/core';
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

  constructor(private authService: AuthService, private router: Router) {}

  onLogin() {
    if (!this.loginData.username || !this.loginData.password) {
      this.errorMessage = 'Please fill in all fields';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.login(this.loginData).subscribe({
  next: (response) => {
    // save user and token to localStorage
    localStorage.setItem('token', response.token ?? '');
    localStorage.setItem('user', JSON.stringify(response));
    localStorage.setItem('userID', response.userID?.toString() ?? '');

    this.isLoading = false;

    // redirect based on role
    if (response.roleName === 'Admin') {
      this.router.navigate(['/admin']);
    } else {
      this.router.navigate(['/']);
    }
  },
  error: (err) => {
    // 💡 ALWAYS kill the loading spinner immediately
    this.isLoading = false; 

    console.error('Login engine catch:', err); // Helpful for debugging in browser console

    if (err.status === 401) {
      // Handles your clean backend Unauthorized response
      this.errorMessage = err.error?.message || 'Invalid username or password.';
    } else if (err.status === 500) {
      // Handles an internal backend crash
      this.errorMessage = 'The server encountered an error. Please try again later.';
    } else if (err.status === 0) {
      // Handles network disconnection / CORS configuration blocking issues
      this.errorMessage = 'Cannot reach the server. Please check your internet connection.';
    } else {
      // Fallback message
      this.errorMessage = err.error?.message || 'An unexpected authentication error occurred.';
    }
  }
});
  }
}