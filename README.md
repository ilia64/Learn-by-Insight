# Бесплатные курсы

[AI Context · источники решений](context/INDEX.md) · [План запуска](context/portal/launch.md) · [Правила портала](context/portal/site.md)

[Структура проекта и правила расширения](context/workflows/repository.md) · [Размещение и переезд](context/portal/delivery.md)

[Открыть демо](https://ilia64.github.io/Learn-by-Insight/) · [Локальный стенд Docker Compose](infra/README.md) · [CI и доставка](context/workflows/ci.md)

[Идеи на рассмотрение](context/ideas/README.md) · [Каталог Skills](context/workflows/skills.md) · [Codex, Claude Code, Qwen Code и параллельная работа](context/workflows/delegation.md)

## Проверка проекта

Из корня выполни `node tools/check.mjs` с Node.js 24 и Git. [Первый коммит и перенос личных записей](context/workflows/github.md). Макеты из preview/ остаются на устройстве.

## Рабочий каталог

[Семейства и группы курсов](context/portal/catalog.md) · [Как создать и утвердить курс или урок](context/workflows/course.md)

<!-- courses:start -->

| Slug | Курс | Уровень | Состояние |
|---|---|---|---|
| `ai-basics` | [Знакомство с ИИ](context/courses/ai-basics/README.md) | Начальный | Программа и пробное занятие |
| `ai-internals` | [Как устроен искусственный интеллект](context/courses/ai-internals/README.md) · [Оглавление уроков](context/courses/ai-internals/lessons/README.md) | Начальный → средний | Пилот |
| `ai-engineering` | [Инженерия искусственного интеллекта](context/courses/ai-engineering/README.md) | Продвинутый | План |
| `git-basics` | [Git с нуля](context/courses/git-basics/README.md) | Начальный | Идея |

<!-- courses:end -->

## Как продолжить с AI-ассистентом

[Исследования](context/research/README.md) · [Прогресс авторского пилота](PROGRESS.md) · [Очередь наблюдений](context/workflows/review.md)

Открой папку с [AGENTS.md](AGENTS.md). Скажи «Продолжаем» для [текущего курса](PROGRESS.md) или назови другой курс. Например, «Открой Знакомство с ИИ и проведи первое занятие для ребёнка».

Для ревизии решений используй [Skill portal-context](.agents/skills/portal-context/SKILL.md). Пример запроса «$portal-context, зафиксируй принятые изменения и проверь противоречия».
