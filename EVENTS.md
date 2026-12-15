## 12.11.2026 — поиск по номеру квартиры

14.12.2026 — Актуальны настройки ENV из начала README.md. project в URL игнорируется. Профиль выбирается VITE_WIDGET_PROFILE, адрес API — VITE_API_BASE_URL. События и размеры панелей в этой правке не менялись.


Каждый клик «По номеру» пишет в консоль браузера-источника одну команду `IDEL:{"id":"idel_1","method":"ui.apartments.search.open","params":{}}`. Значение `id` меняется. В полном веб-интерфейсе клик также открывает попап локально. Команду из `fourLeft`, `apartmentFilters` и `apartmentLeft` принимает `IdelWidget.handleMessage` в браузере сессии `fourFullscreen` или `session`. Входящее сообщение открывает попап без повторной отправки команды. Для прямого открытия доступен `IdelWidget.setState({ apartmentSearchOpen: true })`.

Крестик, клик по затемнению и Escape закрывают попап и отправляют `ui.apartments.search.close` с пустым `params` из браузера, в котором открыт поиск. При выборе квартиры переходом управляет `ui.apartment.details`. Программное закрытие через `IdelWidget.setState({ apartmentSearchOpen: false })` проходит без эха.

В состоянии «Квартира не найдена» используется точный вектор Figma `assets/apartments/not-found.svg`: чёрный квадратный знак с `X` (#050606), viewBox 32×32 с фигурой 24×24 и внешним отступом 4 px; в интерфейсе — 16×16 CSS внутри кнопки 48×48. Это локальная визуальная замена без нового внешнего события. Проверено в Chrome 12.11.2026: `node apartment-number-search.test.cjs` — PASS; Unreal Play не проверен.

Ввод и прокрутка работают локально. Изменение непустого номера запускает HTTP-запрос доступных квартир. Поиск по началу номера выполняется в браузере, поскольку серверный фильтр `number` проверяет точное совпадение. Выбор карточки использует существующие `scene.apartments.select` и `ui.apartment.details`. `fourFullscreen` сообщает о видимости и модальности через `ui.panel.resize`.

## 11.11.2026 — зимний режим и общий вертикальный селектор

Кнопки верхнего ряда отправляют `scene.setSeason({season})`. При `winter` активна кнопка «Зима», а погоду заменяет информационная плашка «Зимний режим». При выборе `autumn` или `summer` возвращается прежнее выделение погоды. `window.IdelWidget.getState/setState` сохраняют и принимают `season` и `weather`.

Добавлен общий `VerticalSelector.vue` с props `title`, `items`, `selected` и необязательным `count` у элемента. Он поддерживает выбор значения, стрелки, бейдж количества и сворачивание. Визуальная геометрия соответствует Figma: 121px общей ширины, 88px основная область, 33px кнопка сворачивания, 48×48px элементы. `ApartmentFloors.vue` передаёт count из текущего каталога; контракт `scene.apartments.floor` не изменён. Закрытие этажей очищает локальный `floorView` и переводит режим обратно в `facade`, выбранная секция сохраняется. Селектор вида МОПа передаёт:

| Действие | Команда | Параметры | Статус |
| --- | --- | --- | --- |
| Выбор вида МОПа 1/2/3 | `scene.requestInteriorView` | `{target, viewIndex}` | Vue и Chrome fixture проверены; Unreal Play не проверен |
| Закрытие этажей | `scene.apartments.mode` при смене режима | `{mode:"facade"}` | Vue очищает `floorView`, сохраняя секцию и диапазон этажей |
| Закрытие видов МОПа | Локально | — | Селектор скрывается до следующего выбора объекта, описание остаётся |
| Передача выбранного МОПа в `fourLeft` | `ui.presentation.description` | прежние `title`, `description`, `room`, `visible`, `view`, `target` + `interior: true` | Vue relay проверен; Blueprint relay не проверен |

Для count МОПа используется только поле, если оно реально присутствует в данных; при отсутствии бейдж не рисуется. Новый Browser/UMG-слот не добавлялся.

## 09.11.2026 — список квартир только из свободных; изображения передаются в Unreal

Список и режимы квартир запрашивают только `status[]=available`; состояние также
отбрасывает ответы с другим статусом как защиту от старого кэша/API. Поэтому
забронированные и проданные квартиры не попадают в карточки, пагинацию,
`scene.apartments.results`, `scene.apartments.highlight` и `scene.apartments.floor`.
Каждый элемент этих событий теперь дополнительно содержит `image`,
`planImage` и `gallery` — массив всех пришедших URL изображений (пустой массив,
если галереи нет). Проверено локально: `npm run build`, `npm test`,
`node apartments.test.cjs` прошли. Unreal Play с этим изменением ещё не проверен.

## 05.11.2026 — возвращён прежний домен API

Адрес API — `https://idel.yes-project.ru/api`. Контракты событий не менялись. В Chrome с настоящим API отдельный предпросмотр `fourNavigation&data=standalone` отправил `scene.requestPresentationCamera` для «Арки» с `cameraCoordinates: IDL_AR_ARCH`. Доставка команды в Blueprint и движение камер с этой сборкой пока не проверены в Unreal Play.

## 04.11.2026 — восстановленный API

Адрес API по умолчанию изменён на `https://168.113.183.220/api`. Контракты событий ниже этим изменением не менялись. В Chrome с настоящими данными, в отдельном предпросмотре `fourNavigation&data=standalone`, кнопка «Арки» отправила `scene.requestPresentationCamera` с `cameraCoordinates: IDL_AR_ARCH`. Доставка события в Blueprint и движение камеры с новым сервером в Unreal Play ещё не проверены.

## 30.10.2026 — динамический INFO из Bitrix

Текущий контракт заменяет прежние локальные списки из описанных ниже этапов. `presentation/chapters` — единственный источник списка глав; `chapter` и `view` — camera ID из `UF_MAIN_CAMERA`. Название и иконки раздела поступают из API. `presentation/objects?chapter=<camera-id>` — источник точек и `meta.categories`; все имена, targets, описания, category IDs и иконки поступают оттуда. Vue не сопоставляет camera IDs с фиксированными русскими названиями и не ограничивает количество категорий.

`ui.presentation.state` теперь имеет форму `{view,categories,chapterTargets}`; `view` и ключи `chapterTargets` — admin camera IDs. `projectTarget` удалён. `scene.selectChapterTarget` отправляется для выбора точки в любом разделе. `scene.setInfrastructure` передаёт текущие ID выбранных категорий. `scene.requestPresentationCamera` получает chapter/object `cameraCoordinates` из API.

Проверено в Chrome 30.10.2026 с произвольными тестовыми ID, затем с live API: интерфейс отображает разделы и категории, применяет `iconActiveUrl`, пустые иконки сохраняют место, camera ID и point camera передаются в исходящих командах. Unreal Play после обновления Vue не проверялся.

## 27.10.2026 — Saved открывается по подтверждению пользователя

После исправления IDEL_MATERIALS пользователь подтвердил открытие окна.
Предложено изменение native OnFavoritesRequested: IsVisible(BrowserSaved)
True→Collapsed+SetActive(Button_Favorites,false); False→существующий запрос
материалов BrowserSession. Приём IDEL_MATERIALS/OpenSavedWithMaterials прежний.
Новая ветка закрытия ещё не подтверждена. Vue-события этим не добавляются.

## 26.10.2026 — IDEL_MATERIALS из Session в Saved (предложено)

Запрос сердца пользователь собрал. Ответ IDEL_MATERIALS: из BrowserSession
предлагается распознать отдельной Branch после скриншота; JSON после Replace
передать в OpenSavedWithMaterials(MaterialsJson:String). Эта native функция
вызывает JS BrowserSaved.setMaterials(JSON), IdelWidget.setState(view=saved),
затем Opacity1/Visible и SetActive(Button_Favorites,true). Это служебная
пересылка материалов, не новое Vue bridge-событие. Получение ответа, открытие
Saved в Play, закрытие и модальность ещё не проверены. См. NATIVE_FAVORITES.md.

## 26.10.2026 — сердце: предложен запрос материалов

Button_Favorites.OnClicked → WBP_Toolbar.OnFavoritesRequested() →
родитель wbp-idelpreview.ExecuteJavascript(BrowserSession):
console.log('IDEL_MATERIALS:'+JSON.stringify(IdelApartments.getMaterials())).
В скрипте есть проверка API. Это служебный ответ владельца сессии, не ui.favorites
bridge. Приём/копирование материалов в BrowserSaved/его показ и активный цвет
ещё не подключены. Проверка PNG от нативной камеры не подтверждена.

## 26.10.2026 — нативный запрос скриншота предложен

Button_Screenshot.OnClicked → WBP_Toolbar.OnScreenshotRequested() →
wbp-idelpreview.ExecuteJavascript(BrowserSession). JS beginCapture({captureId})
затем console.log('IDEL_NATIVE_SCREENSHOT:'+JSON.stringify({method:'scene.screenshot',
params:{captureId}})). Служебный префикс длиной23, не обычный IDEL: bridge.
BrowserSession.OnConsoleMessage должен направить только этот префикс в
HandleScreenshotCommand, удалив23 символа. Остальные сообщения — прежняя ветка.
FinishScreenshotCapture.Target=BrowserSession пользователь заменил и сохранил.
Нативный полный цикл/PNG/материалы ещё не проверены. См. NATIVE_SCREENSHOT.md.

## 26.10.2026 — toggle Navigation подтверждён пользователем

Пользователь подтвердил закрытие BrowserNavigation повторным нажатием
и сброс зелёного цвета. Режим запуска отдельно не указан. Следующий
предложенный native dispatcher: WBP_Toolbar.OnHomeRequested(), без параметров,
от экземпляра Button_Home.OnClicked; привязка к камере ещё не сверена.
Внешнее событие scene.home этим автоматически не отправляется.

## 26.10.2026 — OnNavigationRequested: предложено переключение

Родительский обработчик WBP_Toolbar.OnNavigationRequested меняет видимость
BrowserNavigation по Is Visible: True→Collapsed+SetActive(false),
False→Visible+SetActive(true). Та же кнопка Navigation из текущего toolbar.
Простое открытие пользователь сохранил; замена на toggle и Play пока не
подтверждены. Это локальное UMG-действие, внешнее Vue-событие не добавляется.

## 26.10.2026 — OnNavigationRequested обработан в родителе

По скрину17:45:51 UTC событие WBP_Toolbar.OnNavigationRequested в wbp-idelpreview
вызывает BrowserNavigation.SetVisibility(Visible), затем SetActive(true) на
кнопке с отображаемым именем «WBP Toolbar Button Navigation». Compile зелёный,
сохранение и Play пока не подтверждены. Снятие активности при закрытии ещё
не подключено. Это показ UMG; успешная обработка JS/готовность Vue не проверены.

## 26.10.2026 — предложен OnNavigationRequested в WBP_Toolbar

Выбранный пользователем экземпляр WBP_ToolbarButton_1 с info предлагается
переименовать в Button_Info. Его OnClicked должен вызвать нативный dispatcher
WBP_Toolbar.OnNavigationRequested(), без параметров. Это запрос на открытие
BrowserNavigation, ещё не реализованное внешнее Vue-событие. Родительская
обработка, SetActive и Play пока не подключены/не подтверждены.

## 26.10.2026 — SetActive общей кнопки предложена

Пользователь подтвердил On Clicked (ButtonMain) → Call OnClicked.
SetActive(Active:Boolean) — предложенная публичная функция WBP_ToolbarButton,
не Vue-событие. Родитель вызывает true после подтверждённого действия, false
при закрытии; привязки пока отсутствуют. Стиль берётся из Hovered исходной
кнопки. Сборка функции и Play не подтверждены; см. NATIVE_TOOLBAR.md.

## 26.10.2026 — нативные кнопки toolbar: этап подключения

WBP_ToolbarButton: dispatcher OnClicked без параметров создан по скрину;
передача On Clicked (ButtonMain) → Call OnClicked выдана схемой, ещё не подтверждена.
Внешнего Vue-события у этого нативного dispatcher нет. Привязка в WBP_Toolbar
и действия в wbp-idelpreview ещё не созданы/не проверены. Требование пользователя:
постоянный зелёный активный стиль после подтверждённого действия, сброс при
закрытии панели; реализация пока запланирована, в том числе для текстовой кнопки.

## 26.10.2026 — API четырёх браузеров реализован

Профили: fourLeft,fourNavigation,fourFullscreen,fourCenter. Source=Browser каждого
OnConsoleMessage, transport прежний IDEL:JSON. Точная инструкция FOUR_BROWSERS.md.

- ui.panel.resize: {panel,width,height,scale,pixelWidth,pixelHeight,umgWidth,
  umgHeight,visible,modal}; logicalCSS/pixel/UMGединицы различены. umg учитываетDPI.
  Это запрос вебчасти, nativeSlot/Visible должен применить Blueprint.
- window.IdelPanel.getSize/setConstraints/setViewport({width,height,dpiScale}).
- window.IdelWidget.handleMessage(rawObjectOrIdelJsonString): data.request,
  data.response,ui.apartments.state,ui.presentation.state,ui.presentation.description,
  ui.favorites,ui.apartments,ui.apartment.details,ui.saved.openApartment,session.ended.
  Остальные команды остаются для существующих Blueprintфункций сцены.
- ui.panel.close от fourCenter: {panel:'fourCenter',view:'saved'} при закрытииSaved.
  ЗакрытиеList/Details также даёт resize.visible=false; Nativeполитика нужна.
- scene.setTime/Weather/Season,scene.requestPresentationCamera,scene.apartments.floor
  сохранены. Выбор этажа переводит вmode=floors и отправляет существующую команду.
- Fullscreen — владелец кэша, потребители получаютchunks. Собственныйsnapshot
  пропускается, remoteupdates не отражаются эхом. Saved сохраняется как фон карточки.

Статус: Chrome/fixture и JSrelayпроверки пройдены; настоящие проводаWBP, native
resize/модальность, camera/makerinput и Androiddevice не подтверждены.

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

## 26.10.2026 — план нативного UMG-тулбара, ещё не подключён

Подготовлены ресурсы Figma 98:5647 и инструкция
`../output/umg-toolbar-2026-10-26/README.md`. Предлагаемый dispatcher
`WBP_IdelToolbar.ToolbarAction(Action:String)` пока не создан в Unreal.
Плановые значения: home, info, screenshot, toggleUI, gallery, apartments, saved.
Это нативные действия, не новые отправляемые события Vue. Существующие
scene.home / ui.info / scene.screenshot / ui.toggleVisibility / ui.gallery /
ui.apartments / ui.favorites сохраняются без изменений. Их перенос на прямые
Blueprint-вызовы, синхронизация selected и удаление BrowserToolbar не завершены.
Наличие иконок и локальной визуализации не подтверждает работу действий в Play.

## 26.10.2026 — ui.panel.close BrowserSession: Compile/Save подтверждены

Пользователь подтвердил подключение закрытия в On Console Message(BrowserSession):
ui.panel.close → SetVisibility BrowserSession=Not Hit-Testable (Self & All Children).
Compile/Save выполнены по сообщению; свежий скрин и Play не проверены.
Событие закрывает нативный приём мыши Overlay после локального закрытия Saved/Gallery.
Это не завершение универсального ввода: отмена подтверждения выхода и остальные
модальные сценарии ещё потребуют согласованной обработки ui.input.regions.

## 26.10.2026 — Saved открывается через BrowserSession; приём закрытия готовится

По подтверждению пользователя исправлен Target SetVisibility при ui.favorites:
BrowserSession(Visible) → BrowserSession.ExecuteJavascript(saved) →
BrowserSession.SetRenderOpacity(1.0). IDEL_MATERIALS ExecuteJavascript также направлен
BrowserSession по скрину. Это сборка/Compile/Save по последовательным подтверждениям,
не проверка Play.

Следующая ручная инструкция, ещё не подтверждена: ui.panel.close принимать в
OnConsoleMessage(BrowserSession), а не только прежнем BrowserSaved. Локальный Saved/
Gallery закрывается Vue; нативный слой BrowserSession переключать в Not Hit-Testable
(Self & All Children). Это закрытие модального слоя, не универсальный input routing.

## 26.10.2026 — data.request и data.response сохранены по подтверждению пользователя

Пользователь подтвердил data.request в On Console Message(BrowserEnvironment),
Compile/Save. Запрос с Message Environment без IDEL: передаётся владельцу
BrowserSession через `window.IdelData.handleRequest((JSON).params);`.
Ответы BrowserSession передаются Toolbar/Navigation/Environment/ApartmentRight
через `window.IdelData.receive((JSON).params);`; сохранение того же WBP подтверждено.
Работа передачи в Play/Standalone пока не проверена.

Следующая схема session.started меняет IsVisibleStarterWidgets (ещё не выполнено):
BrowserSession → Not Hit-Testable (Self & All Children), Environment/Toolbar/ApartmentRight
→ Visible. Полноэкранные окна позже потребуют возврата BrowserSession в Visible;
единая обработка модального ввода пока не подключена.

## 26.10.2026 — частичное подключение новых Browser в WBP

- `ui.presentation.description`: пользователь подтвердил Target=BrowserEnvironment
  вместо BrowserDescription, Compile/Save выполнены; Play не проверен.
- `data.response` от BrowserSession: скрин подтверждает получателей BrowserToolbar,
  BrowserNavigation, BrowserEnvironment, BrowserApartmentRight; вызов
  `window.IdelData.receive((JSON).params);` общий. Compile/Save этого шага на скрине
  ещё не выполнены (`1 Unsaved`, жёлтый Compile).
- Обратный `data.request` от BrowserEnvironment ещё не подключён. Нельзя считать
  доставку данных новой левой панели полностью готовой по одной смене Target.
- Остальной контракт пяти режимов ниже пока требует подключения; Play/Standalone
  нового комплекта не подтверждены.

## 25.10.2026 — контракт пяти новых браузеров

Веб-часть реализована; новые Blueprint-перенаправления **не подключены**.
Полный контракт и значения: [FIVE_BROWSERS.md](FIVE_BROWSERS.md).

| Источник / элемент | Событие или API | Параметры и локальное действие | Проверка / Unreal |
|---|---|---|---|
| Все пять режимов | `ui.ready` | `{version:1,panel}`; panel=`hudLeft/hudToolbar/hudNavigation/hudRight/hudOverlay` | Chrome; новые имена в UE ещё не подключены |
| Геометрия пяти слоёв | `ui.input.regions`; `IdelWidget.getInputRegions()` | `{panel,coordinateSpace:'browser-normalized',modal,rects,revision}`; getter без revision; сообщает области HTML-контролов | Chrome; само событие не меняет UMG hit testing |
| Квартирные фильтры/карточка/список | `ui.apartments.state` | `{panel,view,apartments,materials}`, panel — новое имя; snapshot включает `windowViewIndex` | Применение в Chrome без эха; UE relay предстоит |
| Приём квартирного состояния | `IdelWidget.applyApartmentState(packet)` | Пропускает свой источник; чужой snapshot применяет последовательно и молча | Chrome |
| Запрос текущего квартирного состояния | `IdelWidget.publishApartmentState()` | Публикует текущие apartments/materials через `ui.apartments.state` | Реализовано в Vue |
| Правая кнопка выхода | `ui.overlay.open` | `{view:'exit'}`; открытие подтверждения host вызывает у Overlay `setState({overlay:'exit'})` | Chrome; UE не подключён |
| Закрытие Saved/галереи | `ui.panel.close` | `{panel:'saved'}` / `{panel:'gallery'}`; Overlay убирает локальный экран | 10 циклов Saved в Chrome |
| Navigation / описание | `ui.presentation.state`, `ui.presentation.description` | Прежние payload; description принимается теперь `hudLeft.setState(params)` | Chrome; UE Targets нужно сменить |
| Общие данные | `data.request`, `data.response`, `data.cache.status` | Прежний chunk-контракт; owner теперь `hudOverlay`, остальные consumers | Код реализован; native relay не проверен |
| Сессия | `session.started`, `session.ended` | Прежние payload; локальный вход/выход в Overlay, видимость остальных слоёв задаёт host | Гость в Chrome; реальный вход и UE не проверены |

Прежние кнопки камеры/погоды сохраняют свои события. Новый состав страниц
не означает, что нативная камера уже получает ввод или команды. Отключённые
машиноместа/кладовые списка остаются отключёнными; серверная запись избранного
и 3D-переходы не объявлены подключёнными. Архив и WBP этим шагом не изменялись.

## 22.10.2026 — List/Details, синхронизация и видимость

| Элемент / действие | Событие / API | Параметры и локальное действие | Unreal |
|---|---|---|---|
| Фильтры → «Списком» | scene.apartments.mode + ui.apartments.state | mode=list; общий снимок {panel,apartments,materials}; List открыт, если detailsOpen=false | Схема Relay/resize подготовлена, Play не проверен |
| Карточка списка → выбор | scene.apartments.select + ui.apartments.state | {id,sceneObjectKey}; загрузка детали ID через IdelData, selectedId в snapshot | Правую компактную карточку показывает relay, UE не проверен |
| «Подробнее» | ui.apartment.details + ui.apartments.state | {id}; detailsOpen=true; отдельный Details, List скрыт | Отдельный прямой SetVisibility по этому событию не нужен |
| «Закрыть» Details | ui.apartment.details.close + ui.apartments.state | {id}; detailsOpen=false; возвращается список при mode=list | Relay + resize, UE не проверен |
| Крестик списка | scene.apartments.mode + ui.apartments.state | mode=facade; не выход из сессии | Relay + resize, UE не проверен |
| Сердце списка/карточки | ui.apartments.state | Локальное избранное без токена; материалы и состояние сердца между view | Полный relay + отдельная передача materials Saved/Toolbar на листе 11; серверная запись отдельно |
| Пагинация | Внешнего события нет | Локальная страница по 10 квартир | Не требует Blueprint |
| Видимость List/Details | ui.panel.resize | {panel,width,height,visible}; List 1223×1000, Details текущий viewport / CSS scale; visible=false при скрытии | Существующий HandlePanelResize/ApplyPanelResize, новый Browser в B |
| Приём snapshot | IdelWidget.applyApartmentState(packet) | Пропускает свой panel; чужой применяет молча, без ui.apartments.state/scene query эха | Вызывать на четырёх квартирных Browser из RelayApartmentState |
| Начало работы view | URL defer=1 + IdelWidget.setState | Без запросов до явной активации; инициализация silent | Open расширяется вызовами инициализации |

Источник данных — прежний BrowserSession / data.request / data.response. Каждую часть response получают также List/Details. Кнопки 3D-тур/вид из окна продолжают отправлять scene.apartment.tour/window, но реальная камера/панорамы не подключены этим выпуском. Статусы продано/забронировано только отображаются; вкладки машиномест/кладовых в списке остаются отключёнными. Выход из сессии — существующий BrowserExit / ui.session.end.

Полная воспроизводимая инструкция: [APARTMENT_VIEWS.md](APARTMENT_VIEWS.md). Vue/Chrome подтверждены тестами; Blueprint/Play нового комплекта не подтверждены. Старые статусы ниже относятся к более ранним шагам.

## 22.10.2026 — открытие по Toolbar подтверждено Compile/Save; данные квартир — следующий шаг

Пользователь подтвердил подключение ui.apartments → OpenApartmentPanels, зелёный Compile и Save; Play не подтверждён.

Схемы подключения данных: output/panel-resize-graph/24-apartment-data-request.png и 25-apartment-data-response.png. Контракт сверён с src/api/browserDataRuntime.js и DATA_CACHE.md; runtime не менялся. Для каждого существующего OnConsoleMessage BrowserApartmentLeft/Right: поставить перед прежней resize-цепью Branch. Event.Exec → Branch.Exec; Contains Search In=Message того же события, Substring=`"method":"data.request"`, Use Case=true → Branch.Condition. False → прежний первый Exec resize-цепи. True → Execute Javascript(Target=BrowserSession). Script Text=Append A=`window.IdelData.handleRequest((`, B=Replace(Message, From=`IDEL:`, To=пусто), C=`).params);`. Все строки содержат точную пунктуацию; исходный JSON не пересобирать вручную.

В существующей ветке data.response BrowserSession сохранить все прежние пересылки (Toolbar/Navigation/другие). После последнего Execute этой ветки добавить Execute Javascript(Target=BrowserApartmentLeft) → Execute Javascript(Target=BrowserApartmentRight). Script Text обоих=Append A=`window.IdelData.receive((`, B=Replace(Message именно BrowserSession, From=`IDEL:`, To=пусто), C=`).params);`. Можно использовать существующий Append с идентичной receive-обёрткой. Ветка распознаёт полный quoted method data.response. Сохранить session.started/ended. BrowserSession остаётся живым после Collapsed; URL не перезагружать. Передавать каждую часть ответа полностью. Чужие requestId получатели игнорируют.

Проверка следующего шага: Compile/Save → Play → вход → «Выбор квартир» → загрузка фильтров/каталога без тайм-аута ответа BrowserSession. Если пустой каталог или ошибка API, не считать обмен успешным без ответа/лога. Получение и показ правой карточки потребует также пересылки ui.apartments.state; она этим шагом не реализуется. Новые провода данных и Play пока не подтверждены. Локальные npm-тесты не запускались: изменения только в схемах и документации.

## 22.10.2026 — актуальный статус квартирных панелей

Пользователь подтвердил Compile/Save двух вызовов ConfigureApartmentBrowser в OpenApartmentPanels. Следующее подключение ui.apartments от BrowserToolbar → OpenApartmentPanels пока только показано схемой 23-toolbar-open-apartments.png; инструкция в начале PANELS.md. Play и данные не подтверждены. Эта запись уточняет устаревшие статусы ниже.

## План подключения открытия квартир — 22.10.2026

OnConsoleMessage двух новых Browser → Replace → HandlePanelResize:
Compile/Save подтверждены пользователем; Play не подтверждён.
Для существующего ui.apartments от Toolbar подготовлена цепочка
OpenApartmentPanels → ConfigureApartmentBrowser: она ещё НЕ применена в Unreal.
Параметры события не менялись. JS constraints/open/replay/close проверен в Chrome
на fixtures, не в UMG. [Схемы и полный код](PANELS.md#открытие-двух-панелей-и-доступная-высота--22102026).

# Дополнение: объединённые панели — 21.10.2026

- `apartmentLeft`: прежние фильтры/режим/этаж, без новых действий камеры.
- `apartmentRight`: карточка и уведомления материалов в порядке появления.
  Закрытие уведомления — локальное действие, без удаления материала и события.
- `ui.panel.resize {panel,width,height,contentHeight,scale,visible,pixelWidth,pixelHeight}`:
  сообщает логический размер контента/ограниченную высоту и CSS-размер viewport.
  Только две объединённые панели; повтор одинакового размера подавляется.
  Vue/Chrome проверены, обработчик UMG пока не подключён.
- `ui.apartments.state {panel,apartments,materials}` сохраняется для синхронизации
  между Browser; входящий setState silent, resize при этом допустим и нужен.
- `apartmentExit` удалён. Существующий `panel=exit` и `ui.session.end {}` сохранены.
- JS: `IdelPanel.getSize()`, `IdelPanel.setConstraints({scale,maxHeight})`.
  Полные единицы/формулы/ожидаемая цепочка: [PANELS.md](PANELS.md#объединённые-квартирные-панели-и-высота-контента--21102026).

# Реестр событий виджетов «Идель»

21.10: восемь отдельных квартирных panel-режимов реализованы в Vue:
apartmentFilters/Sections/Status/Exit/Card/List/Details/Floors (полные имена
с префиксом apartment). Новое событие `ui.apartments.state`:
`{panel,apartments:{mode,floorView,filters,selectedId,detailsOpen,revision},materials:{favorites,screenshots}}`.
Источник — локальное изменение квартирного состояния/материалов. В Unreal
нужно пересылать другим Browser через IdelWidget.setState; silent-применение
не порождает эхо. Инициализация также silent. Легенда Status только читает
Забронировано/Продано и не меняет статусы. Существующие события фильтров,
выбора, режима, тура, окна, подробностей и закрытия сохранены. Передача состояния
и вызовы API проверены в Chrome тестом; Blueprint-маршрутизация новых панелей
ещё не подключена. [URL, размеры и API](PANELS.md#отдельные-квартирные-панели--21102026).

21.10: `scene.requestPresentationCamera`, `params.cameraCoordinates` →
`wbp-idelpreview.HandlePresentationCameraCommand` → общий поиск загруженных
акторов Actor и всех компонентов BPC_EnvViewpoint → сравнение Point ID (Name)
со String To Name(PresentationCameraId) → BP_OrbitCameraPawn.Move to Viewpoint.
Пользователь подтвердил работу переключения по секциям после ручной сборки.
Прежние ENV-точки и packaged build отдельно не подтверждены.
[Пины и подтверждение](PANELS.md#общий-поиск-точек-обзора--схема-21102026).

20.10.2026: единый масштаб не добавляет внешних команд. Кнопки, их method/params
и локальные действия сохранены; drag и анимация снимка учитывают новый масштаб.
`window.IdelLayout.getState()` — новый read-only JS API диагностики:
`{version:1,panel,mode,scale,width,height,logicalWidth,logicalHeight}`.
width/height — фактический viewport этого Browser в CSS px; logicalWidth/Height —
его логическая область, scale — коэффициент её отображения. Это **не** размер
всей сцены для компактной панели и не devicePixelRatio. Вызов не отправляет
IDEL:-событий и не меняет состояние. UMG нужно настроить по новому разделу
[PANELS.md](PANELS.md#единый-масштаб-панелей--20102026). Chrome проверен;
Unreal Play/packaged build новой геометрии не проверены.

19.10.2026: колесо/тачпад и перетаскивание в ряду секций/объектов ProjectPanel
выполняют только локальную горизонтальную прокрутку. Нового внешнего события нет;
клик после drag подавляется, поэтому камера/описание не запрашиваются от прокрутки.
Обычный клик/Enter сохраняют существующие события выбора и формат параметров.
Полосы прокрутки скрыты общим CSS без изменения протокола Unreal. Проверено
в Chrome; новая прокрутка в Play/packaged build ещё не подтверждена.

17.10.2026, Play на Main_WP, скриншот 21:14 Windows: для Секции 1 подтверждён
приём `scene.requestPresentationCamera` в ветке перед обработчиком:
`{chapter:'project',scope:'object',id:1741,target:'section-1',cameraCoordinates:'222',sceneObjectKey:null}`.
Вывод временного Print подтверждает получение события, но не движение камеры.
Переход пока не работает по сообщению пользователя; наличие точки 222 на Main_WP
ещё проверяется (ранее точка осмотрена на L_Layout_Test).

17.10.2026, скриншот 21:05 Windows: в нашем wbp-idelpreview собрана ветка
Contains `"method":"scene.requestPresentationCamera"` → Branch True →
HandlePresentationCameraCommand(JsonString=Message после Replace IDEL: на пусто).
Функция разбирает params.cameraCoordinates, ищет PointID у BPC_EnvViewpoint
акторов BP_EnvViewpoint и вызывает BP_OrbitCameraPawn.MoveToViewpoint, затем Break.
Это подключение по графу редактора; Compile/Save новой ветки, приём события
и движение камеры в Play/packaged build ещё не подтверждены. Полные пины и
этапы подтверждения — в начале PANELS.md. Прежнее «ветка не подключена» ниже
описывает состояние до этой сборки; рабочей интеграцией пока не считать.

Актуально 16.10.2026: при смене главы ui.presentation.state передаёт projectTarget=null и null для всех chapterTargets; ui.presentation.description передаёт visible=false, description=[], target=null. Начальный выбор пуст. Ранее описанное восстановление текста/точки при возврате отменено новым требованием пользователя. Явный клик или selectObject по-прежнему выбирает объект. setState принимает null без отправки обратных событий; прежний Blueprint передачи params сохраняется.

16.10.2026: список объектов глав больше не подменяется локальными кнопками до API/при ошибке. «Повторить» в строке ошибки выполняет локальный повтор загрузки через текущий gateway, нового внешнего события кнопка не отправляет. Формат ui.presentation.description и Blueprint не изменены.

16.10.2026: BrowserNavigation теперь повторяет ui.presentation.description при возврате в главу после загрузки её контента: title/description/visible относятся к сохранённому выбранному объекту. При пустом тексте visible=false. Формат и Blueprint прежние. Показ и смена текста BrowserDescription подтверждены записью пользователя в Play; исправление возврата пока требует повторной проверки. Полная рабочая цепочка в начале PANELS.md.

## Общие данные и описание — 16.10.2026

| Источник | Событие | Параметры | Действие / Unreal |
|---|---|---|---|
| Панель-потребитель | data.request | requestId, path | Переслать params в BrowserSession IdelData.handleRequest; Blueprint ещё не проверен |
| BrowserSession | data.response | requestId, index, total, chunk | Каждую часть передать IdelData.receive всех потребителей |
| BrowserSession | data.cache.status | started, running, tasks | Публичный прогресс очереди; локальный индикатор |
| BrowserNavigation | ui.presentation.description | title, description[], room, visible, view, target | setState BrowserDescription и UMG Visible/Collapsed |

IdelWidget.selectObject({chapter,target}) или {chapter,id} выбирает существующую точку без повторного движения камеры. Описание самостоятельно API не вызывает. Выход не сбрасывает общий кэш. Протокол, полные JS-обёртки и статусы: [DATA_CACHE.md](DATA_CACHE.md).

## Отдельные объекты презентации — Vue, 15.10.2026

Navigation дополнительно отправляет `scene.requestPresentationCamera` только
при непустом cameraCoordinates в API: `{chapter,scope,id,target,cameraCoordinates,
sceneObjectKey}`. scope=chapter берёт общую камеру раздела из UF_MAIN_CAMERA,
scope=object — камеру выбранного элемента из CAMERA_COORDINATES. id здесь ID
соответствующей записи API, target=null для главы или ключ точки для элемента.
Строка камеры передаётся без преобразования. Подключать к уже существующему
действию дизайнерской точки; в Unreal эта новая ветка пока не подключена.

`panel=navigation` и `panel=description` реализованы; инструкция — начало PANELS.md.
Дополнительное событие `ui.presentation.state` с params
`{view,categories,projectTarget,chapterTargets}` отправляет Navigation после
пользовательского выбора главы/объекта/категории, Toolbar после ui.info/scene.home.
Unreal должен передать params через IdelWidget.setState в Toolbar, Navigation
и Description и переключить видимость по view. setState работает без эха.
Это реализованное исходящее событие, приём в Unreal ещё не подключён.
Прежние ui.selectChapter, scene.selectProjectTarget, scene.selectChapterTarget,
scene.setInfrastructure и scene.requestInteriorView сохранены. У кнопки повтора
описания внешнего события нет: она повторяет GET API в своём Browser.

15.10.2026, подтверждено пользователем в Play: `ui.session.end` из BrowserExit
→ `IdelSession.reset({save:false})` в BrowserSession → `session.ended`
→ переключение панелей, CleanupSessionScreenshots, resetMaterials в Toolbar
и Saved. Оба PNG текущей сессии удалены, в том числе после удаления карточки
из Vue; после нового входа Saved пуст. Прежние статусы «выход/удаление PNG
не подключены» ниже относятся к предыдущим этапам. Воспроизводимые узлы,
пины и сценарий — раздел «Очистка снимков при выходе» в начале PANELS.md.
Ошибки удаления, сохранение избранного при выходе и packaged build не проверены.

## Открытие навигации — 28.10.2026

`BrowserNavigation`: новый JS-вызов `window.IdelWidget.openNavigation()` выбирает `location` и при наличии координат в ответе `presentation/chapters` отправляет существующее `scene.requestPresentationCamera` с `scope=chapter`, `chapter=location`, `id`, `target=null`, `cameraCoordinates`, `sceneObjectKey=null`. Также используются существующие `ui.selectChapter`, `ui.presentation.state` и `ui.presentation.description`. Проверено в Chrome с фиктивным API; Blueprint-вызов и Play не подтверждены. Внешнее событие для закрытия не добавлено.

## Отдельная кнопка выхода panel=exit — 15.10.2026

| Элемент | Событие | Параметры | Локальное действие | Unreal |
| --- | --- | --- | --- | --- |
| Красная иконка выхода по Figma 364:62688, BrowserExit | `ui.session.end` | `{}` | Только запрос; данные и файлы не очищает | Принимать в On Console Message (BrowserExit), направить владельцу BrowserSession. Пока не подключено в Play |

Кнопка располагается отдельным Browser справа внизу по выбору пользователя.
В Saved текстовой кнопки нет (предыдущая правка отменена). Существующий full
диалог выхода и session.ended не изменены. URL/UMG — начало PANELS.md.

15.10.2026: пользователь подтвердил в Play `ui.saved.removeScreenshot {id}` →
вызов `IdelApartments.removeScreenshot(id)` в BrowserToolbar → повторная
передача `IDEL_MATERIALS:` в BrowserSaved. После повторного открытия карточка
не возвращается. PNG остаётся на диске, путь — в SessionScreenshotPaths.
Выход в отдельных панелях ещё не реализован: кнопка выхода есть только в full,
а session.ended отправляет экземпляр с установленной сессией, не любой Browser.

15.10.2026: в Play по скриншоту пользователя подтверждена передача снимков
BrowserToolbar → BrowserSaved при `ui.favorites`: исходный Browser отправляет
`console.log("IDEL_MATERIALS:"+JSON.stringify(IdelApartments.getMaterials()))`,
Unreal удаляет ровно префикс `IDEL_MATERIALS:` и вызывает в BrowserSaved
`window.IdelApartments.setMaterials(<JSON-объект>);`. Это отдельный служебный
ответ, не событие `IDEL:` с полем method. Подтверждена карточка одного PNG;
удаление `ui.saved.removeScreenshot`, очистка файлов и packaged build ещё не
подтверждены. Воспроизводимая схема — первый раздел PANELS.md про снимки.

Сверено с исходниками 27.09.2026. Реестр пополняется при добавлении экранов и кнопок.
Здесь описано фактическое поведение Vue. Отправка команды не означает, что её
обработчик уже подключён в Unreal. Выполнение перечисленных команд в Unreal
пока не подтверждено.

## Формат передачи Vue → Unreal

21.10.2026: карточки «Сохранённого» показывают `item.image` у машино-мест и
кладовых; у квартир остаётся `apartment.planImage`. Это изменение источника
изображения, без новых кнопок, событий или параметров Unreal. Подтверждено
в Chrome с живым API для машино-места; в Unreal ещё не проверено.

`src/bridge.js` формирует сообщение:

```json
{"id":"idel_2","method":"scene.setWeather","params":{"weather":"rain"}}
```

- `method` — имя команды, по которому Unreal выбирает действие.
- `params` — параметры команды; для кнопок без параметров передаётся `{}`.
- `id` — счётчик внутри одного экземпляра страницы. Между Web Browser и после
  перезагрузки значения могут повторяться: это не глобальный идентификатор.
- В консоль отправляется `IDEL:` + JSON сообщения.
- В браузере одновременно отправляется `window`-событие `idel-command`;
  `event.detail` содержит то же сообщение. Это второй канал того же действия.
- Строки `IDEL:DEBUG ...` — диагностические сообщения, не JSON-команды.

Таблицы ниже указывают имена `method`. Локальные Vue-события отдельно перечислены
в конце файла: они не отправляются в Unreal автоматически.

## 1. Загрузка и вход в сессию — экраны 01–03

| Источник | Команда | Параметры | Что реализовано |
| --- | --- | --- | --- |
| Загрузка любого экземпляра виджета | `ui.ready` | `{version: 1, panel}` | Отправляется после установки публичного JS API. `panel`: `full`, `session`, `environment`, `toolbar`, `compass`, `saved`, `gallery`. |
| «Войти», существующий клиент | `session.started` | `{mode:"manager", mock:false, manager:{id,name}, client:{id}}` | `POST /api/session` находит клиента по телефону, создаёт сессию с его сохранённым менеджером. |
| «Войти», новый клиент | нет до завершения регистрации | — | Первый запрос открывает второй шаг. `GET /api/managers` загружает список. `POST /api/session/register` сохраняет ФИО и менеджера в клиенте, затем отправляется `session.started` с параметрами выше. |
| «Гостевой вход» | `session.started` | `{mode:"guest", mock:false, manager:null, client:null}` | Создаётся серверная гостевая сессия. |
| Явное превью `IdelConfig.realSession:false` | `session.started` | `{mode, mock:true, manager, client}` | Те же шаги с локальными данными; ID имеют префикс `mock-`, серверного токена нет. |
| «Сохранить избранное и выйти» / «Выйти без сохранения» / `IdelSession.reset()` | `session.ended` | `{savedLocally:boolean,archiveId:string|null}` | При успешном выходе очищает состояние Vue. `archiveId` — только ID архива избранного в IndexedDB этого устройства. Если запись не удалась, выхода и события нет. Unreal должен удалить PNG завершённой сессии. |

Неверный телефон, неполные данные регистрации или ошибка API не отправляют
`session.started`. Телефон, ФИО клиента и Bearer token не входят в события или
публичное состояние `IdelSession`; клиент передаётся только как `{id}`.
В текущем `index.html` включён реальный API по HTTP с явным `allowHttpSession:true`.
«Назад», очистка поля, выбор менеджера, клавиатура и галочка согласия работают
локально и не отправляют отдельные команды Unreal. В `panel=session` Vue скрывает своё содержимое;
сворачивание самого Web Browser выполняется отдельно в Unreal.

Дополнительно при входе отправляется браузерное `window`-событие `idel-session`:
его `detail` содержит объект сессии без оболочки `{id, method, params}`.
Это уведомление о том же входе, а не ещё одна сессия.

## 2. Окружение — общая верхняя панель

Источник: `src/components/PresentationPanel.vue`.

| Элемент | Команда | Параметры | Что реализовано во Vue |
| --- | --- | --- | --- |
| Ползунок времени `#time` | YesConnector `time` | `{cmd:"time",hour:minutes/60}` | При каждом `input` во время перемещения и с клавиатуры. `minutes`: 0–1439; `hour` — дробные часы. Без моста команда только выводится в консоль. Unreal Play не проверен. |
| «Весна / Лето» | `scene.setSeason` | `{season: "summer"}` | Переключает выбранный сезон. |
| «Осень» | `scene.setSeason` | `{season: "autumn"}` | Переключает выбранный сезон. |
| «Зима» | `scene.setSeason` | `{season: "winter"}` | Переключает выбранный сезон. |
| «Ясно» | `scene.setWeather` | `{weather: "clear"}` | Переключает выбранную погоду. |
| «Переменная облачность» | `scene.setWeather` | `{weather: "partlyCloudy"}` | Переключает выбранную погоду. |
| «Пасмурно» | `scene.setWeather` | `{weather: "overcast"}` | Переключает выбранную погоду. |
| «Дождь» | `scene.setWeather` | `{weather: "rain"}` | Переключает выбранную погоду. |

Настоящее освещение, погоду и сезон сцены должен менять Unreal.

## 3. Камера и нижняя панель действий — экраны 04–05

Источник: `src/components/PresentationPanel.vue`. У кнопок есть
`data-action`, совпадающий с именем команды.

| Кнопка | Команда | Параметры | Что реализовано во Vue |
| --- | --- | --- | --- |
| Домик — «Домой» | `scene.home` | `{}` | Возвращает `view` в `home`, закрывает любой раздел презентации. Возврат камеры должен выполнять Unreal. |
| Компас — «На север» | `scene.resetNorth` | `{}` | Только отправка команды; поворот камеры не реализован во Vue. |
| Камера — «Снимок экрана» | `scene.screenshot` | `{captureId,propertyId}`; `propertyId:null` вне выбранной квартиры | В Play кнопка вызывает `Shot` и сохраняет PNG игрового кадра без интерфейса. Возврат URL через `setScreenshot` и добавление в историю Unreal ещё не подключены. |
| Значок `i` — «О проекте» | `ui.info` | `{}` | Из `home` открывает `location`; из любого открытого раздела возвращает в `home`. |
| Перечёркнутый глаз — скрыть/показать UI | `ui.toggleVisibility` | `{visible: boolean}` | Переключает `hidden`; `visible = !hidden`. Прячет панели текущего экземпляра, оставляет кнопку возврата. |
| «Галерея» | `ui.gallery` только в `panel=toolbar` | `{}` | В полном Browser открывает локальный экран из 25 изображений макета. В изолированном toolbar Unreal должен показать BrowserGallery. |
| «Выбор квартир» | `ui.apartments` | `{mode,filters}` | Открывает экран 11; активна только в режиме квартир. Подробности — §9. |
| Сердце — «Избранное» | `ui.favorites` только в `panel=toolbar` | `{}` | В полном Browser открывает локальный экран «Сохранённое». В изолированном toolbar Unreal должен показать BrowserSaved. |
| Выход из сессии | нет события до подтверждения | — | Открывает диалог; успешный выход отправляет `session.ended` (см. §1). |

У `ui.info` сейчас нет параметра с целевым экраном: переключение выполняется
локально. Для синхронизации отдельных браузеров потребуется явно передавать
состояние через `setState`; нельзя считать это событие готовым маршрутизатором.

## 4. Локация — фильтры инфраструктуры, экран 05

Источники: `LocationPanel.vue` → `PresentationPanel.vue`;
категории определены в `src/data/location.js`.

Все девять кнопок отправляют **одну команду `scene.setInfrastructure`**.
Отличается список включённых категорий в `params.categories`:

| Кнопка | ID категории / значение `data-category` |
| --- | --- |
| Детские сады | `nursery` |
| ПВЗ | `pickup` |
| Кафе | `cafe` |
| Спорт | `sport` |
| Банки | `bank` |
| Школы | `school` |
| Здоровье | `health` |
| Магазины | `shop` |
| Остановки | `bus` |

Например, если включены только школы и кафе:

```json
{"id":"idel_12","method":"scene.setInfrastructure","params":{"categories":["school","cafe"]}}
```

Команда передаёт **весь актуальный набор**, а не только нажатую категорию.
Пустой массив означает «выключены все категории». Порядок ID не должен влиять
на результат. Изначально и после сброса сессии включены все девять категорий.

Vue меняет состояние кнопок и отправляет команду. **Точки, координаты и привязка
к объектам принадлежат Unreal**. Unreal должен сопоставить ID с группами точек
и изменить их видимость. Во Vue нет точек и нет команды выбора отдельной точки.

## 5. Общая нижняя навигация по разделам — экраны 05–10

Источник: `src/components/PresentationNavigation.vue` → `PresentationPanel.vue`.

| Раздел | ID раздела | Событие по нажатию | Текущий статус |
| --- | --- | --- | --- |
| Локация | `location` | `ui.selectChapter`, `{chapter: "location"}` | Открывает экран 05, скрывает описание секции. |
| О проекте | `project` | `ui.selectChapter`, `{chapter: "project"}` | Открывает экран 06, показывает кнопки объектов и описание выбранного объекта. |
| Архитектура | `architecture` | `ui.selectChapter`, `{chapter: "architecture"}` | Открывает экран 07, кнопки объектов и описание. |
| Внешний пояс | `park` | `ui.selectChapter`, `{chapter: "park"}` | Открывает экран 08, кнопки объектов и описание. |
| Внутренний двор | `courtyard` | `ui.selectChapter`, `{chapter: "courtyard"}` | Открывает экран 09, кнопки объектов и описание. |
| МОПы | `entrance` | `ui.selectChapter`, `{chapter: "entrance"}` | Открывает экран 10, кнопки объектов и описание. |

«О проекте» в этой навигации и значок `i` на панели действий — разные кнопки.
Команду `ui.info` отправляет только значок `i`. Нажатие на уже открытый раздел
не отправляет повторную команду. При переходах выбранный объект проекта сохраняется.
Выбор объекта каждого из четырёх новых разделов также сохраняется независимо.

## 6. О проекте — выбор секции или объекта, экран 06

Источник: `ProjectPanel.vue` → `PresentationPanel.vue`.
Все кнопки отправляют `scene.selectProjectTarget`, `{target: string}`:

| Кнопка | Значение `target` / `data-project-target` |
| --- | --- |
| Секция 1 | `section-1` |
| Секция 2 | `section-2` |
| Секция 3 | `section-3` |
| Секция 4 | `section-4` |
| Секция 5 | `section-5` |
| Секция 6 | `section-6` |
| Секция 7 | `section-7` |
| Секция 8 | `section-8` |
| Деловой центр | `business-center` |
| Паркинг | `parking` |
| Кладовые | `storage` |

Vue переключает активную кнопку и название/абзацы под погодой. По умолчанию
выбрана `section-4`, как в макете. Повторный выбор того же объекта не отправляет
команду. Открытие раздела само по себе не отправляет `scene.selectProjectTarget`;
текущий выбор доступен через `getState().projectTarget`.

Секции загружаются из `GET /api/sections`, остальные объекты — из
`GET /api/presentation/objects?chapter=project`. `target` — стабильный ключ
кнопки из API; реальный числовой ID хранится отдельно и не подставляется вместо
`target` в событие. Описания пока пустые: Vue показывает сообщение без мок-текста.
Метки и подсветку здания создаёт Unreal; их приём ещё не проверен.

## 6.1. Архитектура, внешний пояс, двор и МОПы — экраны 07–10

Общий компонент `ProjectPanel.vue`; данные объектов приходят из
`GET /api/presentation/objects?chapter=<chapter>`. `src/data/chapters.js`
хранит только начальный выбор и подписи до ответа API.
Каждая кнопка объекта отправляет `scene.selectChapterTarget`, `{chapter, target}`.
Vue выделяет кнопку и обновляет заголовок/описание из API. Повторный выбор не отправляет
команду. Переход в раздел отправляет только `ui.selectChapter`, без автоматической
команды выбора объекта: Unreal должен брать сохранённый выбор из общего состояния.

| Группа / chapter | Кнопка → target | Начальный выбор |
| --- | --- | --- |
| Архитектура / `architecture` | Арки → `arches`; Колонны → `columns`; Пелястры → `pilasters`; Балконы → `balconies` | `pilasters` |
| Внешний пояс / `park` | Площадь → `square`; Братва → `bratva`; Лавочки → `benches`; Амфитеатр → `amphitheater`; Люстра → `chandelier`; Ресторан → `restaurant`; Парк → `park`; Деловой центр → `business-center` | `bratva` |
| Внутренний двор / `courtyard` | Тихий отдых → `quiet-rest`; Артобъект Рыбы → `fish-art`; Клумба → `flowerbed`; Уличная гостиная → `outdoor-lounge` | `fish-art` |
| МОПы / `entrance` | Гранд-Лобби → `grand-lobby`; Детская игровая → `playroom`; Спортзал → `gym` | `playroom` |

В МОПах общий вертикальный селектор **«Вид»** отправляет
`scene.requestInteriorView`, `{target, viewIndex}` с выбранным помещением и видом
1–3. Это запрос ракурса в Unreal; браузер сам камеру не меняет. Повторный выбор
того же вида отправляет команду снова. Обработчик в Unreal ещё не подключён.
Подписи помещений теперь приходят из `roomLabel` API; пустое значение не показывается.

Обратное состояние хранится в `chapterTargets`, например:

```js
window.IdelWidget.setState({
  view: 'courtyard',
  chapterTargets: {courtyard: 'flowerbed'}
});
```

Обновление частичное: остальные разделы сохраняют свой выбор. Несуществующие
ключи и объекты другого раздела игнорируются. `getState()` возвращает копию
словаря; её изменение не меняет UI. `setState` не отправляет команды в ответ.
При сбросе сессии восстанавливаются начальные значения из таблицы.
Это ключи UI, а не реальные ID backend или имена Actor. Связывать нужно пару
`chapter + target`, поскольку названия объектов могут повторяться между разделами.

## 7. Локальные события и действия Vue

Эти события связывают компоненты внутри страницы; Unreal на них не подписывается.

| Элемент / компонент | Vue-событие или обработчик | Результат |
| --- | --- | --- |
| Стартовый экран / «Начать» (`WelcomeScreen`) | `start` | `App.vue` открывает форму сессии. Внешней команды нет. |
| Крестик формы (`SessionForm`) | `close` | Возврат к стартовому экрану и сброс локальной сессии. Внешней команды нет. |
| Успешный вход менеджером/гостем (`SessionForm`) | `enter`, объект сессии | `App.vue` затем отправляет `session.started` и `idel-session`. |
| Очистить телефон | `clear()` | Очищает поле; внешней команды нет. |
| Открыть список менеджеров | Переключение `listOpen` | Показывает/скрывает список; внешней команды нет. |
| Выбрать менеджера | `choose(index)` | Сохраняет выбор локально; внешней команды нет. |
| Символ, пробел, Backspace (`VirtualKeyboard`) | `key`, строка символа / `" "` / `"backspace"` | Форма редактирует поле телефона; внешней команды нет. |
| RU/EN, Shift | `press(key)` | Меняет раскладку или регистр внутри клавиатуры, без события `key`. |
| Категория инфраструктуры (`LocationPanel`) | `toggle-category`, ID категории | Родитель обновляет набор и отправляет `scene.setInfrastructure`. |
| Нижняя навигация (`PresentationNavigation`) | `select-chapter`, ID раздела | Родитель меняет экран и отправляет `ui.selectChapter`. |
| Объект нового раздела (`ProjectPanel`) | `select-target`, ключ объекта | Родитель обновляет описание и отправляет `scene.selectChapterTarget` с разделом и объектом. |
| Секция / объект (`ProjectPanel`, chapter=project) | `select-target`, ключ объекта | Родитель обновляет описание и отправляет `scene.selectProjectTarget`. |

## 8. Обратная синхронизация Unreal → Vue

Это вызовы JS API, а не события кнопок:

| Вызов | Назначение |
| --- | --- |
| `window.IdelWidget.getState()` | Возвращает `minutes`, `season`, `weather`, `hidden`, `view`, `categories`, `projectTarget`, `chapterTargets`. |
| `window.IdelWidget.setState({...})` | Частично обновляет эти поля без повторной отправки команд. `view`: `home`, `location`, `project`, `architecture`, `park`, `courtyard`, `entrance`, `apartments`, `saved`, `gallery`; неизвестные `view/projectTarget` игнорируются, неизвестные категории отбрасываются. |
| `window.IdelSession.getState()` | Возвращает локальную сессию либо `null`. |
| `window.IdelSession.reset()` | Сбрасывает сессию, показывает стартовый экран в полном/сессионном режиме, возвращает `view: home`, `hidden: false`, `projectTarget: section-4` все категории и начальные `chapterTargets`. Не отправляет событие выхода. |

У каждого Web Browser своё состояние. Передача между панелями не автоматическая.
Экраны 05–13 пока отображаются только без `panel`; схему их подключения к отдельным
браузерам в Unreal ещё предстоит реализовать. Базовая схема: [PANELS.md](PANELS.md).

## Как пополнять реестр

При добавлении/изменении кнопки обновлять соответствующую группу в этом файле:
название элемента → точное имя команды → параметры и допустимые значения →
локальное действие → статус обработки в Unreal. Для новой группы добавлять раздел.
Если события нет или кнопка отключена, писать это явно. После проверки в Unreal
указывать реальный Blueprint/обработчик и результат проверки, а не только факт отправки.

## 9. Выбор квартир — экраны 11–13

Источник данных — существующий каталог API; начальное состояние: `mode: facade`,
все фильтры пустые, включая особенности, комнаты, секцию. Цены в событиях
передаются в рублях, площадь — м², ID — числовые ID backend. Макетные номера
секций из экрана «О проекте» здесь не используются.

| Источник | Команда | params / результат |
| --- | --- | --- |
| «Выбор квартир», первое открытие | `ui.apartments` | `{mode:"facade", filters}`; в полном Browser открывает фильтры. Изолированный toolbar отправляет только команду, без скрытого API-запроса; Unreal должен показать Browser-владелец квартир. |
| Открытие, изменение фильтров, сброс, повтор загрузки | `scene.apartments.query` | `{mode,filters,selectedId,detailsOpen,revision,context:{}}`; новая версия запроса. Unreal скрывает старую подсветку и готовит камеру. |
| Все страницы API загружены | `scene.apartments.results` | `{revision,items}`; актуальные квартиры. Пустой массив означает отсутствие результатов. |
| Данные получены и Unreal подтвердил готовность | `scene.apartments.highlight` | `{revision,items,selectedId}`; ровно один раз для версии. |
| «Фасад / Этажи / Списком», крестик списка | `scene.apartments.mode` | `{mode:"facade"\|"floors"\|"list"}`. Крестик списка возвращает фасад; этажи и список показывают реальные квартиры в браузере. |
| Выбор секции и этажа в режиме «Этажи» | `scene.apartments.floor` | `{revision,sectionId,floor,items}`; `items` — квартиры выбранного этажа. Отправляется после `scene.apartments.results` или при смене этажа. Unreal переводит камеру и подсветку этажа; Vue показывает вертикальный переключатель. |
| Выбор карточки списка / закрытие карточки / изменение фильтра | `scene.apartments.select` | `{id,sceneObjectKey}`; `null,null` снимает выбор. На фасаде/этажах после загрузки открывается правая карточка; в списке выбранная карточка обводится, правая скрыта. |
| «Подробнее» | `ui.apartment.details` | `{id}`; открывает модальную карточку и повторно получает актуальные данные API. |
| «Закрыть» / Escape в карточке | `ui.apartment.details.close` | `{id}`; возвращает к фасаду/списку. |
| «3D-тур» | `scene.apartment.tour` | `{id,sceneObjectKey}`; действие камеры выполняет Unreal. |
| «Вид из окна», выбор 1–3, стрелки | `scene.apartment.window` | `{id,sceneObjectKey,viewIndex}`; Vue открывает экран 14–15, стартует с вида 2 по макету. Unreal выбирает фактическую панораму/камеру для этого ID и индекса. |
| «Назад» на виде из окна | `scene.apartment.window.close` | `{id}`; Vue возвращает экран квартир, Unreal возвращает камеру. |
| Круговое управление видом | `scene.apartment.window.pan` | `{id,viewIndex,direction:'up'|'right'|'down'|'left'}`; Unreal поворачивает взгляд. Компас вызывает существующий `scene.resetNorth`. |
| Камера в режиме квартир | `scene.screenshot` | `{captureId,propertyId}`; запрос настоящего снимка сцены, `propertyId` может быть null до выбора. |
| Выход из квартир / Домой / другой раздел | `ui.apartments.close` | `{}`; Unreal убирает подсветку и отменяет переход. |

`items` содержит `{id,sceneObjectKey,rooms,status,floor,sectionId}`.
`status`: `available`, `reserved`, `sold`. `sceneObjectKey` приходит из API для квартир; если он null,
нужно явное соответствие ID квартиры и Actor в Unreal. Vue не рисует полигоны
квартир на изображении. Секция, комнаты, особенности, диапазоны и номер
используют одну команду `scene.apartments.query` с полным набором фильтров.

С 21.10.2026 переключение изображений подробной карточки устроено так:

| Элемент | Событие / параметры | Локальное действие и Unreal |
| --- | --- | --- |
| «Планировка» | Нет | `apartment.planImage`; при null — заглушка. |
| «Без мебели» | Нет | `apartment.planImageUnfurnished`; кнопки нет без файла. |
| «План этажа», «План этажа 1/2» | Нет | Соответствующий элемент `apartment.floorPlanImages`. |
| «Дом» | Нет | `image`, полученный из PREVIEW_PICTURE. |
| «Фото N» | Нет | Дополнительные `gallery`, без повторов основных изображений. |
| Стрелки клавиатуры в карточке | Нет | Переключают изображения по кругу; Escape сохраняет прежнее `ui.apartment.details.close {id}`. |

Источник — живой API, 21.10.2026 проверено в Chrome. Новых Blueprint-обработчиков
для этих кнопок не требуется; обновлённый виджет в Unreal пока не проверен.
Избранное квартиры без
настоящего токена хранится локально в текущей сессии; с токеном использует
GET/POST/DELETE API по HTTPS. Команды Unreal у сердечка нет. Закрытие превью
снимка не удаляет его из истории; удаление доступно в «Сохранённом».

На экране 20 список показывает по 10 квартир на странице. Кнопки первой,
предыдущей, номерной, следующей и последней страницы меняют только локальную
страницу уже полученного каталога; отдельного события Unreal и нового GET нет.
При смене фильтров или режима страница сбрасывается на 1. «Подробнее», 3D-тур,
вид из окна и избранное карточки используют события/API выше для её ID.
Точки «Вид 1/2/3» на 3D-фоне выставляет Unreal. В браузерном превью
подложены два изображения Figma; они не считаются видом конкретной квартиры.
«Машино-места» и «Кладовые» пока неактивные подписи: запросы и события для них
не реализованы. Забронированные и проданные квартиры показаны с блокирующей
плашкой. Открытие подробной карточки в списке выполняет `scene.apartments.select`,
затем `ui.apartment.details`; приём этих команд в Unreal ещё не проверен.

### Unreal → Vue: `window.IdelApartments`

| Метод | Назначение |
| --- | --- |
| `sceneReady({revision})` | Подтвердить готовность камеры для версии из `scene.apartments.query`. Можно вызвать до загрузки API. Устаревшая версия отклоняется. |
| `select({id})` или `select({sceneObjectKey})` | Клик по квартире в 3D. Загружает карточку, без ответного события выбора; возвращает Promise<boolean>. Ключ ищется только среди загруженных результатов. `select({id:null})` снимает выбор. |
| `setScreenshot({captureId,url})` | Ответ на снимок: HTTP(S) URL, PNG/JPEG/WebP data URL, либо file URL при локальной загрузке страницы. Другой captureId или сменившаяся квартира отклоняются. |
| `beginCapture({captureId})` | Зарегистрировать запрос снимка из отдельного toolbar в Browser-владельце перед `setScreenshot`. Не отправляет повторную команду Unreal. |
| `setScreenshot({captureId,error:true})` | Сообщить ошибку снимка. Без ответа через 20 секунд показывается ошибка. |
| `setSessionToken(token)` | Установить реальный Bearer token в память этого экземпляра и загрузить избранное. `null` очищает его; токен не включается в getState и события. |
| `setFloor(number)` | Выбрать загруженный этаж текущей секции; возвращает boolean и отправляет `scene.apartments.floor`. |
| `getMaterials()` | Получить объекты избранного и снимки текущей сессии. Не содержит телефона или Bearer token. |
| `resetMaterials()` | Очистить локальные избранное, снимки и токен; вызывается при завершении сессии. |
| `setMaterials({favorites,screenshots})` | Скопировать материалы в отдельный BrowserSaved без исходящего события. Проверяет типы ID и URL. `getMaterials()` владельца служит источником. |
| `toggleFavorite({type,id})`, `removeScreenshot(id)`, `details()` | Методы Browser-владельца для обработки `ui.saved.*` из BrowserSaved; после действия синхронизировать материалы обратно. |

`IdelWidget.getState()` теперь включает `apartments: {mode,filters,selectedId,
detailsOpen,revision,windowViewIndex}`. `setState({view:'apartments',apartments:{windowViewIndex:1|2|3|null}})` возвращает
Promise и обновляет интерфейс без исходящих команд. `revision` задаётся локальным
экземпляром и не восстанавливается. Это механизм синхронизации, не запрос запуска
камеры; при программном открытии Unreal сам управляет сценой. Данные каталога,
снимок и токен в снимок состояния не входят. Вне режима квартир другие команды
работают как раньше. При сбросе сессии каталог закрывается и токен очищается.

Проверка приёма этих команд, подсветки, снимков и камер в Unreal ещё не выполнена.

У диапазонов «Этаж / Площадь / Стоимость» цифры обновляются локально во время
перетаскивания (`input`). Команда `scene.apartments.query` и запрос каталога
отправляются после завершения изменения (`change`). Обе границы используют
полную ширину общей полосы и не пересекаются.

## 10. Этажи, галерея, сохранённое и завершение сессии

28.11.2026 — выбор типа недвижимости: `ui.catalog.type {type:'apartment'|'parking'|'storage',mode:'facade'|'list'}`; состояние для relay также содержит `ui.apartments.state.params.apartments.propertyType`. В квартире фильтры прежние; в паркинге — `size` (S/M/L), `features[]`, площадь и цена; в кладовых — площадь и цена. При выборе парковок и кладовых автоматически открыт `list`; затем доступны переключатели фасада и этажей и поиск по номеру выбранного типа. Квартирные `scene.apartments.query/results/highlight` для этих типов не отправляются. Для Browser-владельца и Browser списка требуется существующий relay состояния; принятие `propertyType`, открытие списка, visibility и Play в Blueprint не подтверждены. XL/E пока недоступны: действующий API их не принимает.

28.11.2026 — вкладки списка «Квартиры», «Машино-места», «Кладовые» переключают `propertyType`, сбрасывают несовместимые фильтры и оставляют `mode:'list'`. При смене отправляются `ui.catalog.type {type,mode:'list'}`, `scene.apartments.mode {mode:'list'}` и снимок `ui.apartments.state` с `apartments.propertyType`. В одном браузере фильтр обновляется локально; для отдельных Browser требуется передать снимок из Browser списка в Browser фильтров через `IdelWidget.applyApartmentState(params)`. Передача проверена между страницами Chrome вручную в тесте, подключение Blueprint и Play не подтверждены.

28.11.2026: кнопки отправки в Telegram и МАКС открывают локальный диалог `ShareQrDialog` с QR-кодами, экспортированными из Figma, и переключением между каналами и E-mail; новых событий Unreal нет. QR — статичные элементы макета: привязка к текущей сессии и отправка материалов ботами не реализованы и не проверены.

28.11.2026: карточка квартиры в «Сохранённом» использует `ApartmentListCard`. Крестик избранного и «Подробнее» сохраняют прежние команды. Кнопки «3D-тур» и «Вид из окна» в отдельном BrowserSaved отправляют `ui.saved.openApartment` с `{id,action:'tour'}` и `{id,action:'window'}` соответственно; обработка параметра `action` в Blueprint не подтверждена и требует подключения. В полном Browser используются существующие действия выбора квартиры, тура и вида. Chrome подтвердил отправку обоих пакетов, Unreal Play не проверен.

28.11.2026: кнопка «Выбор квартир» в пустом «Сохранённом» в BrowserSaved/fourCenter отправляет последовательно `ui.panel.close` с `{panel,view:'saved'}` и `ui.apartments` с `{mode:'facade',filters}`. Для показа фильтра Unreal должен обработать оба существующих события; в полном Browser переход выполняется локально через существующий сценарий квартир. Chrome проверен; маршрутизация в Blueprint и Play не проверены. Отправка по E-mail, Telegram и МАКС по-прежнему не подключена.

| Элемент | Событие для Unreal | Локальное действие |
| --- | --- | --- |
| Секция в режиме «Этажи» | `scene.apartments.query`, затем `results` и `floor` | Обновляет фильтр и выбирает верхний доступный этаж. |
| Стрелки и номер этажа | `scene.apartments.floor` | Меняют `floorView`; счётчик берётся из загруженного каталога. |
| Миниатюра/стрелки галереи | нет | Открывает изображение из `assets/gallery`, переключает 25 макетных кадров. |
| Сердце в карточке/списке | нет | При мок-сессии меняет локальное избранное; при настоящем токене пишет через API. |
| Кнопка камеры | `scene.screenshot` | После успешного `setScreenshot` хранит снимок текущей сессии и запускает анимацию миниатюры к сердцу без числового индикатора. Один `Shot` без ответа в Vue анимацию не запускает. |
| Удалить снимок | нет | Удаляет запись из локальной истории. |
| Плашки «Снимок сохранён» / «Добавлено в избранное» | нет | Появляются после подтверждённого ответа Unreal или успешного изменения избранного, закрываются локально либо исчезают через 6 секунд. |
| «Отправить на почту» / Telegram / MAX | нет | Открывает диалог. «Отправить» отключена, пока нет серверного endpoint и провайдера; запрос не создаётся. |
| «Сохранить избранное и выйти» | `session.ended` после успешной записи | Сохраняет только избранные объекты в IndexedDB этого устройства, очищает текущую сессию. Unreal должен удалить PNG этой сессии. |
| «Выйти без сохранения» | `session.ended` | Очищает текущую сессию без записи. Unreal должен удалить PNG этой сессии. |
| Крестик BrowserSaved/BrowserGallery | `ui.panel.close {panel:'saved'|'gallery'}` | Unreal должен установить Browser Visibility=`Collapsed`; в полном Browser крестик меняет view локально. При повторном открытии Saved вызвать `IdelWidget.setState({view:'saved',hidden:false})`: Vue скрывает содержимое до стабильной разметки, нового внешнего события нет. Исправление первого кадра в Unreal ещё не проверено. |
| «Подробнее» в отдельном BrowserSaved | `ui.saved.openApartment {id}` | Unreal закрывает BrowserSaved, открывает владельца квартир, вызывает `setState({view:'apartments'})`, затем `select({id})` и `details()`. |
| Удалить избранное в отдельном BrowserSaved | `ui.saved.toggleFavorite {type,id}` | Unreal вызывает `IdelApartments.toggleFavorite({type,id})` в Browser-владельце и затем обновляет BrowserSaved через `setMaterials`. |
| Удалить снимок в отдельном BrowserSaved | `ui.saved.removeScreenshot {id}` | Unreal удаляет его у владельца через `IdelApartments.removeScreenshot(id)` и затем обновляет BrowserSaved. |

`IdelSession.listArchives()` возвращает метаданные сохранённых сессий,
`getArchive(id)` — избранные объекты (поле `screenshots` пустое в новых записях), `deleteArchive(id)` удаляет запись. Эти
методы возвращают Promise. Архив локален для профиля браузера, не связан с
телефоном клиента, не синхронизируется с backend и не доставляется в бота.
QR, PDF и отправка не реализованы: нужны API-04 и действующие провайдеры.
В Unreal Play подтверждена только съёмка PNG через `Shot`; возврат снимка в Vue,
анимация, BrowserSaved и удаление PNG на `session.ended` ещё не проверены.

### Секции вместо отдельного корпуса — 13.10.2026

Выбор литера заменён выбором секции. Фильтр `building` удалён; `filters.section`
содержит нативный ID секции из `options.section`. `scene.apartments.floor`
передаёт `{revision,sectionId,floor,items}`. Все квартиры в items содержат
`sectionId`; `buildingId` не отправляется. Старые Blueprint, читающие `buildingId`,
нужно обновить. Команды и выбор секции проверены браузерным тестом;
приём и камера в Unreal пока не проверены.

## 2026-10-27 native apartment selection (proposed)

Button_Apartments (proposed name, WBP_ToolbarButtonText instance): OnClicked -> WBP_Toolbar.OnApartmentsRequested(), no parameters -> parent ExecuteJavascript on BrowserEnvironment -> IdelWidget.setState({view:"apartments",hidden:false,apartments:{mode:"facade",detailsOpen:false}}), then UMG Visible. Native dispatcher is a Blueprint event, not a newly emitted Vue ui.apartments event; setState does not automatically provide the external apartment/data relay. Proposed only, not yet built/tested. Details in NATIVE_TOOLBAR.md. Screenshot flow separately reported working by user in Play.

## 2026-10-27 four-browser apartment transport (proposed)

Existing Vue events data.request(params include requestId) and chunked data.response(params requestId,index,total,chunk) retain their existing schema. Proposed Unreal relay: Environment requests -> Session owner; Session responses -> Environment/Navigation/Saved, via handleMessage(full JSON). No new event introduced. Legacy response fan-out must be replaced, not duplicated. Current status: filters render Loading, successful data transfer not yet confirmed. See PANELS.md for exact wiring.

## 2026-10-27: close/state distinction for native toolbar

Existing closeSaved emits ui.panel.close({panel:fourCenter,view:...}); closeApartments currently emits no ui.panel.close, instead updates apartment state and view. Requested native active-state synchronization is pending. Do not infer apartment activity from BrowserEnvironment UMG visibility. No new Vue event or source change implemented in this step.

## 2026-10-27 correction: apartment close event exists

ui.apartments.close with params={} is emitted by useApartments.close(notify=true) when active was true. close(false), used by programmatic setState to non-apartment view, does not emit it. Proposed native ResetApartmentsButton listener on Environment/Navigation; Active text color itself confirmed working by user, close reset still pending Play. ui.panel.close remains separate for Saved.

## 2026-10-27: active-state closure wiring proposed

Apartment-close native color reset confirmed by user. Saved ui.panel.close -> proposed CloseSavedPanel (collapse Saved + heart SetActive false). Navigation has no dedicated Vue panel-close event in current source: proposed CloseNavigationPanel is invoked by actual native closing paths/toggle/session-ended. Main Saved panel-close is distinct from internal screenshot/share-dialog close. New Saved/Navigation helper integration remains unconfirmed.

## 2026-10-27 native apartment repeat-click toggle proposed

OnApartmentsRequested() keeps no parameters. Parent branches on text Button_Apartments.IsActive: false opens; true invokes Environment.setState({view:home,hidden:false}) then ResetApartmentsButton. This native programmatic close emits no ui.apartments.close; reset is explicit. Weather browser stays visible. No new Vue event/source change. Saved/Navigation close color reset reported working by user. Apartment toggle not yet confirmed.

## 2026-10-27 navigation regression evidence

Description event ui.presentation.description must update BrowserEnvironment JS; shown legacy path disabled JS and applied Visible/Collapsed to parent self. Proposed repair removes that parent-visibility path and enables handleMessage forwarding. Shown close-filter Contains typo ui.apartment.close must be ui.apartments.close. Repair and camera behavior still await runtime verification.

## 2026-10-27: mode routing proposal

No new Vue events. Native OnNavigationRequested/OnFavoritesRequested/OnApartmentsRequested open primary modes; scene.apartments.mode and ui.apartments.state can open list as Apartments child; ui.presentation.description opens Environment child of Navigation. BrowserSaved visibility alone does not identify Saved. Proposed current-mode guards suppress stale view-changing messages while preserving data/material transport. See UI_MODE_ROUTING.md; wiring not yet verified.
## 28.10.2026 — выбор точки сцены и INFO: осмотр

WBP_PointMarker.On Mouse Button Down в показанном графе сбрасывает выделение
маркеров, выделяет self и вызывает BP_OrbitCameraPawn.Move to Viewpoint с
Owner Viewpoint, затем возвращает Handled. Отправки выбора в BrowserNavigation
в этой цепочке нет. Это осмотр Blueprint, не подтверждение Play. Наоборот,
существующий Vue `IdelWidget.selectObject({chapter,target})` или `{chapter,id}`
выбирает объект и отправляет `ui.presentation.state` и
`ui.presentation.description`, без запроса камеры; chapter=location не
поддерживается. Связь Point ID с chapter/target и приём события в Unreal ещё
не подключены и не проверены. Новый bridge event не добавлен. См. PANELS.md.

## 28.10.2026 — данные для теста обратного выбора

API: «Арки» → chapter=architecture, id=1722, target=arches_1722,
cameraCoordinates=IDL_AR_ARCH. Это кандидат на сопоставление с Point ID в
Unreal, но экземпляр с таким ID ещё не осмотрен и обратный маршрут не подключён.
В локальном коде `IdelWidget.selectObject({chapter,id})` доступен для этой
главы; никакое новое событие или подключение в Unreal не создано. См. PANELS.md.

## 28.10.2026 — «Арки»: ключ API совпал с Point ID сцены

В текущем Main_WP PIE у BP_EnvViewpoint_IDL_AR_ARCH компонент Viewpoint содержит
Point ID=IDL_AR_ARCH; Category актора=ViewGroup.Architecture. У объекта API
«Арки» chapter=architecture, id=1722, target=arches_1722,
cameraCoordinates=IDL_AR_ARCH. Сопоставление значений подтверждено; исходящего
события точки для INFO и вызова selectObject по этому ключу пока нет.
Клик/камера/выделение в этой проверке не тестировались. См. PANELS.md.

### 30.10.2026 — локальный API-маршрут «точка сцены → INFO»

Нового bridge-события нет. Для BrowserNavigation Vue публикует
`window.IdelSelectScenePoint({pointId})`. Функция читает список разделов и
объекты из админки, ищет уникальный `cameraCoordinates`, затем вызывает
существующий `IdelWidget.selectObject({chapter,id})`. Выбор не инициирует
повторный запрос камеры. Реализовано в локальной Vue-сборке 30.10.2026; вызов
из Unreal Blueprint и Play ещё не проверены.
Подробности: PANELS.md, «динамический сопоставитель сцены с админкой».

## 28.10.2026 — диагностический ответ для названия точки «Арки»

Предложенный, ещё не подключённый служебный ответ BrowserSession:
`IDEL_POINT_LABEL:` + JSON `{pointId,label}` для единственной записи
cameraCoordinates=IDL_AR_ARCH из IdelData.read architecture. При отсутствии,
повторе или ошибке — отдельный `IDEL_POINT_LABEL_ERROR:`. Это не новое событие
Vue bridge и ещё не принят Blueprint. Кода Vue, текущей сборки, API и реестра
событий не меняли. Приём и вызов WBP_PointMarker.SetLabel — следующий шаг.

### 30.10.2026 — сцена → выбор объекта в INFO: подтверждено в Play

Пользователь сообщил «работает» после проверки клика по сценической точке.
Цепочка `WBP_PointMarker` передаёт фактический Point ID функции
`wbp-idelpreview.SelectScenePointFromAPI`, которая вызывает
`window.IdelSelectScenePoint({pointId})` на BrowserNavigation. Vue находит
уникальное совпадение `cameraCoordinates` в объектах API и выбирает элемент через
`chapter` + API `id`. Подтверждён наблюдаемый Play; число проверенных точек и
разделов пользователь не уточнил. Нет подтверждения для нулевых/дублированных
совпадений и packaged build. Это локальная связка Unreal ↔ Vue/API, нового
bridge event не добавляли.

### 30.10.2026 — `ui.presentation.description` в BrowserSaved

Существующее событие без изменения payload. После динамического
`IdelSelectScenePoint({pointId})` Vue выбирает объект API и отправляет
`ui.presentation.description` с `title`, `description[]`, `room`, `visible`,
`view`, `target`. В новой локальной сборке `fourCenter`/BrowserSaved принимает
описание, отображает карточку над избранным и сохраняет текущий saved view.
Соответствующая кнопка INFO активируется на BrowserNavigation путём выбора
объекта; это сценическое выделение пользователь ранее подтвердил в Play.
Новый relay `On Console Message(BrowserNavigation)` →
`Execute Javascript(Target=BrowserSaved)` и показ карточки после его подключения
нуждаются в Compile/Save/Play. Детали: `PANELS.md`, «описание сцены в
BrowserSaved и активная кнопка INFO».

### 30.10.2026 — IdelSelectScenePoint в локальном режиме

`window.IdelSelectScenePoint({pointId})` доступен в полной странице и панели
навигации. В standalone данные читаются напрямую через API, а в четырёхпанельном
режиме без `data=standalone` — через consumer/BrowserSession. Найденный объект
по-прежнему выбирается через API chapter/id и отправляет существующие
`ui.presentation.state` и `ui.presentation.description` из Navigation.
Локально проверено выделение «Крышные террасы» по IDL_AR_TER; Play после новой
сборки не подтверждён. Подробности: PANELS.md.
После внешнего выбора кнопка Navigation прокручивается в видимую часть строки;
это локальное действие без нового события. Подтверждено в браузере и тесте,
Unreal Play после новой сборки не проверен.

### 30.10.2026 — выбор сценической точки в INFO подтверждён пользователем

После восстановления открывающей кавычки в Append пользователь сообщил, что
клик по точке сцены работает. Существующий `IdelSelectScenePoint({pointId})`
вызывается на BrowserNavigation с динамическим Point ID; API выбирает объект по
`cameraCoordinates`, и соответствующая кнопка INFO активируется. Это сообщение
пользователя о Play, число проверенных точек неизвестно. Показ описания в
BrowserSaved, отдельные Accessed None и packaged build не подтверждены этой
проверкой. См. PANELS.md, раздел «подтверждение после исправления кавычки».
### Динамические названия точек (30.10.2026)

`BrowserSession`: `window.IdelPublishPointLabels()` читает разделы и объекты API
и публикует сообщения `IDEL_POINT_LABEL:` + JSON `{pointId,label}` для
однозначных `cameraCoordinates`. Это отдельный console-префикс, не событие
`IDEL:`. При ошибке публикуется `IDEL_POINT_LABEL_ERROR:`, после успешной
обработки — `IDEL_POINT_LABELS_DONE:` со счётчиками. Существующий Blueprint
принимает имена через `HandlePointLabel`; вызов публикации и все подписи в Play
ещё проверить. `ui.presentation.description` передаётся из BrowserNavigation
в BrowserEnvironment; Blueprint relay и итоговое отображение требуют проверки в Play.

`IDEL_POINT_LABEL:` с 30.10.2026 публикуется автоматически после завершения
стартовой загрузки BrowserSession. Повторный `IdelPublishPointLabels()` нужен
только для маркеров, созданных после начальной отправки. В Unreal не проверено.

### 31.10.2026 — ui.presentation.description подтверждено в Play

Рабочий relay: BrowserNavigation `On Console Message` → проверка
`"method":"ui.presentation.description"` → удаление `IDEL:` →
`window.IdelWidget.handleMessage(<полный JSON>);` на BrowserEnvironment
(`panel=fourLeft`). Пользователь подтвердил, что карточка работает. Постоянный
тестовый `setState({title,description,visible:true})` не является рабочим relay:
он не передаёт динамические параметры и не позволяет скрыть карточку.

### 05.11.2026 — нативный toolbar и session reset подтверждены пользователем

В Unreal Editor/Play подтверждены `INFO → Saved → Apartments → Home`, повторные
клики, кресты, возврат камеры и чистый повторный вход. Home вызывает
`BP_OrbitCameraPawn.Go Home(Instant=false)`. При `session.ended` сбрасываются
`MainUiMode=None`, `CenterUiMode=None` и active-состояния Navigation, Favorites,
Apartments и Home. Compile, два PIE-прогона и Output Log подтверждены без
ошибок. Packaged build не проверен.

## 09.11.2026 — data.response больше не выбирает первую локацию

Загрузка `data.response` в `BrowserNavigation` только заполняет список глав.
Автоматический `selectChapter(first)` удалён: он ошибочно отправлял
`scene.requestPresentationCamera` сразу после старта игры. Камера и первая группа
теперь выбираются только явным кликом/командой `openNavigation()`.

## 09.11.2026 — категории INFO выключены по умолчанию

После выбора локации `state.categories` начинается пустым: ни одна категория
инфраструктуры не имеет активного состояния. Неактивная категория использует
пришедшие из админки `iconUrl` и `iconBg`; при ручном выборе кнопка получает
ярко-зелёный `var(--primary)` и, если задан, `iconActiveUrl`. Передача цвета и
иконки для 3D-точек пока не менялась.

## 09.11.2026 — `scene.setInfrastructure` передаёт точки категорий

Для `LOC` категория берётся из поля элемента `category`, а не из camera ID.
При переключении категории событие `scene.setInfrastructure` содержит
`categories` и `cameraCoordinates` — объединённую строку ID точек через `|`.
Например: `{categories:["study"],cameraCoordinates:"ED08|ED12"}`. Это поле
позволяет Blueprint разобрать ID обычным Parse Into Array без обхода JSON-массива.
Камера переключается только событием `scene.requestPresentationCamera` для
верхнего уровня локации. Проверка Unreal Play ещё не выполнена.

При входе в `LOC` BrowserNavigation также отправляет `scene.setInfrastructure` с `categories: []` и `cameraCoordinates: ""`. Такой же пакет уходит при снятии последней категории. Клик по точке сцены сохраняет категории, когда пользователь уже в `LOC`.

`IDEL_POINT_LABEL:` от BrowserSession сохраняет `{pointId,label}`. Для точек `LOC` добавлены строковые поля `category`, `iconBg`, `pointIconUrl`, `pointIconActiveUrl`. Данные берутся из соответствующей категории API. Пустая строка означает, что значение цвета или URL отсутствует. Чтение новых полей в Unreal пока не подключено.

## Галерея — локальная реализация 13.11.2026

| Источник / элемент | Событие и параметры | Действие | Статус Unreal |
|---|---|---|---|
| BrowserSaved (`fourCenter`), выбор изображения | `ui.gallery.viewer.open {items:[{id,title,image,detailImage,sort?}],index}` | Просит открыть выбранный слайд. Индекс начинается с 0; массив сохраняет порядок списка. | Исходники отправляют; пересылка и показ BrowserSession в Blueprint не подтверждены. |
| BrowserSession (`fourFullscreen` или `session`), кнопка закрытия/Escape | `ui.gallery.viewer.close {}` | Закрывает Vue-слайдер, просит восстановить предыдущую видимость браузеров. | Исходники отправляют; обработка Blueprint не подтверждена. |
| BrowserSaved, закрытие списка | `ui.panel.close {panel:'fourCenter',view:'gallery'}` | Просит закрыть центральную панель. | Существующую ветку и сброс активной кнопки галереи требуется сверить. |

`window.IdelWidget.handleMessage(message)` в BrowserSaved принимает `ui.gallery`, в BrowserSession — `ui.gallery.viewer.open`. События передаются через стандартный `IDEL:` JSON; передачу между Web Browser и управление их видимостью обеспечивает Unreal. В автономном режиме слайдер открывается локально и эти два события не отправляет. Перелистывание и выбор миниатюры локальные. Данные демонстрационные, пока `galleryApi` не включён; серверный API, Play и packaged build не проверены.
## 17.11.2026 — повторный клик по разделу презентации

Каждый клик по `.location-chapter` отправляет одну команду `ui.selectChapter` с `{chapter}` через `IDEL:` и `idel-command`. При клике по активной вкладке виджет сбрасывает выбранную точку и отправляет `ui.presentation.description` с `target: null` и `visible: false`. BrowserNavigation отправляет `scene.requestPresentationCamera` с `scope: 'chapter'`, `target: null` и `cameraCoordinates` раздела из `presentation/chapters`. Фильтры категорий при повторном клике сохраняются. Unreal Play ещё не проверен.

## 19.11.2026 — подключение галереи к нативному тулбару

По коду App.vue и PresentationPanel.vue список галереи открывается на BrowserSaved/fourCenter через Execute Javascript с `window.IdelWidget.setState({view:"gallery",hidden:false});`, затем Set Visibility Visible. Вызов из On Gallery Request (WBP_Toolbar), Target браузера = BrowserSaved. Клик по изображению в fourCenter отправляет `ui.gallery.viewer.open` с `{items,index}`. В On Console Message(BrowserSaved) полный пакет после снятия IDEL: передать в `window.IdelWidget.handleMessage(JSON);` на BrowserSession/fourFullscreen, затем показать BrowserSession. Закрытие просмотра отправляет `ui.gallery.viewer.close` из BrowserSession; соответствующая ветка скрывает BrowserSession (Collapsed) в рабочей сессии. Закрытие списка отправляет `ui.panel.close {panel:"fourCenter",view:"gallery"}` из BrowserSaved; скрыть BrowserSaved и сбросить Active кнопки Gallery. Для BrowserSaved сохранить маршрут ui.panel.resize с B=BrowserSaved. Подключение по инструкции ещё не подтверждено в Play. Проверить открытие, клик изображения, закрытие просмотра с возвратом в список, закрытие списка и повторный цикл.


22.11.2026: user reports relay ui.apartments.state from BrowserSaved to BrowserSession works: apartment appears in Favorites. On reopening apartment selection/list, heart is not selected; other views suspected but not verified. Prior user log fourCenter contained favorites apartment 1248. Hypothesis: fourLeft ui.apartments.state used by OpenApartmentList may carry stale empty materials and overwrite center; not established. Next diagnostic inspect existing Print/message when opening list, specifically fourLeft mode=list materials.favorites; diagram output/portable-widget/17-favorite-reopen-check.png. Actual packet and installed version unknown. New fix not yet applied.


22.11.2026: пользователь предоставил фактический лог OpenApartmentList: ui.apartments.state, panel=fourLeft, view=apartments, apartments.mode=list, materials.favorites=[] и screenshots=[] после добавления квартиры 1248 и подтверждённого открытия Favorites. Это подтверждает, что исходящий fourLeft содержит пустые материалы. Ранее показанная схема OpenApartmentList передаёт полный пакет в BrowserSaved; установленная версия и время фактического применения пакета требуют проверки. Вероятная причина сброса сердечка — перезапись materials более старым fourLeft, не считать полностью доказанной до изоляции. Пользователь подтвердил успешное появление квартиры в Favorites после relay fourCenter -> BrowserSession. Синхронизация обратно и остальных экранов, серверное сохранение и packaged build не подтверждены.


22.11.2026: user confirmed OpenApartmentList Append updated per output/portable-widget/18-favorite-list-materials.png, compiled and saved; favorite heart stays selected on reopening list in Play. Current route: ui.apartments.state fourCenter -> BrowserSession; fourLeft list packet forwarded to BrowserSaved after deleting params.materials from local copy, preserving center materials. User previously confirmed apartment appears in Favorites. Other views, removal, late packets, authenticated API and packaged build remain unverified.


23.11.2026: user reports clicking Podrobno from apartment list hides widget and details do not open. BrowserSession/fullscreen ownership and `ui.apartment.details` {id} receiver exist in local source; actual installed runtime and Blueprint routing/visibility not established. Proposed diagnostic screenshot output/portable-widget/19-details-check.png: in BrowserSaved OnConsoleMessage find ui.apartment.details, check original message ID, preserve existing branch; do not assume fullscreen set visibility or fabricate source. No fix or successful Play confirmed.


23.11.2026: user supplied actual BrowserSaved diagnostic log: IDEL:{"id":"idel_10","method":"ui.apartment.details","params":{"id":1248}}. Event delivery and ID confirmed by user log, not fullscreen delivery. Proposed WBP_IdelPreview BrowserSaved Switch case ui.apartment.details -> Execute Javascript Target BrowserSession Script Text Append(window.IdelWidget.handleMessage(, Replace(original Message, IDEL:, empty), );) -> SetVisibility BrowserSession Visible; preserve background list and MainUiMode. Diagram output/portable-widget/20-details-open.png. Compile/Save, loading selected apartment, rendering, close/return and favorite state in Play unconfirmed; verify z-order and installed runtime.


23.11.2026: user confirms ui.apartment.details and ui.apartments.state share Execute Javascript to BrowserSession, with conditional visibility for details; fullscreen apartment details open in Play and favorite state is present. User reports BrowserSaved hides on card opening; whether UMG visibility changes, list content is suppressed by Vue, and whether close returns list remain unverified. Exact implemented Branch wiring and Save not independently inspected.


## 23.11.2026 — список остаётся под подробной карточкой

В текущих Vue-исходниках fourCenter продолжает отображать список при detailsOpen=true и не устанавливает inert/aria-hidden на центр; fullscreen BrowserSession остаётся отдельным верхним модальным браузером. Режимы полного интерфейса сохраняют прежнюю модальность. Локально пройдены npm run build, npm test, node panels.test.cjs, node four-browsers.test.cjs: проверено сохранение .apt-list, видимости и состояния inert центра при открытии деталей, отдельное открытие/закрытие полноэкранной карточки. Unreal Play, точный ZOrder/visibility BrowserSaved и возврат управления после закрытия ещё не проверены. Браузерная проверка не подтверждает цепочки Blueprint. После установки остановить Play, сохранить копию текущего Content/idel-widget, распаковать полный runtime-архив непосредственно в эту папку с заменой файлов, затем Play: гостевой вход → список → прокрутить → Подробно → закрыть крестом; список и положение прокрутки должны сохраниться, сердце и клики работать. Если BrowserSaved скрыт в UMG или закрытие BrowserSession не возвращает список, отдельно сверить обработчики и не выдавать браузерный тест за Play.


23.11.2026: user installed idel-widget-2026-11-23-details-preserve-list-full.zip and reports Play: closing fullscreen apartment details does not return apartment list. Adding favorite from details does not immediately update list; Favorites contains it, and after reopening list through filters heart is updated. Both observations are user-reported Play; actual BrowserSaved UMG visibility, close event routing and details-to-center relay need inspection. Browser-only test passed before install but did not reproduce Blueprint visibility/routing. Do not claim fixed. Next inspect WBP_IdelPreview On Console Message BrowserSession ui.apartment.details.close -> CloseSession and ui.apartments.state routing. Packaged build unverified.


23.11.2026 screenshots 10:26:14/49: BrowserSession OnConsoleMessage -> ReadMethod -> Branch -> Switch on String, ui.apartment.details.close -> CloseSession. CloseSession(Method:String) -> SetVisibility(BrowserSession, Collapsed) -> Switch on String(Method); details.close case free, as are search.close/gallery.close. Proposed details.close -> Branch(CenterUiMode == ApartmentList using existing type) True -> Execute Javascript Target BrowserSaved window.IdelWidget.setState({apartments:{detailsOpen:false}}); -> SetVisibility BrowserSaved Visible. False unchanged. Diagram output/portable-widget/21-details-close-list.png. Newly installed 2026-11-23 runtime; user reports list not restored and favorite update delayed. This change is proposed, not compiled or Play tested. Origin guard prevents opening list from Saved/search; async state and UI mode/cross-browser favorite remain to verify.


23.11.2026: user confirms CloseSession details.close guard CenterUiMode ApartmentList -> BrowserSaved setState apartments.detailsOpen=false -> SetVisibility Visible compiled and works in Play; exact screenshot after edit not independently inspected. Next proposed BrowserSession OnConsoleMessage ui.apartments.state -> ExecuteJavascript Target BrowserSaved, Script Text Append A=window.IdelWidget.setState({materials:(, B=original Message without IDEL:, C=).params.materials});. Only materials copied to avoid changing list view; source and existing ui.apartments.state case need verify. Diagram output/portable-widget/22-details-favorite-sync.png. Open card, favorite toggle, close and list immediate update, remove/reopen/other users and packaged build not yet confirmed.


23.11.2026: user confirms BrowserSession ui.apartments.state -> Execute Javascript BrowserSaved setState({materials:(JSON).params.materials}) connected and compiled; after favorite change in details the list updates immediately in Play. The previous step list restoration was also user-confirmed. Exact add/remove coverage, retention on reopening, other four-browser directions, real authenticated server persistence and packaged build remain unverified. Diagram output/portable-widget/22-details-favorite-sync.png.


23.11.2026: user reports successful Play check: add apartment from list, open details, remove favorite in details, close details, heart off in list, apartment absent from Favorites, reopen list via filters and heart remains off. User-reported Play confirmation; authenticated server persistence, other screens and packaged build separately unverified. Current runtime idel-widget-2026-11-23-details-preserve-list-full.zip per prior installation.

- Восстановление профиля (локально): `ui.apartments.state` от BrowserSession несёт `params.materials.status` (loading/error/ready), `favorites`, `screenshots`. BrowserSaved передаёт запрос повтора тем же методом с `{panel,materialsRetry:true}` в BrowserSession. `ui.saved.removeScreenshot` для загруженного снимка несёт `{id,serverId}`; карточка остаётся до серверного подтверждения. Токен в события не входит. Рабочий Blueprint для новой последовательности Play не проверялся.

- Клиентское избранное: `ui.apartments.state` от BrowserSaved к BrowserSession допускает `{panel,favoriteChange:{type,id,present}}`, где `present` — ожидаемое состояние после записи. Обратное `ui.apartments.state` содержит подтверждённые `params.materials.favorites` и `favoriteBusy/favoriteError`. Bearer остаётся у BrowserSession. Обмен проверен локально в Chrome. Unreal Play ещё не проверен.

- PNG из Unreal: `IdelApartments.applyScreenshotUpload({id,captureId,url})` вызывается в BrowserSession после проверенного HTTP 200/201. Подтверждённый снимок заменяет локальный по Capture ID, сохраняет serverId и пересылается BrowserSaved через `ui.apartments.state`. Bearer передаётся привязанному нативному объекту и не добавляется к событиям. Chrome с заглушкой прошёл, CEF и Unreal Play ещё не проверены.

- `session.started` у BrowserSession (panel=session/fourFullscreen): в сообщении `IDEL:` для Blueprint дополнительно передаются `params.sessionToken` и `params.screenshotUploadUrl` для реального клиента; для гостя строки пустые. Сессионное DOM-событие, `IdelSession.getState()` и сообщения BrowserSaved токен не включают. Исходное сообщение с токеном не печатать и не пересылать. `session.ended`: очистить обе переменные Blueprint. Реальная пересылка в Unreal Play пока не проверена.

- Удаление серверного снимка: `ui.saved.removeScreenshot` от BrowserSaved несёт `{id,serverId}`, где `serverId` — числовой ID файла Bitrix. WBP_IdelPreview передаёт весь пакет в `window.IdelWidget.handleMessage(...)` у BrowserSession. Он выполняет Bearer DELETE `/api/client/screenshots/{serverId}`; только после 204 удаляет карточку и передаёт обновлённое `params.materials` в BrowserSaved через `ui.apartments.state`. При ошибке карточка остаётся, появляется сообщение для повтора. Для локального снимка без serverId событие остаётся `{id}`, HTTP-запроса нет. Blueprint/Play ещё не проверены.

26.11.2026: пользователь подтвердил удаление серверного снимка в Unreal и в рабочем Битриксе после обновления виджета. Для штатного режима вернуть Append.A = `window.IdelWidget.handleMessage(` в BrowserSaved и снять временный логгер `IDEL_SHOT_DELETE_DIAG:` по [схеме](../output/screenshot-upload/WBP_IdelPreview-screenshot-delete-cleanup.png). Обратная передача ui.apartments.state остаётся. Повторный вход, Play после очистки и packaged build отдельно не подтверждены.
# 27.11.2026 — локальная подготовка точки фасада

При открытии квартир загружается `GET /api/properties/filters?type=apartment&status[]=available`; при выборе `filters.section` локальный виджет сопоставляет числовой ID с `options.section[].value`. Если `facadeViewpointId` заполнен, событие `scene.apartments.query` содержит `context: {facadeViewpointId: "IDL_K1_S2", viewName: "Overview"}`. При отсутствии секции или ID `context` пуст. Запоздавший ответ для старой ревизии не отправляет устаревший выбор. 27.11.2026 рабочий API возвращает ID для секций со свободными квартирами; отдельный Chrome-предпросмотр с реальным API подтвердил события для секций 2 и 5 и отсутствие запроса `/api/sections` в этом сценарии. Node-тест с заглушкой API, сборка, тесты сессии и панелей прошли; установка сборки в Unreal, приём события в Blueprint и Play не подтверждены.


28.11.2026 — в фильтре две кнопки: «Квартиры» и «Паркинг и кладовые»; вторая открывает парковки, вкладки списка переключают парковки и кладовые. «Фасад», «Этажи», «Сбросить» и «По номеру» доступны для всех типов. Поиск отправляет `ui.apartments.search.open {type:"parking"|"storage"}`, для квартир сохраняется `{}`; BrowserSession принимает событие через `handleMessage`, запрашивает каталог указанного типа и показывает найденные карточки. `scene.apartments.mode {mode}` и снимок `ui.apartments.state` отправляются при переключении режима; обработка сценой для парковок и кладовых в Unreal не подтверждена.

28.11.2026: карточки парковок и кладовых в списке, поиске и «Сохранённом» используют общий `SavedPropertyCard`. Кнопка избранного вызывает существующее действие избранного с `{type,id}`; новые события в Unreal не добавлены. Проверено в Chrome с fixture API; Play не проверен.

29.11.2026: навигация страниц списка квартир, машиномест и кладовых использует общий `BasePagination`. Первая/предыдущая/номер/следующая/последняя страницы изменяют локальную страницу списка; отдельное событие Unreal не отправляется. Во время загрузки блокируются карточки и пагинация, выбранные вкладки и закрытие остаются доступны. Новый внешний контракт событий не добавлен. Chrome с fixture API и задержанными ответами проверен; Unreal Play не проверен.

29.11.2026: крестик списка квартир при наличии выбранной квартиры снимает выделение через `scene.apartments.select {id:null,sceneObjectKey:null}`, затем переключает режим через `scene.apartments.mode {mode:'facade'}`. Снимок `ui.apartments.state` содержит `selectedId:null`; он должен передаваться между отдельными Browser по существующему relay. Уведомление об избранном и сохранённые материалы не удаляются. Проверено в Chrome с фикстурами и имитацией relay для `apartmentList` → `apartmentRight`; подключение этой передачи в Unreal Play не проверено.

30.11.2026: `OfflineDialog` пока доступен только через браузерный `?preview=offline`; крестик и «Продолжить» закрывают локальный предпросмотр, внешних событий нет. Автоматическое определение сети и Unreal-интеграция не реализованы.
# Сообщение о потере связи в BrowserSession — 30.11.2026

`window.IdelWidget.setConnectivity({available:false/true})` показывает/скрывает
окно в `session` или `fourFullscreen`, не меняя экран и сессию. Крестик и
«Продолжить» вызывают `window.ue.idelconnectivity.dismiss()`; при отсутствии
нативного объекта отправляется `ui.connectivity.dismiss` с пустыми параметрами.
Нативный мост и fallback в Blueprint не подключены и не проверены в Unreal.

30.11.2026: ссылка «Согласием на обработку персональных данных» в регистрации
открывает `ConsentDialog` внутри BrowserSession; крестик и Escape закрывают его.
Это локальное действие без отдельного события Unreal. Чекбокс не меняется при
просмотре документа; он проверяется при регистрации как раньше.

## Выбор жилого комплекса — 30.11.2026

Кнопка «Выбрать ЖК» отправляет `ui.complex.select` через `IDEL:` и `idel-command`, параметры `{id: "demo-formula"}` (или другой demo ID из `src/data/complexes.js`). Это локальное событие виджета, не HTTP-запрос к API. Приём события в Unreal, переключение сцены и выбор ЖК на backend не подключены. Строковые demo ID не являются ID записей Bitrix. Экран остаётся открытым до внешней команды; выбор не запускает демонстрацию другого проекта.

Кнопка «Закрыть» показывается при наличии выбранного ЖК, отправляет
`ui.complex.close` с пустыми параметрами и возвращает предыдущий экран внутри
BrowserSession. Обработчик в Unreal не подключён. Выбор пока демонстрационный;
подтверждения выбранного проекта от backend/Unreal нет.

30.11.2026: планируемый джойстик тура — нативный UMG, а не кнопка Vue; событий `IDEL:` он не создаёт. Подготовленный делегат `OnMoveInput(Right, Forward, DeltaSeconds)` пока не подключён к `TourMoveInputSet` и не проверен в Unreal.


### 02.12.2026 — fourRight

Правая панель использует существующие `ui.ready`, `ui.panel.resize`, `ui.apartments.state` и `data.request/data.response`. Добавление в избранное передаётся владельцу сессии через `ui.apartments.state` с `favoriteChange`; закрытие уведомления — локальное действие, без удаления материала и отдельного события. Маршрутизация в Unreal и Play не подтверждены.


### 02.12.2026 — локальная имитация камеры

На главной странице localhost в браузерном предпросмотре камера отправляет обычный `scene.screenshot`, затем через 350 мс подставляет `assets/background.png` как тестовый ответ. Появляется уведомление и запись снимка в локальных материалах. В `mode=unreal` имитация отключена; реальная передача снимка не проверяется этим сценарием.

### 02.12.2026 — внешний вид уведомлений материалов

Уведомления снимка и избранного используют общий компонент MaterialNotice. Снимок получает URL изображения из материалов; квартира показывает планировку при наличии `apartment.planImage`, название, площадь и цену; кладовая и машино-место — тип, площадь и цену. Закрытие уведомления не удаляет материал. Старая цена в текущем подтверждённом DTO не определена и не выводится. Браузерная проверка четырёх вариантов выполнена; Play и packaged build не проверены.

02.12.2026: в полном браузерном интерфейсе уведомления избранного и снимка располагаются под карточкой квартиры в порядке поступления; каждое автоматически закрывается через 6 секунд или кнопкой «Закрыть». Локальная камера использует демонстрационное изображение. Chrome: одновременно отображены карточка квартиры, избранное и снимок; Play не проверен.

02.12.2026: `fourRight` принимает первый полный снимок материалов как исходное состояние без уведомлений; новые уведомления закрываются через 6 секунд. `session.ended` сбрасывает исходное состояние. Проверено в Chrome; доставка первого снимка из Unreal ещё не подключена.
## Home через YesConnector — 03.12.2026

Нативное событие `On Home Requested (WBP_Toolbar)` в `WBP_IdelPreview` направлено через `Request Go Home` коннектора (`Instant=false`), затем закрывает панели и обновляет состояние Browser Environment. Пользователь сообщил «работает» после указания соединить выход `Yes Connector Subsystem` с Target; условия проверки и сохранение не уточнены. Это не подтверждает отдельно маршрут Vue `scene.home` или packaged build. Полная цепочка: [PANELS.md](PANELS.md#home-через-yesconnector--03122026).

## Погода по Figma и YesConnector — 04.12.2026

Панель содержит три сезона `summer`, `autumn`, `winter` и три кнопки погоды: `clear`, `cloudy`, `rain` (летом/осенью) или `snow` (зимой). При наличии `window.ue.yes.command` сезон отправляется как JSON `{cmd:"season",value:...}`, погода — `{cmd:"weather",value:...}`. Погода и сезон передаются только через YesConnector. Если мост недоступен, команда выводится в консоль как диагностика и не отправляется через `IDEL:`. С 04.12 при переходе из дождя в зиму или из снега в тёплый сезон после команды сезона отправляется также `weather: clear`, чтобы подсветка совпадала со сценой. До исправления сброс выполнялся только локально. Пользователь сообщил, что подключение через YesWidget работает, и описал ошибку смены сезона; исправление в Unreal пока не проверено.

## Время через YesConnector — 04.12.2026

Ползунок передаёт `window.ue.yes.command(JSON.stringify({cmd:'time', hour: minutes / 60}))` при каждом `input`. Старое `scene.setTime` больше не отправляется этим виджетом. Если мост недоступен, команда выводится в консоль и не достигает сцены. API обратного состояния `setState({minutes})` сохраняется. Локальные тесты используют заглушку моста; реальная подписка `On Time Changed`, Play и packaged build не проверены.

## 05.12.2026 — выбор ЖК из API, локально

При `IdelConfig.complexSelectionEnabled=true` экран BrowserSession/full получает `GET /api/complexes`; выбор карточки отправляет `ui.complex.select` с `{id: "1947"}` (строковый ID элемента справочника), выбранное значение также доступно в `IdelWidget.getState().selectedComplexId`. Экран остаётся открытым, пока внешнее управление не продолжит сценарий. Список из двух ЖК проверен в Chrome на фикстуре. Приём события Unreal, передача выбранного ID в запросы и автоматический выбор единственного ЖК ещё не подключены и не проверены; режим по умолчанию выключен.

## 05.12.2026 — локальный выбор ЖК с API

В локальном полном виджете выбор карточки и автоматический выбор единственного комплекса после нажатия «Начать демонстрацию» отправляют `ui.complex.select` с `{id: "1947"}` и сохраняют ID в `IdelWidget.getState().selectedComplexId`. Локально виджет применяет ID к запросам презентации и открывает форму сессии. Приём события Unreal, передача ID другим Browser и работа в Play не реализованы/не проверены; каталог и секции временно заблокированы в этом режиме из-за непроверенной серверной фильтрации.

08.12.2026: ползунок времени отправляет событие `scene.setTime` через `IDEL:` с `minutes` и `hours`; команды времени YesConnector не отправляются. Сборка, session и panels тесты прошли; Play и подключение Blueprint не проверены. Погода и сезоны остаются на YesConnector.


## 08.12.2026 — фасад через YesConnector (локальная реализация)

Источник команд: `fourLeft` / BrowserEnvironment, либо полный интерфейс и отдельная панель `environment`. При входе в подбор команды режима отправляются последовательно: `home {instant:false}`, `pickActive {on:true}`, `pick {view:"facade"}`. `home` возвращает сцену на главный вид; `pick` выбирает для следующего клика точку Unreal `View.Flat.Facade`. При переключении кнопками между «Фасад» и «Этажи» запускается сценарий режима без home: `pickActive {on:true}` → `pick {view:"facade"|"top"}`; квартирные фильтры и выбранный этаж сбрасываются к исходным значениям, после чего заново загружаются результаты и публикуются `flatFilter`/`sectionCounts`. Тихое восстановление состояния соседнего Web Browser этот сброс не запускает. Промежуточная карточка с ручным выбором секции убрана. При выборе секции из фильтра BrowserEnvironment отправляет `sectionView {pointId}` только в режиме «Фасад»; `pointId` передаётся без преобразования из API `facadeViewpointId`, который задаётся в Bitrix (`UF_FACADE_CAMERA`) готовым ID точки секции. В режиме «Этажи» отдельный `sectionView` пропускается: после загрузки результатов выбранной секции отправляется `floor {corpus,section,floor}` для первого доступного этажа, а при переключении этажей — с новым номером. `corpus` и `section` извлекаются из суффикса `_K<номер>_S<номер>` того же `facadeViewpointId`; Bitrix ID `options.section[].value` для этого не используется. Если ID секции отсутствует или не содержит числовые K/S, команда `floor` не отправляется и пишется предупреждение. В интеграции BrowserEnvironment (`facadeOwner`) при выбранной секции `scene.apartments.query` не отправляется, а в режиме «Этажи» вместо `scene.apartments.floor` отправляется команда YesConnector `floor`. Остальные владельцы квартир сохраняют прежний scene event. Параллельно асинхронно загружаются все страницы каталога квартир со статусами available, reserved, sold. После полной загрузки отправляются `clearFlatInfo`, `flatInfoBatch` (sceneObjectKey → flatId, rooms, status, area), `flatInfoComplete`. Квартиры без ключа сцены или комнатности пропускаются с предупреждением в консоль. После полной загрузки каталога и получения актуального результата фильтра отправляются `flatFilter {ids}` и `sectionCounts {items:[{corpus,section,count}]}`. `sectionCounts` сохраняет числовые `corpus` и `section`; Unreal формирует из них `PointID` маркера. Если секция не имеет распознанного ключа, её счётчик не передаётся. При выборе секции список и счётчики пересчитываются; остальные известные секции получают 0. В источнике фасада `scene.apartments.results` и `scene.apartments.highlight` не отправляются; остальные события сохранены для других режимов. Выход или смена типа объекта отправляет `pickActive false`, `clearFlatFilter`, `clearSectionCounts`. Без `window.ue.yes.command` команды только логируются. Ошибка загрузки каталога не отправляет `flatInfoComplete` или фильтр. Unreal Play и подписчики не проверены.


07.12.2026, Омега: при выборе ЖК BrowserSession отправляет `ui.complex.select` с `{id}`; служебное состояние выбранного ID передаётся панели окружения запросом `data.request` с `path: "widget/selected-complex"` и ответом `data.response` через существующий мост. Переход на сцену Unreal по `ui.complex.select` не подтверждён.
07.12.2026: выбранный ЖК для отдельных панелей запрашивается через существующий `data.request` с путём `widget/selected-complex`; ответ передаётся через `data.response`. Использование в Unreal требует работающего моста.

07.12.2026: существующие `data.request`/`data.response` используются для запросов каталога и презентации панелей через BrowserSession с выбранным ЖК; имена и формат событий не менялись. Проверено в браузерной имитации, подключение Blueprint и Play этой сборки не подтверждено.

08.12.2026: имена `data.request`/`data.response` и события камер не изменены; временно отключён фильтр `residentialComplex` для общих запросов Омеги. Play не проверен.

08.12.2026 — Омега: ползунок времени снова отправляет через `IDEL:` событие `scene.setTime` с `params.minutes` (0–1439) и `params.hours` (minutes/60) при каждом input; команду YesConnector `time` больше не вызывает. Погода и сезоны остаются на YesConnector. Браузерные session и panels тесты прошли; Blueprint Омеги и Play не проверены.


## 08.12.2026 — Омега: запрос на видимость точек LOC

`scene.setInfrastructure` передаёт `categories` и `cameraCoordinates`, разделённые `|`; при входе в LOC и снятии последней категории значения пустые. `IDEL_POINT_LABEL` передаёт `pointId`, `label` и доступное оформление категории. Запрошены скрытие невыбранных точек и показ выбранных с подписью и исходным цветом; фактическое управление маркером зависит от Unreal Blueprint и пока не подтверждено в Play.

## 09.12.2026 — временно скрыт выбор вида холлов

Селектор «Вид» 1/2/3 в холлах временно закомментирован в `PresentationPanel.vue`; пользовательский выбор вида и отправка `scene.requestInteriorView` через него недоступны. Выбор объекта и описание сохраняются. Маршрут Unreal и действия других панелей не менялись. Проверка в Unreal Play не проводилась.

## 09.12.2026 — активность и галерея двух проектов

Каждый Web Browser отправляет `ui.activity` с `params:{}` через `IDEL:` на доверенные pointerdown, keydown и wheel; при удержании указателя — повтор раз в секунду с ограничением частоты 500 мс. Перемещение без нажатия и синтетические события не учитываются. Это сигнал активности: общий таймер и его сброс в Unreal должны быть подключены отдельно для каждого интерактивного Browser и сцены; Play не проверен.

При `selectedComplexId` галерея загружает `presentation/gallery?residentialComplex=<ID>`; при смене ЖК устаревшие ответы не отображаются. Параметр галереи сохраняется и при `scopeRequestsByComplex=false` профиля Омеги; прочие фильтры ЖК не включаются автоматически. Без выбранного ID и без `galleryApi` сохраняются демонстрационные изображения. Приём выбранного ЖК между Browser и результаты в Unreal Play не подтверждены.
## Фоновая галерея — 09.12.2026

После `session.started` внутренний запрос галереи выбранного ЖК выполняется параллельно с другими данными. Новых команд кнопок нет. В многобраузерном режиме используется существующий `data.request/data.response`; получение ID и работа relay в Unreal требуют проверки в Play.

## Индикатор галереи — 09.12.2026

Спиннер загрузки ответа и файлов изображений действует локально в Vue; новых событий или изменений формата `ui.gallery.viewer.open` нет. Ошибка файла отображается на месте изображения.

## Галерея Иделя по умолчанию — 09.12.2026

Профиль Иделя запрашивает галерею ЖК 1947 из API, если `selectedComplexId` ещё не получен; при передаче выбранного ID используется он. События открытия и просмотра не изменились. Многобраузерный relay и Play требуют проверки.

## 09.12.2026 — снимки только для клиента

По уточнению пользователя гость не должен создавать и видеть скриншоты; клиент должен получать снимок в BrowserSaved и BrowserRight. Локально `IdelApartments.beginCapture` возвращает false без клиентской сессии с токеном; Vue `capture` при отказе не отправляет `scene.screenshot`. Нативная кнопка WBP_Toolbar дополнительно должна гарантировать отсутствие команды Shot у гостя: фактический Script Text обработчика OnScreenshotRequested и обходные маршруты нужно сверить. `fourRight` показывает уведомление скриншота только после появления serverId; изменение URL того же captureId обновляет существующее уведомление. Создание снимка клиентом, загрузка, показ в обеих панелях, скрытие кнопки и отсутствие файлов у гостя в Unreal не проверены. Тесты `screenshot-session-policy.test.cjs`, `right-notifications.test.cjs`, npm test и panels.test.cjs прошли в Chrome.


10.12.2026: окно согласия и диалоги QR используют `privacyPolicy`, `telegramQr` и `maxQr` выбранного ЖК из `/api/complexes`; новых событий Unreal нет. Для отдельного BrowserSaved по-прежнему требуется передача `selectedComplexId` и работа data relay. Локальная проверка фикстурами прошла; Play и реальные HTTP-ответы с новыми полями не проверены.

11.12.2026: документ BrowserSession и QR BrowserSaved проверены через реальный API в Chrome file:// с mock-сессией и программной имитацией существующего relay `data.request/data.response`; новых событий Unreal не добавлено. Подключение Blueprint и Play не подтверждены.

14.12.2026 — При входе через «Выбор квартир» fourLeft (Yes Web Browser) вызывает window.ue.yes.command: {"cmd":"home","instant":false} один раз перед pickActive и pick facade. Повторное открытие активного подбора и Фасад ↔ Этажи не отправляют home. Проверить в Play плавный возврат при входе и отсутствие сброса камеры командой home при смене режима. Поддержка instant в JSON и Play не подтверждены. Build, npm test, panels.test.cjs и facade-yesconnector.test.mjs прошли.

## 14.12.2026 — Идель, 3D-тур через YesConnector 0.3.9

Архив idel-widget-tour-20261214.zip запускает Идель без project. В общей копии index.html?project=idel&mode=unreal&panel=fourRight. Нужен Yes Web Browser в окне кнопки (fourRight — карточка, fourCenter — список и сохранённое, fourFullscreen — подробности, поиск, вид из окна). Геометрия прежняя.
При tourYesConnector=true кнопка отправляет window.ue.yes.command(JSON.stringify({cmd:'flat',flatId:item.sceneObjectKey.trim(),view:'tour'})). Без ключа или моста прежний путь scene.apartment.tour {id,sceneObjectKey}. Для отдельного сохранённого в таком случае переслать ui.saved.openApartment {id,action:'tour'} в window.IdelWidget.handleMessage окна fourFullscreen для загрузки квартиры по id. Омега по умолчанию использует прежний путь.
В Play проверить View Words → tour, точку квартиры, On Flat View, flatView с нужным ключом и фактический вход. viewState mode=tour зависит от уведомления сцены. tourExit рассылает OnTourExit, возврат камеры требует обработчика. Видимость UMG и выход не менялись. Chrome на фикстуре подтвердил карточку, сохранённое, приём пересылки и старый путь без моста в карточке. Build, npm test, panels.test.cjs и facade-yesconnector.test.mjs прошли. Play и packaged build не проверены.

14.12.2026 — output/idel-widget-tour-console.zip. Идель без mode=unreal: нажать «3D-тур» у квартиры с sceneObjectKey, в консоли yes → объект {cmd:"flat",flatId:sceneObjectKey,view:"tour"}. В mode=unreal без моста сохранён старый маршрут. Build, npm test, panels.test.cjs и Chrome с фикстурами fourRight, fourCenter и пересылки fourFullscreen прошли. Play не проверен.

## 14.12.2026 · гостевая отправка
Гостевой session.started передаёт владельцу через консоль sessionToken и screenshotUploadUrl для /api/session/screenshots. После входа повторное session.started обновляет оба значения для /api/client/screenshots. Материалы ui.apartments.state включают guest и capturePending. Кнопки email, Telegram, MAX при гостевом входе запоминают канал, отправляют ui.apartments.state {panel,shareLogin:"email"|"telegram"|"max"} владельцу. В едином интерфейсе вход открывается локально. После claim и загрузки карточки открывается выбранный диалог. Email submit отключён. QR не подтверждает доставку. Проверено в Chrome с тестовым API, в Unreal не подтверждено.

14.12.2026 · guest-input. BrowserSession получает ui.apartments.state.params.shareLogin от BrowserSaved через handleMessage. Новые консольные события владельца ui.share.login.open и ui.share.login.close имеют пустые params, закрытие при отмене, выходе или успешном claim. Предложение по UMG в PANELS.md. favoriteChange с type, id, present для гостя теперь выполняет POST favorites или DELETE favorites/{type}/{id} во владельце без локальной карточки. Снимки без изменений.

15.12.2026 · fourCenter · Крестики списка квартир, сохранённого и галереи → один ui.panel.close, params.panel = fourCenter, params.view соответственно apartments, saved, gallery. Локально view = home. Вложенные окна сохраняют собственные действия. Только для apartments Unreal вызывает window.IdelApartments.returnToFacade() в fourLeft. Проверено в Chrome (saved-list.test.cjs), подключение Unreal ожидается. См. PANELS.md.

15.12.2026 · center-close-v3. Крестик списка сохраняет ui.panel.close, отменяет запросы списка, исключена отправка старого ui.apartments.state из закрытого fourCenter.

15.12.2026 · fourCenter после nextTick и проверки геометрии отправляет ui.center.ready.Gallery, ui.center.ready.Saved или ui.center.ready.ApartmentList с panel и view. ui.panel.close одинаков для гостя и клиента. Chrome проверен на фикстурах, UE ожидает подключения по PANELS.md.

15.12.2026 · v5 fourLeft. Кнопка Списком и выбор типа с режимом list отправляют ui.center.list с panel=fourLeft и apartments без материалов. Фасад, Этажи и смена типа с выходом из списка отправляют ui.center.leaveList. Существующие ui.apartments.state, ui.panel.close и ui.center.ready.* сохраняются. Проверены клики списка и фасада в Chrome, Unreal не проверен.
