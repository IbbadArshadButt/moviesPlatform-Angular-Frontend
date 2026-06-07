import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MovieService } from '../../services/movie';
import { AuthService } from '../../services/auth';
import { Movie, CreateMovieRequest, UpdateMovieRequest } from '../../models/movie.model';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin.html',
  styleUrl: './admin.css'
})
export class Admin implements OnInit {
  allMovies: Movie[] = [];
  filteredMovies: Movie[] = [];
  genres: string[] = [];
  genreList: { genreId: number; genreName: string }[] = [];
  searchTerm = '';
  isLoading = false;
  isInitialized = false;
  errorMessage = '';
  successMessage = '';

  showModal = false;
  isEditMode = false;
  isSaving = false;
  deletingId: number | null = null;
  editingMovieId: number | null = null;

  // Add these properties
  uploadingPoster = false;
  posterPreview: string | null = null;

  // ← initialize with literal — NO service calls here
  movieForm: CreateMovieRequest = {
    title: '',
    description: null,
    duration: null,
    releaseDate: new Date().toISOString().split('T')[0],
    price: 0,
    posterPath: null,
    rating: null,
    genreIds: [],
    createdBy: 0   // ← set properly in ngOnInit
  };

  constructor(
    private movieService: MovieService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    if (!this.authService.isAdmin()) {
      this.router.navigate(['/']);
      return;
    }
    // ← safe to call authService here
    this.movieForm.createdBy = this.authService.getUserID();
    this.loadMovies();
    this.loadGenres();
  }

  getEmptyForm(): CreateMovieRequest {
    return {
      title: '',
      description: null,
      duration: null,
      releaseDate: new Date().toISOString().split('T')[0],
      price: 0,
      posterPath: null,
      rating: null,
      genreIds: [],
      createdBy: this.authService.getUserID()  // ← safe — only called after constructor
    };
  }

