INSERT INTO projects (title)
VALUES ('Storyboard & Timeline Planner Demo')
ON CONFLICT DO NOTHING;

INSERT INTO scenes (project_id, title, stage, timecode, shot_type, notes)
SELECT
  p.id,
  'Сцена ' || g || ': ' ||
    CASE
      WHEN g <= 4 THEN 'Вступний кадр'
      WHEN g <= 10 THEN 'Основний епізод'
      ELSE 'Фінальний акцент'
    END,
  CASE
    WHEN g <= 4 THEN 'intro'
    WHEN g <= 10 THEN 'main'
    ELSE 'outro'
  END,
  LPAD(((g - 1) * 10 / 60)::text, 2, '0') || ':' || LPAD(((g - 1) * 10 % 60)::text, 2, '0'),
  CASE
    WHEN g % 3 = 1 THEN 'Загальний план'
    WHEN g % 3 = 2 THEN 'Середній план'
    ELSE 'Крупний план'
  END,
  'Тестова сцена #' || g || ' для перевірки фільтрації та пагінації'
FROM projects p
CROSS JOIN generate_series(1, 15) AS g
WHERE p.title = 'Storyboard & Timeline Planner Demo';