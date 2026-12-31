"use strict";

(function () {
  const PREFIX = "cinemix_v1_";

  function read(key, fallback) {
    try {
      const value = localStorage.getItem(PREFIX + key);
      return value === null ? fallback : JSON.parse(value);
    } catch (error) {
      console.error("CINEMIX storage read error:", error);
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error("CINEMIX storage write error:", error);
      return false;
    }
  }

  function getReviews() {
    return read("reviews", []);
  }

  function saveReview(review) {
    const reviews = getReviews();
    reviews.unshift(review);
    return write("reviews", reviews);
  }

  function getWatchlist() {
    return read("watchlist", []);
  }

  function toggleWatchlist(id) {
    const current = getWatchlist();

    const updated = current.includes(id)
      ? current.filter(item => item !== id)
      : [...current, id];

    write("watchlist", updated);
    return updated;
  }

  function getProfile() {
    return read("profile", { name: "میوان" });
  }

  function saveProfile(name) {
    const profile = { name: String(name).trim() };
    write("profile", profile);
    return profile;
  }

  function getMyRating(id) {
    const ratings = read("ratings", {});
    return ratings[id] || 0;
  }

  function saveMyRating(id, rating) {
    const ratings = read("ratings", {});
    ratings[id] = Number(rating);
    return write("ratings", ratings);
  }

  window.CINEMIXStorage = {
    getReviews,
    saveReview,
    getWatchlist,
    toggleWatchlist,
    getProfile,
    saveProfile,
    getMyRating,
    saveMyRating
  };
})();
