<p align="center">
  <img src="images/title.png" alt="EgWorst" width="360">
</p>

<p align="center">
  A simple movie and TV show streaming site built with plain HTML, CSS and JavaScript.<br>
  Made by university students for our <strong>Web And Networks</strong> project.
</p>

---

## Features

**For viewers**
- Browse the full catalog of movies and shows as a poster grid
- Search by title, genre, cast or tag
- Filter by tag (Action, Drama, Comedy, ...) with one click
- Watch page with a built-in video player
- Shows have an **Episodes** grid: numbered buttons per season, season tabs, Previous / Next buttons, and auto-play of the next episode
- Poster, description, cast, genre, year and tags shown under the player

**For admins**
- Login page that protects the dashboard
- Add, edit and delete movies and shows
- Dashboard counters for total movies and total shows
- Quick-pick tag buttons, or type your own tags
- Add a whole season in one go with a path pattern, for example `videos/my-show/S{season2}E{ep2}.mp4` for episodes 1 to 10
- Adding a season to a show with the same title merges it into the existing show

## Tech stack

| Part | Technology |
| --- | --- |
| Pages | HTML5 |
| Styling | CSS3 (single `style.css`, responsive grid) |
| Logic | Vanilla JavaScript, no frameworks or build step |
| Storage | Browser `localStorage` (catalog) and `sessionStorage` (selected title) |

## Project structure

```
.
├── index.html        # Home page
├── movies.html       # Browse, search and filter
├── watch.html        # Player and episodes grid
├── admin-login.html  # Admin login
├── admin.html        # Admin dashboard (add / edit / delete)
├── movies.js         # Catalog logic shared by movies and admin pages
├── style.css         # Site styles
├── favicon.ico
├── images/
│   ├── title.png     # EgWorst wordmark (top bar and home page)
│   ├── logo.png      # Icon logo
│   └── favicon.png   # Browser tab icon
└── videos/           # Put your MP4 files here (not included)
```

## Getting started

1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd <your-repo-folder>
   ```
2. Start a local server (recommended so video and image paths behave like a real site):
   ```bash
   python -m http.server 8000
   ```
   Then open <http://localhost:8000>.
   You can also just double-click `index.html`.
3. Put your video files in a `videos/` folder and your poster images wherever you like, then use those paths in the admin form.

## How to add content

1. Go to **Admin Login** and sign in.
2. Pick **Movie** or **Show** in the dropdown.
3. Fill in the title, genre, year, description, tags, cast and poster path.
4. **Movie:** enter the MP4 path, for example `videos/my-film.mp4`.
5. **Show:** enter the season number, the first and last episode, and a path pattern:

   | Placeholder | Becomes |
   | --- | --- |
   | `{ep}` | `1`, `2`, `3` ... |
   | `{ep2}` | `01`, `02`, `03` ... |
   | `{season}` | `1`, `2` ... |
   | `{season2}` | `01`, `02` ... |

   Example: `videos/my-show/S{season2}E{ep2}.mp4` with season 1, episodes 1 to 10 creates `S01E01.mp4` to `S01E10.mp4`.
6. Click **Save**. The title now appears on the Movies page.

## Important notes and limitations

- **Data lives in your browser.** The catalog is saved in `localStorage`, so titles added on one browser or device do not appear on another. Clearing site data erases the catalog.
- **The admin login is a demo only.** The credentials are written directly in `admin-login.html` and checked in the browser, so anyone can read them and `admin.html` can be opened directly. Do not use this approach for a real site. A real version needs a backend with proper authentication.
- **Videos are not included.** You must provide your own MP4 files and make sure you have the right to use them.
- Video and poster paths are relative to the page, so keep your folder structure consistent.

## Ideas for the future

- Backend and database so the catalog is shared between users
- Real authentication for the admin area
- Per-episode titles, air dates and directors
- Watch history and "continue watching"
- User accounts and favorites

## Team
Mostafa Ibrahim 692400397
Kamal Mostafa 692400406
Yahia Osama 692400539
Ahmed Amir 692400398
Gerges Remon 692400414
