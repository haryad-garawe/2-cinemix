"use strict";

(function () {
  const SOURCES = {
    beenar: {
      name: "Beenar",
      url: "https://www.beenar.net/"
    },
    kurdcinama: {
      name: "Kurdcinama",
      url: "https://kurdcinama.com/"
    },
    kurdsubtitle: {
      name: "Kurdsubtitle",
      url: "https://www.kurdsubtitle.com/"
    }
  };

  function searchSource(sourceKey, title) {
    const source = SOURCES[sourceKey];

    if (!source) {
      return null;
    }

    const query = encodeURIComponent(title);

    return {
      name: source.name,
      url: source.url,
      searchUrl:
        "https://www.google.com/search?q=" +
        encodeURIComponent("site:" + new URL(source.url).hostname + " " + title)
    };
  }

  function getMovieSources(title) {
    return Object.keys(SOURCES).map(key =>
      searchSource(key, title)
    );
  }

  window.CINEMIXSources = {
    SOURCES,
    searchSource,
    getMovieSources
  };
})();
