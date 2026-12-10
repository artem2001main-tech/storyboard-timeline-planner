import { fetchScenes } from "./services/scenesService";
import type {
  AsyncState,
  FilterCategory,
  Scene,
  SceneFilters,
  ThemeMode,
} from "./types/storyboard";

const DATA_URL = "./data/scenes.json";
const THEME_STORAGE_KEY = "theme";

function isThemeMode(value: string | null): value is ThemeMode {
  return value === "light" || value === "dark";
}

function isFilterCategory(value: string | null): value is FilterCategory {
  return value === "all" || value === "intro" || value === "main" || value === "outro";
}

function initThemeToggle(): void {
  const root = document.documentElement;
  const toggleBtn = document.querySelector<HTMLButtonElement>("[data-theme-toggle]");
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);

  if (isThemeMode(savedTheme)) {
    root.setAttribute("data-theme", savedTheme);
  }

  if (!toggleBtn) return;

  const isDarkActive = (): boolean => {
    const attrTheme = root.getAttribute("data-theme");
    if (attrTheme === "dark") return true;
    if (attrTheme === "light") return false;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  };

  const syncButtonLabel = (): void => {
    const dark = isDarkActive();
    toggleBtn.textContent = dark ? "Світла тема" : "Темна тема";
    toggleBtn.setAttribute("aria-pressed", String(dark));
  };

  syncButtonLabel();

  toggleBtn.addEventListener("click", () => {
    const nextTheme: ThemeMode = isDarkActive() ? "light" : "dark";
    root.setAttribute("data-theme", nextTheme);
    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    syncButtonLabel();
  });
}

