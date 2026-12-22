# Локальная проверка одного VPS

[Home](../README.md) / [AI Context](../context/INDEX.md)

Из корня выполни `docker compose -f compose.yaml up -d`. Проверь [health](http://127.0.0.1:4180/api/v1/health). Останови командой `docker compose -f compose.yaml down` без удаления томов. Nginx принимает запросы на loopback и передаёт API проверку схемы SQLite. Корень перенаправляет на health. Контент, документы, приватные данные и исходники проекта в web не монтируются. Регистрации, сохранения реальных результатов и публичного TLS пока нет.

## Локальные макеты

Владелец макета может подключить отдельные файлы в compose.override.yaml. При наличии этого локального дополнения запускай `docker compose up -d` без -f. HTML монтируй read-only в /srv/<путь урока>/index.html, ресурсы — по URL из HTML. Не монтируй весь корень проекта. Файлы preview/ и override не переносятся при клонировании. На текущей машине локальный infra/site.conf направляет новый путь на /srv/lesson.html и перенаправляет старый адрес Softmax. Эксперимент Softmax открывается [на порту 4180](http://127.0.0.1:4180/ru/courses/ai-internals/attention/softmax/#calculation) или отдельно через `node preview/attention/server.mjs` на порту 4173.

## Проверки

- `node infra/check-content.mjs` проверяет все [манифесты](../context/workflows/repository.md) без HTML. Для HTML зарегистрированного урока передай вторым и третьим аргументами маршрут и путь к HTML, например `node infra/check-content.mjs /ru/courses/ai-internals/foundations/neuron/ preview/neuron/index.html` при наличии такого файла. Это не генератор страниц.
- `docker compose run --rm --no-deps api node /app/backup.mjs` делает снимок базы после первого запуска и проверяет восстановление. Снимок остаётся в томе. Для переноса подставь выведенный путь в `docker compose cp api:/data/snapshot-....sqlite ../course-backup.sqlite`. Храни резервные копии вне VPS.

До публичного выпуска закрепить версии образов, заменить bind mounts релизной сборкой, настроить HTTPS и убрать noindex только на production. [Архитектура размещения](../context/portal/delivery.md)
