export interface MovieSuggestion {
  movieID: number;
  title: string;
  description: string;
  releaseDate: string | null;  // DateTime? → string | null in TS
  price: number;
  duration: number;
  rating: number;
  posterPath: string;
  genres: string;
}