"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const catalogue = window.CINEMIXCatalogue || [];
  const storage = window.CINEMIXStorage;
  const sources = window.CINEMIXSources;

  const grid = document.getElementById("catalogueGrid");
  const searchInput = document.getElementById("searchInput");
  const typeFilter = document.getElementById("typeFilter");
  const subtitleFilter = document.getElementById("subtitleFilter");
  const resultCount = document.getElementById("resultCount");
  const emptyMessage = document.getElementById("emptyMessage");

  const detailsDialog = document.getElementById("detailsDialog");
  const detailsContent = document.getElementById("detailsContent");
  const closeDetails = document.getElementById("closeDetails");

  const reviewFeed = document.getElementById("reviewFeed");
  const watchlistGrid = document.getElementById("watchlistGrid");

  const profileDialog = document.getElementById("profileDialog");
  const profileButton = document.getElementById("profileButton");
  const closeProfile = document.getElementById("closeProfile");
  const profileName = document.getElementById("profileName");
  const saveProfile = document.getElementById("saveProfile");

  if (!storage || !grid || !searchInput) {
    console.error("CINEMIX: Required elements or storage are missing.");
    return;
  }

  const escapeHTML = value =>
    String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);

  function getAverageRating(id) {
    const reviews = storage.getReviews().filter(r => r.movieId === id);

    if (!reviews.length) return "—";

    const average =
      reviews.reduce((sum, review) => sum + Number(review.rating), 0) /
      reviews.length;

    return average.toFixed(1);
  }

  function cardHTML(movie) {
    const saved = storage.getWatchlist().includes(movie.id);

    return `
      <article class="movie-card">
        <div class="movie-poster"
          style="--poster-bg:${movie.palette}">
          <span class="poster-year">${movie.year}</span>
          <span class="poster-type">
            ${movie.type === "movie" ? "فیلم" : "زنجیرە"}
          </span>
          <span class="poster-title">${escapeHTML(movie.tag)}</span>
          <button class="save-btn ${saved ? "saved" : ""}"
            data-save="${escapeHTML(movie.id)}"
            aria-label="زیادکردن بۆ لیستی بینین"
            type="button">
            ${saved ? "✓" : "+"}
          </button>
        </div>

        <div class="movie-info">
          <div class="movie-title-row">
            <span class="movie-title">${escapeHTML(movie.title)}</span>
            <span class="rating-mini">★ ${getAverageRating(movie.id)}</span>
          </div>

          <div class="movie-meta">
            ${escapeHTML(movie.genres.join(" • "))}
          </div>

          <div class="review-count">
            ${movie.kurdish ? "ژێرنووسی کوردی: بەڵێ" : "ژێرنووسی کوردی: نەزانراو"}
          </div>

          <button class="details-button" data-details="${escapeHTML(movie.id)}"
            type="button">
            وردەکاری
          </button>
        </div>
      </article>
    `;
  }

  function renderCatalogue() {
    const query = searchInput.value.trim().toLowerCase();
    const type = typeFilter.value;
    const subtitle = subtitleFilter.value;

    const filtered = catalogue.filter(movie => {
      const matchesSearch =
        movie.title.toLowerCase().includes(query) ||
        movie.genres.some(g => g.toLowerCase().includes(query));

      const matchesType = type === "all" || movie.type === type;

      const matchesSubtitle =
        subtitle === "all" ||
        (subtitle === "yes" && movie.kurdish) ||
        (subtitle === "no" && !movie.kurdish);

      return matchesSearch && matchesType && matchesSubtitle;
    });

    grid.innerHTML = filtered.map(cardHTML).join("");
    resultCount.textContent = `${filtered.length} ئەنجام`;
    emptyMessage.hidden = filtered.length !== 0;
  }

  function renderWatchlist() {
    const savedIds = storage.getWatchlist();

    const savedMovies = catalogue.filter(movie =>
      savedIds.includes(movie.id)
    );

    watchlistGrid.innerHTML = savedMovies.length
      ? savedMovies.map(cardHTML).join("")
      : `<p class="empty-message">هێشتا هیچ فیلمێکت زیاد نەکردووە.</p>`;
  }

  function renderReviews() {
    const reviews = storage.getReviews();

    if (!reviews.length) {
      reviewFeed.innerHTML =
        `<p class="empty-message">هێشتا هیچ هەڵسەنگاندنێک نییە.</p>`;
      return;
    }

    reviewFeed.innerHTML = reviews.map(review => {
      const movie = catalogue.find(m => m.id === review.movieId);

      return `
        <article class="review-card">
          <div class="review-head">
            <span class="review-user">${escapeHTML(review.username)}</span>
            <span class="review-stars">${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}</span>
          </div>
          <h4>${escapeHTML(movie ? movie.title : "فیلمی نەناسراو")}</h4>
          <p>${escapeHTML(review.text)}</p>
        </article>
      `;
    }).join("");
  }

  function openDetails(id) {
    const movie = catalogue.find(item => item.id === id);
    if (!movie) return;

    const movieSources = sources
      ? sources.getMovieSources(movie.title)
      : [];

    detailsContent.innerHTML = `
      <p class="eyebrow">CINEMIX / ${movie.year}</p>
      <h2>${escapeHTML(movie.title)}</h2>
      <p>${escapeHTML(movie.description)}</p>
      <p class="movie-meta">${escapeHTML(movie.genres.join(" • "))}</p>

      <div class="source-links">
        <h3>سەرچاوە کوردییەکان</h3>
        ${movieSources.map(source => `
          <a href="${escapeHTML(source.searchUrl)}"
             target="_blank" rel="noopener noreferrer">
            گەڕان لە ${escapeHTML(source.name)}
          </a>
        `).join("")}
      </div>

      <hr>

      <h3>هەڵسەنگاندنی خۆت</h3>

      <label for="reviewRating">نمرە (١ تا ٥)</label>
      <select id="reviewRating">
        <option value="5">★★★★★ — 5</option>
        <option value="4">★★★★☆ — 4</option>
        <option value="3">★★★☆☆ — 3</option>
        <option value="2">★★☆☆☆ — 2</option>
        <option value="1">★☆☆☆☆ — 1</option>
      </select>

      <textarea id="reviewText" maxlength="1000"
        placeholder="بۆچوونەکەت لەسەر ئەم فیلمە بنووسە..."></textarea>

      <button id="submitReview" class="primary-button" type="button">
        بڵاوکردنەوەی هەڵسەنگاندن
      </button>
    `;

    detailsDialog.showModal();

    document.getElementById("submitReview").addEventListener("click", () => {
      const rating = Number(document.getElementById("reviewRating").value);
      const text = document.getElementById("reviewText").value.trim();

      if (!text) {
        alert("تکایە بۆچوونەکەت بنووسە.");
        return;
      }

      const profile = storage.getProfile();

      const review = {
        id: Date.now().toString(),
        movieId: movie.id,
        username: profile.name || "میوان",
        rating,
        text,
        createdAt: new Date().toISOString()
      };

      const saved = storage.saveReview(review);
      storage.saveMyRating(movie.id, rating);

      if (!saved) {
        alert("پاشەکەوتکردن سەرکەوتوو نەبوو. بیرگەکە پڕە.");
        return;
      }

      detailsDialog.close();
      renderCatalogue();
      renderReviews();
      renderWatchlist();
    });
  }

  function handleCardAction(event) {
    const saveButton = event.target.closest("[data-save]");
    const detailsButton = event.target.closest("[data-details]");

    if (saveButton) {
      storage.toggleWatchlist(saveButton.dataset.save);
      renderCatalogue();
      renderWatchlist();
      return;
    }

    if (detailsButton) {
      openDetails(detailsButton.dataset.details);
    }
  }

  searchInput.addEventListener("input", renderCatalogue);
  typeFilter.addEventListener("change", renderCatalogue);
  subtitleFilter.addEventListener("change", renderCatalogue);

  grid.addEventListener("click", handleCardAction);
  watchlistGrid.addEventListener("click", handleCardAction);

  closeDetails.addEventListener("click", () => detailsDialog.close());

  profileButton.addEventListener("click", () => {
    profileName.value = storage.getProfile().name || "";
    profileDialog.showModal();
  });

  closeProfile.addEventListener("click", () => profileDialog.close());

  saveProfile.addEventListener("click", () => {
    const name = profileName.value.trim();

    if (!name) {
      alert("تکایە ناوێک بنووسە.");
      return;
    }

    storage.saveProfile(name);
    profileButton.textContent = name;
    profileDialog.close();
    renderReviews();
  });

  const profile = storage.getProfile();
  profileButton.textContent = profile.name || "هەژمار";

  renderCatalogue();
  renderReviews();
  renderWatchlist();
});
