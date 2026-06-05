import { signUpUser, signInUser, signOutUser, getCurrentUser } from "./auth.js";
import {
  isTmdbConfigured,
  fetchPopularMovies,
  searchMovies,
  fetchMovieDetails,
  fetchMovieVideos,
  fetchGenres,
  getPosterUrl,
} from "./tmdb.js";

// Auth elements
const authScreen = document.getElementById("authScreen");
const appScreen = document.getElementById("appScreen");
const signInForm = document.getElementById("signInForm");
const signUpForm = document.getElementById("signUpForm");
const signInMessage = document.getElementById("signInMessage");
const signUpMessage = document.getElementById("signUpMessage");
const userEmail = document.getElementById("userEmail");
const signOutBtn = document.getElementById("signOutBtn");

// App elements
const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");
const searchInput = document.getElementById("search");
const genreSelect = document.getElementById("genreSelect");
const movieGrid = document.getElementById("movieGrid");
const stateMessage = document.getElementById("stateMessage");
const loadMoreBtn = document.getElementById("loadMoreBtn");

// Modal elements
const movieModal = document.getElementById("movieModal");
const closeModal = document.getElementById("closeModal");
const modalPoster = document.getElementById("modalPoster");
const modalTitle = document.getElementById("modalTitle");
const modalDescription = document.getElementById("modalDescription");
const modalYear = document.getElementById("modalYear");
const modalRating = document.getElementById("modalRating");
const modalGenre = document.getElementById("modalGenre");
const modalRuntime = document.getElementById("modalRuntime");
const trailerBox = document.getElementById("trailerBox");

// State
const movieState = {
  currentPage: 1,
  currentQuery: "",
  currentGenreId: "",
  genresById: new Map(),
};

init();

async function init() {
  bindEvents();
  const user = await getCurrentUser();
  if (user) {
    showLoggedInView(user.email);
  } else {
    showLoggedOutView();
  }
}

function bindEvents() {
  signInForm.addEventListener("submit", handleSignIn);
  signUpForm.addEventListener("submit", handleSignUp);
  signOutBtn.addEventListener("click", handleSignOut);

  menuBtn.addEventListener("click", () => {
    navLinks.classList.toggle("show");
  });

  navLinks.addEventListener("click", () => {
    navLinks.classList.remove("show");
  });

  let searchTimeout;
  searchInput.addEventListener("input", () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      movieState.currentQuery = searchInput.value.trim();
      movieState.currentPage = 1;
      movieGrid.innerHTML = "";
      loadMovies(true);
    }, 400);
  });

  genreSelect.addEventListener("change", () => {
    movieState.currentGenreId = genreSelect.value;
    movieState.currentPage = 1;
    movieGrid.innerHTML = "";
    loadMovies(true);
  });

  loadMoreBtn.addEventListener("click", () => {
    movieState.currentPage += 1;
    loadMovies(false);
  });

  movieGrid.addEventListener("click", (event) => {
    const card = event.target.closest("[data-movie-id]");
    if (!card) return;
    const movieId = card.dataset.movieId;
    openModal(movieId);
  });

  closeModal.addEventListener("click", () => {
    movieModal.close();
  });
}

//  Auth handlers

async function handleSignIn(event) {
  event.preventDefault();
  const email = signInForm.querySelector("input[type='email']").value.trim();
  const password = signInForm.querySelector("input[type='password']").value;
  const btn = signInForm.querySelector("button[type='submit']");

  if (!email || !password) {
    setMessage(signInMessage, "Please enter your email and password.", "error");
    return;
  }

  setButtonLoading(btn, true, "Signing in...", "Sign In");
  try {
    const data = await signInUser(email, password);
    signInForm.reset();
    setMessage(signInMessage, "");
    showLoggedInView(data.user.email);
  } catch (error) {
    setMessage(signInMessage, getErrorMessage(error), "error");
  } finally {
    setButtonLoading(btn, false, "Signing in...", "Sign In");
  }
}

async function handleSignUp(event) {
  event.preventDefault();
  const email = signUpForm.querySelector("input[type='email']").value.trim();
  const inputs = signUpForm.querySelectorAll("input[type='password']");
  const password = inputs[0].value;
  const confirmPassword = inputs[1].value;
  const btn = signUpForm.querySelector("button[type='submit']");

  if (password !== confirmPassword) {
    setMessage(signUpMessage, "Passwords do not match.", "error");
    return;
  }
  if (password.length < 6) {
    setMessage(
      signUpMessage,
      "Password must be at least 6 characters.",
      "error",
    );
    return;
  }

  setButtonLoading(btn, true, "Creating account...", "Sign Up");
  try {
    await signUpUser(email, password);
    setMessage(
      signUpMessage,
      "Account created! You can now sign in.",
      "success",
    );
    signUpForm.reset();
  } catch (error) {
    setMessage(signUpMessage, getErrorMessage(error), "error");
  } finally {
    setButtonLoading(btn, false, "Creating account...", "Sign Up");
  }
}

async function handleSignOut() {
  try {
    await signOutUser();
    showLoggedOutView();
  } catch (error) {
    console.error("Sign out error:", error.message);
  }
}

//  View switching

async function showLoggedInView(email) {
  authScreen.classList.add("hidden");
  appScreen.classList.remove("hidden");
  userEmail.textContent = email;
  await loadGenres();
  loadMovies(true);
}

function showLoggedOutView() {
  authScreen.classList.remove("hidden");
  appScreen.classList.add("hidden");
  userEmail.textContent = "";
  signInForm.reset();
  signUpForm.reset();
  setMessage(signInMessage, "");
  setMessage(signUpMessage, "");
}

//  Genres

