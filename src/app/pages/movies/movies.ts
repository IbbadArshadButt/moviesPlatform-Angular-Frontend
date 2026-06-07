import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MovieService } from '../../services/movie';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { Movie } from '../../models/movie.model';
import { AddToCartRequest } from '../../models/cart.model';

@Component({
  selector: 'app-movies',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './movies.html',
  styleUrl: './movies.css'
})
export class Movies implements OnInit {
  allMovies: Movie[] = [];
  filteredMovies: Movie[] = [];
  searchTerm = '';
  selectedGenre = '';
  genres: string[] = [];
  isLoading = false;
  isInitialized = false;
  errorMessage = '';
  successMessage = '';
  addingToCart: { [key: number]: boolean } = {};

  constructor(
    private movieService: MovieService,
    private authService: AuthService,
    private cartService: CartService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    this.loadMovies();
  }

  loadMovies() {
    this.isLoading = true;
    this.isInitialized = false;
    this.movieService.getAllMovies().subscribe({
      next: (movies) => {
        this.allMovies = movies;
        this.filteredMovies = movies;
        this.extractGenres(movies);
        this.isLoading = false;
        this.isInitialized = true;
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = 'Failed to load movies';
        this.isLoading = false;
        this.isInitialized = true;
        this.cdr.detectChanges();
      }
    });
  }

  extractGenres(movies: Movie[]) {
    const genreSet = new Set<string>();
    movies.forEach(m => {
      if (m.genre) {                          // ← genre string not genres array
        m.genre.split(',').forEach(g => {
          const trimmed = g.trim();
          if (trimmed) genreSet.add(trimmed);
        });
      }
    });
    this.genres = Array.from(genreSet).sort();
  }

  onSearch() {
    this.applyFilters();

    if (this.searchTerm.trim()) {
      const userId = this.authService.getUserID();
      this.movieService.searchMovies(userId, this.searchTerm).subscribe({
        next: (results) => {
          this.filteredMovies = results;
          this.cdr.detectChanges();
        },
        error: () => {
          this.applyFilters();
        }
      });
    }
  }

  applyFilters() {
    let movies = [...this.allMovies];

    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      movies = movies.filter(m =>
        m.title.toLowerCase().includes(term) ||
        m.description?.toLowerCase().includes(term) ||
        m.genre?.toLowerCase().includes(term)   // ← genre is string, use includes
      );
    }

    if (this.selectedGenre) {
      movies = movies.filter(m =>
        m.genre?.toLowerCase().includes(  // ← genre is string, use includes
          this.selectedGenre.toLowerCase()
        )
      );
    }

    this.filteredMovies = movies;
  }

  onGenreChange() {
    this.applyFilters();
  }

  clearFilters() {
    this.searchTerm = '';
    this.selectedGenre = '';
    this.filteredMovies = [...this.allMovies];
  }

  addToCart(movie: Movie) {
    const userId = this.authService.getUserID();
    this.addingToCart[movie.movieID] = true;

    const request: AddToCartRequest = {
      movieID:   movie.movieID,
      quantity:  1,
      unitPrice: movie.price
    };

    this.cartService.addToCart(userId, request).subscribe({
      next: () => {
        this.addingToCart[movie.movieID] = false;
        this.successMessage = `"${movie.title}" added to cart!`;
        setTimeout(() => this.successMessage = '', 3000);
        this.cdr.detectChanges();
      },
      error: () => {
        this.addingToCart[movie.movieID] = false;
        this.errorMessage = 'Failed to add to cart';
        setTimeout(() => this.errorMessage = '', 3000);
        this.cdr.detectChanges();
      }
    });
  }

  getImageUrl(posterPath: string | null): string {
    return this.movieService.getImageUrl(posterPath);
  }
}