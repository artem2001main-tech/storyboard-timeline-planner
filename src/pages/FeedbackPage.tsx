import { FeedbackForm } from "../components/FeedbackForm";

export function FeedbackPage() {
  return (
    <section className="page-section">
      <div className="container">
        <div className="section-heading">
          <h1>Зворотний зв’язок</h1>
          <p>Надішліть пропозицію щодо таймлайну, експорту сцен або роботи платформи.</p>
        </div>
        <FeedbackForm />
      </div>
    </section>
  );
}
