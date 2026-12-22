# Портал на двух компьютерах

[Home](../../README.md) / [AI Context](../INDEX.md)

Для первой копии выбери Private. Репозиторий включает редакторские материалы и ключи заданий. Публичный сайт собирается отдельно. Прежде чем публиковать исходники, проверь [лицензии](../portal/licensing.md).

## Первый коммит

Создай пустой репозиторий на [GitHub](https://github.com/new). В PowerShell из AI-Course проверь [состав файлов](repository.md). Инициализируй Git только если папка ещё без репозитория.

```powershell
node tools/check.mjs --list
git init -b main
git add -- .
node tools/check.mjs --staged
git diff --cached --check
git diff --cached --stat
git status --short
git config user.email
```

Просмотри `git diff --cached`. При ошибке исправь причину, повтори добавление и проверку. Не отправляй личные данные. Для первого коммита выполни `git commit -m "Добавить основу образовательного портала"`.

Подключи пустой репозиторий и отправь материалы.

```powershell
git remote add origin (Read-Host "Вставь HTTPS URL репозитория")
git push -u origin main
```

Если origin уже существует, проверь адрес через `git remote -v` и пропусти добавление при совпадении. При запросе авторизации войди в GitHub. Проверь на странице репозитория наличие PROGRESS.md.

## Первый запуск дома

В PowerShell из родительской папки выполни

```powershell
git clone (Read-Host "Вставь тот же HTTPS URL") AI-Course
Set-Location AI-Course
git log -1 --oneline
```

Открой эту папку в [выбранном AI-клиенте](delegation.md). Стартовая фраза есть в [README](../../README.md).

## Личный перенос

Прогресс внутри курсов и feedback/ исключены из Git. Для переноса на Windows собери отдельный ZIP из корня с помощью встроенного tar. Архив содержит частные ответы, хранится без шифрования и требует защищённого канала. Не загружай его в репозиторий. Черновики в lessons-wip/ приедут вместе с Git. Личный архив содержит только записи курсов. Старая копия черновика из .local/ больше не нужна.

```powershell
New-Item -ItemType Directory -Force .local | Out-Null
$archive = ".local/study-$(Get-Date -Format yyyyMMdd-HHmmss).zip"
$items = @(Get-ChildItem context/courses -Directory | ForEach-Object {
    foreach ($name in 'PROGRESS.md','feedback') {
        $path = "context/courses/$($_.Name)/$name"
        if (Test-Path -LiteralPath $path) { $path }
    }
})
if ($items.Count -gt 0) { tar -a -cf $archive @items }
```

Архивы до смены кодов распаковывай только в отдельную папку. Если в них есть ai-everyday, перенеси прежний ai-basics в ai-internals, затем ai-everyday в ai-basics. Сверь тему и участника перед объединением. Для новых архивов эта замена не нужна.

Дома посмотри список через `tar -tf ПУТЬ_К_ZIP`. Из корня чистой копии восстанови собственный архив командой `tar -xkf ПУТЬ_К_ZIP`. Флаг -k сохраняет существующие файлы. Если уже занимался на обоих устройствах, распакуй в отдельную папку и сравни записи перед объединением.

## После изменений

До работы выполняй `git pull --ff-only`. После изменения материалов проверь `git status --short`, добавь нужные файлы и проверь индекс как для первого коммита. Обновление только личного прогресса не требует коммита. При расхождении истории сохрани обе версии и проверь различия перед продолжением.