  loadMovies() {
    this.isLoading = true;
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

  loadGenres() {
    this.movieService.getGenres().subscribe({
      next: (genres) => {
        this.genreList = genres;
        this.genres = genres.map(g => g.genreName);
        this.cdr.detectChanges();
      },
      error: () => {}
    });
  }

  extractGenres(movies: Movie[]) {
    const genreSet = new Set<string>();
    movies.forEach(m => {
      if (m.genre) {
        m.genre.split(',').forEach(g => {
          const trimmed = g.trim();
          if (trimmed) genreSet.add(trimmed);
        });
      }
    });
    if (this.genreList.length === 0) {
      this.genres = Array.from(genreSet).sort();
    }
  }

  onSearch() {
    if (!this.searchTerm.trim()) {
      this.filteredMovies = [...this.allMovies];
      return;
    }
    const term = this.searchTerm.toLowerCase();
    this.filteredMovies = this.allMovies.filter(m =>
      m.title.toLowerCase().includes(term) ||
      m.description?.toLowerCase().includes(term) ||
      m.genre?.toLowerCase().includes(term)
    );
  }

  openAddModal() {
    this.isEditMode = false;
    this.movieForm = this.getEmptyForm();  // ← safe — called after constructor
    this.showModal = true;
  }

  openEditModal(movie: Movie) {
  this.isEditMode = true;
  this.editingMovieId = movie.movieID;
  this.posterPreview = null;  // ← reset preview

  // clean poster path — remove ~/ prefix if exists
  const cleanPosterPath = movie.posterPath
    ?.replace('~/', '')   // ← remove tilde prefix
    ?? null;

  this.movieForm = {
    title:       movie.title,
    description: movie.description ?? null,
    duration:    movie.duration ?? null,
    releaseDate: movie.releaseDate
                 ? new Date(movie.releaseDate).toISOString().split('T')[0]
                 : new Date().toISOString().split('T')[0],
    price:       movie.price,
    posterPath:  cleanPosterPath,            // ← cleaned path
    rating:      movie.rating ?? null,
    genreIds:    this.getGenreIdsFromString(movie.genre),
    createdBy:   this.authService.getUserID()
  };
  this.showModal = true;
}

// Add this method
onPosterFileSelected(event: Event) {
  const input = event.target as HTMLInputElement;
  if (!input.files || input.files.length === 0) return;

  const file = input.files[0];
  this.uploadingPoster = true;

  // show preview immediately
  const reader = new FileReader();
  reader.onload = () => {
    this.posterPreview = reader.result as string;
    this.cdr.detectChanges();
  };
  reader.readAsDataURL(file);

  // upload to backend
  this.movieService.uploadPoster(file).subscribe({
    next: (response) => {
      console.log('Upload response:', response);           // ← what path comes back?
      console.log('Path saved:', response.path);
      this.movieForm.posterPath = response.path;  // ← save returned path
      console.log('movieForm.posterPath:', this.movieForm.posterPath);
      this.uploadingPoster = false;
      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error('Upload error:', err);
      this.uploadingPoster = false;
      this.errorMessage = 'Failed to upload poster';
      this.cdr.detectChanges();
    }
  });
}

  getGenreIdsFromString(genreString: string): number[] {
    if (!genreString || this.genreList.length === 0) return [];
    return genreString.split(',')
      .map(name => name.trim())
      .map(name => this.genreList.find(g => g.genreName === name)?.genreId ?? 0)
      .filter(id => id > 0);
  }

  closeModal() {
  this.showModal = false;
  this.isEditMode = false;
  this.editingMovieId = null;
  this.posterPreview = null;   // ← reset preview
  this.movieForm = this.getEmptyForm();
}

  toggleGenre(genreId: number) {
    const index = this.movieForm.genreIds.indexOf(genreId);
    if (index > -1) {
      this.movieForm.genreIds.splice(index, 1);
    } else {
      this.movieForm.genreIds.push(genreId);
    }
  }

  isGenreSelected(genreId: number): boolean {
    return this.movieForm.genreIds.includes(genreId);
  }

  saveMovie() {
    if (!this.movieForm.title || this.movieForm.price <= 0) {
      this.errorMessage = 'Title and price are required';
      return;
    }

    this.errorMessage = '';
    this.isSaving = true;

    if (this.isEditMode && this.editingMovieId) {
      const updateRequest: UpdateMovieRequest = {
        movieID:     this.editingMovieId,
        title:       this.movieForm.title,
        description: this.movieForm.description ?? '',
        releaseDate: this.movieForm.releaseDate,
        price:       this.movieForm.price,
        duration:    this.movieForm.duration,
        posterPath:  this.movieForm.posterPath ?? '',
        rating:      this.movieForm.rating,
        genreIDs:    this.movieForm.genreIds.join(',')
      };
      
      console.log('Final update request:', JSON.stringify(updateRequest));

      this.movieService.updateMovie(updateRequest).subscribe({
        next: () => {
          this.isSaving = false;
          this.successMessage = 'Movie updated successfully';
          this.closeModal();
          this.loadMovies();
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (err) => {
          console.error('Update error:', err.error);
          this.isSaving = false;
          this.errorMessage = err.error?.title ?? 'Failed to update movie';
          this.cdr.detectChanges();
        }
      });

    } else {
      this.movieService.addMovie(this.movieForm).subscribe({
        next: () => {
          this.isSaving = false;
          this.successMessage = 'Movie added successfully';
          this.closeModal();
          this.loadMovies();
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (err) => {
          console.error('Add error:', err.error);
          this.isSaving = false;
          this.errorMessage = err.error?.title ?? 'Failed to add movie';
          this.cdr.detectChanges();
        }
      });
    }
  }

  deleteMovie(id: number) {
    if (!confirm('Are you sure you want to delete this movie?')) return;
    this.deletingId = id;
    this.movieService.deleteMovie(id).subscribe({
      next: () => {
        this.deletingId = null;
        this.successMessage = 'Movie deleted successfully';
        this.loadMovies();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.deletingId = null;
        this.errorMessage = 'Failed to delete movie';
      }
    });
  }

  getImageUrl(posterPath: string | null): string {
    return this.movieService.getImageUrl(posterPath);
  }
}