function createSceneCard(scene: Scene): HTMLElement {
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

function initScenesExplorer(): void {
  const cardsContainer = document.querySelector<HTMLElement>("#scenes-cards");
  const statusContainer = document.querySelector<HTMLElement>("#scenes-status");
  const categorySelect = document.querySelector<HTMLSelectElement>("#filter-category");
  const searchInput = document.querySelector<HTMLInputElement>("#filter-search");
  const resetBtn = document.querySelector<HTMLButtonElement>("#filter-reset");
  const dialog = document.querySelector<HTMLDialogElement>("#scene-modal");

  if (!cardsContainer || !statusContainer || !categorySelect || !searchInput || !dialog) {
    return;
  }

  const dialogTitle = document.querySelector<HTMLElement>("#modal-title");
  const dialogTimecode = document.querySelector<HTMLElement>("#modal-timecode");
  const dialogShotType = document.querySelector<HTMLElement>("#modal-shot-type");
  const dialogStatus = document.querySelector<HTMLElement>("#modal-status");
  const dialogNotes = document.querySelector<HTMLElement>("#modal-notes");
  const dialogCloseBtn = document.querySelector<HTMLButtonElement>("#modal-close");

  let loadedScenes: Scene[] = [];
  let activeController: AbortController | null = null;
  let lastTriggerElement: HTMLElement | null = null;

  const initialParams = new URLSearchParams(window.location.search);
  const rawCategory = initialParams.get("category");
  const initialCategory: FilterCategory = isFilterCategory(rawCategory) ? rawCategory : "all";
  const initialQuery = initialParams.get("q") ?? "";

  categorySelect.value = initialCategory;
  searchInput.value = initialQuery;

  const getCurrentFilters = (): SceneFilters => {
    const selected = categorySelect.value;
    return {
      category: isFilterCategory(selected) ? selected : "all",
      query: searchInput.value.trim(),
    };
  };

  const syncUrlParams = (filters: SceneFilters): void => {
    const url = new URL(window.location.href);
    if (filters.category !== "all") {
      url.searchParams.set("category", filters.category);
    } else {
      url.searchParams.delete("category");
    }

    if (filters.query.length > 0) {
      url.searchParams.set("q", filters.query);
    } else {
      url.searchParams.delete("q");
    }

    window.history.replaceState({}, "", url);
  };

  const renderAsyncState = (state: AsyncState<Scene[]>, onRetry?: () => void): void => {
    if (state.status === "idle") {
      statusContainer.replaceChildren();
      return;
    }

    if (state.status === "loading") {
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
      return;
    }

    if (state.status === "error") {
      cardsContainer.replaceChildren();
      const box = document.createElement("div");
      box.className = "state-box state-box--error";
      box.setAttribute("role", "alert");

      const title = document.createElement("p");
      title.className = "state-title";
      title.textContent = "Не вдалося завантажити дані сцен";

      const details = document.createElement("p");
      details.textContent = `Причина: ${state.message}. Перевірте з’єднання та повторіть спробу.`;

      const retryBtn = document.createElement("button");
      retryBtn.type = "button";
      retryBtn.className = "btn";
      retryBtn.textContent = "Спробувати ще";
      if (onRetry) {
        retryBtn.addEventListener("click", onRetry);
      }

      box.append(title, details, retryBtn);
      statusContainer.replaceChildren(box);
      return;
    }

    if (state.status === "empty") {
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
      return;
    }

    statusContainer.replaceChildren();
    const cards = state.data.map(createSceneCard);
    cardsContainer.replaceChildren(...cards);
  };

  const applyFiltersAndRender = (): void => {
    const filters = getCurrentFilters();
    const normalizedQuery = filters.query.toLowerCase();

    const filtered = loadedScenes.filter((scene) => {
      const matchesCategory = filters.category === "all" || scene.category === filters.category;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        scene.code.toLowerCase().includes(normalizedQuery) ||
        scene.summary.toLowerCase().includes(normalizedQuery) ||
        scene.shotType.toLowerCase().includes(normalizedQuery);

      return matchesCategory && matchesQuery;
    });

    if (filtered.length === 0) {
      renderAsyncState({ status: "empty" });
      return;
    }

    renderAsyncState({ status: "success", data: filtered });
  };

  async function loadScenes(): Promise<void> {
    if (activeController) {
      activeController.abort();
    }
    const controller = new AbortController();
    activeController = controller;

    renderAsyncState({ status: "loading" });

    try {
      const result = await fetchScenes(DATA_URL, controller.signal);
      loadedScenes = result.data;
      applyFiltersAndRender();
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }
      const message = error instanceof Error ? error.message : "Невідома помилка завантаження";
      renderAsyncState({ status: "error", message }, () => {
        void loadScenes();
      });
    }
  }

  const openSceneModal = (scene: Scene, triggerEl: HTMLElement): void => {
    lastTriggerElement = triggerEl;
    if (dialogTitle) dialogTitle.textContent = scene.code;
    if (dialogTimecode) dialogTimecode.textContent = `${scene.timecode} (${scene.durationSec} сек)`;
    if (dialogShotType) dialogShotType.textContent = scene.shotType;
    if (dialogStatus) dialogStatus.textContent = scene.status;
    if (dialogNotes) dialogNotes.textContent = scene.notes;

    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  };

  const closeSceneModal = (): void => {
    if (typeof dialog.close === "function" && dialog.open) {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
  };

  dialog.addEventListener("close", () => {
    lastTriggerElement?.focus();
  });

  dialogCloseBtn?.addEventListener("click", closeSceneModal);

  dialog.addEventListener("click", (event: MouseEvent) => {
    if (event.target === dialog) {
      closeSceneModal();
    }
  });

  cardsContainer.addEventListener("click", (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const actionBtn = target.closest<HTMLElement>("[data-action='open-details']");
    if (!actionBtn || !cardsContainer.contains(actionBtn)) return;

    const targetId = actionBtn.dataset.sceneId;
    if (!targetId) return;

    const foundScene = loadedScenes.find((item) => item.id === targetId);
    if (foundScene) {
      openSceneModal(foundScene, actionBtn);
    }
  });

  categorySelect.addEventListener("change", () => {
    syncUrlParams(getCurrentFilters());
    void loadScenes();
  });

  searchInput.addEventListener("input", () => {
    syncUrlParams(getCurrentFilters());
    if (loadedScenes.length > 0) {
      applyFiltersAndRender();
    } else {
      void loadScenes();
    }
  });

  resetBtn?.addEventListener("click", () => {
    categorySelect.value = "all";
    searchInput.value = "";
    syncUrlParams(getCurrentFilters());
    void loadScenes();
  });

  void loadScenes();
}

initThemeToggle();
initScenesExplorer();