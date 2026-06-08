import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Movie, CreateMovieRequest, UpdateMovieRequest } from '../models/movie.model';
import { MovieSuggestion } from '../models/searchHistory.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class MovieService {
  private apiUrl = environment.apiUrl;
  private baseUrl = environment.baseUrl;

  constructor(private http: HttpClient) {}

  private getHeaders() {
    const token = localStorage.getItem('token');
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  getAllMovies(): Observable<Movie[]> {
    return this.http.get<Movie[]>(`${this.apiUrl}/Movies`);
  }
  
  searchMovies(userId: number, searchTerm: string): Observable<Movie[]> {
    return this.http.get<Movie[]>(
      `${this.apiUrl}/Search?userId=${userId}&searchTerm=${searchTerm}`
    );
  }

  getSuggestedMovies(userId: number): Observable<MovieSuggestion[]> {
    return this.http.get<MovieSuggestion[]>(
      `${this.apiUrl}/AutoSuggest/${userId}`,
      { headers: this.getHeaders() }
    );
  }

  getGenres(): Observable<any[]> {
  return this.http.get<any[]>(`${this.apiUrl}/Movies/genres`);
}

addMovie(request: CreateMovieRequest): Observable<any> {
  return this.http.post(`${this.apiUrl}/Movies`, request);
}

updateMovie(request: UpdateMovieRequest): Observable<any> {
  return this.http.put(
    `${this.apiUrl}/Movies`,   // ← stays same, controller fixed
    request,
    { responseType: 'text' }
  );
}

uploadPoster(file: File): Observable<{ path: string }> {
  const formData = new FormData();
  formData.append('file', file);
  return this.http.post<{ path: string }>(
    `${this.apiUrl}/Image/upload`,
    formData
  );
}

deleteMovie(id: number): Observable<any> {
  return this.http.delete(`${this.apiUrl}/Movies/${id}`);
}

getImageUrl(posterPath: string | null): string {
  if (!posterPath || posterPath.trim() === '') {
    return 'assets/placeholder.jpg';   // ← use relative path not localhost
  }

  if (posterPath.startsWith('http')) {
    return posterPath;
  }

  const cleanPath = posterPath
    .replace('~/', '')
    .replace(/^\//, '');

  return `${environment.baseUrl}/${cleanPath}`;  // ← use environment not this.baseUrl
}
}