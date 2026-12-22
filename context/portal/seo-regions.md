# Международные поисковые системы

[Home](../../README.md) / [AI Context](../INDEX.md)

Утверждённый план запуска от 21 декабря 2026 года. [Общие правила SEO](seo.md) действуют для всех курсов, включая отсутствующие в подборке на главной. Перед выбором хостинга и перед запуском обновить данные и проверить доступность кабинетов для владельца сайта.

## Куда направить усилия

[Statcounter](https://gs.statcounter.com/faq) считает переходы из поиска на сайты с его счётчиком. Это ориентир для выбора каналов. Доли не показывают число запросов или реальную аудиторию нашего портала. Срез за ноябрь 2026 года.

| Рынок | Доли переходов в выборке | Первый шаг |
|---|---|---|
| [Россия](https://gs.statcounter.com/search-engine-market-share/all/russian-federation) | Яндекс 69,58%, Google 29,04% | Оба кабинета и русская версия |
| [Китай, телефоны](https://gs.statcounter.com/search-engine-market-share/mobile/china) | Baidu 58,87% | Китайская версия и проверка Baiduspider |
| [Китай, компьютеры](https://gs.statcounter.com/search-engine-market-share/desktop/china/2026) | Bing 44,47%, Baidu 30,84%, Haosou 16,59% | Bing и Baidu вместе, затем 360 Search |
| [Индия](https://gs.statcounter.com/search-engine-market-share/all/india) | Google 98,26%, Bing 0,96% | Google, английский и пилот на хинди |

## Россия

1. В [Вордстате](https://wordstat.yandex.ru/) сравнить формулировки в России, отдельно посмотреть телефоны. Для урока 7.2 проверить «softmax простыми словами», «как работает softmax» и «softmax пример расчёта». Это гипотезы. Объединить одинаковые намерения в одном уроке. Ввести формулу через понятный числовой пример.
2. Подтвердить сайт в [Яндекс Вебмастере](https://webmaster.yandex.ru/), добавить sitemap, проверить robots.txt и ответ сервера для урока. Для общедоступного учебного портала проверить [региональность](https://www.yandex.ru/support/webmaster/ru/site-geography/site-region). При отсутствии местной привязки выбрать «Нет региона».
3. Поместить взаимные ссылки hreflang в head каждой версии. [Яндекс](https://www.yandex.ru/support/webmaster/ru/yandex-indexing/locale-pages) больше не использует Sitemap для описания языковых альтернатив. Обычная карта URL остаётся.
4. После deploy уведомлять Яндекс и Bing через [IndexNow](https://yandex.ru/support/webmaster/ru/indexing-options/index-now?lang=ru). По важным страницам проверить причину исключения в Вебмастере. Параллельно отслеживать русский раздел в Google Search Console.

## Материковый Китай

1. Начать с упрощённого китайского. Проверить естественность терминов с носителем языка. Для 7.2 пробный заголовок «Softmax 是什么？用两个分数算出注意力权重». Сохранить английское имя функции. Проверить переносы, формулы, иероглифы в схемах и отображение на узком экране.
2. До выбора хостинга проверить пробную страницу из сетей материкового Китая на телефоне и компьютере. Измерить доступность DNS, TLS, время получения HTML и отображения урока. Размещать критические CSS, JS, схемы и шрифты на собственном хостинге или проверенном CDN. При недоступности внешней аналитики, видео или входа через Google урок и практика должны работать. Выбор площадки сделать по результатам измерений.
3. Подтвердить домен в [百度搜索资源平台](https://ziyuan.baidu.com/college/articleinfo?id=1485). В [抓取诊断](https://ziyuan.baidu.com/crawltools) проверить, что робот получает текст заголовка, пример, формулу и ссылки. При ошибке сначала проверить сеть, CDN и фильтрацию запросов.
4. Открыть [普通收录](https://ziyuan.baidu.com/linksubmit/index). Проверить доступные конкретному сайту способы и квоты. Сначала вручную отправить каталог и пробный урок, если кабинет позволяет. Затем подключить доступные [Sitemap или API](https://ziyuan.baidu.com/college/courseinfo?id=267&page=2). Для Baidu планируем отдельную отправку. При отсутствии доступа к кабинету оставить обход по HTML-ссылкам и проверять логи.
5. В [Bing Webmaster Tools](https://www.bing.com/webmasters/) отправить карту и проверить URL китайской версии. Во вторую очередь проверить доступ к [360 站长平台](https://www.so.com/help/help_3_16.html), привязать сайт и использовать доступные инструменты отправки. Sogou оценить по фактическим переходам.

## Индия

1. Начать с общей английской версии. Для хинди перевести пилотный маршрут целиком, включая оглавление, условия практики и подсказки. Региональные языки, например тамильский или бенгальский, выбирать по спросу и возможности редакторской проверки.
2. В [Google Trends](https://trends.google.com/trends/explore?geo=IN) сравнить по Индии и штатам «softmax explained», «softmax example», «softmax in hindi» и «softmax क्या है». При малом объёме данных проверить более широкую тему. Использовать привычную лексику в одном содержательном уроке для каждого языка.
3. Подтвердить сайт в [Google Search Console](https://search.google.com/search-console), отправить sitemap, проверить URL перевода и выбранный Google canonical. В отчёте об эффективности выбрать страну India, отдельно сравнить /en/ и /hi/ по устройствам, запросам, показам и переходам. Страна посетителя не определяет предпочитаемый язык.
4. Протестировать на недорогом Android с ограниченной сетью. Показывать полный пример и навигацию в первом HTML. Загрузку симулятора отложить. [Google использует мобильную версию для индексации](https://developers.google.com/search/docs/crawling-indexing/mobile/mobile-sites-mobile-first-indexing). Проверить отображение деванагари, включая составные знаки. Bing подключается общим процессом.


## Дополнительные рынки и каналы

Приоритеты по [методике Statcounter](https://gs.statcounter.com/faq), ноябрь 2026 года. Глобально основными остаются [Google и Bing](https://gs.statcounter.com/search-engine-market-share/worldwide). Для испанского, французского, немецкого и португальского отслеживать отдельно страны, запросы и устройства. Страницы для отдельных стран создавать при содержательных различиях.

| Рынок | Действия после появления перевода |
|---|---|
| [Южная Корея](https://gs.statcounter.com/search-engine-market-share/all/south-korea/index.html) | Naver 36,39%. Подтвердить сайт в [Search Advisor](https://searchadvisor.naver.com/guide/request-feed), отправить sitemap, проверить обход /ko/ |
| [Чехия](https://gs.statcounter.com/search-engine-market-share/all/czech-republic/) | Seznam 14,08%. Проверить индексацию /cs/ через [Seznam Webmaster](https://blog.seznam.cz/2017/04/seznam-webmaster-novy-komunikacnim-nastroj-mezi-vyhledavacem-a-webmasterem/) |
| [Япония](https://gs.statcounter.com/search-engine-market-share/all/japan/2026-11) | Google и Bing приоритетны. Yahoo! 6,39%. Проверить выдачу по японским запросам и фактические переходы |
| [Вьетнам](https://gs.statcounter.com/search-engine-market-share/all/viet-nam/) | Google и Cốc Cốc (4,37%). Проверить вьетнамские запросы с диакритикой и переходы на /vi/ |

Для [DuckDuckGo](https://duckduckgo.com/duckduckgo-help-pages/results/sources) начать с проверки индекса Bing, откуда поступает значительная часть обычных ссылок. Проверить выдачу отдельно. Для ChatGPT Search и Perplexity проверить доступ к публичным урокам через robots.txt и CDN для [OAI-SearchBot](https://developers.openai.com/api/docs/bots) и [PerplexityBot](https://docs.perplexity.ai/docs/resources/perplexity-crawlers). Решение о доступе роботов для обучения моделей принимается отдельно.

## Общая реализация в CI/CD

Один домен и постоянные пути вида `/{язык}/courses/ai-internals/attention/softmax/`. Пример head, когда конкретный урок доступен только на четырёх языках. [Алгоритм сборки](seo.md). Заменить демонстрационный домен при сборке.

```html
<link rel="canonical" href="https://example.org/ru/courses/ai-internals/attention/softmax/">
<link rel="alternate" hreflang="ru" href="https://example.org/ru/courses/ai-internals/attention/softmax/">
<link rel="alternate" hreflang="en" href="https://example.org/en/courses/ai-internals/attention/softmax/">
<link rel="alternate" hreflang="hi" href="https://example.org/hi/courses/ai-internals/attention/softmax/">
<link rel="alternate" hreflang="zh-Hans" href="https://example.org/zh-hans/courses/ai-internals/attention/softmax/">
```

У остальных переводов тот же набор alternate и собственный canonical. Указывать lang на html. Язык меняется обычной ссылкой на эквивалентный урок. Исключить принудительный переход по IP. Не заводить отдельный en-IN с копией общего английского текста. [Рекомендации Google по локализации](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites).

| Этап | Что проверить или запустить |
|---|---|
| Pull request | Проверить уникальность URL, взаимность hreflang, доступность всех ссылок, соответствие видимого языка, отсутствие черновых переводов. Не отправлять уведомления |
| Сборка | Создать sitemap по языкам и общий индекс. Сохранить перечень URL и контрольных сумм содержимого для сравнения с предыдущим успешным релизом |
| Production | Проверить доступность страниц и карты снаружи. После успешной проверки отправить изменения. Не отправлять адреса preview |
| Яндекс и Bing | Разместить файл подтверждения ключа на домене. Через [IndexNow](https://www.indexnow.org/documentation) однократно отправить новые, обновлённые и удалённые URL. Не отправлять весь сайт при каждом запуске |
| Google | Поддерживать актуальную карту и ссылки. [Indexing API](https://developers.google.com/search/apis/indexing-api/v3/quickstart) для обычных уроков не применять |
| Baidu | Если API доступен, отправлять новые и обновлённые страницы в пределах квоты кабинета. Токен хранить в секретах CI, исключить из клиентского кода и логов |
| Сбой уведомления | Записать неотправленные URL и повторить с ограничением попыток. Рабочий сайт оставлять доступным |

## Проверка результата

Начать с одного полного учебного маршрута. Включить в проверку урок курса вне подборки на главной. После запуска раз в неделю сверять по каждому рынку обнаруженные и проиндексированные страницы, ошибки обхода, доступные показы и переходы по устройствам. Отдельно проверять доступность из Китая. Принятая отправка URL не доказывает индексацию.

Если обхода нет, проверить ссылки и доступность для робота. Если страница исключена, проверить canonical, дубликаты и содержательность перевода. Если показы есть, а переходов мало, сравнить запрос со сниппетом и началом урока. Приоритеты следующего перевода определять по этим наблюдениям и отзывам учеников.

---

[↑ AI Context](../INDEX.md)
