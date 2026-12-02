const storageKey = "egyworstMovies";
const list = document.getElementById("movie-list");
const catalogMessage = document.getElementById("catalog-message");
const search = document.getElementById("search");
const form = document.getElementById("movie-form");
const posterInput = document.getElementById("poster-path");

const fields = {
  title: document.getElementById("title"),
  genre: document.getElementById("genre"),
  year: document.getElementById("year"),
  description: document.getElementById("description")
};

// Admin-only elements (null on the public movies page)
const typeSelect = document.getElementById("type");
const castInput = document.getElementById("cast");
const videoInput = document.getElementById("video-path");
const movieOnly = document.getElementById("movie-only");
const showOnly = document.getElementById("show-only");
const seasonInput = document.getElementById("season");
const epFromInput = document.getElementById("ep-from");
const epToInput = document.getElementById("ep-to");
const patternInput = document.getElementById("path-pattern");
const tagsInput = document.getElementById("tags");
const tagPresets = document.getElementById("tag-presets");

// Public movies page only
const tagFilter = document.getElementById("tag-filter");

// Quick-pick tags in the admin form (you can still type any other tag).
const PRESET_TAGS = [
  "Action", "Anime", "Adventure", "Animation", "Comedy", "Drama",
  "Fantasy", "Horror", "Romance", "Sci-Fi", "Thriller"
];
let activeTag = "";

let movies = JSON.parse(localStorage.getItem(storageKey) || "[]");
let editingIndex = -1;

function isShow(item) {
  return item.type === "show";
}

// "action, Anime ,action" -> ["action", "Anime"] (no empty or duplicate tags)
function parseTags(text) {
  const seen = {};
  const result = [];
  text.split(",").forEach(function (raw) {
    const tag = raw.trim();
    const key = tag.toLowerCase();
    if (tag && !seen[key]) {
      seen[key] = true;
      result.push(tag);
    }
  });
  return result;
}

function hasTag(item, tag) {
  return (item.tags || []).some(function (t) {
    return t.toLowerCase() === tag.toLowerCase();
  });
}

// Builds the "All / Action / Anime ..." filter buttons on the movies page.
function updateTagFilter() {
  if (!tagFilter) return;

  const seen = {};
  const tags = [];
  movies.forEach(function (movie) {
    (movie.tags || []).forEach(function (tag) {
      const key = tag.toLowerCase();
      if (!seen[key]) {
        seen[key] = true;
        tags.push(tag);
      }
    });
  });
  tags.sort(function (a, b) { return a.localeCompare(b); });

  if (activeTag && !seen[activeTag.toLowerCase()]) activeTag = "";

  tagFilter.replaceChildren();
  tagFilter.hidden = tags.length === 0;

  ["All"].concat(tags).forEach(function (tag) {
    const value = tag === "All" ? "" : tag;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "secondary tag-btn";
    button.textContent = tag;
    button.dataset.tag = value;

    const on = value.toLowerCase() === activeTag.toLowerCase();
    button.classList.toggle("active", on);
    button.setAttribute("aria-pressed", on ? "true" : "false");

    button.onclick = function () {
      activeTag = value;
      showMovies();
      // keep keyboard focus on the button that was pressed
      Array.from(tagFilter.children).forEach(function (b) {
        if (b.dataset.tag === value) b.focus();
      });
    };

    tagFilter.append(button);
  });
}

// Highlights the quick-pick buttons that are in the Tags box (admin form).
function syncPresets() {
  if (!tagPresets) return;
  const current = parseTags(tagsInput.value).map(function (t) {
    return t.toLowerCase();
  });
  Array.from(tagPresets.children).forEach(function (button) {
    const on = current.includes(button.dataset.tag.toLowerCase());
    button.classList.toggle("active", on);
    button.setAttribute("aria-pressed", on ? "true" : "false");
  });
}

function countEpisodes(show) {
  return (show.seasons || []).reduce(function (total, season) {
    return total + season.episodes.length;
  }, 0);
}

