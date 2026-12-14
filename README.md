## 14.12.2026 — селектор этажей только в режиме «Этажи»

## 14.12.2026 — актуальный запуск через ENV

Папка build/ создаётся локально и исключена из Git. После клонирования скопируйте .env.example в .env, настройте профиль и API, выполните npm ci и npm run build перед открытием index.html через file://. После обновления исходников пересоберите виджет.

Скопируйте .env.example в .env только при отсутствии .env. В каждой папке задайте свои значения. Для Иделя VITE_API_BASE_URL=https://idel.yes-project.ru/api, VITE_API_PROXY_TARGET=https://idel.yes-project.ru, VITE_WIDGET_PROFILE=idel, VITE_DEV_PORT=5175. Для Омеги соответственно https://aa.yes-project.ru/api, https://aa.yes-project.ru, omega, 5176. VITE_DEV_HOST=localhost. В .env.development.local задайте VITE_API_BASE_URL=/api для прокси Vite (/api и /upload). Профиль включает функции интерфейса и не задаёт домен. Как 5 декабря, явный внешний window.IdelConfig.apiBaseUrl до старта имеет приоритет для тестов. Штатный index.html его не задаёт.
После изменения ENV перезапустите npm run dev. Для Unreal выполните npm run build, затем python3 scripts/package_unreal.py ../output/имя-сборки.zip. Распакуйте весь ZIP в каталог виджета. URL index.html?mode=unreal&panel=fourLeft и остальные панели сохраняют mode и panel. Параметр project игнорируется. Не заменяйте index.html при упаковке. При смене проекта пересоберите build/app.js в нужной папке. Исторические инструкции ниже про выбор через project больше не применяются.
Обе копии: build, npm test, panels.test.cjs, facade-yesconnector.test.mjs и project-profiles.test.cjs прошли. Chrome с перехватом запросов подтвердил адреса в file:// и /api в dev, цели прокси сверены с ENV. Серверные ответы и Unreal Play не проверены.


Новая сборка: `idel-widget-2026-12-14-facade-floor-rail.zip`. В `fourLeft` этажный список скрыт на фасаде даже при выбранной секции; появляется только в режиме «Этажи» и при выбранной секции. Временная диагностическая плашка удалена. Chrome с fixture API проверил фасад с выбранной секцией, открытие в режиме «Этажи» и возврат на фасад. Unreal Play для этой сборки пока не подтверждён.

## 08.12.2026 — архив фасада YesConnector

## 14.12.2026 — актуальный запуск через ENV

Папка build/ создаётся локально и исключена из Git. После клонирования скопируйте .env.example в .env, настройте профиль и API, выполните npm ci и npm run build перед открытием index.html через file://. После обновления исходников пересоберите виджет.

Скопируйте .env.example в .env только при отсутствии .env. В каждой папке задайте свои значения. Для Иделя VITE_API_BASE_URL=https://idel.yes-project.ru/api, VITE_API_PROXY_TARGET=https://idel.yes-project.ru, VITE_WIDGET_PROFILE=idel, VITE_DEV_PORT=5175. Для Омеги соответственно https://aa.yes-project.ru/api, https://aa.yes-project.ru, omega, 5176. VITE_DEV_HOST=localhost. В .env.development.local задайте VITE_API_BASE_URL=/api для прокси Vite (/api и /upload). Профиль включает функции интерфейса и не задаёт домен. Как 5 декабря, явный внешний window.IdelConfig.apiBaseUrl до старта имеет приоритет для тестов. Штатный index.html его не задаёт.
После изменения ENV перезапустите npm run dev. Для Unreal выполните npm run build, затем python3 scripts/package_unreal.py ../output/имя-сборки.zip. Распакуйте весь ZIP в каталог виджета. URL index.html?mode=unreal&panel=fourLeft и остальные панели сохраняют mode и panel. Параметр project игнорируется. Не заменяйте index.html при упаковке. При смене проекта пересоберите build/app.js в нужной папке. Исторические инструкции ниже про выбор через project больше не применяются.
Обе копии: build, npm test, panels.test.cjs, facade-yesconnector.test.mjs и project-profiles.test.cjs прошли. Chrome с перехватом запросов подтвердил адреса в file:// и /api в dev, цели прокси сверены с ENV. Серверные ответы и Unreal Play не проверены.


