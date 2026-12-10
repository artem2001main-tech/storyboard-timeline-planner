const DATA_URL = "data/scenes.json";

function initThemeToggle() {
  const root = document.documentElement;
  const toggleBtn = document.querySelector("[data-theme-toggle]");
  const savedTheme = localStorage.getItem("theme");

  if (savedTheme === "dark" || savedTheme === "light") {
    root.setAttribute("data-theme", savedTheme);
  }

  if (!toggleBtn) return;

  const isDarkActive = () =>
    root.getAttribute("data-theme") === "dark" ||
    (!root.hasAttribute("data-theme") &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  const syncButtonLabel = () => {
    const dark = isDarkActive();
    toggleBtn.textContent = dark ? "Світла тема" : "Темна тема";
    toggleBtn.setAttribute("aria-pressed", String(dark));
  };

  syncButtonLabel();

  toggleBtn.addEventListener("click", () => {
    const nextTheme = isDarkActive() ? "light" : "dark";
    root.setAttribute("data-theme", nextTheme);
    localStorage.setItem("theme", nextTheme);
    syncButtonLabel();
  });
}

function createSceneCard(scene) {
  const article = document.createElement("article");
  article.className = "card";
  article.dataset.sceneId = scene.id;

  const title = document.createElement("h3");
  title.className = "card-title";
  title.textContent = scene.code;

  const meta = document.createElement("div");
  meta.className = "card-meta";

  const categoryBadge = document.createElement("span");
  categoryBadge.className = "badge";
  categoryBadge.textContent = scene.categoryLabel;

  const timeBadge = document.createElement("span");
  timeBadge.className = "badge";
  timeBadge.textContent = `${scene.timecode} (${scene.durationSec} с)`;

  meta.append(categoryBadge, timeBadge);

  const body = document.createElement("p");
  body.className = "card-body";
  body.textContent = scene.summary;

  const footer = document.createElement("div");
  footer.className = "card-footer";

  const detailsBtn = document.createElement("button");
  detailsBtn.type = "button";
  detailsBtn.className = "btn";
  detailsBtn.dataset.action = "open-details";
  detailsBtn.dataset.sceneId = scene.id;
  detailsBtn.textContent = "Детальніше про сцену";

  footer.append(detailsBtn);
  article.append(title, meta, body, footer);

  return article;
}

function initScenesExplorer() {
  const cardsContainer = document.querySelector("#scenes-cards");
  const statusContainer = document.querySelector("#scenes-status");
  const categorySelect = document.querySelector("#filter-category");
  const searchInput = document.querySelector("#filter-search");
  const resetBtn = document.querySelector("#filter-reset");
  const dialog = document.querySelector("#scene-modal");

  if (!cardsContainer || !statusContainer || !categorySelect || !searchInput || !dialog) {
    return;
  }

  const dialogTitle = document.querySelector("#modal-title");
  const dialogTimecode = document.querySelector("#modal-timecode");
  const dialogShotType = document.querySelector("#modal-shot-type");
  const dialogStatus = document.querySelector("#modal-status");
  const dialogNotes = document.querySelector("#modal-notes");
  const dialogCloseBtn = document.querySelector("#modal-close");

  let loadedScenes = [];
  let activeController = null;
  let lastTriggerElement = null;

  // Зчитування початкового стану фільтрів з URL
  const initialParams = new URLSearchParams(window.location.search);
  const initialCategory = initialParams.get("category") || "all";
  const initialQuery = initialParams.get("q") || "";

  if (["all", "intro", "main", "outro"].includes(initialCategory)) {
    categorySelect.value = initialCategory;
  }
  searchInput.value = initialQuery;

  const syncUrlParams = () => {
    const url = new URL(window.location.href);
    const category = categorySelect.value;
    const query = searchInput.value.trim();

    if (category && category !== "all") {
      url.searchParams.set("category", category);
    } else {
      url.searchParams.delete("category");
    }

    if (query) {
      url.searchParams.set("q", query);
    } else {
      url.searchParams.delete("q");
    }

    window.history.replaceState({}, "", url);
  };

  const renderLoadingState = () => {
    cardsContainer.replaceChildren();
    const box = document.createElement("div");
    box.className = "state-box";
    box.setAttribute("role", "status");

    const title = document.createElement("p");
    title.className = "state-title";
    title.textContent = "Завантаження сцен таймлайну...";

    const hint = document.createElement("p");
    hint.textContent = "Отримуємо актуальний перелік кадрів із зовнішнього джерела даних.";

    box.append(title, hint);
    statusContainer.replaceChildren(box);
  };

  const renderErrorState = (errorMessage) => {
    cardsContainer.replaceChildren();
    const box = document.createElement("div");
    box.className = "state-box state-box--error";
    box.setAttribute("role", "alert");

    const title = document.createElement("p");
    title.className = "state-title";
    title.textContent = "Не вдалося завантажити дані сцен";

    const details = document.createElement("p");
    details.textContent = `Причина: ${errorMessage}. Перевірте підключення до мережі та повторіть спробу.`;

    const retryBtn = document.createElement("button");
    retryBtn.type = "button";
    retryBtn.className = "btn";
    retryBtn.textContent = "Спробувати ще";
    retryBtn.addEventListener("click", () => {
      fetchAndRenderScenes();
    });

    box.append(title, details, retryBtn);
    statusContainer.replaceChildren(box);
  };

  const renderEmptyState = () => {
    cardsContainer.replaceChildren();
    const box = document.createElement("div");
    box.className = "state-box";
    box.setAttribute("role", "status");

    const title = document.createElement("p");
    title.className = "state-title";
    title.textContent = "За вашим запитом сцен не знайдено";

    const hint = document.createElement("p");
    hint.textContent = "Спробуйте змінити категорію або очистити рядок пошуку.";

    box.append(title, hint);
    statusContainer.replaceChildren(box);
  };

  const applyFiltersAndRender = () => {
    const selectedCategory = categorySelect.value;
    const query = searchInput.value.trim().toLowerCase();

    const filtered = loadedScenes.filter((scene) => {
      const matchesCategory = selectedCategory === "all" || scene.category === selectedCategory;
      const matchesQuery =
        !query ||
        scene.code.toLowerCase().includes(query) ||
        scene.summary.toLowerCase().includes(query) ||
        scene.shotType.toLowerCase().includes(query);

      return matchesCategory && matchesQuery;
    });

    if (filtered.length === 0) {
      renderEmptyState();
      return;
    }

    statusContainer.replaceChildren();
    const cards = filtered.map(createSceneCard);
    cardsContainer.replaceChildren(...cards);
  };

  async function fetchAndRenderScenes() {
    if (activeController) {
      activeController.abort();
    }
    activeController = new AbortController();

    renderLoadingState();

    try {
      const response = await fetch(DATA_URL, { signal: activeController.signal });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      if (!Array.isArray(data)) {
        throw new Error("Некоректний формат відповіді JSON");
      }

      loadedScenes = data;
      applyFiltersAndRender();
    } catch (error) {
      if (error.name === "AbortError") {
        return;
      }
      renderErrorState(error.message || "Помилка мережі");
    }
  }

  // Модальне вікно деталей сцени
  const openSceneModal = (scene, triggerEl) => {
    lastTriggerElement = triggerEl;
    dialogTitle.textContent = scene.code;
    dialogTimecode.textContent = `${scene.timecode} (${scene.durationSec} сек)`;
    dialogShotType.textContent = scene.shotType;
    dialogStatus.textContent = scene.status;
    dialogNotes.textContent = scene.notes;

    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  };

  const closeSceneModal = () => {
    if (typeof dialog.close === "function" && dialog.open) {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
  };

  dialog.addEventListener("close", () => {
    if (lastTriggerElement && typeof lastTriggerElement.focus === "function") {
      lastTriggerElement.focus();
    }
  });

  dialogCloseBtn.addEventListener("click", closeSceneModal);

  // Закриття модального вікна при клацанні поза його вмістом (по backdrop)
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      closeSceneModal();
    }
  });

  // Делегування кліків на контейнері карток
  cardsContainer.addEventListener("click", (event) => {
    const actionBtn = event.target.closest("[data-action='open-details']");
    if (!actionBtn || !cardsContainer.contains(actionBtn)) return;

    const targetId = actionBtn.dataset.sceneId;
    const foundScene = loadedScenes.find((item) => item.id === targetId);
    if (foundScene) {
      openSceneModal(foundScene, actionBtn);
    }
  });

  // Обробка фільтрів (із перезапитом даних через fetch + AbortController для демонстрації скасування)
  categorySelect.addEventListener("change", () => {
    syncUrlParams();
    fetchAndRenderScenes();
  });

  searchInput.addEventListener("input", () => {
    syncUrlParams();
    if (loadedScenes.length > 0) {
      applyFiltersAndRender();
    } else {
      fetchAndRenderScenes();
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      categorySelect.value = "all";
      searchInput.value = "";
      syncUrlParams();
      fetchAndRenderScenes();
    });
  }

  fetchAndRenderScenes();
}

initThemeToggle();
initScenesExplorer();