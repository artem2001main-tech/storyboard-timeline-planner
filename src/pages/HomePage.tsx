import { Link } from "react-router-dom";

export function HomePage() {
  return (
    <section className="page-section">
      <div className="container">
        <div className="hero-card">
          <p className="eyebrow">Наскрізний проєкт · React + TypeScript</p>
          <h1>Storyboard &amp; Timeline Planner</h1>
          <p className="hero-lead">
            Вебплатформа для структурованого планування розкадровок, таймкоду, типів планів і
            монтажних нотаток відеопроєкту.
          </p>
          <div className="hero-actions">
            <Link to="/scenes" className="btn btn--primary">
              Перейти до сцен і таймлайну
            </Link>
            <Link to="/feedback" className="btn">
              Зворотний зв’язок
            </Link>
          </div>
        </div>

        <div className="features-grid">
          <article className="card">
            <h2 className="card-title">Каталог і фільтрація сцен</h2>
            <p className="card-body">
              Фільтрація за етапом таймлайну (вступ, основна частина, фінал), живий пошук та
              синхронізація параметрів з адресним рядком.
            </p>
          </article>
          <article className="card">
            <h2 className="card-title">Валідація даних і стани</h2>
            <p className="card-body">
              Перевірка зовнішнього JSON через звуження unknown, скасування застарілих запитів і
              коректні стани завантаження, помилки та порожнього списку.
            </p>
          </article>
          <article className="card">
            <h2 className="card-title">Компонентна архітектура</h2>
            <p className="card-body">
              Ізольовані React-компоненти з підняттям стану, контрольованими формами та
              маршрутизацією між сторінками.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
