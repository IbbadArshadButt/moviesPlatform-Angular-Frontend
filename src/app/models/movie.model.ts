export interface Movie {
  movieID: number;
  title: string;
  description: string;
  genre: string;
  price: number;
  rating: number;
  releaseDate: string | null;
  posterPath: string | null;
  duration: number;
}

export interface MovieDetail {
  movieID: number;
  title: string;
  description: string | null;
  price: number;
  genres: string[];
}

export interface MovieResponse {
  movieID: number;
  title: string;
  genre: string;
  releaseDate: string | null;   // ← string not number
  description: string;
  posterPath: string | null;
  price: number;
  rating: number;
  duration: number;
}

export interface CreateMovieRequest {
  title: string;
  description: string | null;
  duration: number | null;
  releaseDate: string;
  price: number;
  posterPath: string | null;
  rating: number | null;
  genreIds: number[];
  createdBy: number;            // ← add this
}

export interface UpdateMovieRequest {
  movieID: number | null;
  title: string;
  releaseDate: string;
  description: string;
  price: number;
  duration: number | null;
  rating: number | null;
  posterPath?: string;
  genreIDs: string;
}

export interface Genre {
  genreId: number;
  genreName: string;
}