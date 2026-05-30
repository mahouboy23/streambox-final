import { TMDB_API_KEY } from "./config.js";

export const TMDB_BASE_URL = "https://api.themoviedb.org/3";
export const TMDB_IMAGE_BASE_URL = "https://image.tmdb.org/t/p";

export function isTmdbConfigured() {
  return Boolean(TMDB_API_KEY)
    && !TMDB_API_KEY.includes("YOUR_");
}

export function getPosterUrl(path, size = "w500") {
  return path ? `${TMDB_IMAGE_BASE_URL}/${size}${path}` : "";
}

export async function fetchPopularMovies() {
  throw new Error("TMDB popular movies request is not implemented yet.");
}

export async function searchMovies() {
  throw new Error("TMDB search request is not implemented yet.");
}

export async function fetchMovieDetails() {
  throw new Error("TMDB movie details request is not implemented yet.");
}

export async function fetchGenres() {
  throw new Error("TMDB genre request is not implemented yet.");
}
