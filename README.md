# StreamBox

StreamBox is a responsive movie browsing web app built with HTML, CSS, and JavaScript. The project is prepared for Supabase authentication and TMDB movie data.

## Current Status

This repository currently contains the project structure and starter UI:

- Sign-in and sign-up forms
- Protected app layout
- Movie search area
- Movie grid container
- Movie details modal
- Separate JavaScript files for authentication and movie API work
- Local configuration example for API keys

The Supabase and TMDB features are prepared as module stubs and will be connected during the next development steps.

## Team Members

- Mahouna Djokpe
- Merry Bassoum
- Mariama Sanyang
- Hakeem Kalenga

## Technologies

- HTML
- CSS
- JavaScript
- Supabase
- TMDB API

## Project Files

```text
streambox-final/
+-- index.html
+-- styles.css
+-- script.js
+-- auth.js
+-- tmdb.js
+-- config.example.js
+-- README.md
```

## Setup

Create a local `config.js` file using the same format as `config.example.js`:

```js
export const SUPABASE_URL = "your_supabase_project_url";
export const SUPABASE_ANON_KEY = "your_supabase_anon_key";
export const TMDB_API_KEY = "your_tmdb_api_key";
```

The real `config.js` file is ignored by Git so API keys are not uploaded to GitHub.

## Run Locally

Because the project uses JavaScript modules, run it with a local server:

```bash
python -m http.server 5173
```

Then open:

```text
http://127.0.0.1:5173/
```

## Next Steps

- Connect Supabase sign-up, sign-in, session detection, and sign-out.
- Connect TMDB popular movies, search, and movie details.
- Improve movie cards, modal content, loading states, and responsive polish.
- Test the full app flow with real API keys.


## Security Note

`config.js` is ignored by Git and must never be committed to GitHub.
It contains private API keys that must stay only on your local machine.

Only two keys are used in this frontend:
- **Supabase anon public key** — safe for frontend use
- **TMDB API key** — public read-only access

The Supabase **service role key** must NEVER be placed in frontend code.
It has full database permissions and would be visible to anyone
who opens the browser developer tools.