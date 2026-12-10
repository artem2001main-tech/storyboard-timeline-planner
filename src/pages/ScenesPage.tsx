import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SceneCard } from "../components/SceneCard";
import { SceneFiltersBar } from "../components/SceneFiltersBar";
import { SceneModal } from "../components/SceneModal";
import { fetchScenes } from "../services/scenesService";
import type { AsyncState, FilterCategory, Scene } from "../types/storyboard";

const DATA_URL = "./data/scenes.json";

function parseCategoryParam(value: string | null): FilterCategory {
  if (value === "intro" || value === "main" || value === "outro") {
    return value;
  }
  return "all";
}

export function ScenesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = parseCategoryParam(searchParams.get("category"));
  const query = searchParams.get("q") ?? "";

  const [scenesState, setScenesState] = useState<AsyncState<Scene[]>>({ status: "idle" });
  const [selectedScene, setSelectedScene] = useState<Scene | null>(null);

  const loadScenes = useCallback(async (signal?: AbortSignal) => {
    setScenesState({ status: "loading" });

    try {
      const result = await fetchScenes(DATA_URL, signal);
      setScenesState({ status: "success", data: result.data });
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }
      const message = error instanceof Error ? error.message : "Невідома помилка завантаження";
      setScenesState({ status: "error", message });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadScenes(controller.signal);
    return () => {
      controller.abort();
    };
  }, [loadScenes]);

  const handleCategoryChange = (nextCategory: FilterCategory) => {
    const nextParams = new URLSearchParams(searchParams);
    if (nextCategory !== "all") {
      nextParams.set("category", nextCategory);
    } else {
      nextParams.delete("category");
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleQueryChange = (nextQuery: string) => {
    const nextParams = new URLSearchParams(searchParams);
    if (nextQuery.trim().length > 0) {
      nextParams.set("q", nextQuery);
    } else {
      nextParams.delete("q");
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleResetFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const filteredScenes = useMemo(() => {
    if (scenesState.status !== "success") {
      return [];
    }

    const normalizedQuery = query.trim().toLowerCase();
    return scenesState.data.filter((scene) => {
      const matchesCategory = category === "all" || scene.category === category;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        scene.code.toLowerCase().includes(normalizedQuery) ||
        scene.summary.toLowerCase().includes(normalizedQuery) ||
        scene.shotType.toLowerCase().includes(normalizedQuery);

      return matchesCategory && matchesQuery;
    });
  }, [scenesState, category, query]);

  return (
    <section className="page-section">
      <div className="container">
        <div className="section-heading">
          <h1>Сцени та таймлайн</h1>
          <p>Перегляд розкадровки, фільтрація за етапом відео та пошук потрібного кадру.</p>
        </div>

        <SceneFiltersBar
          filters={{ category, query }}
          onCategoryChange={handleCategoryChange}
          onQueryChange={handleQueryChange}
          onReset={handleResetFilters}
        />

        <div id="scenes-status" aria-live="polite" className="status-region">
          {scenesState.status === "loading" && (
            <div className="state-box" role="status">
              <p className="state-title">Завантаження сцен таймлайну...</p>
              <p>Отримуємо актуальний перелік кадрів із зовнішнього джерела даних.</p>
            </div>
          )}

          {scenesState.status === "error" && (
            <div className="state-box state-box--error" role="alert">
              <p className="state-title">Не вдалося завантажити дані сцен</p>
              <p>Причина: {scenesState.message}. Перевірте з’єднання та повторіть спробу.</p>
              <button type="button" className="btn" onClick={() => void loadScenes()}>
                Спробувати ще
              </button>
            </div>
          )}

          {scenesState.status === "success" && filteredScenes.length === 0 && (
            <div className="state-box" role="status">
              <p className="state-title">За вашим запитом сцен не знайдено</p>
              <p>Спробуйте змінити категорію або очистити рядок пошуку.</p>
            </div>
          )}
        </div>

        {scenesState.status === "success" && filteredScenes.length > 0 && (
          <div id="scenes-cards" className="cards-grid">
            {filteredScenes.map((scene) => (
              <SceneCard
                key={scene.id}
                scene={scene}
                onSelectScene={(chosen) => setSelectedScene(chosen)}
              />
            ))}
          </div>
        )}

        <SceneModal scene={selectedScene} onClose={() => setSelectedScene(null)} />
      </div>
    </section>
  );
}
