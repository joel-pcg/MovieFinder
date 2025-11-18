export interface Movie {
  id: string;
  tmdbId?: number;
  title: string;
  year: string;
  poster: string;
  rating: string;
  genre?: string;
  actors?: string;
  plot?: string;
  imdbRating: string;
}

// Tipo unificado para detalles de películas (de cualquier fuente)
export interface MovieDetails {
  Title: string;
  Year: string;
  Rated: string;
  Released: string;
  Runtime: string;
  Genre: string;
  Director: string;
  Writer?: string;
  Actors: string;
  Plot: string;
  Language?: string;
  Country?: string;
  Awards: string;
  Poster: string;
  Ratings?: Array<{ Source: string; Value: string }>;
  Metascore?: string;
  imdbRating: string;
  imdbVotes: string;
  imdbID?: string;
  Type?: string;
  DVD?: string;
  BoxOffice?: string;
  Production?: string;
  Website?: string;
  Response?: string;
}