function showMovies() {
  list.replaceChildren();
  updateTagFilter();

  const query = search ? search.value.trim().toLowerCase() : "";

  movies.forEach(function (movie, index) {
    const searchableText = (
      movie.title + " " + movie.genre + " " + (movie.cast || "") + " " +
      (movie.tags || []).join(" ")
    ).toLowerCase();
    if (!searchableText.includes(query)) return;
    if (activeTag && !hasTag(movie, activeTag)) return;

    const card = document.createElement("article");
    card.className = "movie-card";

    const poster = document.createElement("div");
    poster.className = "poster";
    poster.textContent = movie.title;

    if (movie.posterPath) {
      const image = document.createElement("img");
      image.alt = "";
      image.loading = "lazy";
      image.hidden = true;

      image.onload = function () {
        poster.textContent = "";
        image.hidden = false;
        poster.append(image);
      };

      image.onerror = function () {
        image.remove();
      };

      poster.append(image);
      image.hidden = false;
      image.src = movie.posterPath;
    }

    const content = document.createElement("div");
    content.className = "movie-content";

    const title = document.createElement(form ? "h3" : "h2");
    title.textContent = movie.title;

    const details = document.createElement("p");
    details.className = "muted";
    details.textContent =
      (isShow(movie) ? "Show · " : "") + movie.genre + " · " + movie.year;

    content.append(title, details);

    if (isShow(movie)) {
      const seasonCount = (movie.seasons || []).length;
      const info = document.createElement("p");
      info.className = "muted";
      info.textContent =
        seasonCount + (seasonCount === 1 ? " season · " : " seasons · ") +
        countEpisodes(movie) + " episodes";
      content.append(info);
    }

    if ((movie.tags || []).length) {
      const tagRow = document.createElement("div");
      tagRow.className = "tags";
      movie.tags.forEach(function (tag) {
        const chip = document.createElement("span");
        chip.className = "tag";
        chip.textContent = tag;
        tagRow.append(chip);
      });
      content.append(tagRow);
    }

    // Description and cast are only shown on the watch page
    // (and are still editable in the admin form).

    const watch = document.createElement("a");
    watch.textContent = "Watch";
    watch.className = "button";
    watch.href = "watch.html";

    watch.onclick = function (event) {
      event.preventDefault();
      sessionStorage.setItem("egyworstSelectedMovie", JSON.stringify(movie));

      const backPage = form ? "admin.html" : "movies.html";
      window.location.href = "watch.html?from=" + backPage;
    };

    content.append(watch);

    if (form) {
      const edit = document.createElement("button");
      edit.textContent = "Edit";
      edit.onclick = function () {
        editingIndex = index;

        typeSelect.value = isShow(movie) ? "show" : "movie";
        typeSelect.disabled = true;
        updateType();

        for (const name in fields) {
          fields[name].value = movie[name];
        }

        castInput.value = movie.cast || "";
        tagsInput.value = (movie.tags || []).join(", ");
        syncPresets();
        posterInput.value = movie.posterPath || "";

        if (isShow(movie)) {
          videoInput.value = "";
          patternInput.value = "";
          document.getElementById("message").textContent =
            "Leave the episode fields empty to keep the current seasons, " +
            "or fill them in to add or replace a season.";
        } else {
          videoInput.value = movie.videoPath || "";
        }

        document.getElementById("form-title").textContent = "Edit";
        document.getElementById("cancel").hidden = false;
        fields.title.focus();
      };

      const remove = document.createElement("button");
      remove.className = "secondary";
      remove.textContent = "Delete";
      remove.onclick = function () {
        if (confirm('Delete "' + movie.title + '"?')) {
          movies.splice(index, 1);
          saveMovies("Deleted.");
        }
      };

      const actions = document.createElement("div");
      actions.className = "actions";
      actions.append(edit, remove);
      content.append(actions);
    }

    card.append(poster, content);
    list.append(card);
  });

  catalogMessage.textContent = "";

  if (movies.length === 0) {
    catalogMessage.textContent = "Nothing has been added yet.";
  } else if (list.children.length === 0) {
    catalogMessage.textContent = "Nothing matches your search.";
  }

  if (form) {
    document.getElementById("movie-count").textContent =
      movies.filter(function (m) { return !isShow(m); }).length;
    document.getElementById("show-count").textContent =
      movies.filter(isShow).length;
  }
}

// Shows/hides the movie-only or show-only inputs and fixes which are required.
function updateType() {
  const show = typeSelect.value === "show";
  movieOnly.hidden = show;
  showOnly.hidden = !show;
  videoInput.required = !show;
  // For shows the episode inputs are required, except while editing
  // (empty = keep the existing seasons).
  const needEpisodes = show && editingIndex === -1;
  seasonInput.required = show;
  epFromInput.required = needEpisodes;
  epToInput.required = needEpisodes;
  patternInput.required = needEpisodes;
}

// Replaces {ep}, {ep2}, {season}, {season2}... with real numbers.
function buildEpisodes(pattern, season, from, to) {
  const episodes = [];
  for (let n = from; n <= to; n++) {
    const path = pattern.replace(/\{(ep|season)(\d*)\}/g, function (_, key, pad) {
      const value = key === "ep" ? n : season;
      return String(value).padStart(pad ? Number(pad) : 1, "0");
    });
    episodes.push({ number: n, videoPath: path });
  }
  return episodes;
}

function resetForm() {
  form.reset();
  syncPresets();
  editingIndex = -1;
  typeSelect.disabled = false;
  updateType();
  document.getElementById("form-title").textContent = "Add";
  document.getElementById("cancel").hidden = true;
}