Архив `idel-widget-2026-12-08-facade-yesconnector-full.zip` содержит текущую сборку Идель: `index.html`, CSS, `build/` и `assets/` в корне. Распаковать в папку виджета проекта после остановки Play и сохранения копии прежней версии. Проверены сборка, целостность ZIP и соответствие файлов исходной сборке. Подключение коннектора и работа фасада в Unreal Play не проверены; условия и тест — [PANELS.md](PANELS.md#08122026--команды-фасада-yesconnector). SHA-256: `2b8eb3870e1385e6e169e6a3ea325c5e11fdfd44c0dcd1a83daec31b83986339`.

## 12.11.2026 — поиск квартиры по номеру

Кнопка «По номеру» отправляет `ui.apartments.search.open` и открывает центральный попап с цифровой клавиатурой и результатами в две колонки. Поиск начинается при вводе, а клик по результату открывает подробности. Для схемы четырёх браузеров используются существующий `fourFullscreen` и маршрут из [PANELS.md](PANELS.md#12112026--поиск-квартиры-по-номеру).

## 11.11.2026 — зимний режим и общий вертикальный селектор

По макетам Figma обновлены вертикальный селектор и панель окружения. При выборе зимы ряд сезонов остаётся на месте с активной кнопкой «Зима», а ряд погоды заменяет плашка «Зимний режим» со снежинкой. Кнопки «Осень» и «Весна / Лето» возвращают ряд погоды с прежним выбором. Состояния `season` и `weather` доступны через `window.IdelWidget.getState/setState`.

`ApartmentFloors.vue` использует общий вертикальный селектор: этажи строятся из текущего каталога, а круглый бейдж показывает фактическое количество квартир на этаже. Тот же компонент появляется рядом с описанием выбранного МОПа в полном экране и в существующем `fourLeft`; новый Browser или UMG-слот не добавлялся. Для МОПов доступны значения 3/2/1 без выдуманного count. Выбор отправляет `scene.requestInteriorView` с `{target, viewIndex}`. Выбор этажа по-прежнему отправляет `scene.apartments.floor`.

В логических размерах селектора основная заливка занимает 88×546 px, выступ — 33×48 px, кнопки значений — 48×48 px с радиусом 8 px. Боковая кнопка использует Figma-иконку `assets/apartments/caret-left.svg`. Закрытие возвращает фасад и очищает `floorView`. Секция, диапазон этажей и оформление ползунков сохраняются.

После изменений прошли `npm run build`, `npm test`, `node panels.test.cjs`, `node apartment-panels.test.cjs`, `node four-browsers.test.cjs` и отдельная Chrome-проверка зимы/возврата погоды и relay селектора МОПов. Это подтверждение браузерной сборки с fixture API; установка в Windows и Unreal Play для новых событий пока не проверены.

## 05.11.2026 — возвращён прежний домен

Текущий архив — `idel-widget-2026-11-05-original-domain-full.zip`. Виджет использует `https://idel.yes-project.ru/api`, настоящий вход включён, HTTP для входа отключён. Домен снова отвечает и на момент проверки направлен на `87.236.16.14`; `presentation/chapters` вернул шесть разделов, а CORS допускает запросы из `file://`. Chrome с настоящим API проверил гостевой вход и выбор INFO «Крышные террасы»; отдельный предпросмотр `fourNavigation&data=standalone` отправил команду камеры «Арки» с `IDL_AR_ARCH`. Прошли `npm run build`, `npm test`, `node panels.test.cjs`, session-api, scene-content-browser, scene-point-browser, point-labels-startup, data-hub и four-browsers. Данные сервера `168.113.183.220` на этот сервер не переносились; фактическое содержимое определяется прежним сервером.

Для установки остановите Play, сохраните копию текущей папки виджета и распакуйте архив в неё. Ранее использовался `D:\UE_PROJECTS\IDEL\Content\idel-widget\`: путь следует сверить в проекте. Файл `index.html`, каталоги `build/` и `assets/` должны находиться рядом. URL четырёх панелей и relay описаны в [FOUR_BROWSERS.md](FOUR_BROWSERS.md) и [DATA_CACHE.md](DATA_CACHE.md); `data=standalone` используется только для отдельного предпросмотра. Установка этой сборки на Windows и проверка Play/packaged build ещё не выполнялись.

## 04.11.2026 — историческая сборка для восстановленного сервера

Архив `idel-widget-2026-11-04-restored-backend-full.zip` содержит текущие файлы виджета для четырёх существующих Web Browser. API по умолчанию — `https://168.113.183.220/api`, реальный вход включён, вход по HTTP отключён. Адрес в разделах истории ниже относится к прежнему серверу. Сертификат для IP действует до 10.11.2026; настроено автоматическое продление. Доверие к нему во встроенном браузере Unreal ещё нужно проверить.

Остановите Play, сохраните копию прежней папки и распакуйте архив в папку виджета проекта так, чтобы `index.html`, `build/` и `assets/` лежали рядом. Ранее использовался путь `D:\UE_PROJECTS\IDEL\Content\idel-widget\`; актуальный путь нужно сверить на Windows. Существующие URL четырёх панелей и Blueprint relay описаны в [FOUR_BROWSERS.md](FOUR_BROWSERS.md) и [DATA_CACHE.md](DATA_CACHE.md). Параметр `data=standalone` предназначен для отдельного предпросмотра, а не для схемы с общим состоянием четырёх браузеров.

Локально прошли `npm run build`, `npm test`, `node panels.test.cjs`, а также тесты session-api, scene-content-browser, scene-point-browser, point-labels-startup, data-hub и four-browsers. Chrome из `file://` выполнил настоящий гостевой вход и выбрал INFO «Крышные террасы» по `IDL_AR_TER`. В отдельном временном предпросмотре `fourNavigation&data=standalone` выбор «Арки» отправил `scene.requestPresentationCamera` с `IDL_AR_ARCH`; тестовая гостевая сессия удалена. Архив ещё не установлен в Windows и не проверен в Unreal Play или packaged build. Проверять нужно реальный вход, разделы INFO и переходы камер; браузерная проверка не подтверждает работу Blueprint и камер в сцене.

## 30.10.2026 — Vue навигация получает контент из админки

Разделы строятся по `GET /api/presentation/chapters`: `chapter`/view — значение `UF_MAIN_CAMERA`, подпись и обычная/активная иконки берутся из ответа API. Список объектов и дочерних категорий загружается из `GET /api/presentation/objects?chapter=<camera-id>`; названия, описания, `target`, иконки и `UF_BG` используются напрямую, без статических таблиц глав/категорий в Vue. `chapterTargets` индексируется camera ID. Общий кэш владельца BrowserSession получает список разделов и динамически предварительно загружает объекты для каждого ID.

`build/app.js` собран после изменений. `npm run build`, `npm test` и `node panels.test.cjs` прошли. Chrome проверил фиктивный ответ с произвольными ID/названиями/категорией и live Bitrix API: отображение разделов/категорий, иконку активного раздела, запросы камеры главы и точки. Одна проверка с live API остановилась на неверном ожидании теста о параметрах фильтра; вручную сверены исходящие события — в `scene.setInfrastructure` уходит список оставшихся выбранных категорий. Unreal-файлы и Play не обновлялись/не проверялись. Подробности: [PANELS.md](PANELS.md), [EVENTS.md](EVENTS.md), [DATA_CACHE.md](DATA_CACHE.md).

## 28.10.2026 — локальная сборка навигации, Unreal ещё не обновлён

`fourNavigation` содержит однострочную горизонтальную прокрутку категорий и публичный `window.IdelWidget.openNavigation()`. Категории «Локаций» прокручиваются колесом и перетаскиванием мышью так же, как табы объектов. Сенсорный ввод использует горизонтальный свайп браузера. Для камеры требуется вызвать `openNavigation()` в готовом BrowserNavigation на ветке открытия. Подробности и ограничения: PANELS.md, схема `../output/session-start-four-panels/navigation-open-camera.png`. Проверки Chrome используют фиктивный API; установка и Play ещё не подтверждены.

## 26.10.2026 — API переключён на HTTPS

Актуальный архив: idel-widget-2026-10-26-four-browsers-https-full.zip.
В index.html apiBaseUrl=https://idel.yes-project.ru/api, allowHttpSession=false;
file://fallback в src/api/catalog.js тоже HTTPS. Вебсборка обновлена.
Проверен реальный публичный GET /api/presentation/chapters: HTTP200 JSON.
Дополнительно Chrome из локальной file://страницы успешно выполнил этот fetch
с credentials=omit; CORS допускает Origin:null. Пользователь сообщил о работе
HTTPS на бэке. Реальный вход/POST/личные операции этим GET не проверялись.
Повторно npm run build,npm test и four-browsers.test.cjs — PASS.
Windowsкопирование и Play/Standalone/Android ещё не выполнены.

## 26.10.2026 — реализована новая веб-схема четырёх браузеров

Актуальный выпуск: `idel-widget-2026-10-26-four-browsers-full.zip`.
Инструкция с URL, Canvas, протоколом размеров и relay: [FOUR_BROWSERS.md](FOUR_BROWSERS.md).
Режимы fourLeft/fourNavigation/fourFullscreen/fourCenter реализованы в Vue;
это заменяет статус «только план» и прежний активный separate-panels выпуск ниже.
Старые отдельные URL сохранены совместимыми. Пять hud-слоёв не возвращались.

Left: погода и фильтры/описание одной ширины, этажи справа после выбора секции;
описание и фильтры взаимоисключающие. Реализованы динамический resize, ограничения
viewport, API IdelPanel.setViewport({width,height,dpiScale}), расчёт umgWidth/Height
без двойного DPI, внутренний scroll. Navigation компактна; Fullscreen держит
сессию/кэш и карточку; Center показывает Saved/List. Добавлены handleMessage,
тихая синхронизация snapshot и возврат к Saved/List после закрытия карточки.
Тулбар/выход/компас не распределялись новым запросом и не добавлены произвольно.

Проверки: build; npm test; panels; layout; apartment-views; presentation-panels;
session-cache; data-hub; four-browsers — PASS. Новый тест: фиксированная колонка,
этажи/секции, ограничения320/390 и S1/1.333/2, D1.5, отсутствие resizeцикла,
погода/камера команды, guest,10цикловSaved, List↔Details, возвратSaved,
отсутствие stateэха, живой ownergateway после входа без consumerHTTP.
Использованы Chrome и fixture/mock API. Узкий portrait — браузерная эмуляция,
не проверка реального Android. Снимки и отчёт: ../output/four-browsers-2026-10-26/.

Windows/.uasset этим шагом не менялись. Осталось вручную подключить четыре
UMGслота, ui.ready/setViewport, resize/Visible/modal и relay команд в WBP.
Play/Standalone/packaged/реальныйAndroid не подтверждены. Прозрачная пустота над
этажами внутри общего прямоугольника Browser не получила отдельного hit test.

## 26.10.2026 — активная версия: отдельные панели

По прямой просьбе пользователя заново собрано приложение с отдельными панелями:
session, environment, toolbar, navigation, description, saved, gallery, exit,
compass и квартирные части. Архив: idel-widget-2026-10-26-separate-panels-full.zip.
Актуальная установка, размеры и URL: idel-widget/SEPARATE_PANELS.md (из этой папки
документ SEPARATE_PANELS.md). Этот статус заменяет текущие планы5Browser/UMG ниже.

В App.vue убраны групповые профили/regions, cache owner снова только session.
hud* исключены из panelNames; five-browsers.css не подключается и не входит
в новыйZIP. apartmentLeft/Right сохранены совместимыми, но в схеме отдельных
частей используются apartmentFilters/Sections/Status/Card/Floors/List/Details.
Существующие API, материалы, каталог и карточки сохранены.
Отдельную копию отвергнутой текущей версии не создавали по просьбе пользователя.
Ранее существовавшие архивы и UMG-ассеты не удалялись.

Проверено локально: npm run build; npm test; node panels.test.cjs;
node layout.test.cjs; node apartment-views.test.cjs; node apartment-panels.test.cjs;
node presentation-panels.test.cjs — PASS. Это Chrome с тестовыми данными/mock host,
не проверка production API и не Unreal. Windowsфайлы и графыWBP не менялись.
ZIP не содержитuasset: вернуть индивидуальныеURL и Target/Visibility надо отдельно.
Play/Standalone/packaged/touch не проверены, ошибка большого количестваBrowser
не объявлена исправленной. Нативный тулбар и5Browser на этом этапе не продолжаем.

## Архив пяти браузеров — 26.10.2026

Новый runtime-выпуск: `idel-widget-2026-10-26-five-browsers-full.zip`
в родительской папке. [Перенос, точные URL и состав](FIVE_BROWSERS.md#выпуск-для-переноса--26102026).
Распаковывать содержимое в отдельную
`D:\UE_PROJECTS\IDEL\Content\idel-widget-five-browsers-20261026\`;
`index.html` лежит непосредственно в ней. Старые ZIP и прежняя папка runtime
не изменяются. В архиве нет `.uasset`: подключение WBP, relay и нативного ввода —
следующий этап; Standalone нового комплекта ещё не проверен.
Старые сообщения «ZIP ещё не обновлён» ниже — история пункта 1 от 25.10.

## Пять браузеров — веб-часть 25.10.2026

По согласованной схеме реализованы `hudLeft` (погода + описание/фильтры/этажи),
`hudToolbar`, `hudNavigation`, `hudRight` (компактная карточка/уведомления/выход)
и `hudOverlay` (вход и полноэкранные экраны). [URL и контракт](FIVE_BROWSERS.md).
Новая сборка `build/app.js` создана, Chrome-проверки прошли, включая 10 открытий
и закрытий Saved. ZIP ещё не обновлён, `.uasset` не изменён.
Все пять страниц полноразмерные; подключение обмена и нативного ввода в Unreal
предстоит. Работа камеры и кнопок в Standalone этим шагом не подтверждена.

## Список и карточки квартир — 22.10.2026

Свежий runtime: `idel-widget-2026-10-22-apartment-views-full.zip` (в родительской папке). Остановить Play, распаковать поверх `D:/UE_PROJECTS/IDEL/Content/idel-widget/`, index.html непосредственно в этой папке. Этот выпуск содержит новый applyApartmentState и видимость List/Details, которых нет в архивах от 21.10. Графы и скрипты — отдельно `idel-apartment-views-guide-2026-10-22.zip`. [Полный план с изображениями и кодом](APARTMENT_VIEWS.md).

Реализовано/проверено в Chrome: четыре квартирных view, список → компактная карточка → избранное → подробности → возврат, пагинация, silent relay, видимость, deferred start, несколько масштабов. Пройдены build, npm test, panels.test.cjs, apartment-views.test.cjs, apartment-panels.test.cjs, combined-panels.test.cjs, apartments.test.cjs. Live-скрины — read-only API; тесты обмена — fixtures/mock host. Новые Blueprint-цепочки, Play, packaged build и touch ещё не проверены. uasset в ZIP не входит и автоматически не изменяется.

Для повторения UI-проверки: `node apartment-views.test.cjs`; для read-only скринов живого API — `node scripts/capture_apartment_views.cjs`. Результаты: ../output/apartment-views/. Runtime-архив и исходники сверены отдельно отчётом package-verification.json в этой папке выпуска.

# Виджет «Идель» для Unreal

## Выпуск объединённых панелей — 21.10.2026

Полный архив: `idel-widget-2026-10-21-combined-panels-full.zip`.
Включает apartmentLeft/apartmentRight, динамическую высоту и ui.panel.resize,
CSS, build/app.js, assets и инструкции. Остановить Play, распаковать
содержимое ZIP поверх `D:/UE_PROJECTS/IDEL/Content/idel-widget/` с заменой файлов;
index.html должен лежать прямо в этой папке, без дополнительного уровня ZIP.
Архив не содержит uasset и не создаёт Web Browser на Canvas автоматически.
Первый шаг в Unreal после копирования — создать и разместить две панели в
Designer; затем подключить data/state/resize. Canvas и графы ещё не собраны,
перенос, Play и packaged build не подтверждены. Проверка ZIP и побайтового
совпадения с исходными runtime-файлами:
`../output/combined-panels/package-verification.json`.


21.10: актуальная компоновка — `panel=apartmentLeft` (фильтры + этажи)
и `panel=apartmentRight` (карточка + уведомления снимков/избранного).
Высота измеряется ResizeObserver, передаётся через `ui.panel.resize`;
Unreal должен применить размер Canvas Slot. Blueprint ещё не подключён.
Выход остаётся существующий `panel=exit`; лишний apartmentExit удалён.
[URL, JS API, единицы размеров, цепочка UMG и проверка](PANELS.md#объединённые-квартирные-панели-и-высота-контента--21102026).
Проверки: `npm run build`, `npm test`, `node panels.test.cjs`,
`node apartment-panels.test.cjs`, `node apartments.test.cjs`,
`node combined-panels.test.cjs`. Скрины: `node scripts/capture_combined_panels.cjs`,
результат ../output/combined-panels/. API живой/read-only; миниатюра снимка из
существующего asset, не новый снимок Unreal. Актуальный ZIP см. в разделе выпуска выше.

20.10.2026: единый масштаб от макета 1920×1080: Full HD ×1, QHD ×1.333333,
4K ×2, с сохранением пропорций на других соотношениях сторон. Компактные панели
сохраняют размеры элементов полного макета; их UMG-области нужно обновить
согласованно. Полный архив: `idel-widget-2026-10-20-uniform-layout-full.zip`.
Он включает обязательный новый `layout.css`. Порядок установки, размеры,
формула с компенсацией DPI и пошаговая функция Blueprint —
[PANELS.md, единый масштаб](PANELS.md#единый-масштаб-панелей--20102026).
Vue/Chrome проверены. 21.10 Blueprint UpdateIdelLayout собран и сохранён,
подключён к Construct/Tick; Play проверен частично. Точные FHD/QHD/4K,
сенсорный экран и packaged build пока не подтверждены; актуальные шаги в PANELS.md.
Старые архивы и инструкция ниже про отсутствие изменений Blueprint относятся
к версии 19.10. Для сравнения прежней вёрстки добавьте `layout=legacy` в URL.
Для принудительного общего макета — `layout=uniform`. Без параметра полный
экран менее 1000 CSS px сохраняет мобильную вёрстку; компактные панели всегда
используют общий макет. Физические размеры touch-целей на 55″ отдельно не проверены.

Проверки новой схемы: `npm run build`, `npm test`, `node panels.test.cjs`,
`node presentation-panels.test.cjs`, `node layout.test.cjs`,
`node apartments.test.cjs`, `node location.test.cjs` — прошли 20.10 в Chrome на Mac.
PNG шести разрешений: `../output/uniform-layout/`.
Пересоздание полного архива:
`python3 scripts/package_unreal.py ../idel-widget-2026-10-20-uniform-layout-full.zip`.

19.10.2026: полосы прокрутки скрыты во всём интерфейсе, сама прокрутка сохранена.
Ряд секций/объектов над главами прокручивается горизонтально колёсиком,
тачпадом, перетаскиванием мышью и нативным свайпом. Перетаскивание не выбирает
объект. Полная сборка: `idel-widget-2026-10-19-hidden-scrollbars-full.zip`.
Для установки остановить Play и распаковать архив поверх `Content/idel-widget`
с заменой файлов. Blueprint менять не нужно. Браузерные проверки описаны в
начале PANELS.md; новая прокрутка в Unreal Play/packaged build ещё не проверена.

Актуальное поведение 16.10.2026: точки объектов изначально не выбраны; смена главы снимает прежний выбор и скрывает описание. Возврат не восстанавливает точку. Это заменяет прежнее восстановление описания; подробности в первом разделе PANELS.md. API-only списки и общий кэш сохранены.

16.10.2026: кнопки объектов презентации отображаются только после ответа API; локальные списки больше не используются как запасной контент. Загрузка, ошибка с повтором и пустой раздел показаны явно. Это не удаляет конфигурацию глав/категорий или отдельно включаемый деморежим входа; в поставляемом index.html вход реальный (realSession=true).

16.10.2026: исправляется возврат описания выбранного объекта после переключения глав. Новая сборка повторно передаёт текст после получения контента, без изменения Blueprint. Показ и смена описаний подтверждены записью Play; исправленный возврат ещё нужно проверить. Инструкция в начале PANELS.md.

16.10.2026: BrowserSession стал владельцем общего кэша при запуске игры. Другие отдельные панели требуют маршрутизации data.request/data.response в Blueprint; без неё новый режим не получит данные. Кэш сохраняется при logout. Полная инструкция и ограничения: [DATA_CACHE.md](DATA_CACHE.md). BrowserDescription теперь получает готовые title/description. Подключение в Play ещё не проверено.

15.10.2026: объекты презентации доступны отдельно как `panel=navigation`
(910×180, низ по центру) и `panel=description` (297×280, слева под окружением).
Для Unreal требуется синхронизация `ui.presentation.state` между Toolbar,
Navigation и Description; пошаговая схема в PANELS.md. Браузерная реализация
не подтверждает подключение камер, маркеров и панелей в Play.

15.10.2026: отдельная кнопка выхода по Figma доступна по
`?mode=unreal&panel=exit` в прозрачном Browser 96×100; размещается справа внизу
через UMG. Отправляет `ui.session.end {}`. Реальное завершение сессии и удаление
PNG ещё требуют подключения в Unreal. Текстовой кнопки в Saved нет.

13.10.2026: отдельный `panel=saved` скрывает первый кадр до загрузки шрифтов
и стабилизации размера/разметки; повторное открытие через
`IdelWidget.setState({view:'saved',hidden:false})`. В UMG достаточно Visible и
этого вызова при Render Opacity=1. Проверка исправления вспышки в Play ожидается.

Карта структуры Mac/Unreal, фактические имена ассетов и скриншоты для ориентира:
[PROJECT_STRUCTURE.md](../PROJECT_STRUCTURE.md). Текущий шаг подключения:
[UNREAL_RESTORE_IDEL.md](../UNREAL_RESTORE_IDEL.md).

События кнопок, параметры и статус реализации по группам: [EVENTS.md](EVENTS.md).
Пошаговое подключение каждой панели к Unreal, URL, размеры, синхронизация и вывод
описания секции: [PANELS.md](PANELS.md). Готовые режимы и план новых панелей разделены.

Макет: Figma `epNsS3AUrYLq6t6aKlWDq4`, узел `247:33347`.
Это интерфейс на Vue 3 (Composition API, Single-File Components),
собранный для UMG Web Browser, не бинарный `.uasset`.
Оригинальные иконки, логотипы и фон выгружены из Figma. Nunito хранится локально,
лицензия находится в `assets/OFL.txt`. Node, npm и интернет для запуска не нужны.

## Разработка на Vue

Исходники: `src/App.vue`, `src/components/WelcomeScreen.vue`,
`SessionForm.vue`, `VirtualKeyboard.vue`, `PresentationPanel.vue`.
Общий канал команд для Unreal находится в `src/bridge.js`.
Состояние экранов управляется Vue; DOM используется только для фокуса
и позиции курсора в маске. Стили сохранены в `widget.css` и `session.css`.

Из папки `idel-widget`:

```sh
npm ci
npm run build
npm test
```

Тесты используют установленный Google Chrome. `npm run dev` запускает Vite
на `http://127.0.0.1:5175` с автообновлением Vue-компонентов (HMR).
Порт закреплён через `strictPort`: если он занят, Vite сообщает об ошибке.
Порт 5173 не используем: на нём обнаружен сервер другого проекта, из-за которого
встроенный браузер открывал прежнюю версию с отключённой кнопкой «О проекте».
Для прозрачного режима добавьте `?mode=unreal`. Остановка сервера: Ctrl+C.
Dev-режим использует исходники из `src`, а не ранее собранный `build/app.js`.
Для автоматической пересборки локального пакета есть `npm run watch`.
Готовая сборка по-прежнему открывается через `file://` без сервера.
Vite собирает Vue и компоненты в `build/app.js`
формата IIFE с заранее скомпилированными шаблонами; CDN и ES-модульные загрузки
при запуске отсутствуют. Сгенерированный `build/app.js` вручную не редактируйте.

Для переноса в Unreal нужны `index.html`, файлы `widget.css`, `session.css`,
`location.css`, `project.css`, `apartments.css`, `saved.css`, `layout.css`, папки `build`
и `assets`. Актуальный архив можно пересоздать после сборки командой
`python3 scripts/package_unreal.py ../idel-widget-2026-10-20-uniform-layout-full.zip`; скрипт
проверит состав и целостность ZIP. `node_modules`
и исходники переносить в Unreal не нужно. Адрес `index.html?mode=unreal`
и API `IdelWidget` / `IdelSession` сохранены. После `setState` Vue обновляет
DOM на следующем цикле, а `getState` сразу возвращает новое состояние.

## Сначала посмотреть

Откройте `index.html` в браузере. Фон из Figma показан только для сравнения.
Теперь первый экран предлагает начать демонстрацию. Коснитесь экрана или
нажмите кнопку, введите любой корректный российский номер (например,
`+7 (999) 123-45-67`), нажмите «Войти», выберите менеджера и снова нажмите
«Войти». После заполнения телефона список также доступен через поле менеджера.
«Гостевой вход» сразу открывает презентацию без телефона.

В текущем `index.html` включён реальный вход через `http://idel.yes-project.ru/api`:
`realSession:true`, `allowHttpSession:true`. Первый шаг проверяет телефон.
Существующий клиент входит со своим менеджером. Для нового клиента открывается
регистрация: ФИО, менеджер из API и согласие. ФИО вводится одной строкой: фамилия,
имя, затем необязательное отчество. Экранная клавиатура редактирует выбранное поле.

`POST /api/session` получает `{mode:'manager',phone}`. Неизвестный телефон
возвращает `registrationRequired:true`; затем `POST /api/session/register`
сохраняет клиента, выбранного менеджера и связанную сессию. Гость передаёт только
`{mode:'guest'}`. Для формы регистрации согласие открывается внутри BrowserSession;
содержимое временно берётся из `src/data/consentDocument.js`.

HTTP разрешён явно в настройках интерфейса и сервера. Сервер принимает Origin
`http://idel.yes-project.ru`, `http://127.0.0.1:5175` и `http://localhost:5175`.
Для запуска используйте `npm run dev -- --port 5175` либо настройте Origin под
фактический адрес. По отдельному разрешению пользователя API теперь также
принимает точный Origin `null` для загрузки локального `file://` виджета.
Для автономного превью задайте `window.IdelConfig.realSession=false` до `build/app.js`.

Токен остаётся только в памяти Browser и используется в `/api/favorites`.
`session.started` и `IdelSession.getState()` содержат `{mode,mock,manager,client:{id}}`
без телефона, ФИО клиента и токена. `IdelSession.reset()` возвращает начало и
отменяет незавершённые запросы. Между отдельными Web Browser токен автоматически
не передаётся; серверное избранное работает в том же полном Browser.

Проверены сборка, 13 проверок логики, Chrome на четырёх размерах и API-сценарии.
Живой HTTP API проверен с временным клиентом и реальными привязками Bitrix;
тот же полный вход прошёл из локального `file://` в Chrome.
В Play и packaged build новый вход ещё не проверен.
Дополнительные макеты:
`247:33331`, `247:33340`, `247:33343`.

Кнопки сезонов и погоды переключают состояние; ползунок меняет часы.
Кнопка скрытия оставляет возможность снова показать интерфейс.
Кнопка «О проекте» открывает экран 05 «Локация»; повторное нажатие или «Домой»
возвращает экран 04. Галерея и фильтры квартир открываются локально в полном
интерфейсе; снимок запрашивается у Unreal по `scene.screenshot`.

## INFO: разделы и категории из админки

`PresentationNavigation.vue` строит ряд из элементов `GET /api/presentation/chapters`; локальных названий, ключей камер и иконок-разделов нет. `view` и поле `chapter` — ID камеры из `UF_MAIN_CAMERA`. Иконка активного раздела использует `iconActiveUrl`, в остальных состояниях — `iconUrl`. Если URL отсутствует, контейнер иконки остаётся пустым, сохраняя место.

Для выбранной главы список читается только из `GET /api/presentation/objects?chapter=<UF_MAIN_CAMERA>`. Если ответ содержит `meta.categories`, Vue показывает эти категории; `id`, `name`, `iconUrl`, `iconActiveUrl` и `iconBg` берутся из ответа. Изменения фильтров отправляют `scene.setInfrastructure` со списком оставшихся выбранных ID. Для остальных глав Vue выводит кнопки объектов из API. Никакие названия разделов, категорий, кнопок или targets не подставляются из локальных массивов.

Клик по главе отправляет `ui.selectChapter` с camera ID. Клик по объекту любого раздела отправляет `scene.selectChapterTarget` с `{chapter, target}` и запрос камеры по `cameraCoordinates`. `IdelWidget.selectObject({chapter,id|target})` использует тот же динамический индекс API и не запускает повторный перелёт камеры. Состояние `view`, категории и `chapterTargets` синхронизируется между панелями; ключи `chapterTargets` — camera ID. Полный контракт — [EVENTS.md](EVENTS.md).

Проверка реального API и интерфейса в Chrome пройдена 30.10.2026. Это не подтверждает размещение новой сборки в Windows/Unreal и работу в Play или packaged build. Фон предпросмотра остаётся локальным декоративным ресурсом; в прозрачном Unreal режиме он не отображается.

## Проверка в Unreal Editor

Для управления камерой вне интерфейса используйте отдельные браузерные области:
инструкция и URL находятся в [PANELS.md](PANELS.md). Полноэкранная схема ниже
остаётся вариантом для первоначального просмотра, она перехватывает мышь.
Шаги 1–7 ниже описывают **чистый проект**. В текущем IDEL Web Browser уже включён,
виджет создан как `/Game/wbp-idelpreview`, а `Create Widget → Add to Viewport`
уже собран в `BP_CameraPlayerController`, но его Save пока не прошёл.
Актуальные путь `Content/idel-widget`, URL и порядок продолжения —
в [UNREAL_RESTORE_IDEL.md](../UNREAL_RESTORE_IDEL.md).

1. Распакуйте готовый архив в `<ваш проект>/Content/UI/idel-widget`.
2. В `Edit > Plugins` включите `Web Browser`, перезапустите Editor.
3. Создайте `Widget Blueprint` с именем `WBP_IdelPreview`, родитель `User Widget`.
4. В Designer добавьте Canvas Panel, затем Web Browser. Назовите его `Browser`.
   Поставьте anchors на весь экран, offsets Left/Top/Right/Bottom = 0.
   Включите `Is Variable` и `Supports Transparency`.
5. В поле Initial URL укажите реальный абсолютный путь к файлу, например:
   `file:///D:/Projects/MyProject/Content/UI/idel-widget/index.html?mode=unreal`.
   Используйте прямые слеши. Пробелы в URL замените на `%20`.
   На macOS начало будет `file:///Users/.../Content/UI/idel-widget/index.html?mode=unreal`.
6. В Level Blueprint тестовой карты: `Event BeginPlay` -> `Create Widget`
   (Class = WBP_IdelPreview, Owning Player = Get Player Controller) -> `Add to Viewport`.
   Для Player Controller включите `Show Mouse Cursor` и `Set Input Mode Game and UI`.
7. Запустите Play. За прозрачным интерфейсом должна быть ваша сцена.
   Удалите `?mode=unreal` из URL, чтобы проверить полный экран с фоновой картинкой.

Для первого опыта используйте отдельную тестовую карту и не добавляйте два
полноэкранных меню одновременно при проверке ввода.

## Подключение кнопок к Blueprint

У `Browser` добавьте событие `On Console Message`. Соедините `Message` с
`Print String`: нажатия должны выводить строки с префиксом `IDEL:`.
Если события нет в вашей версии плагина, для передачи команд потребуется
расширение Web Browser на C++; визуальный просмотр не зависит от этого события.

Для быстрого опыта: `Message` -> `Contains` (`scene.home`) -> `Branch` ->
ваш существующий вызов возврата камеры домой. Для полной интеграции удаляйте
префикс `IDEL:` и разбирайте JSON, а не ищите подстроки.

Пример сообщения:

```json
{"id":"idel_2","method":"scene.setWeather","params":{"weather":"rain"}}
```

| method | params | Подключить в проекте |
| --- | --- | --- |
| ui.ready | version: 1 | Передать начальное состояние сцены |
| scene.setTime | minutes: 0..1439, hours: 0..23.9833 | Время суток в вашем sky actor |
| scene.setSeason | season: summer / autumn / winter | Сезон материалов/растительности |
| scene.setWeather | weather: clear / partlyCloudy / overcast / rain | Состояние погодной системы |
| scene.home | {} | Домашняя камера |
| scene.resetNorth | {} | Поворот камеры на север |
| scene.screenshot | captureId, propertyId | Сделать снимок сцены и вернуть `IdelApartments.setScreenshot` |
| ui.info | {} | Открыть информацию |
| scene.apartments.floor | revision, sectionId, floor, items | Камера и подсветка выбранного этажа |
| ui.apartments | mode, filters | Открыть выбор квартир |
| session.ended | savedLocally, archiveId | Свернуть панели после выхода из сессии |
| ui.toggleVisibility | visible: boolean | Синхронизировать другие панели |

Галерея и «Сохранённое» открываются локально в полном Vue-экране. Для Unreal
добавлены отдельные `?mode=unreal&panel=gallery|saved`; изолированный toolbar
отправляет `ui.gallery`/`ui.favorites`, чтобы показать нужный Browser. У каждого
Browser своё состояние: перед показом сохранённого перенесите
`IdelApartments.getMaterials()` из владельца в BrowserSaved через
`IdelApartments.setMaterials(...)`. Изображения галереи — ассеты макета.
После подтверждённого `setScreenshot` миниатюра снимка летит от кнопки камеры
к сердцу без числового индикатора. Снимок доступен в «Сохранённом» до конца
сессии. При выходе только избранные объекты можно сохранить в локальный
IndexedDB: `IdelSession.listArchives/getArchive/deleteArchive`. Новые архивы
не содержат снимков; удаление самих PNG по `session.ended` нужно подключить
в Unreal. Локальный архив не даёт доступа клиенту с другого устройства. Почта, Telegram, MAX, QR и PDF
ждут API-04 и настройки провайдеров; кнопка «Отправить» пока отключена.

Ползунок отправляет `scene.setTime` при каждом изменении значения (`input`),
включая перемещение с зажатой кнопкой мыши и управление с клавиатуры. При `ui.ready` вызовите `Execute Javascript` у Browser, например:

```js
window.IdelWidget.setState({minutes: 720, season: 'winter', weather: 'overcast'});
```

Начальное время 16:28 соответствует надписи в Figma; положение ползунка вычислено
по настоящему диапазону суток (в исходном макете положение не совпадает со временем).
Интерфейс рассчитан на 1920x1080 и удваивает геометрию для 4K; на узких экранах
уменьшаются внешние отступы. Значения состояния UI сами не меняют 3D-сцену.

## Ввод и сборка

Прозрачность Web Browser не означает передачу мыши в 3D через пустые пиксели.
Полноэкранный браузер может перехватывать ввод камеры. Для рабочего приложения
нужны отдельные браузерные области панелей либо обработка ввода через собственный
Slate/C++ контейнер. Этот пакет предназначен для первой визуальной проверки.

Для packaged build добавьте `UI/idel-widget` в `Project Settings > Packaging >
Additional Non-Asset Directories to Copy`. Файлы должны оставаться внешними,
доступными через file URL, а не только внутри pak. В сборке формируйте URL из
абсолютного Project Content Directory, не используйте путь разработчика D:/... .
Проверьте отдельно целевую платформу: здесь Unreal Editor и сборка не запускались.

API: https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/WebBrowserWidget/UWebBrowser

### Выбор квартир — экраны 11–13

Текущий выпуск с изображениями квартир **и машино-мест**:
`idel-widget-2026-10-21-profitbase-all-images-full.zip`. Он заменяет прежний
архив `profitbase-images` для новых установок. В «Сохранённом» изображение
машино-места/кладовой берётся из `item.image`; для квартир используется только
`item.apartment.planImage`. У кладовых в текущей выгрузке файлов нет.
21.10.2026 в Chrome через file:// подтверждена загрузка реального изображения
машино-места №1.30 (API ID 1536), добавленного в локальные материалы методом
`IdelWidget.setState` по инструкции PANELS.md. Сборка, вход, панели и
`node parking-media.test.cjs` проверены. Перенос в Unreal пока не выполнялся.

21.10.2026: изображения Profitbase подключены к живому API. Основной план приходит
в `apartment.planImage`, планы этажей — в `apartment.floorPlanImages`, дом — в
`image`. В подробной карточке «Планировка», «План этажа» (или 1/2), «Дом»
переключают файлы локально. Дополнительные `gallery` показываются как «Фото N».
«Без мебели» появляется только при отдельном `planImageUnfurnished`. При смене
квартиры выбран основной план; отсутствующий план и ошибка загрузки показаны
сообщениями. Демонстрационной подстановки планировки в API больше нет.

Для проверки запустить `npm run dev`, открыть
`http://127.0.0.1:5175/?view=apartments&data=standalone` и выполнить в консоли:

```js
await window.IdelApartments.select({id: 1030});
await window.IdelApartments.details();
```

Ожидается №91 с четырьмя переключателями и реальными файлами. Для №467
использовать ID `1406`: основного плана нет, план этажа и дом доступны.
21.10.2026 это подтверждено в Chrome с живым API, включая полное декодирование
всех изображений. Импорт описан в `../idel-backend/docs/PROFITBASE_MEDIA.md`.
Тот же сценарий №91 отдельно проверен из локального `index.html` через `file://`
со сборкой `build/app.js`, без Vite; все четыре файла загружаются из живого API.
Это проверка Chrome, не встроенного браузера Unreal.
Выпуск: `idel-widget-2026-10-21-profitbase-images-full.zip`; перенос в Unreal
не выполнялся. Проверки после сборки: `npm test`, `node panels.test.cjs`,
`node apartments.test.cjs`, `node apartments-media.test.cjs`.

Открыть локально: `http://127.0.0.1:5175/?view=apartments` либо кнопкой
«Выбор квартир». Старт: только «Фасад», фильтры пустые. Каталог и карточки
загружаются из существующего API. Для проверки выбора без Unreal переключитесь
на «Списком» и нажмите квартиру; «Подробнее» откроет полную карточку.
Фасад — исходный фон Figma только для предпросмотра; в mode=unreal фона нет.
Подсветку и снимки создаёт Unreal. Демонстрационные данные в production не подмешиваются.
«Вид из окна» теперь открывает самостоятельный экран поверх 3D: внизу переключатель
видов 1–3, сверху карточка квартиры и «Назад», справа управление взглядом.
Команды `scene.apartment.window`, `.pan`, `.close` и `scene.resetNorth` описаны
в `EVENTS.md`. Панорамные изображения Figma видны только в браузерном превью;
в режиме Unreal фон прозрачен, реальные ракурсы и метки создаёт сцена.

Галерея по умолчанию показывает 25 изображений макета. Для будущего API-05
задайте до `build/app.js` `IdelConfig.galleryApi=true` и числовой
`IdelConfig.galleryComplexId`. Тогда Vue запрашивает
`GET /api/presentation/gallery?residentialComplex=<ID>`, сортирует ответ по
`sort` и показывает ошибку/повтор или пустой список, если данных нет. Этот
режим проверен тестом с перехваченным HTTPS-ответом; на backend маршрут пока
не опубликован. Нужны доступные Web Browser URL изображений и разрешённый CORS.

Vite проксирует `/api` и `/upload` на `http://idel.yes-project.ru`.
Параметр `residentialComplex` удалён из запросов: у API один проект, а его
передача возвращает пустой каталог. ID секций берутся из метаданных.
Для другой среды задайте перед подключением app.js:

```html
<script>
window.IdelConfig = {
  apiBaseUrl: 'https://YOUR_API_HOST/api'
};
</script>
```

При обычной HTTP-загрузке без конфигурации используется `/api`, при file:// —
публичный HTTP-каталог. Для file:// требуется разрешение CORS origin null на
сервере; текущая конфигурация backend его по умолчанию не разрешает. Предпочтительна
подача страницы с разрешённого HTTP(S) origin. Избранное требует настоящего
session token и разрешённый транспорт; мок-вход не авторизует эти запросы. Токен передаётся через
IdelApartments.setSessionToken, не через URL. Полный контракт — EVENTS.md §9,
порядок подключения Unreal и ограничения отдельных панелей — PANELS.md.

Проверка новых сценариев: `node apartments.test.cjs` после `npm run build`.
Тест использует явно перехваченные ответы API, не меняет реальный каталог.

### Секции без корпуса — 13.10.2026

Каталог квартир использует секция → этаж → квартира. Переключатель секции
и режим этажей передают `sectionId`; прежние `building`/`buildingId` удалены
из API и событий. Используйте актуальные EVENTS.md/PANELS.md при подключении
Unreal. Реальная Blueprint-цепочка с новым параметром ещё не проверена.

## 30.10.2026 — полный архив с динамической INFO-навигацией

Свежая production-сборка упакована: `../idel-widget-2026-10-30-admin-driven-info-full.zip` (168 файлов; `scripts/package_unreal.py` проверил обязательные runtime-файлы и целостность ZIP). SHA-256: `../idel-widget-2026-10-30-admin-driven-info-full.zip.sha256`. Сборка включает динамические разделы/категории из API и абсолютные icon URL, которые API теперь возвращает. Архив подготовлен для установки в Unreal; его перенос и проверка в Play ещё не подтверждены.

## 30.10.2026 — динамический выбор точки сцены → INFO

Текущий архив после исправления контракта: `../idel-widget-2026-10-30-admin-driven-info-dynamic-point-selection-full.zip` (168 файлов; проверен упаковщиком). Вызывать `window.IdelSelectScenePoint({pointId})`; Vue сам ищет уникальный `cameraCoordinates` по всем разделам API и выбирает объект через API `chapter` + `id`. `groupName` и фиксированный ID точки не нужны. Схема и замена временной Unreal-ветки: [PANELS.md](PANELS.md), раздел «убрать привязку выбора сцены к одной точке». Перенос этого обновлённого архива и Play после исправления ещё не подтверждены.

30.10.2026 — после сообщения пользователя, что клик по сцене перестал выбирать
кнопку INFO, на скриншоте обнаружен старый статический `PreviewSceneArches`
(`architecture`, `1722`). Рабочая цепочка динамическая: Point ID маркера →
`window.IdelSelectScenePoint({pointId})` → поиск API по `cameraCoordinates`.
Повторный Compile/Play после замены пока не подтверждён. Подробнее: PANELS.md.

## 30.10.2026 — исправлен локальный выбор точки

`npm run dev -- --port 5175 --strictPort` запускает локальный виджет на
`http://127.0.0.1:5175/?mode=unreal`. После пересборки обновите вкладку:
`window.IdelSelectScenePoint({pointId:'IDL_AR_TER'})` возвращает Promise с true
и выбирает «Крышные террасы» при наличии единственной записи API. В полной
странице и standalone navigation исправлено чтение данных; работа в Unreal
зависит также от существующего relay BrowserSession и требует Play-проверки.
Свежий runtime архив: `../idel-widget-2026-10-30-scene-point-standalone-fix-full.zip`.
### Названия точек и описание INFO

Сборка предоставляет `window.IdelPublishPointLabels()` в BrowserSession;
названия берутся из API и отправляются в существующий обработчик Unreal.
Описание объекта передаётся из BrowserNavigation в BrowserEnvironment.
Условия и схема ручного подключения, результаты и ограничения проверки:
см. `PANELS.md`, раздел «Динамические названия и BrowserEnvironment».

При запуске BrowserSession автоматически отправляет названия точек после
завершения стартовой загрузки. Если маркеры Unreal появляются позже, можно
повторить `window.IdelPublishPointLabels()` на BrowserSession. Подробности и
статус проверки: `PANELS.md`, «Автоматическая отправка названий при запуске».

### Галерея 13.11.2026

Локально список и полноэкранный просмотр переведены на Swiper. Для локального предпросмотра использовать `index.html?view=gallery`; для Unreal список предусмотрен в `fourCenter` (BrowserSaved), просмотр — в `fourFullscreen` (BrowserSession). Контракт и непроверенные шаги связки описаны в `PANELS.md` и `EVENTS.md`. Сборка включает `build/app.js` и `build/idel-widget.css`; оба файла нужны рядом с `index.html` и `assets`. При отсутствии включённого API показываются 25 демонстрационных файлов макета. Анонс и деталь пока используют один файл. На сервере маршрут и Bitrix-инфоблок ещё не подтверждены.
## 16.11.2026 — прокрутка категорий «Локаций»

Архив `idel-widget-2026-11-16-location-scroll-full.zip` содержит новый `location.css` и `build/app.js`. Остановить Play, распаковать архив в папку виджета, из которой `BrowserNavigation` загружает `index.html?mode=unreal&panel=fourNavigation`, и заново открыть редактор. Переполненный ряд проверен в Chrome с тестовым API. Проверка в Unreal Play открыта.


## Перенос Windows build на другой компьютер — 19.11.2026

Для устранения зависимости от D:/UE_PROJECTS/IDEL подготовлена [инструкция переносимой загрузки и упаковки](PORTABLE_BUILD.md). Текущий снимок пользователя подтверждает ERR_FILE_NOT_FOUND в packaged build; исправленный билд ещё не проверен.


19.11.2026, сообщение пользователя после подключения Load URL: «В Play всё работает». Зафиксировано как пользовательское подтверждение Play переносимого URL и загрузки панелей; независимый лог не предоставлен. Новый packaged build и запуск на другом ПК не подтверждены. Следующий шаг: Packaging → Additional Non-Asset Directories to Copy → idel-widget (без дубликата, относительно Content), новая папка упаковки, проверка внешних runtime-файлов и перенос всего пакета. Схема output/portable-widget/05-packaging.png. Версию runtime/архива для этого прогона ещё требуется зафиксировать.


## 23.11.2026 — список остаётся под подробной карточкой

В текущих Vue-исходниках fourCenter продолжает отображать список при detailsOpen=true и не устанавливает inert/aria-hidden на центр; fullscreen BrowserSession остаётся отдельным верхним модальным браузером. Режимы полного интерфейса сохраняют прежнюю модальность. Локально пройдены npm run build, npm test, node panels.test.cjs, node four-browsers.test.cjs: проверено сохранение .apt-list, видимости и состояния inert центра при открытии деталей, отдельное открытие/закрытие полноэкранной карточки. Unreal Play, точный ZOrder/visibility BrowserSaved и возврат управления после закрытия ещё не проверены. Браузерная проверка не подтверждает цепочки Blueprint. После установки остановить Play, сохранить копию текущего Content/idel-widget, распаковать полный runtime-архив непосредственно в эту папку с заменой файлов, затем Play: гостевой вход → список → прокрутить → Подробно → закрыть крестом; список и положение прокрутки должны сохраниться, сердце и клики работать. Если BrowserSaved скрыт в UMG или закрытие BrowserSession не возвращает список, отдельно сверить обработчики и не выдавать браузерный тест за Play.
# 27.11.2026 — локальная сборка с ID фасадов

Подготовлен полный runtime-архив `../idel-widget-2026-11-27-facade-overview-full.zip`; `index.html`, `build/` и `assets/` находятся в корне архива. Остановить Play, сохранить существующую папку виджета проекта, распаковать архив в эту папку с заменой файлов; прежний путь `D:\UE_PROJECTS\IDEL\Content\idel-widget\` уточнить на Windows. Сборка/тесты браузера подтверждены локально; установка, Blueprint, Play и packaged build не подтверждены. Текущая схема получения ID — `../output/facade-filter/facade-overview-message-diagnostic.png`, это временная диагностика, а не готовый переход камеры.

`build/app.js` SHA-256 `5a5f9e1f51ab1f39f3783adc7c368661e63f50fc60611a678d0b21caedcc159f` собран с получением `facadeViewpointId` секции из `properties/filters`. В отдельном Chrome-предпросмотре с реальным API подтверждены секции 2 и 5. Архив для передачи и установка в Unreal не выполнялись; relay, Blueprint и Play не проверены. Контракт события и условия проверки приведены в [PANELS.md](PANELS.md) и [EVENTS.md](EVENTS.md).


29.11.2026: в списке объектов используется общий компонент `BasePagination`; загрузка отображается слоем со спиннером над результатами. Браузерная проверка: `node property-loading-pagination.test.cjs` (фикстуры и задержки), Unreal Play отдельно не подтверждён.

30.11.2026: статический предпросмотр окна отсутствия интернета доступен по `index.html?preview=offline` в обычном браузерном режиме. Крестик и «Продолжить» закрывают только предпросмотр; определение состояния сети, гостевой вход, блокировка функций и подключение к Unreal пока не реализованы.
# Панель потери связи

В локальной сборке окно добавлено в существующий BrowserSession без изменения
URL и создания дополнительного браузера. Нативный монитор и условия
его подключения описаны в [IdelConnectivity](../unreal-integration/IdelConnectivity/README.md).
В Unreal подключение и Play пока не проверены.

Согласие на обработку персональных данных открывается кнопкой в форме
регистрации BrowserSession. Сам документ можно посмотреть через
`index.html?preview=consent`; текст пока локальный, подключение админки не
реализовано. Фактическое согласие задаётся отдельным чекбоксом.

Выбор ЖК с демонстрационными данными: `index.html?preview=complexes`. Экран, данные и событие подготовлены в BrowserSession; настоящее подключение списка из админки, передача выбранного ЖК API и переключение сцены ещё не реализованы. Контракт и условия запуска описаны в `PANELS.md` и `EVENTS.md`.


Правая колонка карточки и уведомлений доступна как `?mode=unreal&panel=fourRight`; ограничения размера и незавершённое подключение в Unreal описаны в [PANELS.md](PANELS.md).
## Архив с погодой YesConnector — 04.12.2026

Свежая сборка `../idel-widget-2026-12-04-weather-yesconnector-full.zip`: после `npm run build` упаковщик проверил 203 файла; `index.html`, `build/app.js`, `build/idel-widget.css` и четыре SVG погоды дополнительно побайтово сверены с текущей рабочей копией. SHA-256 архива: `459e59a4cd20d1f57df1977c02feaad0305888385d5aeae3c8ef364c6c379fcd`. Состав и ограничения кнопок и маршрута коннектора — [PANELS.md](PANELS.md#погода-yesconnector--04122026). Установка в Unreal, работа Yes Web Browser, Play и packaged build не проверены.

## Исправление перехода сезонов — 04.12.2026

Актуальный runtime-архив `../idel-widget-2026-12-04-season-weather-fix-full.zip`, 203 файла, SHA-256 `1f052a9181e38ebd2cbb65f62ff16009181da2c2dd2527985f52bad18c841e20`; ключевые файлы архива сверены с рабочей копией. Заменяет архив погоды от 04.12. Сценарий и статус проверки — [PANELS.md](PANELS.md#сброс-погоды-при-смене-сезона--04122026).

## Погода только через YesConnector — 04.12.2026

Актуальный runtime-архив `../idel-widget-2026-12-04-yesconnector-weather-only-full.zip`, 203 файла, SHA-256 `4d806c86110b242c330c0eae1a65a83d6c5e016d35548d3ac1e6c75b9ad338bd`. Погода и сезон передаются только через `window.ue.yes.command`; без моста команда только записывается в консоль и не поступает в Unreal. Ползунок времени остаётся на `scene.setTime` / `IDEL:`. Сборка, session, panels и four-browsers тесты прошли; Unreal Play после этой версии и packaged build не проверены.

# Адрес API при сборке — 05.12.2026

Общая версия фронтенда и бэкенда зафиксирована в ветке `codex/idel-2026-12-05` репозиториев `develeperaul/idel-widget` и `develeperaul/idel-backend`.

Скопируйте `.env.example` в `.env`, укажите `VITE_API_BASE_URL=https://example.com/api` и выполните `npm run build`. Значение включается в `build/app.js`: после изменения `.env` нужна пересборка и перенос сборки в Unreal. `.env` не публикуется в Git; адрес доступен всем пользователям приложения, секреты туда помещать нельзя. По умолчанию используется `https://idel.yes-project.ru/api`.

Для изменения адреса без пересборки можно задать `window.IdelConfig.apiBaseUrl` до загрузки `build/app.js`; эта настройка имеет приоритет над `.env`. Для другого сервера нужны соответствующие настройки CORS и HTTPS на бэкенде. Адрес применяется и к сессиям, и к каталогу, и к проверке URL загруженных скриншотов. Работа в Unreal Play и packaged build после изменения конфигурации ещё не проверена.

## Выбор ЖК из справочника — локальная разработка

Отдельный режим `window.IdelConfig.complexSelectionEnabled=true` подготавливает экран в BrowserSession, но передачу выбора в другие браузеры Unreal ещё требуется подключить и проверить. Локальный полный виджет использует справочник автоматически; см. инструкцию ниже и [PANELS.md](PANELS.md).

## Локальный просмотр выбора ЖК — 05.12.2026

Из каталога `idel-widget` запустите `npm run dev`, откройте `http://127.0.0.1:5175/` и нажмите «Начать демонстрацию». Справочник запрашивается при открытии; при одном ЖК переход выполняется автоматически, при нескольких предлагается выбор. Список и главы берутся из реального API; сейчас данные презентации есть только для ID 1947, а API для ID 1948 возвращает 404. Каталог в этом режиме отключён: сервер пока отдаёт одни и те же квартиры для обоих ID. Это локальная проверка, не подключение Unreal; подробности в [PANELS.md](PANELS.md).

# Настройка локального сервера

Скопируйте `.env.example` в `.env` и задайте `VITE_DEV_HOST` и `VITE_DEV_PORT`. По умолчанию используется порт 5175; для Омеги задайте 5176 и её API. Команда `npm run dev` при занятом порте отправляет процессу, который его слушает, SIGTERM и ждёт освобождения порта. На macOS для проверки порта используется `lsof`.

Для локальной разработки в `.env.development.local` укажите `VITE_API_BASE_URL=/api`: Vite проксирует `/api` и `/upload` на `VITE_API_PROXY_TARGET` из `.env`. При сборке используется `VITE_API_BASE_URL` из `.env`. Перезапустите dev-сервер после изменения ENV.


## 07.12.2026 — локальная сборка для Unreal

Подготовлен `idel-widget-2026-12-07-full.zip` (SHA-256 `640826319c8d5af5ad30a6e911b01cea554246da71f784cef0185a7abf0c67f4`) с `index.html`, CSS, `build/` и `assets/`; API по умолчанию `https://idel.yes-project.ru/api`. Сборка и проверки `npm test`, `node panels.test.cjs`, `node complex-local.test.cjs` прошли. Архив проверен на целостность и соответствие `build/app.js` текущей сборке; установка в Unreal, Play и packaged build не проверены.

Подготовлен `omega-widget-2026-12-07-full.zip` (SHA-256 `2e28a141048496d8bdb38a095334249f5aeeb811b9b1b67f99cf29bd165d61db`) с `index.html`, CSS, `build/` и `assets/`; API по умолчанию `https://aa.yes-project.ru/api`. Сборка и проверки `npm test`, `node panels.test.cjs`, `node complex-local.test.cjs` прошли. Архив проверен на целостность и соответствие `build/app.js` текущей сборке; установка в Unreal, Play и packaged build не проверены.

## 07.12.2026 — архив Омеги с документацией

Подготовлен `omega-widget-2026-12-07-full-with-docs.zip`: runtime-файлы, ресурсы и семь Markdown-файлов для восстановления в Perforce. Сборка, `npm test`, `node panels.test.cjs` и `node complex-local.test.cjs` прошли; архив и адрес API проверяются отдельно. Установка в Unreal, Play и packaged build не проверены.

07.12.2026: подготовлен архив `omega-widget-2026-12-07-current-full-with-docs.zip` для Омеги. Сборка, npm test, panels.test.cjs и complex-local.test.cjs прошли локально. Unreal Play и packaged build для этой сборки не проверены.

07.12.2026: сборка Омеги использует справочник ЖК и для локального просмотра, и для панелей Unreal. Для отдельных Web Browser требуется мост `data.request/data.response`; выбранный ЖК передаётся по этому мосту, подробности и проверка — в PANELS.md, раздел «Омега: выбранный ЖК и логотипы в Unreal». Play и packaged build не проверены.

07.12.2026: `omega-widget-2026-12-07-welcome-logo.zip`: стартовый экран Омеги получает логотип застройщика из справочника API; запасной логотип Иделя при загрузке и ошибке не подставляется. Запрос BrowserSession не ожидает последовательную загрузку других ресурсов. Проверены сборка, браузерные тесты, задержанный ответ и загрузка реального изображения из API Омеги в Chrome с file://; Unreal Play и packaged build не проверены. Если список пуст, застройщиков несколько с разными логотипами или API недоступен, карточка остаётся пустой.


07.12.2026: по просьбе пользователя отменены изменения последней итерации с ожиданием выбора ЖК и принудительной подстановкой residentialComplex через кэш. Исходники и build возвращены к состоянию архива omega-widget-2026-12-07-welcome-logo.zip; index.html, build/app.js и build/idel-widget.css совпадают с архивом побайтно. Архив omega-widget-2026-12-07-complex-requests.zip отменён для дальнейшего использования. Unreal-проект и Play при откате не проверялись. Сборка, npm test, panels.test.cjs, complex-local.test.cjs и complex-unreal.test.cjs прошли.
07.12.2026: сборка Омеги `omega-widget-2026-12-07-panel-complex-id.zip` передаёт ID выбранного ЖК в запросах презентации отдельных панелей. Условия обмена и результаты проверки описаны в DATA_CACHE.md; работа в Unreal Play не проверена.


## 08.12.2026 — Омега для Unreal: локации

Сборка содержит цветные активные и белые неактивные кнопки категорий. Список категорий при входе в LOC пуст. Видимость маркеров, цвет и подписи зависят от Blueprint Unreal и отдельно требуют подключения и проверки в Play; см. [PANELS.md](PANELS.md#08122026--омега-категории-локации-и-маркеры).

## 09.12.2026 — единые исходники «Идель» и «Омега»

Общий frontend использует профиль «Идель» по умолчанию. Для «Омеги» укажите `project=omega` в URL каждого Web Browser, например `index.html?mode=unreal&panel=fourNavigation&project=omega`. Профиль выбирает API `https://aa.yes-project.ru/api`, включает выбор ЖК, сохраняет `scopeRequestsByComplex=false` и прежний маршрут фасада (`facadeYesConnector=false`). В «Иделе» остаётся прежний маршрут YesConnector для фасада. Параметры `window.IdelConfig`, заданные до встроенного скрипта, имеют приоритет над профилем.

Веб-браузеры Unreal имеют независимые URL: переключение профиля только в одном из них не переключит остальные. Установку этого объединённого варианта, профильные URL, передачу событий, интеграцию YesConnector и работу обоих проектов в Play и packaged build требуется проверить. Без выбранного ЖК галерея по умолчанию использует локальные демонстрационные изображения; при выбранном ЖК используется API. Результат зависит от данных на сервере и передачи ID между Browser.

09.12.2026: галерея выбранного ЖК автоматически использует API и переключается вместе с `selectedComplexId`; без ID и без явного `galleryApi` используются демонстрационные изображения. Событие `ui.activity` сообщает Unreal о пользовательском вводе, но таймер Unreal требует подключения и проверки. В обоих проектах Play и packaged build после этих изменений не проверялись.
### Параллельная загрузка галереи

После входа в сессию при известном выбранном ЖК галерея загружается в фоне параллельно с независимыми данными и используется при открытии панели. При смене ЖК запрашивается его галерея. Кэш содержит ссылки на изображения; сами изображения загружаются браузером при отображении. Передача выбранного ID и relay в Unreal требуют проверки в Play; см. `DATA_CACHE.md` и `PANELS.md`.

### Сборки галереи для Unreal — 09.12.2026

Runtime включает фоновую параллельную загрузку данных галереи по выбранному ЖК, индикаторы загрузки изображений и кнопку закрытия по Figma. Для каждого проекта собирайте runtime с его настройками API и распаковывайте непосредственно в `Content/idel-widget/` после остановки Play. Проверить передачу выбранного ЖК в BrowserSession и BrowserSaved, relay `data.request/data.response`, открытие и закрытие галереи и загрузку изображений. Установка в Unreal, Play и packaged build данной версии не подтверждены. API Омеги на момент проверки вернул пустой список для ЖК 1947; привязка изображений на её сервере требует проверки.

Проверены `npm run build`, `npm test`, `panels.test.cjs`, `gallery.test.cjs`, `session-cache.test.mjs`, `complex-local.test.cjs` и `four-browsers.test.cjs`. Тест событий погоды обновлён: независимые события `ui.activity` больше не учитываются как события погоды. Тест загрузки галереи учитывает доступную подпись спиннера.

### Исправление галереи Иделя — 09.12.2026

Профиль Иделя по умолчанию использует `galleryApi=true` и ID ЖК 1947; выбранный `selectedComplexId` имеет приоритет. Это обеспечивает реальную галерею в файловом режиме Unreal, где экран выбора ЖК пока не включён по умолчанию. При появлении других ЖК необходимо передавать выбранный ID в каждый браузер. `galleryApi=false` доступен для явного демонстрационного предпросмотра; профиль Омеги не изменён. В Chrome `file://?mode=unreal&panel=gallery&data=standalone` реальный API вернул 25 изображений. Relay между BrowserSaved и BrowserSession и Unreal Play не проверены.

09.12.2026: подготовлен полный тестовый архив `../idel-widget-2026-12-09-client-screenshot-full.zip`, 197 файлов, SHA-256 `bd1436e826aed2cbfe0bd8210548836b5ebc8b46032a61958daf718a72815eab`. На основе ранее переданного полного runtime отличается только build/app.js. Локально снимок можно начать только в клиентской сессии с токеном, уведомление справа ждёт подтверждённый serverId. Нативную камеру и фактическую загрузку/показ в Unreal необходимо проверить; см. PANELS.md.


10.12.2026: подготовлен архив Омеги `../output/omega-widget-2026-12-10-gallery.zip` (SHA-256 `577437846668e7bfea6fe09aa37d1377dd048388d62b92ac20cb89b602ba5ade`). В сборке API Омеги; для профиля Омеги каждому Web Browser нужен параметр `project=omega`. Архив содержит `index.html`, CSS, `build/` и `assets/`; распаковать в папку виджета проекта. Сборка и целостность ZIP проверены; `npm test` и `panels.test.cjs` прошли. Работа в Unreal Play и packaged build не проверена. На сервере Омеги галерея ЖК 1947 возвращает адрес изображения на aa.yes-project.ru, HEAD изображения — HTTP 200.
Проверка `node gallery.test.cjs` не прошла: тест ожидает фиктивный запрос на API Иделя, а локальная сборка Омеги использует API Омеги; браузерную проверку галереи этой сборки и Play ещё необходимо выполнить.

10.12.2026: архив `../output/omega-widget-2026-12-10-corrected.zip` заменяет ошибочный `omega-widget-2026-12-10-gallery.zip`. В локальной копии Омеги `index.html` теперь включает профиль Омеги по умолчанию (явный `project=idel` переключает профиль). SHA-256 архива `b6e623cf0aa620997c74a40401f07ea6450fbdc6b24901766450a15a2d4d0419`. Сборка и ZIP проверены; Chrome открыл распакованный архив через file:// без project и получил реальный welcome-логотип с API Омеги; `complex-unreal.test.cjs` прошёл с тестовыми данными, включая выбор ЖК и логотипы панели. Unreal Play и packaged build не проверены.

10.12.2026: локально подключены политика и QR выбранного ЖК из `/api/complexes`. Сборка, session и panels-тесты прошли; выбор данных проверен Chrome с fixture API. Серверный backend с новыми полями не установлен, Play не проверен.

11.12.2026: подготовлен архив `../output/idel-widget-2026-12-11-policy-qr.zip` (SHA-256 `4ce0c7bad4c6c102943b3f9ca4edbaead54efa43b75a0817741d29ad540b1a8b`) с данными политики и QR из API Иделя. Распаковать в папку виджета проекта после остановки Play; `index.html`, CSS, `build/`, `assets/` должны лежать рядом. Сборка, `npm test`, `panels.test.cjs`, целостность архива и совпадение основных файлов проверены. Chrome file:// для BrowserSession с реальным GET `/api/complexes` показал документ, используя mock-сессию без записи данных. В двух отдельных страницах Chrome BrowserSession и BrowserSaved с тестовым JS relay запросы `data.request/data.response` принесли QR из реального API; оба PNG декодированы. Это не проверка Blueprint или Play. Удалённая сессия Windows была отключена; текущий путь и установка в Unreal не подтверждены.

14.12.2026 — В общей сборке без параметров открывается Омега. Для Иделя добавьте project=idel в URL каждого браузера, например index.html?project=idel&mode=unreal&panel=fourLeft.


14.12.2026 — output/idel-widget-20261214.zip, 203 файла, SHA-256 01942e9e785434b2e093ea8148796bab62695275960bc4f4cc8127f0211c4159. Из idel-widget ded0911 выполнить npm run build, взять RUNTIME_FILES, DOCUMENTS из scripts/package_unreal.py и assets/**. Только в архивном index.html заменить !== "idel" на === "omega" для запуска Иделя без project, добавить пояснение в архивный README. Распаковать в каталог виджета с index.html в корне, сохранить mode и panel. Проверить открытие Иделя и список этажей только в floors с секцией. Сборка и побайтовая сверка ZIP прошли, браузер и Play этой версии не проверены.

14.12.2026 — При входе через «Выбор квартир» fourLeft (Yes Web Browser) вызывает window.ue.yes.command: {"cmd":"home","instant":false} один раз перед pickActive и pick facade. Повторное открытие активного подбора и Фасад ↔ Этажи не отправляют home. Проверить в Play плавный возврат при входе и отсутствие сброса камеры командой home при смене режима. Поддержка instant в JSON и Play не подтверждены. Build, npm test, panels.test.cjs и facade-yesconnector.test.mjs прошли.

## 14.12.2026 — Идель, 3D-тур через YesConnector 0.3.9

Архив idel-widget-tour-20261214.zip запускает Идель без project. В общей копии index.html?project=idel&mode=unreal&panel=fourRight. Нужен Yes Web Browser в окне кнопки (fourRight — карточка, fourCenter — список и сохранённое, fourFullscreen — подробности, поиск, вид из окна). Геометрия прежняя.
При tourYesConnector=true кнопка отправляет window.ue.yes.command(JSON.stringify({cmd:'flat',flatId:item.sceneObjectKey.trim(),view:'tour'})). Без ключа или моста прежний путь scene.apartment.tour {id,sceneObjectKey}. Для отдельного сохранённого в таком случае переслать ui.saved.openApartment {id,action:'tour'} в window.IdelWidget.handleMessage окна fourFullscreen для загрузки квартиры по id. Омега по умолчанию использует прежний путь.
В Play проверить View Words → tour, точку квартиры, On Flat View, flatView с нужным ключом и фактический вход. viewState mode=tour зависит от уведомления сцены. tourExit рассылает OnTourExit, возврат камеры требует обработчика. Видимость UMG и выход не менялись. Chrome на фикстуре подтвердил карточку, сохранённое, приём пересылки и старый путь без моста в карточке. Build, npm test, panels.test.cjs и facade-yesconnector.test.mjs прошли. Play и packaged build не проверены.
