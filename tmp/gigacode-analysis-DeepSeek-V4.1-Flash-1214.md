# Анализ репозитория Learn by Insight

Дата: 22.12.2026 · Модель: DeepSeek-V4.1-Flash-1214 · Ветка `main`, дерево чистое (кроме `tmp/`) · Режим: только чтение

## Что это

Образовательный портал «Learn by Insight»: интерактивные курсы, где идею понимают через опыт «покрутил руками — увидел результат». Автор — Илья Лукин, первые курсы об ИИ. Репозиторий одновременно хранит исходники уроков (Markdown), методические и продуктовые решения (`context/`), генератор статического сайта (`site/`) и контур проверок/доставки (`.github/workflows/verify.yml`). Демо опубликовано на GitHub Pages без регистрации.

## Путь от идеи урока до страницы на сайте

1. **Замысел и согласование.** Идея живёт в очереди предложений `context/ideas/` (`records/*.json`, `tools/ideas.mjs`) или в исследовании темы (`context/workflows/research.md`). Семейство и группа курса — `catalog/<family>.json` и `context/portal/catalog.md`. До постоянных файлов автор согласует slug курса и урока (`context/portal/links-api.md`).
2. **WIP.** `node tools/authoring.mjs course|lesson ...` (`context/workflows/course.md`) создаёт каркас в `context/courses/<courseId>/lessons-wip/<chapterId>/` и манифест `lesson.json`; в `review.json` ставится `stage: wip`. Это гарантирует, что новый урок не попадёт в публичную сборку.
3. **TEST и приёмка.** Редакторская проверка по `lesson-review`, затем `node tools/check.mjs` (снимок по правилам Git: структура, оглавления по манифестам, локальные ссылки, якоря, изоляция черновиков, JSON, Compose) и `node --test "tools/*.test.mjs" "context/courses/**/*.test.mjs"`. Только после явного решения автора в `review.json` появляются `test`/`approval`, а материалы переносятся из `lessons-wip/` в `lessons/` и корневой `content/<courseId>/` (`context/workflows/repository.md`).
4. **Публикация как белый список.** `site/publication.json` — единственное место, где перечислено, что вообще выходит на сайт: курсы, ID уроков, `base`, путь лаборатории. `tools/links/registry.mjs` читает манифесты через `tools/content.mjs`, сверяет их с реестром локалей, проверяет уникальность блоков-якорей и сохранность прежних маршрутов/якорей по `site/history.json` и `site/migrations.json` (даёт редиректы через `redirectHtml`).
5. **Сборка.** `site/build.mjs` берёт только `sourceFile` из отобранных уроков, рендерит Markdown библиотекой `marked` (единственная зависимость сайта — `site/package.json`), переписывает относительные `.md`-ссылки только на опубликованные уроки (иначе `assert('Non-public link')`). Для `ai-internals` подключается `site/ai-internals/course.mjs`: иллюстрации `art.mjs`, клиентский интерактив `client.js`, квизы из `context/courses/ai-internals/practice/interactive.json`. Якоря проверяются `checkAnchors`, а затем все `href/src` готового артефакта — в конце `build.mjs`. Результат — `dist/pages`.
6. **Доставка.** `.github/workflows/verify.yml`: `verify` (ubuntu+windows, Node 24: `links.mjs check`, `check.mjs --staged`, unit-тесты и симуляции уроков), `smoke` (поднять `compose.yaml`, дождаться health API, проверить backup/restore, отдать артефакт `local-stack`), `pages-build` (`node site/build.mjs`), `pages-deploy` только из `main` (GitHub Pages), после публикации — `node tools/links.mjs live`.

## Что работает, а что только в планах

**Работает сейчас:**

- 7 опубликованных русскоязычных уроков: `ai-basics/first-prompt` и шесть уроков `ai-internals` (`request`, `tokens`, `embedding`, `neuron`, `weights`, `layers`) — явно перечислены в `site/publication.json`.
- Интерактивные задания и иллюстрации курса AI Internals (`site/ai-internals/*`, `context/courses/ai-internals/practice/interactive.json`) — вошли в последний коммит `0aaaf5b`.
- Лаборатория Attention на `/ru/labs/attention/` (эксперименты `softmax`, `context-mixing`): опубликована как демо с `noindex` по отдельному согласованному исключению (`context/workflows/ci.md`). При этом сама глава 7 — 15 черновиков в `lessons-wip/attention/`, в `review.json` у всех `wip`; глава на сайт не входит.
- Контур проверок, редиректы старых адресов, валидация якорей и живых ссылок, локальный стенд `infra/` (Nginx + Node API + SQLite, health, backup) — стенд проверяется в CI, но нигде не развёрнут.
- Очередь идей (`tools/ideas.mjs`), обезличенный прогресс пилота и ручные наблюдения (`research/progress.md`, `research/feedback/`).

