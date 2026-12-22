# Редактирование с AI-ассистентом

[Home](../../README.md) / [AI Context](../INDEX.md)

Автор работает с файлами проекта через выбранного ассистента. Отдельная веб-админка и визуальный редактор курсов в план не входят. [Конструктор маршрутов](../portal/routes.md) относится к ученику. Описание урока, задания, перевод и версия хранятся в проекте. Сценарий Skill указывает, как их обработать. Решения ищи по [индексу](../INDEX.md).

Открой папку AI-Course в выбранном клиенте. Запись с $ показана для Codex. Для других клиентов см. [подключение и делегирование](delegation.md). Можно назвать задачу обычными словами или указать Skill явно. Если клиент не обнаружил Skill, открой его SKILL.md по ссылке ниже. Структура файлов проверена. Автоматический выбор и поведение каждого сценария требуют проверки в новых сессиях.

| Skill | Пример задачи |
|---|---|
| [$portal-context](../../.agents/skills/portal-context/SKILL.md) | Зафиксируй решения и найди противоречия |
| [$links-audit](../../.agents/skills/links-audit/SKILL.md) | Проверь ссылки, зависимые документы, изолированные страницы и опубликованные якоря. |
| [$links-migrate](../../.agents/skills/links-migrate/SKILL.md) | Перенеси опубликованный урок или блок с сохранением старых ссылок и якорей. |
| [$sources-audit](../../.agents/skills/sources-audit/SKILL.md) | Проверь внешние учебные источники, сроки пересмотра и соответствие утверждениям уроков. |
| [$idea-submit](../../.agents/skills/idea-submit/SKILL.md) | Предложи идеи для портала, курса, урока или блока и запиши их в очередь без реализации |
| [$idea-review](../../.agents/skills/idea-review/SKILL.md) | Собери и сравни предложения из очереди, подготовь выбор автора для портала или конкретного курса, урока, блока |
| [$idea-decide](../../.agents/skills/idea-decide/SKILL.md) | Запиши явное решение автора по ID предложения, отложи, отклони или отметь проверенную реализацию |
| [$research-feedback](../../.agents/skills/research-feedback/SKILL.md) | Сохранить обезличенное замечание |
| [$research-process](../../.agents/skills/research-process/SKILL.md) | Разобрать очередь обратной связи |
| [$research-experiment](../../.agents/skills/research-experiment/SKILL.md) | Подготовить эксперимент |
| [$research-consolidate](../../.agents/skills/research-consolidate/SKILL.md) | Перенести проверенный вывод |
| [$research-cleanup](../../.agents/skills/research-cleanup/SKILL.md) | Убрать обработанные замечания |
| [$course-research](../../.agents/skills/course-research/SKILL.md) | Исследуй тему и выбери формат |
| [$lesson-sketch](../../.agents/skills/lesson-sketch/SKILL.md) | Быстро проверь идею курса или урока на одном примере с простой схемой |
| [$portal-outreach](../../.agents/skills/portal-outreach/SKILL.md) | Подготовь Telegram и Stories по одному заданию |
| [$course-create](../../.agents/skills/course-create/SKILL.md) | Подготовь курс по [общему процессу](course.md) или самостоятельную страницу |
| [$lesson-create](../../.agents/skills/lesson-create/SKILL.md) | Подготовь урок, практику и [оглавление нужного маршрута](repository.md) |
| [$lesson-teach](../../.agents/skills/lesson-teach/SKILL.md) | Проведи один шаг занятия |
| [$lesson-review](../../.agents/skills/lesson-review/SKILL.md) | Проверь объяснение, отзыв или [предложение сообщества](../portal/community.md) |
| [$course-progress](../../.agents/skills/course-progress/SKILL.md) | Сохрани учебную точку |
| [$course-translate](../../.agents/skills/course-translate/SKILL.md) | Переведи урок и проверь ключи |
| [$course-audit](../../.agents/skills/course-audit/SKILL.md) | Сверь материал с текущей документацией |
| [$portal-preview](../../.agents/skills/portal-preview/SKILL.md) | Покажи локальный макет |
| [$portal-analytics](../../.agents/skills/portal-analytics/SKILL.md) | Проанализируй потерю прохождения и предложи A/B-тест |
| [$portal-seo](../../.agents/skills/portal-seo/SKILL.md) | Проверь многоязычную индексацию |
| [$portal-release](../../.agents/skills/portal-release/SKILL.md) | Подготовь выпуск и проверь откат |

## Рабочие цепочки

- Новый курс или урок проходит [согласование slug, WIP, TEST и утверждение](course.md). Используй общий генератор и review.json. Если нужно только объяснение, остановись на занятии.
- Обновление технологии — аудит источника, правка конкретного блока, проверка затронутых заданий, переводов, ссылок и локального макета.
- Улучшение по данным — сводка агрегатов, гипотеза, пробный вариант, повторная проверка. В [отчёте](../portal/analytics.md) укажи, какие изменения ещё не проверены.
- Подготовка выпуска — проверка контента, SEO, инфраструктуры и отчёт о готовности. Внешняя публикация и отправка уведомлений выполняются по запросу.

## Быстрая проверка

Эскиз ReLU создаётся локально и открывается прямо с диска. Для повторения попроси «$lesson-sketch Покажи на одном примере, почему два разных датчика дают одинаковую сумму». Для полноценного макета используй $portal-preview. При выпуске проверь [зависимости и доступность без сети](../portal/continuity.md).

## Первый пилот lesson-teach


Используй [сценарий занятия](lesson.md) и [задачу о слоях](../courses/ai-internals/lessons/layers.md#practice). Проверь три ситуации — ответа нет, названа только ширина входа, получены все три ответа. Не раскрывай ключ до попытки и не записывай тестовые ответы как прогресс ученика.

---

[↑ AI Context](../INDEX.md)
