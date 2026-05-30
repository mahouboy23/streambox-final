const authScreen = document.getElementById("authScreen");
const appScreen = document.getElementById("appScreen");
const signInForm = document.getElementById("signInForm");
const signUpForm = document.getElementById("signUpForm");
const signInMessage = document.getElementById("signInMessage");
const signUpMessage = document.getElementById("signUpMessage");
const userEmail = document.getElementById("userEmail");
const signOutBtn = document.getElementById("signOutBtn");

const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");
const searchInput = document.getElementById("search");
const movieGrid = document.getElementById("movieGrid");
const stateMessage = document.getElementById("stateMessage");

const movieModal = document.getElementById("movieModal");
const closeModal = document.getElementById("closeModal");

init();

function init() {
  bindEvents();
  showLoggedOutView();
}

function bindEvents() {
  signInForm.addEventListener("submit", handleSignIn);
  signUpForm.addEventListener("submit", handleSignUp);
  signOutBtn.addEventListener("click", showLoggedOutView);

  menuBtn.addEventListener("click", () => {
    navLinks.classList.toggle("show");
  });

  navLinks.addEventListener("click", () => {
    navLinks.classList.remove("show");
  });

  searchInput.addEventListener("input", () => {
    showState("TMDB search will be connected in the API integration step.");
  });

  movieGrid.addEventListener("click", (event) => {
    const card = event.target.closest("[data-movie-id]");
    if (!card) return;
    movieModal.showModal();
  });

  closeModal.addEventListener("click", () => {
    movieModal.close();
  });
}

function handleSignIn(event) {
  event.preventDefault();
  setMessage(signInMessage, "Supabase sign-in will be connected in auth.js.");

  // Temporary preview so the protected layout can be checked before auth is connected.
  showLoggedInView("demo.user@example.com");
}

function handleSignUp(event) {
  event.preventDefault();
  setMessage(signUpMessage, "Supabase sign-up will be connected in auth.js.");
}

function showLoggedInView(email) {
  authScreen.classList.add("hidden");
  appScreen.classList.remove("hidden");
  userEmail.textContent = email;
  renderEmptyMovieState();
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

function renderEmptyMovieState() {
  movieGrid.innerHTML = "";
  showState("Movie cards will appear here after TMDB is connected.");
}

function showState(message) {
  stateMessage.textContent = message;
}

function setMessage(element, message) {
  element.textContent = message;
}
