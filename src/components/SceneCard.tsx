import type { Scene } from "../types/storyboard";

interface SceneCardProps {
  scene: Scene;
  onSelectScene: (scene: Scene) => void;
}

export function SceneCard({ scene, onSelectScene }: SceneCardProps) {
  return (
    <article className="card" data-scene-id={scene.id}>
      <h3 className="card-title">{scene.code}</h3>
      <div className="card-meta">
        <span className="badge">{scene.categoryLabel}</span>
        <span className="badge">
          {scene.timecode} ({scene.durationSec} с)
        </span>
      </div>
      <p className="card-body">{scene.summary}</p>
      <div className="card-footer">
        <button
          type="button"
          className="btn"
          data-action="open-details"
          data-scene-id={scene.id}
          onClick={() => onSelectScene(scene)}
        >
          Детальніше про сцену
        </button>
      </div>
    </article>
  );
}
