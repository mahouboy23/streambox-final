import { signUpUser, signInUser, signOutUser, getCurrentUser } from "./auth.js";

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
    setMessage(signUpMessage, "Password must be at least 6 characters.", "error");
    return;
  }

  setButtonLoading(btn, true, "Creating account...", "Sign Up");
  try {
    await signUpUser(email, password);
    setMessage(signUpMessage, "Account created! You can now sign in.", "success");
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

function setButtonLoading(button, isLoading, loadingText, normalText) {
  button.disabled = isLoading;
  button.textContent = isLoading ? loadingText : normalText;
}

function getErrorMessage(error) {
  if (!error) return "Something went wrong.";
  if (error.message.includes("Invalid login")) return "Wrong email or password.";
  if (error.message.includes("already registered")) return "This email is already registered.";
  if (error.message.includes("Password should")) return "Password must be at least 6 characters.";
  return error.message;
}