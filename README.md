# twogis

Независимая копия `nixroll/portal`: кабинет заведения и гостевой портал. Чистые HTML/CSS/JavaScript, без сборки.

## Публичные адреса

После включения GitHub Pages из `main` / `(root)`:

- Вход в инструменты: https://nixroll.github.io/twogis/tools/
- Кабинет: https://nixroll.github.io/twogis/
- Кабинет 2ГИС · v3: https://nixroll.github.io/twogis/dashboard-v3/
- Гостевой портал «Ранак»: https://nixroll.github.io/twogis/ranak/

Исходные сайты `nixroll.github.io/portal/` и `nixroll.github.io/portal-platform/` не меняются.

## Структура

- `tools/index.html` — страница входа с тремя ссылками.
- `dashboard-v3/` — новая светлая оболочка по макету 2ГИС. Раздел «Портал → Сайт» встраивает общий редактор из `index.html?editor=2gis&tabbar=0#portal`; остальные разделы показывают пустое состояние. Данные и публикация общие с основным кабинетом, ключи по-прежнему `twogis-`.
- Раздел новой версии сохраняется в `sessionStorage` вкладки (`twogis-dashboard-v3-page`) и `history.state`: адрес остаётся чистым, обновление страницы и «Назад/Вперёд» сохраняют выбранный раздел. Старые ссылки с якорями поддерживаются.
- `dashboard-v3/assets/` — локальные оригинальные изображения и иконки из макета Figma.
- `index.html` + `img/` — актуальный кабинет.
- `guest.html` — шаблон гостевого портала и предпросмотр в кабинете.
- `ranak/` — опубликованный гостевой портал и его `portal.json`.
- `apps/dashboard-v1/`, `apps/dashboard-v2/`, `v1/`, `v2/`, `experiments/` — архивы, исключены из GitHub Pages через `_config.yml`.

Данные кабинета сохраняются в localStorage с префиксом `twogis-`, отдельно от исходного проекта. Кнопка публикации кабинета пишет только в `nixroll/twogis`. Токен вводится владельцем в браузере; в коде и репозитории токенов нет.

## Локальная проверка

```sh
node scripts/check-pages.mjs
python3 -m http.server 4173
```

Открыть `/tools/`, кабинет `/` и портал `/ranak/` через локальный HTTP-сервер.

## Включение Pages

В Settings → Pages → Build and deployment выбрать **Deploy from a branch**, ветку **main** и папку **/(root)**, затем Save. Jekyll сохраняет исключения из `_config.yml`. Репозиторий не требует установки зависимостей.