function saveMovies(message) {
  localStorage.setItem(storageKey, JSON.stringify(movies));
  resetForm();
  showMovies();
  document.getElementById("message").textContent = message;
}

if (search) {
  search.oninput = showMovies;

  window.addEventListener("storage", function (event) {
    if (event.key === storageKey) {
      movies = JSON.parse(event.newValue || "[]");
      showMovies();
    }
  });
}

if (form) {
  const message = document.getElementById("message");

  // Quick-pick tag buttons: click to add or remove a tag from the Tags box.
  PRESET_TAGS.forEach(function (tag) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "secondary tag-btn";
    button.textContent = tag;
    button.dataset.tag = tag;
    button.onclick = function () {
      const current = parseTags(tagsInput.value);
      const at = current.findIndex(function (t) {
        return t.toLowerCase() === tag.toLowerCase();
      });
      if (at >= 0) {
        current.splice(at, 1);
      } else {
        current.push(tag);
      }
      tagsInput.value = current.join(", ");
      syncPresets();
    };
    tagPresets.append(button);
  });
  tagsInput.oninput = syncPresets;
  syncPresets();

  typeSelect.onchange = updateType;
  document.getElementById("cancel").onclick = function () {
    resetForm();
    message.textContent = "";
  };

  form.onsubmit = function (event) {
    event.preventDefault();

    const base = {};

    for (const name in fields) {
      base[name] = fields[name].value.trim();
    }

    if (Object.values(base).includes("")) {
      message.textContent = "Fill in every required field.";
      return;
    }

    base.cast = castInput.value.trim();
    base.tags = parseTags(tagsInput.value);
    base.posterPath = posterInput.value.trim();

    // ----- Movie -----
    if (typeSelect.value === "movie") {
      const videoPath = videoInput.value.trim();
      if (!videoPath) {
        message.textContent = "Enter the MP4 path.";
        return;
      }

      base.type = "movie";
      base.videoPath = videoPath;

      if (editingIndex === -1) {
        movies.push(base);
      } else {
        movies[editingIndex] = base;
      }

      saveMovies("Movie saved.");
      return;
    }

    // ----- Show -----
    const season = parseInt(seasonInput.value, 10);
    const from = parseInt(epFromInput.value, 10);
    const to = parseInt(epToInput.value, 10);
    const pattern = patternInput.value.trim();
    const wantsEpisodes = pattern !== "" || epFromInput.value !== "" || epToInput.value !== "";

    // Editing with no episode info: just update the details.
    const keepSeasonsOnly = editingIndex !== -1 && pattern === "";

    let newEpisodes = [];

    if (!keepSeasonsOnly) {
      if (!season || season < 1) {
        message.textContent = "Enter a season number (1 or higher).";
        return;
      }
      if (!from || !to || from < 1 || to < from) {
        message.textContent = "Episode range is invalid: the last episode must be the same as or higher than the first.";
        return;
      }
      if (to - from > 500) {
        message.textContent = "That is too many episodes at once (max 500).";
        return;
      }
      if (!/\{ep\d*\}/.test(pattern)) {
        message.textContent = "The path pattern must contain {ep} (or {ep2}) so each episode gets its own number.";
        return;
      }
      newEpisodes = buildEpisodes(pattern, season, from, to);
    }

    // Adding a show with a title that already exists adds a season to it.
    let targetIndex = editingIndex;
    if (targetIndex === -1) {
      targetIndex = movies.findIndex(function (m) {
        return isShow(m) && m.title.toLowerCase() === base.title.toLowerCase();
      });
    }

    const existing = targetIndex >= 0 ? movies[targetIndex] : null;
    const seasons = existing && existing.seasons ? existing.seasons.slice() : [];

    if (!keepSeasonsOnly) {
      const at = seasons.findIndex(function (s) { return s.season === season; });
      const seasonData = { season: season, episodes: newEpisodes };
      if (at >= 0) {
        seasons[at] = seasonData;
      } else {
        seasons.push(seasonData);
      }
      seasons.sort(function (a, b) { return a.season - b.season; });
    }

    const show = Object.assign({}, existing || {}, base, {
      type: "show",
      seasons: seasons,
      // First episode, so a player that only knows videoPath still works.
      videoPath: seasons.length ? seasons[0].episodes[0].videoPath : ""
    });

    if (targetIndex >= 0) {
      movies[targetIndex] = show;
    } else {
      movies.push(show);
    }

    const added = newEpisodes.length;
    saveMovies(
      keepSeasonsOnly
        ? "Show updated."
        : "Show saved: season " + season + ", " + added + (added === 1 ? " episode." : " episodes.")
    );
  };

  updateType();
}

showMovies();