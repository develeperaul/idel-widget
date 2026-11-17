# Пять браузеров — веб-часть, 25.10.2026

## Выпуск для переноса — 26.10.2026

Архив: `idel-widget-2026-10-26-five-browsers-full.zip`. Он содержит runtime
(`index.html`, `build/app.js`, все CSS, `assets/`) и документацию. Это веб-часть;
`.uasset`, графы Blueprint, исходники Vue и node_modules в архив не входят.
Статусы «архив не создавался» ниже относятся к выполненному 25.10 пункту 1.

Перенос на Windows:

1. Остановить Play/Standalone.
2. Создать отдельную папку
   `D:\UE_PROJECTS\IDEL\Content\idel-widget-five-browsers-20261026\`.
   Прежнюю `Content\idel-widget\` сохранить: это позволяет вернуться к старой версии.
3. Распаковать **содержимое** ZIP в новую папку. В ней непосредственно должны
   лежать `index.html`, `five-browsers.css`, `build\app.js`, папка `assets`.
   Дополнительного вложенного каталога с именем архива быть не должно.
4. Для будущего подключения пяти Browser использовать следующие URL:

```text
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget-five-browsers-20261026/index.html?mode=unreal&panel=hudLeft
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget-five-browsers-20261026/index.html?mode=unreal&panel=hudToolbar
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget-five-browsers-20261026/index.html?mode=unreal&panel=hudNavigation
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget-five-browsers-20261026/index.html?mode=unreal&panel=hudRight
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget-five-browsers-20261026/index.html?mode=unreal&panel=hudOverlay
```

Перенос файлов не создаёт новые Browser и не меняет URL/графы существующего WBP.
Пять режимов требуют полноразмерных слоёв и маршрутизации ввода, описанной ниже;
простая замена URL в прежних маленьких слотах не является готовым подключением.
`hudOverlay` обслуживает общий кэш данных; остальные страницы ожидают host relay.
Не добавлять `data=standalone` в рабочие URL: этот параметр используется в тестах.
Существующие параметры API/авторизации в `index.html` сохранены.

26.10.2026: свежая сборка Vite, `node panels.test.cjs` и
`node five-browsers.test.cjs` прошли. ZIP проверен по CRC и побайтовому совпадению
всех файлов с текущей сборкой, CSS, assets и документацией.
Отчёт: `../output/five-browsers-release-2026-10-26/package-verification.json`;
рядом с архивом предоставляется файл `.zip.sha256`.

Проверка переноса: сверить наличие указанных файлов и отсутствие лишнего уровня
папок; размер и SHA256 ZIP указаны в сопровождающем `package-verification.json`.
Затем отдельно подключить WBP и проверить клики, вход, переходы между секциями,
повторное открытие Saved и управление камерой в Standalone.
Windows-перенос, Play/Standalone и packaged build этим выпуском не подтверждены.

Пункт 1: реализованы пять режимов Vue. Сборка и проверки Chrome выполнены.
Архив выпуска не создавался, `wbp-idelpreview.uasset` не изменялся.
Работа этой компоновки в Play/Standalone, packaged build и на touch не подтверждена.
Сообщение пользователя «5 отлично работает» относится к его эксперименту с количеством
браузеров, а не к проверке новых режимов ниже.

## Состав и URL

К существующему пути `index.html` добавляется строка из столбца URL.

| Режим | URL | Содержимое и размещение при 1920×1080 |
|---|---|---|
| Левый | `?mode=unreal&panel=hudLeft` | Логотип, время, сезон, погода: слева сверху, (40,40), ширина 297. Сразу ниже описание выбранного объекта **или** квартирные фильтры. Этажи рядом с фильтрами; общая ширина 426. |
| Инструменты | `?mode=unreal&panel=hudToolbar` | Прежние кнопки слева снизу, отступы 40; размер 294×106. |
| Навигация | `?mode=unreal&panel=hudNavigation` | Категории/объекты/секции по центру снизу, ширина 910, отступ снизу 40. В квартирном режиме — переключатель секций. |
| Правый | `?mode=unreal&panel=hudRight` | Компактная карточка и уведомления справа: ширина 227, сверху 128, справа 40. Легенда статусов сверху. Кнопка выхода 96×100 справа снизу, отступы 40. |
| Полноэкранный | `?mode=unreal&panel=hudOverlay` | Старт, вход, «Сохранённое», галерея, список квартир, подробности, вид из окна, подтверждение выхода. После входа обычные панели здесь не дублируются. |

Все пять новых режимов рассчитаны на **браузер размером с viewport**. Веб-слой
масштабирует логические координаты 1920×1080 через `Min(W/1920,H/1080)`.
Не подставлять эти URL в прежние маленькие UMG-слоты: масштаб станет неверным.
Прежние URL `session`, `environment`, `toolbar`, `navigation`, `description` и
квартирные режимы сохранены для совместимости. Старые инструкции ниже в PANELS.md
описывают прежнюю компоновку и не являются графами для нового комплекта.

## Обмен с Unreal: реализованный контракт, графы ещё предстоят

События по-прежнему отправляются через `IDEL:` + JSON в console message.
Каждый Browser имеет отдельное состояние Vue. Автоматического межбраузерного
канала в этих пяти страницах нет: следующие перенаправления должен делать host.

- `hudOverlay` — владелец общего кэша (`IdelData.role === 'owner'`), остальные
  четыре — consumers. `data.request.params` направлять в
  `window.IdelData.handleRequest(params)` у Overlay; каждую часть `data.response.params`
  — в `window.IdelData.receive(params)` у четырёх потребителей.
  Не перезагружать Overlay после входа: его кэш продолжает обслуживать запросы.
- `ui.presentation.state.params` от Navigation/Toolbar применять через
  `window.IdelWidget.setState(params)` к соответствующим остальным слоям.
  `ui.presentation.description.params` направлять в `hudLeft` тем же API;
  поля: `view`, `title`, `description`, `room`, `target`, `visible`.
- Открытие квартир: `setState({view:'apartments', apartments:{mode:'facade'}})`
  на Left, Navigation, Right и Overlay. Открытие «Сохранённого»/галереи:
  `setState({view:'saved'})` / `setState({view:'gallery'})` только на Overlay.
- `ui.apartments.state.params` содержит `{panel, view, apartments, materials}`;
  `panel` теперь может быть любым из пяти имён. Передавать пакет остальным
  через `window.IdelWidget.applyApartmentState(params)`. Свой источник пропускается,
  чужой snapshot применяется последовательно и без ответного state-события.
  `apartments` содержит также `windowViewIndex` для полноэкранного вида из окна.
  `window.IdelWidget.publishApartmentState()` публикует текущий снимок по запросу host.
- Правый выход отправляет `ui.overlay.open` с `{view:'exit'}`. Host должен вызвать
  `setState({overlay:'exit'})` у Overlay. Закрытие Saved/галереи по-прежнему
  отправляет `ui.panel.close` с `{panel:'saved'}` / `{panel:'gallery'}`.
- При `session.started` у Overlay скрывается экран входа; компактные слои
  нужно показывать средствами UMG. При `session.ended` host сбрасывает остальные
  слои. `window.IdelSession.reset()` у Overlay возвращает стартовый экран.
  Для явного выбора экрана существует `setState({screen:'welcome'|'session'|'presentation'})`
  только у Overlay. Событие `ui.ready.params.panel` содержит новое имя режима.

Полная карточка/список существуют в Overlay, компактная карточка — в Right.
Переходы `detailsOpen`, `mode`, `selectedId` передаются общим квартирным snapshot.
Серверные операции и управление камерой сохраняют прежние события; перенос
в новые режимы сам по себе не подключает их к Player Controller.

## Мышь и камера — обязательный следующий этап Unreal

Прозрачная HTML-область не обеспечивает передачу мыши через нативный Web Browser.
`pointer-events:none` работает внутри страницы; пять полноэкранных UMG Browser
без отдельной обработки ввода могут перекрыть друг друга и сцену.

Новые страницы публикуют `ui.input.regions` и предоставляют
`window.IdelWidget.getInputRegions()`:

```json
{"panel":"hudLeft","coordinateSpace":"browser-normalized","modal":false,"rects":[{"x":0.02083,"y":0.03704,"width":0.15469,"height":0.28889}],"revision":1}
```

Числа в примере иллюстративные; реальные прямоугольники измеряются по DOM.
Координаты относительно размера каждого браузера, диапазон 0…1.
`revision` есть в событии, непосредственный getter возвращает снимок без revision.
При открытом полноэкранном экране Overlay сообщает `modal:true` и прямоугольник
всего viewport. После закрытия — пустой `rects`, если других элементов нет.
Геометрия обновляется при изменении DOM, размеров, прокрутке, загрузке шрифтов/изображений.

Это **описание областей, а не готовый нативный маршрутизатор**. Следующий этап:
реализовать/выбрать в Unreal рабочую передачу мыши между слоями и камерой,
сначала проверить её на диагностической копии WBP, затем подключать новые URL.
Не считать переключение `HitTestInvisible` всего Browser решением для отдельных
HTML-областей. Графы такого маршрутизатора в этом пункте не созданы и не проверены.

## Воспроизведение проверки веб-части

Из каталога `idel-widget`:

```sh
npm run build
npm test
node panels.test.cjs
node presentation-panels.test.cjs
node apartment-views.test.cjs
node five-browsers.test.cjs
```

25.10.2026 все эти команды прошли. Новый тест использует Chrome, локальный
`file://` URL, `data=standalone`, тестовые API-ответы и вызовы JS API вместо UE.
Проверены состав пяти страниц, погода, команда камеры при выборе секции,
вход гостем, фильтры/этажи, компактная карточка, список/подробности,
подтверждение выхода, отсутствие эха snapshot, пустые input regions после
закрытия модалей и десять циклов Saved. Положение/масштаб Toolbar проверены
при 1920×1080, 2560×1440 и 3840×2160. Остальные элементы проверены при 1920×1080.
Это не проверка нативной камеры или реального серверного входа.

Отчёт и скриншоты: `../output/five-browsers-2026-10-25/`.
Сборка: `build/app.js` плюс CSS, в том числе новый `five-browsers.css`.
Существующие ZIP не обновлены. Сначала требуется отдельная подготовка архива,
затем работа над WBP и проверка Play/Standalone.
