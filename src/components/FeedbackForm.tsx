import { useState } from "react";
import type { FeedbackFormState, FeedbackTopic } from "../types/storyboard";

const INITIAL_FORM: FeedbackFormState = {
  authorName: "",
  email: "",
  topic: "timeline",
  message: "",
  agreed: false,
};

export function FeedbackForm() {
  const [formState, setFormState] = useState<FeedbackFormState>(INITIAL_FORM);
  const [submittedSummary, setSubmittedSummary] = useState<FeedbackFormState | null>(null);
  const [errorText, setErrorText] = useState<string>("");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formState.authorName.trim() || !formState.email.trim() || !formState.message.trim()) {
      setErrorText("Заповніть ім’я, електронну пошту та текст повідомлення.");
      return;
    }

    if (!formState.agreed) {
      setErrorText("Підтвердьте згоду на обробку звернення.");
      return;
    }

    setErrorText("");
    setSubmittedSummary(formState);
    setFormState(INITIAL_FORM);
  };

  return (
    <div className="feedback-panel">
      <form className="feedback-form" onSubmit={handleSubmit} noValidate>
        <div className="form-row">
          <label htmlFor="fb-name">Ім’я</label>
          <input
            id="fb-name"
            type="text"
            value={formState.authorName}
            onChange={(event) =>
              setFormState((prev) => ({ ...prev, authorName: event.target.value }))
            }
          />
        </div>

        <div className="form-row">
          <label htmlFor="fb-email">Електронна пошта</label>
          <input
            id="fb-email"
            type="email"
            value={formState.email}
            onChange={(event) =>
              setFormState((prev) => ({ ...prev, email: event.target.value }))
            }
          />
        </div>

        <div className="form-row">
          <label htmlFor="fb-topic">Тема звернення</label>
          <select
            id="fb-topic"
            value={formState.topic}
            onChange={(event) =>
              setFormState((prev) => ({
                ...prev,
                topic: event.target.value as FeedbackTopic,
              }))
            }
          >
            <option value="timeline">Робота з таймлайном і сценами</option>
            <option value="export">Експорт розкадровки</option>
            <option value="collaboration">Спільна робота над проєктом</option>
            <option value="other">Інше</option>
          </select>
        </div>

        <div className="form-row">
          <label htmlFor="fb-message">Повідомлення</label>
          <textarea
            id="fb-message"
            rows={4}
            value={formState.message}
            onChange={(event) =>
              setFormState((prev) => ({ ...prev, message: event.target.value }))
            }
          />
        </div>

        <div className="form-row form-row--checkbox">
          <input
            id="fb-agree"
            type="checkbox"
            checked={formState.agreed}
            onChange={(event) =>
              setFormState((prev) => ({ ...prev, agreed: event.target.checked }))
            }
          />
          <label htmlFor="fb-agree">Погоджуюсь на обробку даних звернення</label>
        </div>

        {errorText && (
          <p className="form-error" role="alert">
            {errorText}
          </p>
        )}

        <button type="submit" className="btn">
          Надіслати відгук
        </button>
      </form>

      {submittedSummary && (
        <div className="form-confirmation" role="status">
          <h3>Звернення зафіксовано</h3>
          <p>
            Дякуємо, <strong>{submittedSummary.authorName}</strong> ({submittedSummary.email}). Тема:{" "}
            <strong>{submittedSummary.topic}</strong>.
          </p>
          <p>{submittedSummary.message}</p>
        </div>
      )}
    </div>
  );
}