**Описано, но не реализовано** (`context/portal/*`, `contracts/`):

- Локализация на 9 языков первой проверки, RTL, `hreflang`, sitemap, региональные SEO и размещение/CDN (`launch.md`, `locales.json`, `seo.md`, `seo-regions.md`, `delivery.md`).
- Аккаунты и серверная часть продукта, перенос данных гостя, движок обучения: карта знаний, диагностика, версии, избранное (`architecture.md`, `learning.md`, `foundations.md`).
- Аналитика, A/B-эксперименты (есть только контракт `contracts/experiments.openapi.json` и описание), маршруты, сообщество, добровольная поддержка/донаты, лицензирование.
- Курсы `ai-engineering` (план) и `git-basics` (идея); у `ai-basics` — программа и один урок. Домен и production-хостинг не выбраны.

## Сильная сторона

**Публикация сделана белым списком с машинной защитой опубликованного.** `site/publication.json` + `registry.mjs` + проверки в `build.mjs` превращают редакционную дисциплину в исполняемое ограничение: черновик из `lessons-wip/` физически не может попасть в сборку, урок нельзя сослаться на неопубликованный материал, а прежние URL и якоря нельзя потерять — регресс ломает сборку или CI, а не обнаруживается читателем. Для портала, который наполняют разные AI-ассистенты, это правильнее, чем полагаться на договорённости в Markdown.

## Главный риск

**Инвестиции в платформу и процесс опережают подтверждённый спрос.** На 7 коротких уроков и одну демо-лабораторию уже спроектирована большая часть полноценной платформы: аккаунты, движок обучения, 9 локалей, A/B-контракт, региональная доставка, сообщество, донаты (~20 документов в `context/portal/`, 26 Skills, 78 Markdown-файлов в курсах). При этом в `launch.md` прямо сказано: «Сбор отзывов ещё не запущен», аналитики нет. Бумажная архитектура может продолжать расти быстрее, чем появится первый внешний ученик.

Риск поменьше, но конкретный: опубликованная лаборатория Attention завязана на черновик — `registry.mjs` импортирует `experiments.js` и валидирует HTML прямо из `lessons-wip/attention/content/attention-playground/interactive/`, `build.mjs` копирует оттуда же ассеты. Любая перестройка главы 7 заденет публичный сайт; плюс пост-деплойная проверка `links.mjs live` идёт с `continue-on-error: true` и о битых страницах продакшена не сигналит.

## Самый дешёвый способ проверить спрос

Ничего не разрабатывать, а прогнать 5–10 человек из целевой аудитории (тем, кому «проще понять, если изменить самому») по уже готовому маршруту из README: открыть `?experiment=softmax`, пройти три шага «Попробуй за минуту» и один урок (например, `tokens` или `embedding`), затем одним вопросом собрать обратную связь: «что получилось самому и где пришлось угадывать». Фиксировать результат обезличенно в `research/progress.md` и `research/feedback/`. Это использует готовый продукт и уже описанный канал отзывов, не требует аналитики, аккаунтов и новых страниц; по ответам сразу видно, доводят ли уроки до практики и есть ли запрос на следующие темы.

## Файлы, на которых основаны выводы

`README.md`, `AGENTS.md`, `PROGRESS.md`, `context/INDEX.md`, `context/workflows/course.md`, `context/workflows/repository.md`, `context/workflows/ci.md`, `context/portal/launch.md`, `context/ideas/README.md`, `context/courses/ai-internals/README.md`, `context/courses/ai-internals/review.json`, `context/courses/ai-internals/lessons-wip/README.md`, `context/courses/ai-internals/lessons-wip/attention/README.md`, `context/courses/ai-internals/research/progress.md`, `content/ai-internals/course.json`, `content/ai-internals/tokens/lesson.json`, `site/publication.json`, `site/history.json`, `site/build.mjs`, `site/ai-internals/course.mjs`, `site/package.json`, `tools/links/registry.mjs`, `tools/check.mjs`, `.github/workflows/verify.yml`, `catalog/ai.json`, `compose.yaml`, история Git (`0aaaf5b`, `645442f`).