async function loadGenres() {
  if (!isTmdbConfigured()) return;
  try {
    const genres = await fetchGenres();
    genres.forEach((g) => movieState.genresById.set(g.id, g.name));
    genreSelect.innerHTML = `<option value="">All Genres</option>`;
    genres.forEach((g) => {
      const option = document.createElement("option");
      option.value = g.id;
      option.textContent = g.name;
      genreSelect.appendChild(option);
    });
  } catch (error) {
    console.error("Failed to load genres:", error.message);
  }
}

//  Movies

async function loadMovies(reset) {
  if (!isTmdbConfigured()) {
    showState("Add your TMDB API key to config.js to load movies.");
    return;
  }

  showState("Loading movies...");
  loadMoreBtn.classList.add("hidden");

  try {
    let data;
    if (movieState.currentQuery) {
      data = await searchMovies(
        movieState.currentQuery,
        movieState.currentPage,
      );
    } else {
      data = await fetchPopularMovies(movieState.currentPage);
    }

    let movies = data.results;

    // Filter by genre on the client side
    if (movieState.currentGenreId) {
      movies = movies.filter((m) =>
        m.genre_ids.includes(Number(movieState.currentGenreId)),
      );
    }

    if (reset) movieGrid.innerHTML = "";

    if (movies.length === 0 && movieState.currentPage === 1) {
      showState("No movies found. Try a different search.");
      return;
    }

    showState("");
    movies.forEach((movie) => {
      movieGrid.appendChild(createMovieCard(movie));
    });

    if (data.page < data.total_pages) {
      loadMoreBtn.classList.remove("hidden");
    }
  } catch (error) {
    showState(
      "Could not load movies. Please check your connection and try again.",
    );
    console.error(error.message);
  }
}

function createMovieCard(movie) {
  const card = document.createElement("div");
  card.className = "movie-card";
  card.dataset.movieId = movie.id;

  const posterUrl = getPosterUrl(movie.poster_path);
  const year = movie.release_date ? movie.release_date.slice(0, 4) : "N/A";
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "N/A";

  const genreNames = movie.genre_ids
    .map((id) => movieState.genresById.get(id))
    .filter(Boolean)
    .slice(0, 2)
    .join(" • ");

  card.innerHTML = `
    <div class="card-poster">
      ${
        posterUrl
          ? `<img src="${posterUrl}" alt="${movie.title} poster" loading="lazy" />`
          : `<div class="card-poster-placeholder">No Image</div>`
      }
    </div>
    <div class="card-body">
      <p class="card-genre">${genreNames || "Movie"}</p>
      <h3 class="card-title">${movie.title}</h3>
      <div class="card-meta">
        <span class="card-year">${year}</span>
        <span class="card-rating">⭐ ${rating}</span>
      </div>
      <p class="card-overview">${
        movie.overview
          ? movie.overview.slice(0, 100) + "..."
          : "No description available."
      }</p>
    </div>
  `;
  return card;
}

//  Modal

async function openModal(movieId) {
  // Reset modal
  modalTitle.textContent = "Loading...";
  modalDescription.textContent = "";
  modalYear.textContent = "";
  modalRating.textContent = "";
  modalGenre.textContent = "";
  modalRuntime.textContent = "";
  modalPoster.innerHTML = "";
  trailerBox.innerHTML = "Loading trailer...";
  movieModal.showModal();

  try {
    const movie = await fetchMovieDetails(movieId);

    // Poster
    const posterUrl = getPosterUrl(movie.poster_path);
    if (posterUrl) {
      modalPoster.innerHTML = `<img src="${posterUrl}" alt="${movie.title} poster" />`;
    } else {
      modalPoster.style.background =
        "linear-gradient(135deg, #f97316, #14b8a6)";
    }

    // Details
    modalTitle.textContent = movie.title;
    modalDescription.textContent =
      movie.overview || "No description available.";
    modalYear.textContent = movie.release_date
      ? movie.release_date.slice(0, 4)
      : "N/A";
    modalRating.textContent = movie.vote_average
      ? "⭐ " + movie.vote_average.toFixed(1)
      : "No rating";
    modalRuntime.textContent = movie.runtime ? movie.runtime + " min" : "";
    modalGenre.textContent = movie.genres
      ? movie.genres
          .map((g) => g.name)
          .slice(0, 2)
          .join(" • ")
      : "";
  } catch (error) {
    modalTitle.textContent = "Could not load movie details.";
  }

  // Trailer
  try {
    const videos = await fetchMovieVideos(movieId);
    const trailer = findTrailer(videos);
    if (!trailer) {
      trailerBox.textContent = "No trailer available for this movie.";
    } else {
      trailerBox.innerHTML = `
        <iframe
          src="https://www.youtube.com/embed/${trailer.key}"
          title="Movie trailer"
          allowfullscreen>
        </iframe>`;
    }
  } catch (error) {
    trailerBox.textContent = "Trailer could not be loaded.";
  }
}

function findTrailer(videos) {
  return (
    videos.find((v) => v.site === "YouTube" && v.type === "Trailer") ||
    videos.find((v) => v.site === "YouTube")
  );
}

//  Helpers

function showState(message) {
  stateMessage.textContent = message;
}

function setMessage(element, message) {
  element.textContent = message;
}

function setButtonLoading(button, isLoading, loadingText, normalText) {
  button.disabled = isLoading;
  button.textContent = isLoading ? loadingText : normalText;
}

function getErrorMessage(error) {
  if (!error) return "Something went wrong.";
  if (error.message.includes("Invalid login"))
    return "Wrong email or password.";
  if (error.message.includes("already registered"))
    return "This email is already registered.";
  if (error.message.includes("Password should"))
    return "Password must be at least 6 characters.";
  return error.message;
}
