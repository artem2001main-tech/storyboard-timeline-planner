import type { FilterCategory, SceneFilters } from "../types/storyboard";

interface SceneFiltersBarProps {
  filters: SceneFilters;
  onCategoryChange: (category: FilterCategory) => void;
  onQueryChange: (query: string) => void;
  onReset: () => void;
}

export function SceneFiltersBar({
  filters,
  onCategoryChange,
  onQueryChange,
  onReset,
}: SceneFiltersBarProps) {
  const handleSelectChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const val = event.target.value;
    if (val === "all" || val === "intro" || val === "main" || val === "outro") {
      onCategoryChange(val);
    }
  };

  return (
    <div className="filters-bar" role="region" aria-label="Фільтрація та пошук сцен">
      <div className="filter-field">
        <label htmlFor="filter-category">Етап таймлайну</label>
        <select
          id="filter-category"
          value={filters.category}
          onChange={handleSelectChange}
        >
          <option value="all">Усі етапи</option>
          <option value="intro">Вступ (Intro)</option>
          <option value="main">Основна частина (Main)</option>
          <option value="outro">Фінал (Outro)</option>
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="filter-search">Пошук за кодом, планом або описом</label>
        <input
          id="filter-search"
          type="search"
          value={filters.query}
          placeholder="Наприклад: SC-01 або крупний план"
          onChange={(event) => onQueryChange(event.target.value)}
        />
      </div>

      <div className="filter-actions">
        <button type="button" id="filter-reset" className="btn" onClick={onReset}>
          Скинути фільтри
        </button>
      </div>
    </div>
  );
}