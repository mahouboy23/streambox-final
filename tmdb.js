import { TMDB_API_KEY } from "./config.js";

export const TMDB_BASE_URL = "https://api.themoviedb.org/3";
export const TMDB_IMAGE_BASE_URL = "https://image.tmdb.org/t/p";

export function isTmdbConfigured() {
  return Boolean(TMDB_API_KEY) && !TMDB_API_KEY.includes("YOUR_");
}

export function getPosterUrl(path, size = "w500") {
  return path ? `${TMDB_IMAGE_BASE_URL}/${size}${path}` : "";
}

export async function fetchPopularMovies(page = 1) {
  const response = await fetch(
    `${TMDB_BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}&page=${page}`,
  );
  if (!response.ok) throw new Error("Failed to fetch popular movies.");
  const data = await response.json();
  return data;
}

export async function searchMovies(query, page = 1) {
  const response = await fetch(
    `${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}&page=${page}`,
  );
  if (!response.ok) throw new Error("Failed to search movies.");
  const data = await response.json();
  return data;
}

export async function fetchMovieDetails(movieId) {
  const response = await fetch(
    `${TMDB_BASE_URL}/movie/${movieId}?api_key=${TMDB_API_KEY}`,
  );
  if (!response.ok) throw new Error("Failed to fetch movie details.");
  const data = await response.json();
  return data;
}

export async function fetchGenres() {
  const response = await fetch(
    `${TMDB_BASE_URL}/genre/movie/list?api_key=${TMDB_API_KEY}`,
  );
  if (!response.ok) throw new Error("Failed to fetch genres.");
  const data = await response.json();
  return data.genres;
}

export async function fetchMovieVideos(movieId) {
  const response = await fetch(
    `${TMDB_BASE_URL}/movie/${movieId}/videos?api_key=${TMDB_API_KEY}`,
  );
  if (!response.ok) throw new Error("Failed to fetch movie videos.");
  const data = await response.json();
  return data.results;
}
