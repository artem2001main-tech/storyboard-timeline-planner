import { useEffect, useRef, type MouseEvent } from "react";
import type { Scene } from "../types/storyboard";

interface SceneModalProps {
  scene: Scene | null;
  onClose: () => void;
}

export function SceneModal({ scene, onClose }: SceneModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (scene) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [scene]);

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      id="scene-modal"
      className="modal-dialog"
      aria-labelledby="modal-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={handleBackdropClick}
    >
      {scene && (
        <div className="modal-body">
          <div className="modal-header">
            <h3 id="modal-title">{scene.code}</h3>
            <button type="button" id="modal-close" className="btn" onClick={onClose}>
              Закрити
            </button>
          </div>
          <dl className="modal-meta">
            <div>
              <dt>Таймкод і тривалість</dt>
              <dd id="modal-timecode">
                {scene.timecode} ({scene.durationSec} сек)
              </dd>
            </div>
            <div>
              <dt>Тип плану</dt>
              <dd id="modal-shot-type">{scene.shotType}</dd>
            </div>
            <div>
              <dt>Статус готовності</dt>
              <dd id="modal-status">{scene.status}</dd>
            </div>
          </dl>
          <div className="modal-notes-block">
            <h4>Режисерські та монтажні нотатки</h4>
            <p id="modal-notes">{scene.notes}</p>
          </div>
        </div>
      )}
    </dialog>
  );
}
