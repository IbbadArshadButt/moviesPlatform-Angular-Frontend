import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { MovieService } from '../../services/movie';
import { AuthService } from '../../services/auth';
import { Movie } from '../../models/movie.model';
import { MovieSuggestion } from '../../models/searchHistory.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class HomeComponent implements OnInit {
  allMovies: Movie[] = [];
  suggestedMovies: MovieSuggestion[] = [];
  isLoggedIn = false;
  isLoading = false;
  isInitialized = false;
  errorMessage = '';

  constructor(
    private movieService: MovieService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef    // ← inject this
  ) {}

  ngOnInit() {
    this.isLoggedIn = this.authService.isLoggedIn();

    if (this.isLoggedIn) {
      this.loadSuggestedMovies();
    } else {
      this.loadAllMovies();
    }
  }

  loadAllMovies() {
    this.isLoading = true;
    this.isInitialized = false;
    this.movieService.getAllMovies().subscribe({
      next: (movies) => {
        this.allMovies = movies;
        this.isLoading = false;
        this.isInitialized = true;
        this.cdr.detectChanges();      // ← force UI update
      },
      error: (err) => {
        console.error('Movies error:', err);
        this.errorMessage = 'Failed to load movies';
        this.isLoading = false;
        this.isInitialized = true;
        this.cdr.detectChanges();      // ← force UI update
      }
    });
  }

  loadSuggestedMovies() {
    this.isLoading = true;
    this.isInitialized = false;
    const userId = this.authService.getUserID();
    this.movieService.getSuggestedMovies(userId).subscribe({
      next: (movies) => {
        this.suggestedMovies = movies;
        this.isLoading = false;
        this.isInitialized = true;
        this.cdr.detectChanges();      // ← force UI update
      },
      error: () => {
        this.loadAllMovies();
      }
    });
  }

  addToCart(movie: any) {
    if (!this.isLoggedIn) {
      this.router.navigate(['/login']);
      return;
    }
    this.router.navigate(['/cart']);
  }

  getStars(rating: number): number[] {
    return Array(Math.round(rating)).fill(0);
  }

  getImageUrl(posterPath: string | null): string {
    return this.movieService.getImageUrl(posterPath);
  }
}