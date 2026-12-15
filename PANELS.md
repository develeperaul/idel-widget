## 14.12.2026 — этажный селектор только в режиме «Этажи»

14.12.2026 — Актуальны настройки ENV из начала README.md. project в URL игнорируется. Профиль выбирается VITE_WIDGET_PROFILE, адрес API — VITE_API_BASE_URL. События и размеры панелей в этой правке не менялись.


Пользователь выбрал правило: на фасаде этажный список скрыт даже при выбранной секции; показывается только в режиме `floors` при наличии выбранной секции. В `fourLeft` условие рендера проверяет `mode === 'floors'`, `section` и скрывающий флаг. Временная диагностическая плашка добавлялась для подтверждения состояния и затем удалена по просьбе пользователя. Chrome с fixture API проверил фасад с выбранной секцией (rail отсутствует), выбор секции в режиме этажей (rail показан), переход обратно на фасад (rail скрыт, фильтр сброшен). Прошли `npm run build`, `npm test`, `node panels.test.cjs`, `node facade-yesconnector.test.mjs`. Unreal Play не подтверждён. Актуальный архив: `../idel-widget-2026-12-14-facade-floor-rail.zip`.

## Маркеры «Локации» и выбор категории

## 17.11.2026 — размер fourLeft при закрытии этажей

### Рабочее подключение BrowserEnvironment — 17.11.2026

В `/Game/wbp-idelpreview`, EventGraph, розовый `On Console Message (BrowserEnvironment).Message` (String) подаётся на `Read Method.Message` и на существующий `Replace.Source String` (`From=IDEL:`, `To` пусто). Белая цепочка `Read Method.Then → Branch.Exec`, `Branch.True → Switch on String.Exec`, выход `ui.panel.resize → Handle Panel Resize.Exec`. `Read Method.Success` (Boolean) → `Branch.Condition`, `Method` (String) → `Selection`. На вызове `Target=self`, `Replace.Return Value → Json String`, `Get BrowserEnvironment → B` (Web Browser Object Reference). `HandlePanelResize` читает `params.umgWidth`, `params.umgHeight` и `params.visible`; через `ApplyPanelResize` применяет размер к Canvas Panel Slot существующего браузера. Подключение `Default` и точка входа в `Read Method` за пределами последнего скриншота.

После подключения пользователь подтвердил «теперь работает». Итоговый Save, численные размеры слота, повторный цикл и packaged build отдельно не подтверждены.


17.11, скриншот пользователя в 12:56:43 показывает вариант через `Read Method → Branch(Success) → Switch on String → HandlePanelResize`, `B=BrowserEnvironment`. Входы `Read Method.Message` и `HandlePanelResize.Json String` пусты. Уточнено подключение: полный Message из события в Read Method, тот же Message через Right Chop(5) в HandlePanelResize. Прежний маршрут по Default нужен, если Switch поставлен до существующих обработчиков. Проверка после подключения открыта. [Схема](../output/panel-resize-graph/four-left-read-method.png).


17.11, по скриншоту пользователя EventGraph: `On Console Message (BrowserEnvironment)` идёт в Branch проверки `ui.ready`, True ведёт к Configure Browser Viewport, False — к Branch проверки `scene.setTime`. Уточнён вариант подключения: на этом белом проводе вставить Branch для `ui.panel.resize`, True → HandlePanelResize, False → прежний Branch. Компиляция и Play ещё открыты. [Схема](../output/panel-resize-graph/four-left-ready-branch.png).


17.11 пользователь сообщил, что в EventGraph у `On Console Message (BrowserEnvironment)` отсутствует вызов `HandlePanelResize`. Предложено добавить вызов на ветке сообщений с префиксом IDEL: после существующей маршрутизации через Sequence; вход `B=BrowserEnvironment`, `Json String=Right Chop(Message, 5)`. Сборка, Compile/Save и Play этого подключения ещё не подтверждены. [Схема](../output/panel-resize-graph/four-left-console-connect.png).


17.11, по сообщению пользователя breakpoint на вызове `Apply Panel Resize` после входа для BrowserEnvironment не сработал. Не установлен факт получения стартового пакета: он мог прийти до входа. Следующий прогон — breakpoint на `On Console Message (BrowserEnvironment)` до запуска Play, затем проверка `Message` и прохождения в `HandlePanelResize`.


17.11, Windows PIE, два скриншота пользователя из Widget Reflector (12:41:54 и 12:42:23). В режиме Pick Hit-Testable Widgets первая подсветка относится к `BrowserEnvironment`. Видимая панель занимает около 230 px в ширину, а зелёная рамка около 339×717 экранных px как с одной погодой, так и с фильтрами без этажей. Это наблюдение Slate-геометрии, величины Canvas Panel Slot и источник фиксированного размера пока не установлены. Следующая проверка — breakpoint на `Apply Panel Resize` в `HandlePanelResize`, значения Browser/Width/Height/Visible до вызова.


В существующем `WBP_IdelPreview.HandlePanelResize` исправить `Get Field.Field Name` для высоты на `umgHeight`, числовой `Value → Apply Panel Resize.Height`. `params.Value → Json Object` всех трёх `Get Field`. `umgWidth.Value → Width`, `visible.Value → Visible`. Три `Success` поданы на AND, затем `Branch.Condition`. Белый провод последнего `Get Field.Then → Branch.Exec`, `True → Apply Panel Resize.Exec`, `Target=self`, `Browser=B`. [Схема](../output/panel-resize-graph/four-left-umg-height.png).

Маршрут для сверки в EventGraph — `On Console Message (BrowserEnvironment).Message` с `IDEL:` → снять первые 5 символов → `HandlePanelResize.Json String` с `B=BrowserEnvironment`. В `ApplyPanelResize` после проверки валидности Browser и `Visible && Width>0 && Height>0` выход `Branch.True → Set Size.Exec`, `Slot as Canvas Slot(Browser).Return Value → Set Size.Target`, `Make Vector2D(X=Width,Y=Height).Return Value → In Size`. Для слота ожидаются фиксированные верхние левые якоря и выключенный Size to Content. `ConfigureBrowserViewport` сообщает S через размеры viewport и D через dpiScale. Размеры из JSON уже равны `логический размер × S / D`.

Chrome с fixture API при S=D=1 подтвердил повторный цикл `422×868 → 297×837` для `umgWidth×umgHeight`, `visible=true` в обоих состояниях. Во время теста размер viewport имитирует изменение слота. Сборка, npm test, panels.test.cjs и four-browsers.test.cjs прошли. Правка выполнена в Windows Editor, Compile и локальный Save подтверждены. В Play с уже установленной веб-сборкой проверены открытие секции 2, выбор этажа и сворачивание. Версия установленного архива не сверена.

Для оставшейся проверки открыть этажи, свернуть боковой стрелкой, повернуть камеру жестом, начатым ровно на месте бывших кнопок, и снова открыть этажи. Сверить `Slot as Canvas Slot(BrowserEnvironment) → Get Size` после `Set Size` с исходящими `umgWidth/umgHeight`. Если размер совпадает, а клики всё ещё блокируются, проверить путь попадания в Widget Reflector в этой же точке. Повторный Play и packaged build открыты.

BrowserSession публикует `IDEL_POINT_LABEL:` с `pointId`, `label` и полями оформления LOC. В `HandlePointLabel` использовать существующее совпадение с `OwnerViewpoint.PointID`. Сохранить у маркера цвет `iconBg` и загрузить две текстуры из `pointIconUrl` / `pointIconActiveUrl`. После каждого успешного скачивания обновлять кисть `LocationIcon` согласно текущему состоянию категории. У иконки белый tint. При отсутствии активной иконки использовать обычную. При отсутствии подходящей текстуры оставить видимой точку.

BrowserNavigation отправляет `scene.setInfrastructure {categories,cameraCoordinates}`. В `HandleInfrastructureCommand` разделить строку по `|` и для каждого маркера LOC обновить флаг по принадлежности его Point ID списку. При пустом списке сбросить все флаги LOC. Флаг активной категории выбирает зелёный цвет `Dot`, активную иконку и видимый `LabelBox`. В обычном состоянии `Dot` получает цвет категории, иконка обычная, `LabelBox` скрыт. Держать видимыми и обычные точки в режиме `LOC`. [Схема Blueprint](../output/info-marker-graph/location-marker-category-state.png).

`RefreshLocationIcon()` — новая функция `WBP_PointMarker`, которую вызывают после `Set Visibility(LabelBox)` в `SetLocationCategoryActive` и после записи каждой загруженной текстуры. `LocationIconTexture` и `LocationIconActiveTexture` имеют тип `Texture2D Dynamic Object Reference`. Активная текстура выбирается, если категория активна и эта текстура валидна. Иначе выбирается обычная. Для валидной текстуры назначить кисть `LocationIcon` с `Match Size=false` и `Not Hit-Testable (Self Only)`. При отсутствии подходящей текстуры установить `LocationIcon=Collapsed`. [Граф функции](../output/info-marker-graph/location-marker-refresh-icon.png).

В `HandlePointLabel` прочитать `pointIconUrl` / `pointIconActiveUrl` из того же JSON, передать в `ApplyLabelForPoint` и из её совпавшей ветки после `Set Label` вызвать `LoadLocationIcons(PngUrl, ActivePngUrl)` на `Self`. Пропустить пустые адреса. Отдельные выходы `On Success` двух `Download Image` пишут текстуру в соответствующую переменную, затем вызывают `RefreshLocationIcon`. Для проверки потока нужен runtime Vue с полями URL в `IDEL_POINT_LABEL:`. Если публикация прошла до создания маркеров, после их появления вызвать `window.IdelPublishPointLabels()` в BrowserSession. [Схема загрузки](../output/info-marker-graph/location-marker-load-two-icons.png).

События реализованы в локальном Vue. Обработчики оформления и итоговый сценарий в Unreal Play ещё не проверены.

Для динамического фона читать `iconBg` в `HandlePointLabel` до цикла и передавать как `Icon Bg: String` в `ApplyLabelForPoint`. После совпадения `Point ID` убрать временное ограничение `ED08`. `HasLocationDotColor` отражает наличие корректного значения API, `Linear Color Set from SRGB` преобразует каналы `#RRGGBB` и записывает результат в `LocationDotColor`. В обеих ветках вызывается `UpdateVisual`. [Граф передачи и применения цвета](../output/info-marker-graph/location-marker-icon-bg.png), [разбор HEX в Blueprint](../output/info-marker-graph/location-marker-read-hex-byte.png).

По сообщению пользователя 17.11 сцена справа от фильтров по-прежнему не реагирует. Для замера в `ApplyPanelResize` временно добавить `Set Size.Then → Print String.Exec`. В `In String` подать `Get BrowserEnvironment → Slot as Canvas Slot.Widget → Get Size.Target → To String (Vector2D)`. Включить Print to Screen и Print to Log, Duration 5.0. Эта печать может срабатывать и при resize других браузеров, но всегда читает слот BrowserEnvironment. Провести один цикл, сравнивая значения именно при кликах по этажам. Затем удалить диагностику. [Схема замера](../output/panel-resize-graph/four-left-slot-check.png).

## 12.11.2026 — поиск квартиры по номеру

Кнопка «По номеру» пишет `ui.apartments.search.open` в консоль браузера с фильтрами. В полном веб-интерфейсе она также открывает попап напрямую. В схеме четырёх браузеров получатель события из `fourLeft` — существующий BrowserSession с URL `?mode=unreal&panel=fourFullscreen` и методом `window.IdelWidget.handleMessage(message)`. Видимость и захват ввода используют существующий `ui.panel.resize` с `visible: true` и `modal: true`. При закрытии попапа браузер освобождает модальный слой, если в нём больше нет открытых экранов. Для прежнего URL `panel=session` тот же JS-обработчик доступен, а видимость Web Browser управляется хостом.

В попапе слева две колонки карточек с вертикальной прокруткой, справа поле и экранная цифровая клавиатура. Выбор карточки открывает существующие подробности квартиры. Браузерный сценарий проверяется командой `node apartment-number-search.test.cjs`. Она сохраняет четыре состояния в `../output/apartment-number-search/` и проверяет передачу события между двумя страницами. Подключение в Blueprint и запуск Unreal Play предстоит проверить.

Событие пользовательского закрытия `ui.apartments.search.close` поступает в `OnConsoleMessage` браузера с попапом, обычно BrowserSession. Крестик, затемнение и Escape используют один контракт. `ui.panel.resize` остаётся источником видимости для профиля `fourFullscreen`.

## 11.11.2026 — зимний режим и общий селектор рядом с описанием

`src/components/VerticalSelector.vue` принимает `title`, `items`, `selected` и `optionsClass`. У элемента есть `value`, `label` и опциональные `count` и `disabled`. При масштабе 1 основная заливка занимает 88×546 px, выступ — 33×48 px, кнопки — 48×48 px. Компонент отправляет `select` и `close`. При закрытии этажей очищается `floorView` и включается фасад. Секция и диапазон этажей сохраняются. Кнопка «Этажи» открывает селектор для той же секции. В МОПах повторный явный выбор объекта возвращает селектор рядом с описанием.

В `fourLeft` после выбора секции этажи остаются справа от колонки фильтров. Номер этажа и count квартир строятся из текущего каталога. При выбранном объекте главы МОПов селектор `Вид` размещается рядом с описанием; в полном экране используется тот же компонент рядом с `ProjectDescription`. Для МОПов список значений сейчас 3, 2, 1, а count не показывается без соответствующего поля в API. Размер `fourLeft` расширяется существующим `ui.panel.resize`; новый Browser и новый UMG-слот не требуются.

В `PresentationPanel.vue` сезон `winter` оставляет ряд сезонов с активной «Зимой» и заменяет погоду плашкой со снежинкой `assets/snowflake.svg`. При выборе `summer` или `autumn` ряд погоды возвращается с прежним значением `weather`. В Unreal команды окружения проходят через `scene.setSeason` и `scene.setWeather`.

Проверено в Chrome с тестовым API. В `fourLeft` список из 21 этажа прокручивается от первого до последнего, между областью прокрутки и каждой стрелкой остаётся 8 px при масштабе 1. Тест проверяет положение и размер ползунка фильтра до и после открытия селектора. Проверены реальные клики по сезонам, сохранение погоды, закрытие и повторное открытие этажей и видов МОПа. Кадры лежат в `../output/figma-validation/`. Прошли `npm run build`, `npm test`, `node panels.test.cjs`, `node apartment-panels.test.cjs` и `node four-browsers.test.cjs`. Проверка в Unreal Play и packaged build остаётся открытой.

## 05.11.2026 — прежний домен снова отвечает

Виджет переключён на `https://idel.yes-project.ru/api`, архив и порядок установки описаны в [README.md](README.md). API прежнего сервера вернул разделы INFO и разрешил `Origin: null`; обмен данными между двумя серверами не выполнялся. Проверка этой сборки в Unreal Play и packaged build ещё не выполнена.

## 04.11.2026 — подготовка сборки для восстановленного API

Виджет собран с `https://168.113.183.220/api`; архив и установка описаны в [README.md](README.md) и [FOUR_BROWSERS.md](FOUR_BROWSERS.md). Существующие панели `fourFullscreen`, `fourLeft`, `fourNavigation`, `fourCenter` и relay не изменялись. Установка в проект Windows, проверка INFO, камеры и входа в Unreal Play и packaged build ещё не выполнены. Подтверждения прежнего Play ниже относятся к прежней сборке.

## INFO из Bitrix — динамический контракт Vue, 30.10.2026

Актуальный код Vue не хранит фиксированный список глав/категорий и не преобразует ID в локальные подписи. `GET /api/presentation/chapters` строит навигацию из `name`, `chapter` (равен `UF_MAIN_CAMERA`), `iconUrl`, `iconActiveUrl`. При отсутствии файла иконка остаётся пустой в исходном контейнере. Для текущей главы `GET /api/presentation/objects?chapter=<camera-id>` отдаёт кнопки объектов и `meta.categories`; категории показываются только если они есть в ответе. Метаданные категории берутся из админки.

`view` и `chapterTargets` используют camera ID. Смена главы передаёт `ui.selectChapter`, очищает прежнюю точку/описание, загружает API и запрашивает cameraCoordinates главы. Выбор любой точки отправляет `scene.selectChapterTarget({chapter,target})` и `scene.requestPresentationCamera` с API cameraCoordinates. Список предварительного кэша также строится по ответу chapters, без фиксированных chapter aliases.

Chrome-проверка фиктивного произвольного ответа и live API подтверждена 30.10.2026. `npm run build`, `npm test`, `node panels.test.cjs` прошли. Обновление сборки в Windows/UMG и Unreal Play остаются отдельной проверкой; Blueprint пока мог ожидать прежние значения вида `location`/`project`, поэтому его совместимость с camera IDs не подтверждена. История экспериментов ниже относится к прежним версиям и не должна использоваться как текущая Vue-схема без сверки.

## 27.10.2026 — ApplyPanelResize исправлен и сохранён по новому скрину

Скрин05:01:19 UTC подтверждает конечную функцию ApplyPanelResize:
Entry.Exec→IsValid(InputObject=Browser).Valid→Branch(Visible AND Width>0 AND Height>0)
→SetSize(Target=SlotAsCanvasSlot(Browser), InSize=MakeVector2D(Width,Height)).
SetVisibility/ApartmentPanelsActive/повторного масштабирования больше нет.
Compile зелёный, All Saved. Красный восьмиугольник на входе — breakpoint;
перед Play снять через контекстное меню Remove Breakpoint, если он активен.
В предыдущем живом UI были проверены поля umgWidth/umgHeight в HandlePanelResize;
также восстановлен Exec GetField(visible).Then→Branch проверки Success.
Финальный Play после исправления ещё не выполнен.

Следующий предложенный шаг: создать ConfigureBrowserViewport(Browser:WebBrowserRef).
Exec→IsValid(Browser).Valid→ExecuteJavascript(Target=Browser).
GetViewportSize→BreakVector2D→X/Y→ToString(Double); GetViewportScale→ToString(Float).
Append A=`if(window.IdelPanel){window.IdelPanel.setViewport({width:`,
B=width String,C=`,height:`,D=height String,E=`,dpiScale:`,F=DPI String,G=`});}`.
Append.ReturnValue→ScriptText. Не использовать локализованный ToText.
Схема output/session-start-four-panels/layout-03-configure-viewport.png.
После создания ещё требуется вызов на ui.ready каждого Browser и обновление
при изменении viewport/DPI; на неизменном Tick JS не посылать. Старые вызовы
UpdateIdelLayout остаются отключены. Новая функция/её подключения не созданы
пользователем и не проверены в Unreal; это инструкция следующего шага.

## 27.10.2026 — ApplyPanelResize старый; подготовлено применение UMG-размеров

Пользователь сообщил, что временно отключил старый расчёт. Последующий Play
(скрины04:00:52 и04:01:11 UTC) показывает погоду без правого/нижнего обрезания,
но Navigation и Saved всё ещё обрезаны. Это частичное улучшение, не исправление.
Скрин04:01:51 UTC ApplyPanelResize подтверждает входы Browser/Width/Height/Visible,
начальный gate Visible AND ApartmentPanelsActive; затем вычисление
min(viewportX/1920,viewportY/1080)/ViewportScale, умножение Width/Height,
SlotAsCanvasSlot.SetSize и SetVisibility(Visible). False начального gate скрывает
Browser через Collapsed. Compile зелёный, All Saved. Видна точка останова на входе;
её наличие не доказывает причину clipping, при тесте можно убрать если останавливает Play.

Предложено промежуточно заменить ТЕЛО ApplyPanelResize, сохранив входы:
Exec→IsValid(Browser).Valid→Branch(Visible && Width>0 && Height>0).True→SetSize;
Browser→SlotAsCanvasSlot.Widget→SetSize.Target;
MakeVector2D(Width,Height)→SetSize.InSize. IsNotValid/False без действий.
Удалить из этой функции ApartmentPanelsActive, viewport-математику и оба
SetVisibility. Эта функция отвечает только за размер, а не политикой показа;
на данном этапе видимость управляется кнопками/сессией. Общая будущая
resize/modal-политика из FOUR_BROWSERS.md потребует отдельного обработчика.
Width/Height должны поступать из JSON umgWidth/umgHeight; это ещё требует
сверки HandlePanelResize, которого пользователь пока не показал.
Схема output/session-start-four-panels/layout-02-apply-umg.png.
После Compile/Save следующий шаг — актуальный HandlePanelResize; затем
полный viewport/DPI и повторный Play. Не считать промежуточную замену готовой
адаптацией: установление входных полей и setViewport ещё не подтверждено.

## 27.10.2026 — старый UpdateIdelLayout подтверждён, resize-граф ещё нужен

Скрины03:57:04–03:57:37 UTC показывают UpdateIdelLayout с жёсткими размерами
Environment=(297,312),Navigation=(910,180) и LayoutFactor, а также старые
(294,106),(297,280),(96,100). Есть SlotAsCanvasSlot с Widget=SelectAsset
(пустая ссылка). Метод выполняет SetSize/SetPosition и кэширует
IdelLastViewport/IdelLastDpi/IdelLayoutInitialized. Он вызывается в EventGraph
из Tick и из Sequence.Then1 после Construct. Настройка Sky/Weather идёт другой
веткой Sequence.Then0 и должна сохраняться. Compile зелёный, All Saved.
На показанных кадрах нет вызова IdelPanel.setViewport; его отсутствие во всём
проекте этими кадрами не доказано. ApplyPanelResize пользователь ещё не показал.

Предложен ВРЕМЕННЫЙ диагностический шаг: Disable(Do Not Compile) ТОЛЬКО два
вызова UpdateIdelLayout в EventGraph (Tick и Construct/Sequence.Then1), чтобы
старый код не перезаписывал размеры. Сохранить тело старой функции и все
Sky/Weather/события/новые панели. Это НЕ окончательная настройка масштаба
и не подтверждённое устранение clipping; Play после окончательного соединения.
Схема output/session-start-four-panels/layout-01-stop-legacy.png.
Затем сверить актуальные ApplyPanelResize и HandlePanelResize для umgWidth/
umgHeight, а также фактическую передачу полного viewport/dpiScale.
Отключение/Compile/Save и исправленный Play пока не подтверждены.

## 27.10.2026 — Play: панели обрезаны, требуется сверка viewport/DPI

Скрины пользователя03:53:44 и03:53:52 UTC показывают Play In Editor:
нативный toolbar внизу слева; BrowserNavigation видим, но нижняя часть обрезана;
левая погода обрезана справа/снизу; BrowserSaved открывает Сохранённое,
содержимое обрезано справа и, вероятно, снизу. Все группы показывают0,
включая Скриншоты; PNG/приём снимка не подтверждены. Повторное закрытие сердца
по двум кадрам не считать проверенным без сообщения пользователя.

В локальном src/layout.js компактные fourLeft/fourNavigation/fourCenter
до setViewport имеют panelScale=1. В src/fourBrowsers.js setViewport принимает
ширину/высоту ПОЛНОГО игрового viewport и dpiScale; рассчитывает CSSscale и
ui.panel.resize с umgWidth/umgHeight. Эти поля уже делены на DPI и предназначены
для CanvasSlot.SetSize без дополнительного умножения. Скрины согласуются
с несогласованным масштабом UMG/HTML и/или прежним UpdateIdelLayout,
но текущие Blueprint-формулы/вызов setViewport по этим скринам не видны.
Не объявлять конкретную причину доказанной и не менять CSS/фиксированные
рамки вслепую. Следующий ручной шаг: Stop Play, показать актуальные
UpdateIdelLayout и ApplyPanelResize (видны в прежнем списке функций).
Затем сверить отправку setViewport на ui.ready и изменении viewport,
получение umgWidth/umgHeight и отсутствие перезаписи размеров старым Tick.
См. FOUR_BROWSERS.md раздел3. Исправление и повторный Play ещё не выполнены.

## 27.10.2026 — предложено скрытие legacy Browser и Disabled старых вызовов

По запросу пользователя подготовлена инструкция idel-widget/LEGACY_BROWSERS.md
(из PANELS.md: LEGACY_BROWSERS.md). Legacy: BrowserToolbar, ApartmentLeft/Right,
Exit, Description, ApartmentList — Collapsed/IsEnabled=false; отключить относящиеся
к ним impure вызовы через Disable (Do Not Compile). Сохранить BrowserSession,
Environment,Navigation,Saved и новый WBP_Toolbar; общие функции не выключать.
Disabled включается настройкой BlueprintEditorSettings.bAllowExplicitImpureNodeDisabling;
имя UI зависит от версии (Allow Explicit Impure Node Disabling / Show Node Enable/Disable Options).
Схема legacy-browser-disable.png в output/session-start-four-panels/.
Скрытие не уничтожает CEF и не останавливает JS; миграция relay отдельно.
Выполнение инструкции, Compile/Save/Play пока не подтверждены.

## 27.10.2026 — Saved открывается; предложено закрытие повторным сердцем

Пользователь подтвердил: «Исправил, Сохранённое открывается». Это подтверждение
работы открытия после разделения screenshot/materials; режим запуска отдельно
не уточнён. Наличие карточек PNG и packaged не подтверждены.

Предложенная замена в wbp-idelpreview.EventGraph: существующее событие
OnFavoritesRequested(WBP_Toolbar).Exec → новая Branch.Exec;
IsVisible(Target=BrowserSaved).ReturnValue → Condition.
True → SetVisibility(Target=BrowserSaved,Collapsed)
→ SetActive(Target=Get WBP_Toolbar.Get Button_Favorites,Active=false).
False → прежний ExecuteJavascript(Target=BrowserSession, существующий запрос
getMaterials/IDEL_MATERIALS:). Старый прямой Exec события в этот JS снять.
OpenSavedWithMaterials и маршрут IDEL_MATERIALS сохранить: они показывают
BrowserSaved и устанавливают SetActive(true) после ответа.
Схема output/session-start-four-panels/favorites-04-toggle.png.
Compile→Save; открыть сердце, повторно нажать, убедиться что окно скрыто,
увести курсор — обычный фон; ещё одно нажатие должно открыть снова.
Новый toggle пользователем пока не собран/не подтверждён. Другие пути закрытия,
modal/input, быстрые клики до асинхронного ответа и переключение общего
BrowserSaved между Saved/List этим шагом не реализуются и не проверяются.

## 26.10.2026 — сердце не открывает Saved: перепутаны проверки сообщений

По скринам18:58:42–18:59:22 UTC WBP_Toolbar.OnClicked(Button_Favorites)→
CallOnFavoritesRequested(self) собран; родительское событие выполняет JS
getMaterials на BrowserSession. OpenSavedWithMaterials: JS/Opacity1/Visible/
SetActive(Button_Favorites,true) соединены по схеме; Append A/B/C визуально
соответствуют инструкции. Реальное исполнение JS этим не подтверждается.

Ошибка на скрине18:58:42: новая Branch материалов получает Condition от
StartsWith IDEL_NATIVE_SCREENSHOT:, того же, что верхняя Branch скриншота;
при входе через False верхней Branch это условие уже false. OpenSaved не
выполняется. Кроме того MaterialsJson берётся из Replace с From=
IDEL_NATIVE_SCREENSHOT:, общего с HandleScreenshotCommand. Для IDEL_MATERIALS:
этот Replace не удаляет префикс и даёт невалидный JSON-аргумент JavaScript.

Исправление: отдельный StartsWith SourceString=Message(BrowserSession),
Prefix=IDEL_MATERIALS:, CaseSensitive; его ReturnValue→Condition ТОЛЬКО средней
Branch материалов. Отдельный Replace SourceString=тот же Message,
From=IDEL_MATERIALS:, To пусто, CaseSensitive; ReturnValue→
OpenSavedWithMaterials.MaterialsJson. Скриншотные узлы остаются для скриншота.
Белые Exec-провода средней Branch: вход из False скриншота, True→OpenSaved,
False→старый session.started — уже соответствуют схеме. Compile→Save→Play.
На скринах жёлтый Compile/1 Unsaved; исправление и открытие не подтверждены.
Актуальная правильная схема: output/session-start-four-panels/favorites-02-receive.png.

## 26.10.2026 — приём IDEL_MATERIALS и открытие Saved: выдана схема

Пользователь подтвердил сборку события сердца и запроса материалов. Получение
ответа в UE ещё не подтверждено. Выдана инструкция idel-widget/NATIVE_FAVORITES.md
(из PANELS.md: NATIVE_FAVORITES.md). В False проверки скриншота BrowserSession
вставить Branch по StartsWith IDEL_MATERIALS:, True→OpenSavedWithMaterials,
False→прежняя обработка входа. Replace удаляет ровно совпадающую подстроку
IDEL_MATERIALS:; To пусто. Материалы как raw JSON→новая функция MaterialsJson:String.
Функция собирает JS setMaterials(JSON);setState({view:"saved",hidden:false}),
отправляет BrowserSaved, ставит Opacity=1, Visible и SetActive(Button_Favorites,true).
Схемы favorites-02-receive.png и favorites-03-open.png в output/session-start-four-panels/.
Mock JS и концы проводов проверены; сборка UE/Play/PNG/закрытие/модальность ещё нет.

## 26.10.2026 — переход к сердцу без подтверждения теста PNG

После инструкции проверки снимка пользователь дважды попросил «дальше»;
это не подтверждение появления PNG, приёма результата или обновления материалов.
Проверка нативного снимка остаётся открытой. Продолжаем остальные кнопки.

Предложены Button_Favorites (экземпляр сердца в WBP_Toolbar), dispatcher
OnFavoritesRequested() без параметров; OnClicked(Button_Favorites)→Call dispatcher,
Target=self. В wbp-idelpreview добавить событие OnFavoritesRequested(WBP_Toolbar)
→ ExecuteJavascript(Target=BrowserSession) со скриптом
output/session-start-four-panels/native-favorites-request.js. Он читает
IdelApartments.getMaterials() и логирует IDEL_MATERIALS: + JSON. В локальных
исходниках API существует и возвращает favorites/screenshots; вызов в UE ещё
не проверен. Показ BrowserSaved/активность сердца последует после получения
материалов, сейчас эти привязки ещё не созданы.
Схемы toolbar-favorites.png и favorites-01-request.png в той же output-папке.
Не помещать ExecuteJavascript/BrowserSession в WBP_Toolbar — они в родителе.
Следующий шаг: принять IDEL_MATERIALS: в OnConsoleMessage(BrowserSession),
передать JSON в BrowserSaved.setMaterials, затем открыть view=saved.
Имена новых кнопки/dispatcher и Compile/Save пока не подтверждены.

## 26.10.2026 — приём скриншота через Replace: две правки по скрину

Скрин18:29:39 UTC: пользователь выбрал Replace вместо RightChop. Event
OnConsoleMessage(BrowserSession).Exec входит в новую Branch; True ведёт в
HandleScreenshotCommand, False — в существующую Branch session.started.
Replace.ReturnValue подключён к JsonString обработчика; Message расходится
на SourceString. В From визуально IDEL_NATIVE_SCREENSHOT без завершающего ':',
тогда как StartsWith.Prefix включает двоеточие. Это оставляет ':', ломая JSON.
Также у StartsWith.ReturnValue на скрине не видно провода к Condition новой
верхней Branch; требуется явно подключить именно этот ReturnValue.

Исправления: Replace.From=IDEL_NATIVE_SCREENSHOT:, To пусто; оба SearchCase=
CaseSensitive; StartsWith.ReturnValue→новая Branch.Condition. Не использовать
Contains(session.started) как Condition ветки скриншота. False сохранить в
старую обработку входа/данных. Compile жёлтый,1 Unsaved; исправление/сохранение
и PNG в Play пока не подтверждены. Новый путь False напрямую в существующую
session.started Branch допустим, PrintString не обязателен для работы.

## 26.10.2026 — JavaScript перенесён в родителя, приём перед Print String

Пользователь подтвердил перенос ExecuteJavascript в wbp-idelpreview,
сохранение и исчезновение ошибки BrowserSession. Скрин18:20:32 UTC показывает
существующее OnConsoleMessage(BrowserSession): Exec сначала в Print String,
затем проверки session.started/session.ended/data.response. Данные Message
уже расходятся в Contains/Replace, их сохранить. Скрин показывает жёлтый
Compile и1 Unsaved; сообщение о сохранении относится к переносу, актуальная
сохранённость показанного состояния скрином не подтверждена.

Новый шаг: снять только белый провод Event.Exec→PrintString.Exec;
Event.Exec→новый Branch.Exec. Message→StartsWith(Source String),
In Prefix=IDEL_NATIVE_SCREENSHOT:, SearchCase=CaseSensitive;
ReturnValue→Branch.Condition. Branch.False→прежний PrintString.Exec.
Branch.True→HandleScreenshotCommand.Exec(Target=self);
Message→RightChop(Source String,Count=23)→HandleScreenshotCommand.JsonString.
При обычных сообщениях прежние Contains/Branch/session/data выполняются как раньше.
Все data-провода сохранить. Не подключать True к Execute Console Command Shot
напрямую: существующая функция хранит captureId и запускает callback.
Схема screenshot-02-route.png обновлена с точной подписью Print String.
Compile→Save, затем одиночный снимок в Play после входа; PNG и возврат результата
ещё не проверены. Старые Targets relay на Toolbar/ApartmentLeft/Right видны,
но миграция relay не является выполненной частью этого шага.

## 26.10.2026 — исправление места JavaScript камеры

Скрин18:15:51 UTC: в WBP_Toolbar ошибочно собраны OnClicked(Button_Screenshot)
→ Call OnScreenshotRequested → ExecuteJavascript, Target=ошибочный Get BrowserSession.
Compiler Results: BrowserSession не существует в WBP_Toolbar, compile failed.
Пользователь создал событие камеры и dispatcher; script уже вставлен.
Исправление: в WBP_Toolbar оставить OnClicked→Call OnScreenshotRequested(self),
удалить ошибочный getter BrowserSession. Перенести ExecuteJavascript со всем
Script Text в wbp-idelpreview.EventGraph. В wbp-idelpreview.Designer выбрать
экземпляр WBP_Toolbar → Events → + OnScreenshotRequested, получить родительское
событие, соединить его с перенесённым ExecuteJavascript и создать настоящий
Get BrowserSession из Variables родителя → Target. Не создавать одноимённую
пустую переменную внутри WBP_Toolbar. Сначала Compile/Save toolbar, затем
родителя. Перенос и успешная компиляция пока не подтверждены.
Схемы output/session-start-four-panels/toolbar-screenshot.png и screenshot-01-request.png.
Маршрутизация служебного console-сообщения остаётся отдельным следующим шагом,
описанным NATIVE_SCREENSHOT.md. Play пока не проверен.

## 26.10.2026 — нативная камера: выдан блок подключения

Пользователь подтвердил замену ExecuteJavascript.Target в FinishScreenshotCapture
с BrowserToolbar на BrowserSession и сохранение. Нового скрина и PNG пока нет.
По просьбе пользователя короткие действия сгруппированы в несколько шагов.
Полная инструкция с JavaScript: idel-widget/NATIVE_SCREENSHOT.md (из PANELS.md:
NATIVE_SCREENSHOT.md). Создать/использовать WBP_Toolbar.OnScreenshotRequested,
в родителе ExecuteJS(Target=BrowserSession) регистрирует beginCapture и отправляет
служебный IDEL_NATIVE_SCREENSHOT: + JSON. В начале существующего BrowserSession
OnConsoleMessage вставить StartsWith→Branch; True→HandleScreenshotCommand
(JsonString=RightChop(Message,23)), False→прежняя первая нода старого обработчика.
Диаграммы screenshot-01-request.png и screenshot-02-route.png в
output/session-start-four-panels/. JS проверен с mock API в Node; это не Play.
Реальное создание PNG/его приём/синхронизация Saved после переноса не подтверждены.
Точный текст завершающего callback на прежнем скрине ещё не читается.

## 26.10.2026 — FinishScreenshotCapture: получатель ещё старый Toolbar

Скрин18:03:26 UTC подтверждает FinishScreenshotCapture: Find Files для PNG,
ветка наличия файлов, массив ScreenshotFiles, сортировка Descending,
CapturedScreenshotPath, AddUnique в SessionScreenshotPaths, сборка URL/JS
через Append и последний Execute Javascript.Target=BrowserToolbar.
Точный полный Script Text при Zoom-4 не читается: не считать проверенным,
вызывает ли он setScreenshot или loadScreenshot. Compile зелёный, All Saved.

Предложен первый шаг: заменить только Target последнего Execute Javascript
на Get BrowserSession. Сохранить белый Exec, Script Text из существующего
Append, поиск PNG, путь и учёт файлов. Схема:
output/session-start-four-panels/screenshot-owner-target.png.
Compile → Save. Изменение ещё не подтверждено и не означает готовый скриншот.
Далее нужен актуальный конец On Console Message(BrowserSession), чтобы
добавить scene.screenshot в существующую маршрутизацию без потери session/data.
Нативная камера должна сначала вызвать beginCapture в BrowserSession и затем
выдать команду с тем же captureId; после завершения результат поступает туда же.
Проверено по текущим src/App.vue и useApartments.js: публичный API содержит
beginCapture, setScreenshot и loadScreenshot; без pendingCapture ответ отвергается.

## 26.10.2026 — нативный скриншот: текущий обработчик сверён по скрину

Пользователь уточнил: домик пока не имеет действия, его подключение отложено;
сейчас подключается камера. Скрин18:00:27 UTC показывает HandleScreenshotCommand
в wbp-idelpreview: вход JsonString → Load Json from String → проверка Success
→ Get Field(params) → проверка Success → Get Field(captureId) → проверка Success
→ SET ScreenshotCaptureId → Execute Console Command(Shot, SpecificPlayer=
Get Owning Player) → Set Timer by Function Name(Object=self, FunctionName
визуально FinishScreenshotCapture, Time=1.0, Looping=false). Мелкие поля таймера
требуют сверки в крупном виде. Compile зелёный, All Saved. Это подтверждение
существующего графа, не новой нативной кнопки и не свежая проверка PNG.

Перед соединением камеры требуется актуальный граф FinishScreenshotCapture:
по прежним инструкциям владелец снимков был BrowserToolbar, в новой схеме
fourFullscreen владелец BrowserSession. В исходниках useApartments.js
setScreenshot принимает результат только с pending captureId; beginCapture
должен выполняться в том же Browser до ответа. Простого Shot или JSON с ID
недостаточно для списка Сохранённого. Не придумывать callback и не дублировать
Shot обходным путём. Полный перенос владельца PNG/состояния ещё не подтверждён.
Создание Button_Screenshot/OnScreenshotRequested предложено ранее, скрина
подтверждения этой пары пока нет.

## 26.10.2026 — переключение Navigation работает по подтверждению пользователя

Пользователь сообщил: «повторное нажатие закрывает навигацию и цвет сбрасывается».
Рабочее открытие/закрытие BrowserNavigation кнопкой и снятие активного стиля
подтверждены сообщением пользователя после сборки toggle. Режим запуска
(Play/Standalone/packaged) отдельно не указан; packaged не считать проверенным.
Актуальная воспроизводимая цепь — NATIVE_TOOLBAR.md, раздел повторного нажатия;
схема output/session-start-four-panels/preview-navigation-toggle.png.

Следующий этап: остальные кнопки нативного WBP_Toolbar. Начать с домика:
предложены имя экземпляра Button_Home и dispatcher WBP_Toolbar.OnHomeRequested()
без параметров; Button_Home.OnClicked → Call OnHomeRequested(Target=self).
Реальная камера/возврат домой в текущем UE-проекте ещё не сверены. Не заменять
это простым включением зелёного цвета и не выдумывать функцию камеры.
Остальные действия по реестру: камера scene.screenshot, скрытие UI
ui.toggleVisibility, галерея ui.gallery, избранное ui.favorites, текстовая
кнопка ui.apartments. Нативные привязки для них пока не созданы/не подтверждены.
Текстовая WBP_ToolbarButtonText требует отдельной проверки OnClicked/SetActive.

## 26.10.2026 — повторное нажатие Navigation: схема переключения

Пользователь подтвердил сохранение родительской цепи открытия и попросил
закрывать BrowserNavigation повторным нажатием, сбрасывая зелёную кнопку.
Выдана схема output/session-start-four-panels/preview-navigation-toggle.png.
Предложенная замена в wbp-idelpreview.EventGraph:
OnNavigationRequested(WBP_Toolbar).Exec → Branch.Exec;
Get BrowserNavigation → Is Visible.Target;
Is Visible.ReturnValue → Branch.Condition.
Branch.True → SetVisibility(Target=BrowserNavigation, Collapsed)
→ SetActive(Target=существующая кнопка Navigation из WBP_Toolbar, Active=false).
Branch.False → SetVisibility(Target=BrowserNavigation, Visible)
→ SetActive(Target=та же кнопка Navigation, Active=true).
Получение кнопки сохранить из уже работающего графа: Get WBP_Toolbar →
getter с отображаемым именем «WBP Toolbar Button Navigation».
Прежнюю прямую Exec-связь события с SetVisibility заменить Branch,
второй обработчик события не создавать. Отдельный Boolean видимости не нужен.
Функция CloseNavigationDescription для этого переключателя не требуется;
её тело не проверено и не изменялось.

Проверка: Compile → Save; в Play после входа первый клик показывает панель,
после ухода курсора кнопка остаётся зелёной. Второй клик скрывает панель,
после ухода курсора восстанавливается обычный фон. Курсор над выключенной
кнопкой продолжает давать штатный Hovered — это ожидаемо. Повторить цикл.
Другие пути закрытия/выход из сессии позже должны также сбрасывать активность.
Сборка переключателя пользователем и Play ещё не подтверждены. Это UMG-логика,
готовность Vue/relay/модальность других окон ею не подтверждаются.

## 26.10.2026 — открытие BrowserNavigation подключено по скрину

Скрин пользователя17:45:51 UTC подтверждает в wbp-idelpreview.EventGraph:
On Navigation Requested(WBP_Toolbar).Exec → Set Visibility.Exec → Set Active.Exec.
Set Visibility.Target=BrowserNavigation, In Visibility=Visible.
Set Active.Target получает кнопку через Get WBP_Toolbar → getter с отображаемым
именем «WBP Toolbar Button Navigation»; Active=true. Фактическое имя кнопки
отличается от предложенного ранее Button_Info, точное машинное имя пока не
сверено. В дальнейших шагах переиспользовать существующий getter, не создавать
второй экземпляр кнопки и не требовать переименования в Button_Info.
Compile зелёный; вкладка со *,1 Unsaved: сохранение этого графа не подтверждено.
Работа в Play не проверена. В Functions видна CloseNavigationDescription;
перед изменением закрытия необходимо сверить её тело, имя само по себе не
доказывает, что она закрывает всю BrowserNavigation. Сброс SetActive(false)
пока не подключён. Историческая схема preview-navigation-open.png использует
предложенное имя Button_Info, в текущем проекте вместо него показанная кнопка Navigation.

## 26.10.2026 — запрос навигации из toolbar: переход к родителю

Пользователь сообщил «Сделал» после инструкции Button_Info.OnClicked →
WBP_Toolbar.OnNavigationRequested, включая переименование и Compile/Save.
Это подтверждение сообщением пользователя, новый скрин не предоставлен.
Предложено в wbp-idelpreview.Designer выбрать экземпляр WBP_Toolbar,
Details → Events → + On Navigation Requested (предварительно Compile toolbar).
В EventGraph: On Navigation Requested(WBP_Toolbar).Exec →
Set Visibility(Target=BrowserNavigation, In Visibility=Visible).Exec →
SetActive(Target=Button_Info из WBP_Toolbar, Active=true).
Данные: Get BrowserNavigation → Set Visibility.Target;
Get WBP_Toolbar → Get Button_Info.Target → SetActive.Target.
SetActive — публичная функция WBP_ToolbarButton; искать её из Button_Info.
Схема output/session-start-four-panels/preview-navigation-open.png.
Compile → Save. Новый граф ещё не подтверждён, Play не проверен.
Зелёная активность в этой цепи подтверждает показ UMG BrowserNavigation;
успешная загрузка Vue и приём JS ей не подтверждаются. Закрытие/сброс
SetActive(false), session state и relay будут отдельными шагами.

## 26.10.2026 — выбрана кнопка info в нативном toolbar

Скрин16:35:06 UTC: в WBP_Toolbar.Designer выбран WBP_ToolbarButton_1,
Icon Texture=info, IsVariable=true. Compile зелёный, All Saved.
Это экземпляр, показанный пользователем в ответ на просьбу выбрать кнопку
открытия навигации. Предложено переименовать его в Button_Info, создать
в WBP_Toolbar dispatcher OnNavigationRequested без параметров, затем
в Details выбранного Button_Info → Events → On Clicked нажать +.
Цепь: On Clicked(Button_Info).Exec → Call OnNavigationRequested.Exec,
Target=self (сам WBP_Toolbar). Схема output/session-start-four-panels/toolbar-navigation.png.
SetActive здесь не вызывать до обработки запроса родителем; следующий этап
в wbp-idelpreview — показать BrowserNavigation и подтвердить активность кнопки.
Переименование, новый dispatcher, соединение и Play пока не подтверждены.

## 26.10.2026 — сохранение общей кнопки подтверждено

После проверки двух скринов пользователь сообщил «я сохранил».
Сохранение WBP_ToolbarButton с инициализацией стилей и SetActive подтверждено
сообщением пользователя. Успешная компиляция отдельно не подтверждена,
активный фон в Play и вызовы из родительского toolbar ещё не проверены.

## 26.10.2026 — SetActive и инициализация стилей собраны по скринам

Скрины пользователя 16:30:37 и 16:33:30 UTC подтверждают в WBP_ToolbarButton:
On Clicked(ButtonMain) → Call OnClicked(Target=self);
Event On Initialized → SET DefaultStyle(ButtonMain.Style) → SET ActiveStyle
(DefaultStyle) → Set members in Button Style(Struct Ref=ActiveStyle,
Normal=Break DefaultStyle.Hovered). DefaultStyle не изменяется.
SetActive(Active:Boolean) → SET IsActive(Active) → Set Style(Target=ButtonMain,
In Style=Select False:DefaultStyle, True:ActiveStyle, Index:IsActive).
Соединения соответствуют выданным схемам. Compile жёлтый, вкладка со *,
1 Unsaved: Compile/Save и работа активного фона в Play не подтверждены.
Не проверены числовой цвет Hovered, default IsActive=false и Public у SetActive.
Следующий шаг: Compile → Save; выбрать в Designer WBP_Toolbar конкретную кнопку
открытия BrowserNavigation и определить/дать её экземпляру понятное имя,
затем подключить её dispatcher к действию в родительском виджете.

## 26.10.2026 — активный фон общей кнопки: схема подготовлена

Пользователь подтвердил соединение события ButtonMain с dispatcher OnClicked.
Предложена публичная SetActive(Active:Boolean): выбранный стиль копирует
исходный Hovered в Normal; снятие активности восстанавливает исходный стиль.
Стили кэшируются один раз в Event On Initialized. Переменные DefaultStyle и
ActiveStyle — Button Style; IsActive — Boolean=false. Точная инструкция и
проверка: idel-widget/NATIVE_TOOLBAR.md (из PANELS.md: NATIVE_TOOLBAR.md).
Схемы output/session-start-four-panels/active-01-cache.png и active-02-function.png
программно отрисованы; концы проводов сверены, изображения просмотрены.
Это инструкция для ручной сборки; создание новых переменных/функции, Compile,
Save, подтверждение действий родителем и Play ещё не проверены.

## 26.10.2026 — клик общей кнопки и требование активного состояния

Скрин15:41:09 UTC: в WBP_ToolbarButton создан Event Dispatcher OnClicked
(в интерфейсе On Clicked) и событие On Clicked (ButtonMain), пока без Exec-связи.
Compile жёлтый, вкладка со звёздочкой; сохранение новых узлов не подтверждено.
Выдана схема output/session-start-four-panels/button-click.png:
On Clicked (ButtonMain).Exec → Call OnClicked.Exec, Target=self.
Call получить перетаскиванием dispatcher из Event Dispatchers и выбором Call.
Проверка шага: соединить, Compile без ошибок, Save. Play не проверен.

Пользователь требует: после успешного действия кнопка остаётся зелёной как
при hover. План: родитель подтверждает активное состояние после выполнения
действия; функция SetActive(Boolean) общей кнопки применяет выбранный стиль,
а закрытие соответствующей панели снимает активность. Имена и функция здесь
предложены, ещё не созданы; обычный клик сам по себе не подтверждает успех
действия, особенно асинхронного JS. Цвет следует взять из текущего Hovered
стиля, точное значение пока не сверено. То же поведение нужно учесть у
WBP_ToolbarButtonText. Не снимать состояние только из-за ухода курсора.

## 26.10.2026 — WBP_Toolbar: исходный Graph проверен

Скрин пользователя 15:37:37 UTC: WBP_Toolbar.EventGraph содержит только
неподключённые PreConstruct/Construct/Tick; Event Dispatchers пуст.
В Variables видны WBP_ToolbarButton и экземпляры _1…_5, а также
WBP_ToolbarButtonText (название в панели обрезано). Compile зелёный, All Saved.
Обработчики кликов и показ BrowserNavigation в этом Graph отсутствуют.
Следующий ручной шаг: в WBP_ToolbarButton добавить Event Dispatcher OnClicked
без параметров и передать в него клик внутреннего ButtonMain. Создание
dispatcher и соединение пока не подтверждены. Затем отдельный этап — привязка
конкретного экземпляра кнопки в toolbar; соответствие иконок именам ещё не сверено.

## 26.10.2026 — уточнение: Navigation открывается кнопкой toolbar

Пользователь уточнил: BrowserNavigation должен открываться по кнопке,
после session.started его видимость Collapsed. Предыдущая схема
output/session-start-four-panels/session-start.png с Navigation=Visible
устарела в этой части и не должна воспроизводиться без исправления.
После входа показать BrowserEnvironment и WBP_Toolbar; BrowserSession,
BrowserNavigation, BrowserExit скрыть через Collapsed. Пользователь сообщил,
что удалил старый toolbar из этой функции; удаление самого экземпляра
BrowserToolbar в Designer не подтверждено. Текущий граф/Compile/Play после
правок ещё не проверены. Следующий этап: сверить Graph WBP_Toolbar и существующие
события кнопок для открытия BrowserNavigation. Имена dispatcher и кнопки
навигации пока неизвестны; не считать их созданными.

## 26.10.2026 — схема первого шага session.started подготовлена

Скрин пользователя 15:27:43 UTC подтверждает актуальное тело
IsVisibleStarterWidgets в wbp-idelpreview: FunctionEntry → SetVisibility
BrowserSession=Collapsed → BrowserEnvironment=Visible → BrowserToolbar=Visible
→ BrowserExit=Visible. Белые соединения прослежены на скрине. Compile зелёный,
All Saved; это подтверждение исходного графа, а не новой интеграции в Play.

Выдана новая схема output/session-start-four-panels/session-start.png:
FunctionEntry → SetVisibility(Target=BrowserSession, Collapsed)
→ SetVisibility(Target=BrowserEnvironment, Visible)
→ SetVisibility(Target=BrowserNavigation, Visible)
→ SetVisibility(Target=WBP_Toolbar, Visible)
→ SetVisibility(Target=BrowserToolbar, Collapsed)
→ SetVisibility(Target=BrowserExit, Collapsed).
Каждый Target подключить синим выходом Get одноимённого экземпляра;
все SetVisibility соединить последовательно белыми Exec-проводами.
Вход функции и существующий вызов из session.started сохранить.
BrowserSaved пока остаётся Collapsed по Designer. Старые экземпляры не удалять.
BrowserSession скрывается без RemoveFromParent и без перезагрузки URL, чтобы
сохранить владельца кэша. Здесь не меняется relay и не реализуется модальность.

Проверка: собрать указанное тело функции, Compile без ошибок → Save,
прислать граф. Ожидается показ Environment/Navigation/WBP_Toolbar после вызова
и скрытие Session/старых Toolbar/Exit. Новое тело пользователем ещё не
подтверждено; Play не проверен. Общая политика resize/модальности будет следующим
этапом, этот шаг является частью подключения входа.

## 26.10.2026 — нативный toolbar размещён; начало подключения входа

Пользователь подтвердил: «Сделал, кнопки внизу слева» после настройки
экземпляра WBP_Toolbar в wbp-idelpreview: Anchors Min=Max=(0,1),
Position=(40,-40), Alignment=(0,1), SizeToContent=true, ZOrder=10.
Подтверждено расположение в Designer сообщением пользователя; отдельной
проверки Play и сохранения нет. Старый BrowserToolbar пока сохранён.

Следующий этап по запросу пользователя: граф входа в сессию. На прежних
скринах On Console Message (BrowserSession) уже распознаёт session.started
и вызывает IsVisibleStarterWidgets. Перед заменой её тела требуется актуальный
скрин функции: прежняя схема показывала старые Browser и может содержать
дополнительные действия. Новая цепь, relay и видимость ещё не подключены.
Для итоговой политики четырёх браузеров см. FOUR_BROWSERS.md, раздел 5;
нативный WBP_Toolbar следует включить в управление видимостью отдельно.

## 26.10.2026 — BrowserSaved: геометрия подтверждена, Opacity требует исправления

Скрин15:19UTC подтверждает BrowserSaved: Anchors Min=Max=(0.5,0.5),
Alignment=(0.5,0.5), Position=(0,0), Size=(1223,1000), SizeToContent=false,
ZOrder=20, IsEnabled=true, IsVariable=true, Visibility=Collapsed.
На предыдущем скрине15:17UTC RenderScale=(1,1), но RenderOpacity=0.
В редактируемом InitialURL виден fourCenter, а tooltip ещё показывает panel=saved:
фиксация нового URL не подтверждена. На более позднем скрине эти поля не видны.
Следующий шаг: RenderOpacity=1; зафиксировать Enter полный URL
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=fourCenter;
проверить SupportsTransparency=true; Compile → Save. Visibility оставить Collapsed.
Вкладка на последнем скрине со *, Compile жёлтый; сохранение пока не подтверждено.
Графы/Play не проверены. После этого можно переходить к сверке существующей
логики четырёх Browser; старые экземпляры до переноса ссылок сохраняются.

## 26.10.2026 — BrowserNavigation проверен по скринам; следующий BrowserSaved

Скрины пользователя 15:14 UTC подтверждают полный InitialURL BrowserNavigation:
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=fourNavigation.
Anchors Min=Max=(0.5,1), Alignment=(0.5,1), Position=(0,-40), Size=(910,180),
SizeToContent=false, ZOrder=10, Visibility=Collapsed, IsEnabled=true,
IsVariable=true, RenderOpacity=1. SupportsTransparency закрыт tooltip и отдельно
не подтверждён этими скринами. Compile жёлтый, вкладка со *: Compile/Save ещё
не подтверждены. В Hierarchy появился WBP_Toolbar; его подключение/геометрия
не проверялись. Старые Browser пока сохранены.

Следующий ручной шаг: переиспользовать BrowserSaved в роли центрального окна,
сохранив имя. InitialURL=file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=fourCenter;
Anchors Min=Max=(0.5,0.5), Alignment=(0.5,0.5), Position=(0,0),
стартовый Size=(1223,1000), ZOrder=20, SizeToContent=false,
Visibility=Collapsed, IsEnabled/IsVariable/SupportsTransparency=true,
RenderOpacity=1, RenderScale=(1,1), затем Compile → Save.
Эти настройки BrowserSaved ещё не подтверждены. Динамические размеры и графы
подключаются в конце; в новой роли этот Browser показывает Saved ИЛИ List.

## 26.10.2026 — переход к BrowserNavigation

Пользователь попросил «дальше» после пояснения динамического размера BrowserEnvironment.
Его Designer-настройки подтверждены предыдущими скринами; Compile/Save отдельно
пока не подтверждены. Выдан следующий шаг для существующего BrowserNavigation:
Initial URL=file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=fourNavigation;
Anchors Min=Max=(0.5,1), Alignment=(0.5,1), Position=(0,-40), стартовый Size=(910,180),
ZOrder=10, SizeToContent=false, Visibility=Collapsed, IsEnabled/IsVariable/
SupportsTransparency=true, RenderOpacity=1, RenderScale=(1,1). Затем Compile → Save.
Navigation-настройки ещё не подтверждены. Размер приведён для базы1920×1080,DPI1;
viewport/DPI и динамический resize подключаются графами в конце. Имя сохраняем.

## 26.10.2026 — BrowserEnvironment: стартовая геометрия подтверждена скрином

Скрины пользователя 15:10–15:11 UTC подтверждают BrowserEnvironment: URL хвост
`/index.html?mode=unreal&panel=fourLeft` (полный путь не виден), SupportsTransparency=true,
IsVariable=true, RenderOpacity=1. На более позднем скрине Anchors Min=Max=(0,0),
Position=(40,40), Size=(426,900), Alignment=(0,0), SizeToContent=false,
ZOrder=10 (поле в фокусе), IsEnabled=true, Visibility=Collapsed.
Compile жёлтый, вкладка со звёздочкой: Compile/Save пока не подтверждены.
Пользователь повторно уточнил: ширина И высота левого Browser должны быть динамическими.
426×900 — исключительно стартовый размер. В конце настройки Designer требуется
подключить ui.ready/setViewport и ui.panel.resize → SetSize Canvas-слота
BrowserEnvironment по params.umgWidth/umgHeight. Без этой цепи UMG-размер
остаётся статическим. SizeToContent оставляем false; динамику обеспечивает протокол
Vue → Unreal. Основная колонка погоды/фильтров сохраняет ширину, этажи расширяют
общую область вправо; высота зависит от содержимого и ограничений viewport.
Граф и Play ещё не проверены. Следующее действие пользователя: Compile → Save.

## 26.10.2026 — BrowserSession: Designer-настройка подтверждена пользователем

Пользователь ответил «всё сделал дальше» после инструкции выставить BrowserSession:
Anchors Min=(0,0), Max=(1,1), Offsets все0, Alignment=(0,0), SizeToContent=false,
ZOrder=30, Visibility=Visible, IsEnabled=true, Compile → Save.
Принимаем это как подтверждение выполнения инструкции пользователем; свежего
скрина Slot нет. URL fourFullscreen виден на предыдущем скрине, полный путь
оставался обрезан полем. Play/вход не проверены; графы остаются прежними.

Следующий ручной шаг — существующий BrowserEnvironment для fourLeft, без
переименования: InitialURL=file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=fourLeft;
Anchors Min=Max=(0,0), Alignment=(0,0), Position=(40,40), Size=(426,900),
SizeToContent=false, ZOrder=10, Visibility=Collapsed, IsEnabled=true,
SupportsTransparency=true, IsVariable=true, RenderScale=(1,1), RenderOpacity=1.
Это стартовая геометрия для1920×1080,DPI1; динамические размеры и viewport/DPI
подключаются графами в конце. Настройки BrowserEnvironment ещё не подтверждены.

## 26.10.2026 — ручная настройка четырёх Browser начата с BrowserSession

По скринам пользователя 15:05–15:06 UTC: в wbp-idelpreview выбран BrowserSession,
Is Variable=true, Supports Transparency=true, Render Opacity=1, Render Scale=(1,1).
В Initial URL виден хвост `?mode=unreal&panel=fourFullscreen`; начало пути
за границей поля, поэтому полный URL отдельно не подтверждён. Целевой URL:
`file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=fourFullscreen`.
Имя BrowserSession сохраняем; в новой схеме он выполняет роль BrowserFullscreen.
Hierarchy всё ещё содержит 10 старых Browser. Скрины EventGraph показывают старые
ветви session.started/session.ended/data.response и relay на прежние Targets.
Их переделка отложена пользователем до конца настройки Designer.

Следующий ручной шаг (ещё не подтверждён): BrowserSession → Slot(Canvas Panel Slot):
Anchors Minimum=(0,0), Maximum=(1,1), Offsets Left/Top/Right/Bottom=0,
Alignment=(0,0), Size to Content=false, ZOrder=30. Behaviour: Visibility=Visible,
Is Enabled=true. Затем Compile → Save. Ожидается покрытие всей области Designer.
На полученных скринах Slot и Behaviour не видны, Compile жёлтый, вкладка со *;
сохранение после URL не подтверждено. Вход/Play и установленная Windows-сборка
этими скринами не проверены. После настройки нужен скрин Slot и Visibility.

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

## 26.10.2026 — пользователь задал новую схему четырёх областей

1) Левая: погода, под ней фильтры ИЛИ описание; справа от фильтров этажи после
выбора секции; ширина/высота Browser динамические, включая Android/ориентацию.
2) Компактная навигация по центру снизу.
3) Полноэкранный Browser: сессия и карточка квартиры.
4) Центральный Browser: избранное и список квартир.

Состав задан пользователем. Предложение механизма и ограничений:
idel-widget/docs/plans/four-browsers-2026-10-26.md (от папкиidel-widget —
docs/plans/four-browsers-2026-10-26.md). Это план, не реализация и не Playпроверка.
Создана интерактивная пространственная схема для обсуждения. Проверены8состояний,
ширины320/736 и переключение ориентации в Chrome; это только проверка схемы.
Текущие Vueисходники и separate-panels ZIP не изменены этим запросом.
Тулбар/выход/компас не распределены новым сообщением; не добавлять их произвольно.
Один левый Browser остаётся прямоугольным: пустота над этажами внутри общей
области требует отдельного решения hit test, не гарантировать пропуск через CSS.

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

## 26.10.2026 — иконка WBP_ToolbarButton настроена, Compile/Save подтверждены

Скрин пользователя 11:10 показывает Hierarchy
`WBP_ToolbarButton → ButtonMain → SizeBox_Icon → Image_Icon` и Preview=Desired.
В следующем Designer-состоянии проверено: `SizeBox_Icon` Width Override=18,
Height Override=18; в Slot(Button Slot) Horizontal Alignment=Center и Vertical
Alignment=Center; Visibility=`Not Hit-Testable (Self Only)`. У `Image_Icon`
в Brush → Image назначен asset `house`, Draw As=Image, Tint и Color and Opacity
белые; Selection=18×18. Visibility самого Image не проверена. Это подтверждает
отображение иконки, но пока она напрямую зафиксирована как `house`.

Compile дал зелёный статус `Good to go`. SavePackage в Output Log подтверждает
путь `/Game/idelnativeui/WBP_ToolbarButton` и файл
`D:/UE_PROJECTS/IDEL/Content/idelnativeui/WBP_ToolbarButton.uasset`.
Standalone/Play не проверялись.

Скрин 11:33 подтверждает `IconTexture` типа `Texture2D Object Reference`,
`Instance Editable` включён. Подключения графа: `Event Pre Construct` exec →
`Set Brush from Texture` exec; getter `Image_Icon` → Target; getter `IconTexture`
→ Texture; Match Size=false. Compile завершился зелёной галочкой. Затем выполнен
File → Save для `WBP_ToolbarButton`: звёздочка с вкладки исчезла, общий Unsaved
уменьшился с 15 до 14; другие ассеты не сохранялись. Целевая
конструкция универсального `WBP_ToolbarButton`: `IconTexture` (Texture2D Object
Reference) задаёт иконку экземпляра; необязательный `Label` (Text) — подпись
«Выбор квартир»; `Action` передаётся родителю через Event Dispatcher. Все PNG
импортируются один раз, нужная текстура выбирается в параметрах экземпляра.
`Instance Editable` позволяет задавать текстуру для экземпляра. Проверка показа
текстуры выполнена в `WBP_Toolbar`: в Hierarchy виден один экземпляр
`WBP_ToolbarButton` под `Canvas_Toolbar`, в Details → `Icon Texture` выбрана
`house`, значок отображается. Выделение экземпляра в Designer=100×40. `WBP_Toolbar`
скомпилирован (зелёный Compile) и сохранён (вкладка без `*`; общий Unsaved
изменился с 15 на 14). Play/Standalone не проверялись.

В тулбаре пока только один экземпляр; ещё шесть предстоит добавить и расположить.
Label, Action и Event Dispatcher пока не реализованы.

Продолжение 11:47: в Canvas Slot единственного экземпляра выставлены Position
X=0, Y=0, Size X=53.375, Y=48 (значения UMG; локаль редактора отображает запятую).
Compile дал зелёную галочку. После смены окна сохранение не подтверждено:
`WBP_Toolbar*`, общий Unsaved=15. Content Browser показывает импортированные
Texture2D `buildings`, `camera`, `eye_slash`, `gallery`, `heart`, `house`, `info`.
Попытки добавить второй экземпляр из Palette не изменили Hierarchy; актуально
остаётся один `WBP_ToolbarButton` с `house`. Play/Standalone не проверялись.

## 26.10.2026 — Hovered/Pressed подтверждены пользователем; передача в новый чат

Пользователь подтвердил: Hovered/Pressed настроены, Compile/Save выполнены.
Предыдущая инструкция задавала копирование Normal, Hovered Tint sRGB#F2F5E8
Alpha1, Pressed Tint#D9FF1A Alpha1, Normal Padding и Pressed Padding0.
Подтверждение относится к шагу целиком, нового скрина этих полей нет.
Следующий шаг: добавить внутрь ButtonMain иконку через Size Box18×18 → Image,
с центрированием в Button Slot и HitTestInvisible на Image, затем сделать
иконку параметром переиспользуемого WBP_ToolbarButton. Иконки лежат в пакете
output/umg-toolbar-2026-10-26/icons; Windows архив уже распакован под Content.
Управляет пользователь вручную, CUA остановлено по его просьбе.
Пользователь попросил создать новый чат с контекстом, цель — продолжить сборку
нативного UMG-тулбара, не переделывать Vue и погоду.

## 26.10.2026 — Normal компонента WBP_ToolbarButton проверен по скрину

Скрин07:33:19Z: ButtonMain.Style.Normal Image=None, Tint RGBA=(1,1,1,1),
Draw As=Rounded Box, Corner Radii=(4,4,4,4), Rounding Type=Fixed Radius,
Outline Width=0.5, Outline Alpha=0.24; linear RGB=(0.001518,0.001821,0.001821)
соответствует sRGB#050606. Use Brush Transparency=true. Normal настроен правильно.
Hovered/Pressed свёрнуты, настройка не подтверждена. Compile жёлтый,
WBP_ToolbarButton со звёздочкой,3 Unsaved — Compile/Save после стиля не подтверждены.
Следующая предложенная настройка: скопировать Normal в Hovered и Pressed,
Tint Hovered sRGB#F2F5E8, Pressed#D9FF1A, Alpha1; радиус/рамку сохранить,
Normal Padding и Pressed Padding=(0,0,0,0). Это предложенные эффекты,
а не считанные состояния выбранного узла Figma; выбранный узел их не содержит.
Нативные OnClicked, выделение состояния, иконки и Play пока не подключены.

## 26.10.2026 — WBP_ToolbarButton создан пользователем

Скрин Windows App07:26:48Z подтверждает WBP_ToolbarButton → корневая
ButtonMain, Is Variable=true, Is Focusable=true, Is Enabled=true,
Visibility=Visible, Render Scale=(1,1). Compile зелёный. На вкладке звёздочка,
в проекте3 Unsaved: Save нового компонента не подтверждён. Preview=Fill Screen,
большой прямоугольник не означает фиксированный полноэкранный размер экземпляра.
Style свёрнут: оформление и состояния ещё не подтверждены.
Следующий шаг: Style → Normal → Draw As=Rounded Box, Tint=White,
Outline Settings → Rounding Type=Fixed Radius, Corner Radii=(4,4,4,4).
Показанные числа — целевой дизайн базовой кнопки; Hovered/Pressed и иконки
ещё не настроены. Fill Canvas_Toolbar и Visibility контейнеров после прошлого
скрина отдельно не подтверждены. CUA не использовать, пользователь делает вручную.

## 26.10.2026 — ручная сборка WBP_Toolbar: контейнер добавлен

Пользователь убрал префикс Idel: актуальные имена WBP_Toolbar и планируемый
WBP_ToolbarButton. Пользователь подтвердил Width Override=293.5,
Height Override=104 у Size_Box_Toolbar, Compile/Save после задания размеров.
Скрин Windows App 07:23:58Z подтверждает иерархию WBP_Toolbar →
Size_Box_Toolbar → Canvas_Toolbar и режим предпросмотра Desired.
Canvas выбран, Selection:0×0; у Horizontal/Vertical Alignment выбраны
Left/Top, а не Fill. Следующий шаг — обе крайние правые иконки Fill
в Slot(Size Box Slot), затем Visibility контейнеров=Not Hit-Testable
(Self Only). Behaviour на скрине свёрнут, Visibility не подтверждена.
На скрине жёлтый Compile, звёздочка WBP_Toolbar, 2 Unsaved: сохранение
после добавления Canvas ещё не подтверждено. Кнопок, событий и Play пока нет.
Действия выполняет пользователь; CUA-управление остановлено по его просьбе.
Папка /Game/idelnativeui ранее создана через CUA; точный путь нынешнего
WBP_Toolbar и факт переименования первоначального пустого ассета не подтверждены.

## 26.10.2026 — выбран нативный UMG-тулбар по Figma 98:5647

Пользователь отменил перенос погоды на этом этапе; теперь вручную собираем
только тулбар в Designer средствами Unreal, без Vue. Weather/прочие панели не меняем.
Источник: https://www.figma.com/design/6CMbTENNXdPzwWNL1VHH89/?node-id=98-5647

Подготовлен пакет `output/umg-toolbar-2026-10-26/`: семь оригинальных иконок,
PNG для импорта, Nunito SemiBold, схема Designer и README с точными настройками.
Планируемый отдельный `/Game/UI/Idel/Toolbar/WBP_IdelToolbar`: 293.5×104,
экземпляр ToolbarUMG в wbp-idelpreview: Anchors=(0,1), Alignment=(0,1),
Position=(40,-40), Size to Content=false. Файл Figma:667×288 с отступами80;
сама группа кнопок587×208, для интеграции выбрана база1920 и масштаб0.5.
Это подготовленная инструкция, а не уже созданный .uasset.

Локально подтверждены загрузка семи PNG, размеры/позиции иконок, отсутствие
переполнения текста, визуализация раскладки. UE Designer, импорт, события,
Compile/Save/Play/Standalone ещё не выполнены. Полная инструкция:
`../output/umg-toolbar-2026-10-26/README.md`.

Прежнее временное растягивание пяти HUD Browser отложено: полноэкранные слои
требуют решения ввода. BrowserToolbar пока сохраняем из-за ссылок и обмена
материалами/данными; его Collapsed не уменьшает количество экземпляров браузера.
Нативную кнопку выхода пользователь также выбрал ранее, её создание не подтверждено.

## 26.10.2026 — PIE выявил старые размеры слотов; сначала исправить масштаб

Пользователь прислал полную OpenApartmentPanels: старая цепь ещё действует,
CacheApartmentBasePositions → Ready Branch → ApartmentPanelsActive=true →
CloseNavigationDesciption → BrowserApartmentLeft/Right Visible →
ConfigureApartmentBrowser(Left/Right). Правки новой OpenApartmentPanels пока не выданы.

Затем пользователь показал PIE и Designer: BrowserToolbar Size=(294,106),
Anchor Min=Max=(0,1), Position=(40,-40), Alignment=(0,1);
BrowserEnvironment Size=(297,312), Anchor Min=Max=(0,0), Position=(40,40).
В PIE панели выглядят очень маленькими. Это ожидаемый конфликт новых hud URL
с прежними компактными слотами: createLayoutRuntime для hud* масштабирует
полный макет относительно 1920×1080 по фактическому размеру самого Browser.
Форма входа отображается; вход/кнопки не подтверждены. В журнале видны chunks
data.response, в том числе с requestId старого apartmentLeft; они не доказывают
готовность всей новой компоновки. Это PIE, не подтверждение Standalone.

Выдана промежуточная проверка масштаба (ещё НЕ выполнена):
1. Остановить Play.
2. Внутри функции UpdateIdelLayout временно отсоединить белый выход **фиолетового
   Function Entry** от старой логики. Узлы не удалять, вызовы Construct/Tick
   не менять. Функция void вернётся без прежних SetSize/SetPosition.
3. Для пяти текущих Browser (Session/Environment/Toolbar/Navigation/ApartmentRight)
   в Designer: Anchors Min=(0,0), Max=(1,1); Offsets Left/Top/Right/Bottom=0;
   Alignment=(0,0); Size to Content=false; Render Transform Scale=(1,1).
   Сохранить прежнюю Visibility, сами URL/имена, пока не менять ZOrder.
   При stretch вместо Size X/Y могут отображаться Right/Bottom — это отступы,
   здесь нули. Не назначать 294×106 или 297×312 самим новым hud Browser.
4. Compile/Save. Проверить в обычном PIE без максимизации только размер
   панелей на главном экране после входа. Ожидается видимая панель 294×106
   логических px **внутри** полноразмерного Toolbar Browser, а не микромакет.

Это временное отключение старого layout и визуальная проверка. Нативный ввод
пяти полноразмерных прозрачных слоёв ещё не реализован: после растяжения возможен
перехват кликов верхним Browser. Не отмечать это завершением интеграции.
OpenApartmentPanels/ConfigureApartmentBrowser ещё старые и переделываются далее.

## 26.10.2026 — шаг 7 подтверждён; далее OpenApartmentPanels

Пользователь подтвердил: ui.panel.close подключён к BrowserSession,
In Visibility=Not Hit-Testable (Self & All Children), Compile/Save выполнены.
По выданному шагу 7 это приём события именно из On Console Message(BrowserSession)
и переключение нативного слоя BrowserSession после локального закрытия Saved/Gallery.
Подтверждение — сообщение пользователя; скрин ветки и Play отдельно не проверены.

Следующий этап 8: перенос открытия квартир на новые hud-режимы. Запрошен
актуальный полный скрин функции `OpenApartmentPanels`, включая вход и конец.
Старая версия использовала CacheApartmentBasePositions, ApartmentPanelsActive,
CloseNavigationDesciption, BrowserApartmentLeft/Right и ConfigureApartmentBrowser.
Не удалять/не заменять их вслепую до сверки со скрином: в новых hud-режимах
нет старого IdelPanel.setConstraints, а фильтры теперь находятся BrowserEnvironment,
секции — BrowserNavigation, компактная карточка — BrowserApartmentRight,
полный список/подробности — BrowserSession. Изменения шага 8 пока не выданы.
Layout, квартирный relay, общий нативный ввод и Play остаются незавершёнными.

## 26.10.2026 — открытие Saved исправлено; следующий шаг: закрытие

После инструкции исправить Target верхнего Set Visibility пользователь ответил
«сделал дальше». Принимаем это как подтверждение предыдущего шага, включая
предписанные Compile/Save; свежий скрин отдельно не прислан. В ui.favorites
SetVisibility(Visible), ExecuteJavascript(saved), SetRenderOpacity(1.0) направлены
на BrowserSession; IDEL_MATERIALS ExecuteJavascript на предыдущем скрине уже тоже
имел Target=BrowserSession. Работа Saved в Play не проверена.

Ручной шаг 7 (выдан, ещё не подтверждён): EventGraph → On Console Message(BrowserSession).
В конце прежней цепи session.started/session.ended/data.response использовать
свободный False у Branch, Condition которого проверяет `"method":"data.response"`.
Его False → новый Branch.Exec. Если False уже занят — не разрывать соединение,
сначала сверить текущий граф со скрином пользователя.

```text
Message именно BrowserSession → новый Contains.Search In
Contains.Substring = "method":"ui.panel.close"
Contains.Return Value → новый Branch.Condition
Branch(data.response).False → новый Branch.Exec
новый Branch.True → Set Visibility.Exec
Get BrowserSession.Browser Session → Set Visibility.Target
In Visibility = Not Hit-Testable (Self & All Children)
```

Новый Branch.False и Set Visibility.Then свободны. Прежний ui.panel.close от
BrowserSaved пока не менять: он относится к старому браузеру, который ещё существует.
Новая ветка нужна потому, что Saved теперь отправляет закрытие через BrowserSession.
Vue само закрывает Saved и возвращает своё представление; здесь только меняется
нативная видимость/приём мыши, без IdelSession.reset и без дополнительных JS-вызовов.
Compile → Save → скрин новой ветки. Это промежуточное подключение закрытия Saved/
галереи, не универсальный маршрутизатор ввода всех пяти полноразмерных слоёв.
Полные карточки, layout, оставшиеся relay, удаление лишних Browser и Play ещё впереди.

## 26.10.2026 — проверка шага 6: подключить Target у Set Visibility

Пользователь отменил запрос всех изменений разом и вернулся к проверке по скринам.
На `Windows App Appshot 2026-10-26T05-53-06.393Z.png`:

- Верхний Execute Javascript с чтением IDEL_MATERIALS остаётся на BrowserToolbar — верно.
- Execute Javascript `window.IdelWidget.setState({view:"saved",hidden:false});`
  и Set Render Opacity(1.0) уже имеют Target=BrowserSession.
- Нижний Execute Javascript при IDEL_MATERIALS также получает Target=BrowserSession:
  `window.IdelApartments.setMaterials(JSON);`. Это наблюдаемое перенаправление материалов,
  но Compile/Save пока не подтверждены.
- У верхнего Set Visibility(Visible) Target **не подключён, отображается self**.
  Требуется `Get BrowserSession.Browser Session → этот Set Visibility.Target`.
  Значение In Visibility оставить Visible. Не делать замену Target=Self.

На скрине Compile жёлтый и `1 Unsaved`. Шаги открытия Saved и передачи материалов
считать частично собранными, пока не исправлен Target и не выполнены Compile/Save.
После этого нужен следующий этап обработки закрытия/модального ввода в BrowserSession.
Play/Standalone пока не проверены.

## 26.10.2026 — шаг 5 подтверждён; следующий шаг: открытие Saved в Overlay

Пользователь подтвердил: BrowserSaved возвращён в начало IsHiddenStarterWidgets;
Target BrowserExit заменён на BrowserApartmentRight, In Visibility=Collapsed,
Compile и Save выполнены. Исходную цепь скрытия сохраняем, BrowserSession в конце
Visible. Это подтверждение пользователя, Play не проверен.
Коррекция BrowserApartmentRight=Visible в IsVisibleStarterWidgets после прежнего
ошибочного Collapsed на скрине отдельно пока не подтверждена; при проверке помнить.

Ручной шаг 6 (выдан, ещё НЕ подтверждён): EventGraph → обработчик
On Console Message(BrowserToolbar) → ветка `"method":"ui.favorites"`.
Только у трёх узлов, ранее направленных на BrowserSaved, заменить Target на BrowserSession:

```text
Set Visibility: Target=BrowserSession, In Visibility=Visible
 → Execute Javascript: Target=BrowserSession,
   Script Text=window.IdelWidget.setState({view:"saved",hidden:false});
 → Set Render Opacity: Target=BrowserSession, In Opacity=1.0
```

Белые провода сохранить. Предыдущий Execute Javascript с получением материалов
`console.log("IDEL_MATERIALS:"+JSON.stringify(window.IdelApartments.getMaterials()));`
остаётся на BrowserToolbar. Не переименовывать переменную BrowserSaved и не менять
все ссылки глобально: её другие применения ещё переносятся отдельными шагами.
Следом предстоят перенаправление IDEL_MATERIALS и обработка ui.panel.close от
BrowserSession. Пока они не подключены, не проверять Saved как завершённую интеграцию.
Compile → Save → скрин ветки ui.favorites. Play пока не запускать.

## 26.10.2026 — уточнение по скрину: Collapsed поставлен в функции показа

На пользовательском скрине `Windows App Appshot 2026-10-26T05-40-45.510Z.png`
открыта **IsVisibleStarterWidgets**. BrowserSession=Not Hit-Testable
(Self & All Children), Environment/Toolbar=Visible, но ApartmentRight=Collapsed.
Compile зелёный, All Saved. Это сохранённое отклонение от шага 4: у правого
браузера в функции показа требуется вернуть **Visible**.

Исправление (ожидает подтверждения):
`IsVisibleStarterWidgets → Set Visibility(Target=BrowserApartmentRight)
→ In Visibility=Visible → Compile → Save`.
После этого открыть **другую** функцию `IsHiddenStarterWidgets` и только там
заменить Target BrowserExit на BrowserApartmentRight, оставить In Visibility=Collapsed.
BrowserSession в конце IsHiddenStarterWidgets должен быть Visible.
Шаг 5 по этому скрину не подтверждён: функция скрытия на нём не показана.
Не переносить остальные настройки видимости между двумя функциями.

## 26.10.2026 — шаг 4 сохранён; следующий шаг: скрытие после выхода

Пользователь подтвердил обе правки `IsVisibleStarterWidgets`, Compile и Save:
BrowserSession → `Not Hit-Testable (Self & All Children)`;
BrowserEnvironment/BrowserToolbar → Visible; последний Set Visibility.Target
теперь BrowserApartmentRight вместо BrowserExit, значение Visible.
Белая цепь сохранена по инструкции. Это подтверждение пользователя, не Play.

Пользователь попросил простые следующие шаги давать текстом со стрелками;
сложные схемы по-прежнему можно давать изображением.

Ручной шаг 5 (выдан, ещё НЕ подтверждён): открыть `IsHiddenStarterWidgets`.
У существующего Set Visibility с Target=BrowserExit заменить только синий Target:
`Get BrowserApartmentRight.Browser Apartment Right → Set Visibility.Target`.
In Visibility оставить `Collapsed`. Остальные узлы и белую цепь не менять.
Ожидаемый порядок по сохранённой исходной функции:
`Entry → BrowserSaved(Collapsed) → BrowserToolbar(Collapsed)
→ BrowserEnvironment(Collapsed) → BrowserApartmentRight(Collapsed)
→ BrowserNavigation(Collapsed) → BrowserSession(Visible)`.
BrowserSession в конце Visible — он показывает старт/вход. Здесь не применять
послелогинный HitTestInvisible из шага 4. Compile → Save → подтверждение.
Лишние Browser ещё не удаляются, layout и общий ввод впереди, Play не проверен.

## 26.10.2026 — шаги 1–3 сохранены; следующий шаг: показ после входа

Пользователь подтвердил: data.request собран по шагу 3, Compile и Save выполнены.
Это сохранение того же WBP закрывает и прежний несохранённый статус шага 2.
Текущие подтверждённые изменения `/Game/wbp-idelpreview`:

1. `ui.presentation.description`: Execute Javascript.Target=BrowserEnvironment.
2. `data.response` от BrowserSession: четыре последовательных Execute Javascript
   с Target BrowserToolbar → BrowserNavigation → BrowserEnvironment → BrowserApartmentRight;
   Script Text=`window.IdelData.receive((JSON).params);`.
3. `data.request` BrowserEnvironment: False прежнего Branch(scene.setSeason)
   → новый Branch.Exec. Contains по исходному Message, Substring=`"method":"data.request"`
   → Condition; True → Execute Javascript. Target=BrowserSession;
   Script Text=`window.IdelData.handleRequest((JSON).params);`, JSON от прежнего Replace.

Это подтверждения пользователя о сборке/Compile/Save, не проверка Play/Standalone.
Скрин окончательного шага 3 отдельно не прислан. Остальные старые Browser пока существуют.

Следующий ручной шаг 4 (ещё НЕ выполнен):
`../output/five-browsers-integration-2026-10-26/step-04-session-started.png`.
Функция `IsVisibleStarterWidgets`, вызываемая прежней веткой session.started.
Белый порядок сохранить:
`Entry → Set Visibility(BrowserSession) → Set Visibility(BrowserEnvironment)
→ Set Visibility(BrowserToolbar) → Set Visibility(BrowserApartmentRight)`.
Правки:

- У BrowserSession установить In Visibility=`Not Hit-Testable (Self & All Children)`
  (ESlateVisibility::HitTestInvisible), чтобы слой оставался видимым и не принимал мышь
  после завершения входа. Условия открытия последующих модальных экранов ещё предстоят.
- Последнему Set Visibility дать Target от Get BrowserApartmentRight вместо BrowserExit.
  Его In Visibility=`Visible`, как и у Environment/Toolbar. Прежние getter и другие
  ссылки BrowserExit не удалять на этом шаге. BrowserNavigation сюда пока не добавлять.

Compile → Save → скрин функции. Layout, общий ввод и переключение видимости
полноэкранного слоя ещё не готовы, Play пока не запускать.
Проверка лимита перед схемой: использовано 54%, осталось 46%; остановка при ≤20% остатка.
Ниже — история; прежние статусы «шаг 3 не выполнен / Save шага 2 ожидается» заменены выше.

## 26.10.2026 — следующий ручной шаг: data.request BrowserEnvironment

Пользователь сообщил о Compile шага 2. На следующем скрине
`Windows App Appshot 2026-10-26T05-14-05.635Z.png` Compile зелёный,
но вкладка со звёздочкой и `1 Unsaved`: Save шага 2 ещё не подтверждён.
На скрине EventGraph → On Console Message (BrowserEnvironment):
Exec → Branch(scene.setTime); False → Branch(scene.setWeather);
False → Branch(scene.setSeason). Season.True → прежний Print String(Hello)
→ Handle Season Command. Season.False свободен. Общий Replace получает Message
именно BrowserEnvironment, удаляет IDEL: и отдаёт JSON в прежние три Handle*.

Подготовлена схема ручного шага 3 (ещё НЕ выполнен):
`../output/five-browsers-integration-2026-10-26/step-03-environment-data-request.png`.
Season.False → новый Branch.Exec; его Condition от нового Contains.Return Value,
Search In=Message BrowserEnvironment, Substring=`"method":"data.request"`.
Branch.True → новый Execute Javascript.Exec; Target от Get BrowserSession.
Существующий Replace.Return Value дополнительно → новый Append.B.
Append.A=`window.IdelData.handleRequest((`, C=`).params);`, Return Value → Script Text.
Новый Branch.False и Execute Javascript.Then свободны. Погодную белую цепь и её
JSON-провода сохранить. Compile → Save → скрин; Play остаётся непроверенным.

Для дизайнера подготовлена отдельная спецификация:
[FIVE_BROWSERS_DESIGNER.md](FIVE_BROWSERS_DESIGNER.md). Все пять Browser в новой
целевой компоновке равны viewport (1920×1080 при базе), Position=(0,0), Anchors
Min=(0,0), Max=(1,1), Offsets=0, Alignment=(0,0), Auto Size=false.
Внутренние области задаёт CSS; их размеры перечислены отдельно. Размеры UMG
пока НЕ применять: старый UpdateIdelLayout ещё не заменён, ввод не подключён.

## 26.10.2026 — ручные шаги 1–2: описание и data.response

Шаг 1 подтверждён пользователем: `Get BrowserEnvironment.Browser Environment`
подключён к `Execute Javascript.Target` в ветке `ui.presentation.description`,
Compile и Save выполнены. Script Text собирается прежними Replace/Append;
остальная ветка не менялась. Проверка Play ещё не выполнена.

Шаг 2 подтверждён скриншотом пользователя «Windows App Appshot
2026-10-26T05-10-57.148Z.png»: в ветке `data.response` третьему из четырёх
последовательных Execute Javascript назначен Target=BrowserEnvironment
вместо BrowserApartmentLeft. Белая цепь:
`Branch.True → Execute JS(BrowserToolbar) → Execute JS(BrowserNavigation)
→ Execute JS(BrowserEnvironment) → Execute JS(BrowserApartmentRight)`.
Общий Append.Return Value подключён к четырём Script Text;
Replace.Return Value → Append.B сохранён. Append:

```text
A = window.IdelData.receive((
B ← Replace.Return Value (Message BrowserSession без префикса IDEL:)
C = ).params);
```

На этом скрине Compile жёлтый и `1 Unsaved`: **Compile/Save шага 2 пока
не подтверждены**. Пользователю указано выполнить их. Следующая точка осмотра:
`On Console Message (BrowserEnvironment)` с погодными обработчиками, чтобы
добавить обратный `data.request` к BrowserSession, сохранив текущую белую цепь.
Нативный ввод, layout, удаление лишних Browser и общий Play ещё не готовы.

Ниже — история подготовки; прежний статус «шаг 1 не выполнен» заменён
подтверждением выше. Остаток пятичасового лимита при текущей проверке — 57%.

## 26.10.2026 — продолжение вручную по схемам

Пользователь отменил работу агента, затем управление ведущим через CUA и вернулся
к ручной сборке по изображениям. Luna/high остановлен и закрыт. Графовое
перенаправление описания **не выполнено**: Execute Javascript.Target остаётся
BrowserDescription. Пользователь ранее подтвердил все пять URL + Compile/Save.
При последующем осмотре ведущий отменил случайный Comment через Edit → Undo Add Node;
функциональные узлы и провода не менялись, последующий Compile/Save не выполнялся.

Ручной шаг 1: [схема Target описания](../output/five-browsers-integration-2026-10-26/step-01-description-target.png).
В EventGraph, ветка `ui.presentation.description`: новый Get BrowserEnvironment,
его синий выход → Execute Javascript.Target вместо BrowserDescription.
Append/Replace/Script Text, белые провода и существующие SetVisibility на
BrowserDescription сохранить. Compile → Save → скрин соединения и Compile.
Подтверждение этого шага и Play ещё ожидаются. Это не вся интеграция пяти Browser.

Новая пользовательская граница: остановить работу, если останется ≤20% пятичасового
лимита. Последняя проверка перед ручным этапом: использовано 30%, осталось 70%.

## 26.10.2026 — пункт 3 начат: осмотр Windows и открытого WBP

По запросу пользователя Computer Use выполняет субагент GPT-5.6 Luna/high;
ведущий выдаёт ограниченный шаг и проверяет результат перед следующим.
Осмотр агента: Windows App `com.microsoft.rdc.macos`, `95.79.56.66:33890`
доступен; открыт `/Game/wbp-idelpreview`, Designer, `CanvasPanel_66`, Play остановлен,
`All Saved`, Compile зелёный. Перечислены 10 Browser: BrowserSession,
BrowserEnvironment, BrowserToolbar, BrowserApartmentLeft, BrowserApartmentRight,
BrowserSaved, BrowserExit, BrowserNavigation, BrowserDescription, BrowserApartmentList.
В кратком отчёте агента ошибочно указано 9; по перечислению 10, число сверяется.

Пользователь сообщил, что создал копию WBP и разрешил менять именно открытый
`wbp-idelpreview`. Через Проводник агент подтвердил новый runtime **в прежней папке**
`D:\UE_PROJECTS\IDEL\Content\idel-widget\`: assets, index.html, five-browsers.css,
build/app.js. Рекомендованная отдельная папка выпуска фактически не использована.

Подтверждено пользователем 26.10: **все пять Initial URL вставлены вручную,
Compile и Save выполнены**. Это заменяет прежний неподтверждённый статус попытки
ввода через CUA/RDP. Фактический mapping:
BrowserSession→hudOverlay, BrowserEnvironment→hudLeft, BrowserToolbar→hudToolbar,
BrowserNavigation→hudNavigation, BrowserApartmentRight→hudRight с этим фактическим
путём. Имена виджетов сохранены; прямой URL каждого:
`file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=<профиль>`.
Схема: `../output/five-browsers-integration-2026-10-26/five-browser-settings.png`.

Следующий ограниченный шаг выдан Luna/high: в обработчике
`ui.presentation.description` перенаправить только `Execute Javascript.Target`
с BrowserDescription на BrowserEnvironment, сохранив Script Text и белую цепь.
Старые SetVisibility пока не переносить на Environment: `visible:false` описания
не должен скрывать погоду. Результат этой правки ещё ожидается. Лишние Browser,
старый layout, relay остальных сообщений и ввод ещё не переделаны. Play не проверен.

История неудачной попытки агента (не итоговая инструкция):
первоначальный ввод BrowserSession дал повреждённую строку через CUA/RDP;
ведущий обнаружил её на скриншоте и остановил агента до сохранения.
Агент подтвердил: изменял только BrowserSession, остальные URL не трогал,
Compile/Save/Play не выполнял. Ctrl+Z не подтвердил восстановление;
вкладка закрыта, остался 1 Unsaved. Выдано восстановление ассета через UI Reload
и отдельная проверка передачи текста в Notepad. После этого пользователь взял
ввод URL на себя и подтвердил Compile/Save пяти новых значений, см. выше.
Удаление лишних Browser, полноразмерные слоты, relay, маршрутизация мыши
и проверка Play пока **не подтверждены**.
В `output/five-browsers-integration-2026-10-26/dispatch-browser-message.js` подготовлен
черновик JS для будущего Execute Javascript; синтаксис проверен Node, в WBP он
не установлен и в архив выпуска не включён. Это не проверка работы интеграции.

## 26.10.2026 — пункт 2: архив пяти браузеров для переноса

Выпуск `idel-widget-2026-10-26-five-browsers-full.zip` содержит пять новых режимов,
сборку, CSS, assets и инструкции. [Перенос и URL](FIVE_BROWSERS.md#выпуск-для-переноса--26102026).
Целевая отдельная папка: `D:\UE_PROJECTS\IDEL\Content\idel-widget-five-browsers-20261026\`.
Архив не содержит `.uasset` и не меняет текущий WBP. Все пять страниц требуют
полноразмерных Browser и отдельного подключения relay/ввода. Перенос на Windows,
графы и успешная работа в Standalone пока не подтверждены. Статусы ниже исторические.

## 25.10.2026 — пункт 1: веб-компоновка в пять браузеров

Реализованы `hudLeft`, `hudToolbar`, `hudNavigation`, `hudRight`, `hudOverlay`.
Описание и квартирные фильтры/этажи объединены с погодой в левом браузере;
Toolbar остаётся слева снизу, Navigation по центру снизу, компактная карточка
с уведомлениями и выходом справа. Вход, список квартир, подробности и модальные
экраны используют Overlay. Прежние URL сохранены.

Точные URL, расположение, API обмена и проверка: [FIVE_BROWSERS.md](FIVE_BROWSERS.md).
Все пять новых браузеров рассчитаны на размер viewport; сообщают `ui.input.regions`,
но нативная маршрутизация мыши ещё не реализована. Без неё прозрачные слои могут
перекрывать друг друга и камеру. Это готовая веб-часть, **не готовая интеграция WBP**.
Chrome с тестовыми API: build, session/panels/presentation-panels/apartment-views/
five-browsers проверки прошли; десять циклов Saved прошли. Play/Standalone,
packaged build и touch не проверялись. ZIP и `.uasset` этим шагом не менялись.
Исторические инструкции ниже не заменяют подключение новых пяти режимов.

## 25.10.2026 — статический разбор присланного WBP, правки ожидают согласования

Пользователь передал wbp-idelpreview.uasset (SHA256 264cbca6d5ec47c1a5bdad08e8597d8b399e855f328a8f7f519e58371027d8fb), описал отказ Standalone после переключения секции/повторного Saved и прислал видео 22:40:25. UAssetAPI v1.1.0/UE5.7 прочитал 581 exports/175 imports; проверены скомпилированные Kismet-вызовы. В WidgetTree10 WebBrowser. Смена Visible/Collapsed совпадает с классом проблемы Epic UE-171882 (>5 браузеров), но причина наUE5.7 в этом проекте ещё не доказана. Saved закрывается через настоящий Collapsed и повторно открывается Visible/opacity1; старую гипотезу «только прозрачный слой после закрытия» байткод не подтверждает. Найден конкретный дефект HideBrowsersExcept: Array_Contains(KeepOpen,Temp_object_Variable), временная ссылка не присваивается; надо проверять AsWebBrowser. Вызовов функции внутри WBP нет, причинность не заявлена. В HandlePresentationCameraCommand Found и break сбрасываются на каждом вызове. Правый data.request здесь содержит JSON, прежний пустой Append.B уже не наблюдается. Дополнительно session.ended не закрывает квартирные панели/Description, ApartmentPanelsActive никогда не сбрасывается вfalse внутри файла. Vue на Windows неизвестной версии. Предложены отдельная диагностическая копия, проверка доставки кликов/JS/рендера и эксперимент с opacity+HitTestInvisible, затем повторные сценарии. Это анализ и предложение, НЕ внесённая правка и НЕ тест Play. Сам uasset не изменён, Unreal не управлялся. Полный отчёт и доказательства: output/uasset-review-2026-10-25/REVIEW.md, compiled-logic.txt, browser-settings.json, repro-contact.jpg.

## 23.10.2026 — уточнение наведения и новая запись Standalone

Пользователь уточнил: цвет кнопки при наведении НЕ меняется, появляется только описание/подсказка. Предыдущую формулировку «наведение работает» нельзя трактовать как подтверждение HTML hover. Запись «Запись экрана 2026-10-23 в 13.01.10.mov» (20,48 с) просмотрена по кадрам: отдельное окно IDEL (64-bit Development PCD3D_SM6), стартовый логотип, кнопка «Начать демонстрацию», счётчик «Подготовка данных: 11 из 15». На ранних кадрах видны сообщения отладки; форма входа на просмотренных кадрах не появляется. Пользователь сообщает, что кнопки и обновление не работают. Это подтверждает показ UI, но не устанавливает причину сбоя ввода или зависания. Кадр: output/startup-video/standalone-no-input-17s.png. Следующая ручная проверка — Project Settings → Engine → Input → Mouse Properties → Use Mouse for Touch; состояние пока неизвестно. Если включено, временно выключить и повторить Standalone; это диагностический тест, ещё не выполнен. Другие параметры не менять.

## 23.10.2026 — Standalone: наведение работает, нажатия кнопок не работают

Пользователь уточнил: Standalone Game из редактора, не packaged exe. BrowserSession и остальные веб-панели не реагируют на клики; при наведении на кнопку появляется надпись. Если закрыть BrowserSession и оставить погоду, камера вращается, но кнопки погоды также не работают. Это подтверждение сбоя нажатий в Standalone, не отсутствия всего интерфейса. Исправление фокуса ранее сохранено, но его состояние после восстановления проекта отдельно не сверено; успешный результат не подтверждён. Свежая SyntaxError после чистого запуска не подтверждена. Далее проверить обработчики мыши и Enhanced Input в действующих PlayerController/Pawn, возможный захват мыши камерой. Перехват пока гипотеза. По этому сообщению графы и настройки не менялись.

## 23.10.2026 — фокус BrowserSession: контроллер сохранён, проверка ввода продолжается

Тестовая правка выполнена субагентом gpt-5.6-luna/low через Windows App/CUA по разрешению пользователя «go». В BP_CameraPlayerController.EventGraph после прежнего BeginPlay/настройки ввода белая цепь теперь: Set Show Mouse Cursor (true).Then → Create Wbp-idelpreview Widget.Exec; Create.Then → Add to Viewport.Exec; Add.Then → Set Input Mode Game And UI.Exec; последний Then свободен. Ведущий агент лично проверил фактические связи через меню пинов Jump to Connection: Show.Then ведёт к Create Widget, Input.Exec приходит от Add to Viewport (Windows 10:45–10:46). Положение нод на холсте осталось прежним и не отражает порядок выполнения. Это сохранённый диагностический вариант, работоспособность ввода ещё не подтверждена.

Данные: Self → Create.Owning Player; прежний провод Player Controller в Input сохранён (Self по осмотру субагента); Create.Return Value → Add.Target и Get BrowserSession.Target; Get BrowserSession.Browser Session (Web Browser Object Reference) → Input.In Widget to Focus. Input: Do Not Lock, Hide Cursor During Capture=false, Flush Input=false. Зелёный Compile подтверждён агентом и скриншотом ведущего. Сохранён только BP_CameraPlayerController; звёздочка исчезла, счётчик 5→4 Unsaved, остальные изменения не сохранялись вместе с ним. Доказательство связи Add→Input: output/startup-video/input-focus-verified.png.

Первоначальный запуск был отменён на Save Content и не является тестом. После сохранения контроллера субагент запустил отдельное окно IDEL (64-bit Development PCD3D_SM6), видел загрузку сцены, но не увидел стартовую кнопку/форму; Tab+Enter результата не дали. Вход гостем и погода не проверены. Этот запуск не подтверждает исправление ввода; агенту передано сравнение Selected Viewport PIE и Standalone с ожиданием загрузки и проверкой новых ошибок журнала. Активный Play не максимизировать. Vue/сборка/архив не менялись, локальные npm-тесты для изменения Unreal не запускались.

Дополнительный тест субагента: в отдельном Development-окне и при попытке Selected Viewport стартовая форма не наблюдалась; гость/погода не проверены. В Output Log видны многочисленные Unexpected token ')', однако журнал не был очищен до этих запусков и времена строк не показаны. Поэтому возврат ошибки после пользовательского исправления НЕ подтверждён. Следующий диагностический запуск — очистить только вывод журнала, заново запустить Play и проверить новые строки. Сообщение пользователя об исчезновении ошибки сохраняет силу для его проверки.

## 23.10.2026 — пользователь исправил Append.B; SyntaxError исчезла, ввод ещё не работает

После инструкции соединить Replace.Return Value → Append.B в data.request BrowserApartmentRight пользователь сообщил: «Ошибка исчезла», но в запуске отдельного приложения интерфейс по-прежнему не реагирует. Отдельного подтверждения Compile/Save в этом сообщении нет. Запись «Запись экрана 2026-10-23 в 12.02.26.mov» просмотрена по извлечённым кадрам: отдельное окно IDEL (64-bit Development PCD3D_SM6), стартовый экран, предзагрузка 11 из 15; на ~40 с выводятся data.response для apartmentLeft и apartmentRight и data.cache.status. Значит, обработка запросов доходит до BrowserSession и он формирует ответы; получение и применение всеми панелями не проверено. Форма входа на просмотренных кадрах не открылась. Это не подтверждение исправления ввода и не доказательство, что ошибка загрузки или логирование блокируют мышь. Следующая проверка — актуальный BP_CameraPlayerController.BeginPlay, порядок Create Widget/Add to Viewport/Set Input Mode Game And UI, фокус и перекрытие UMG. Артефакты: output/startup-video/input-after-wire.jpg и input-after-wire-40s.png. Предыдущий статус «провод не исправлен» ниже исторический, заменён сообщением пользователя.

## 23.10.2026 — найден пустой JSON в data.request BrowserApartmentRight

Проверка агентом через Windows App/CUA (Windows 09:16–09:37): Output Log с фильтром SyntaxError содержит повторяющиеся LogBlueprintUserMessages от wbp-idelpreview_C_0: Uncaught SyntaxError: Unexpected token ')'. В /Game/wbp-idelpreview → EventGraph → цепь On Console Message (BrowserApartmentRight) обнаружен Append для window.IdelData.handleRequest: A=window.IdelData.handleRequest((, B не подключён и пуст, C=).params);. Return Value идёт в Execute Javascript.Script Text, Target=BrowserSession. Поэтому при выполнении получается window.IdelData.handleRequest(().params);. Локальная проверка Node vm.Script воспроизводит точно SyntaxError: Unexpected token ')'; аналогичная строка с корректным JSON синтаксически допустима. У просмотренной цепи BrowserApartmentLeft вход B подключён. Это конкретный найденный источник некорректного JavaScript, но полное происхождение всех ошибок и причина отсутствия кликов ещё не доказаны.

Исправление ещё НЕ выполнено: существующий Replace правой панели (Source String=Message именно BrowserApartmentRight, From=IDEL:, To=пусто) должен отдавать Return Value дополнительно в Append.B этой же панели, сохраняя провод в HandlePanelResize.Json String. Значения A/C, белую цепь Branch(data.request).True → Execute Javascript и Target=BrowserSession сохранить. Проверка после исправления: Compile, новый Play, убедиться, что эта ошибка не появляется, отдельно проверить стартовую кнопку и погоду в Standalone. История Output Log содержит старые ошибки — сравнивать новый запуск.

Диагностика: временная точка останова на другом Execute Javascript была поставлена и затем снята; в диагностическом Play она не сработала, две SyntaxError видны на старте. Play завершён. Save диалог при первоначальной попытке запуска отменён, Save All не выполнялся. В начале было 4 Unsaved, после операций с breakpoint 5 Unsaved; функциональные провода не менялись, Compile/Save агентом не выполнялись. Последняя диагностика запускалась через выбор Selected Viewport в меню, фактически появилось отдельное окно IDEL Preview; активное окно не максимизировалось. Точная Vue-сборка Windows не сверена. Доказательства: output/startup-video/right-panel-event.png и right-request-empty-json.png. Найденная цепь оставлена открытой.

## 23.10.2026 — поведение камеры секций: профиль сохранён, Play ожидает проверки

Агент через Windows App/CUA (Windows 22.15 22.10): в `/Game/OrbitCameraSystem/Settings/ViewTypes/DA_View_Section` включён `Force Entry Rotation` (Boolean=true), сохранён только этот Data Asset кнопкой Save его редактора. Диалог Check Out Assets при недоступном revision server: выбран единственный DA_View_Section → Make Writable; звёздочка ассета исчезла, счётчик вернулся с 2 к прежнему 1 Unsaved. Существующий `wbp-idelpreview` не сохранялся вместе с профилем, его изменения остаются в редакторе.

Сохранены Zoom Base=5000, Zoom Min=2000, Zoom Max=10000, Pan Radius=5000, Pitch Min=-80, Pitch Max=-20, Delta Z=150; Yaw Limit Enabled=false, Use Focal Length=false. BP_Section.VP_Section (BPC_EnvViewpoint) в шаблоне использует Viewpoint Type=DA_View_Section, Point Key=View.Section.Overview, Use Overrides=false. Экземпляры ещё не проверены. По осмотру MoveToViewpoint уже получает GetResolvedViewData, задаёт Focus/Zoom/Pan, а Branch по Force Entry Rotation управляет Entry Target Rotation → Forcing Entry Rotation=true → Rotation Timer; False выключает доворачивание. Tick содержит RInterp To к Entry Target Rotation. Графы камеры и обработчик Point ID не менялись.

Подтверждение: `output/section-camera-2026-10-23/profile-saved.png`. Это сохранение настройки в редакторе, НЕ подтверждение поведения в Play. Далее: экземпляры, три секции, повторный переход после ручного поворота/зума, ограничения, временный Zoom Base=7000 с возвратом 5000. Версия установленной Vue-сборки неизвестна; локальные runtime/build/ZIP не менялись.

### Проверка экземпляров — 23.10, Windows 22:25–22:44

В Main_WP → LI_IDEL (Edit) последовательно выбраны BP_Section_1…BP_Section_8 → компонент VP_Section. Во всех восьми экземплярах View Setup: Viewpoint Type=DA_View_Section, Point Key=View.Section.Overview, Use Overrides=false. Переопределения поведения не обнаружены; значения не менялись. BP_Section_1.PointID дополнительно прочитан: IDL_K1_S1. Пример подтверждения: output/section-camera-2026-10-23/instance-section7.png. Режим Level Instance закрыт через Cancel после просмотра без изменений; исходный 1 Unsaved остался. Проверка Play ещё впереди.


## 22.10.2026 — диагностика неотзывчивого старта через Windows App

Проверка агентом через CUA, окно 95.79.56.66:33890, Windows 20:39–20:56. Изменения Blueprint намеренно не вносились, Compile/Save не выполнялись; существующий индикатор 1 Unsaved был до проверки. Play завершён.

Подтверждено в редакторе:
- BP_CameraPlayerController.BeginPlay: прежний Add Mapping Context → Set Show Mouse Cursor=true → Set Input Mode Game And UI → Create Wbp-idelpreview Widget → Add to Viewport. Input Mode выполняется до Create/Add; In Widget to Focus пустой. Player Controller от Get Player Controller(0), Create.Owning Player=Self. Mouse Lock=Do Not Lock, Hide Cursor During Capture=false, Flush Input=false. Это кандидат для проверки фокуса, не установленная причина сбоя; прежняя инструкция ниже тоже оставляла Widget to Focus пустым.
- /Game/wbp-idelpreview: Construct → Sequence (Then0 — прежняя цепь Sky; Then1 → UpdateIdelLayout), Tick → UpdateIdelLayout. В осмотренном участке нет установки фокуса; вся цепь Sky не проверялась.
- Designer BrowserSession: stretch anchors (0,0)–(1,1), offsets=0, ZOrder=1, IsEnabled=true, Visibility=Visible. BrowserSaved: stretch, ZOrder=2, IsEnabled=true, Collapsed. BrowserApartmentList: Pos(0,0), Size(297,280), ZOrder=0, IsEnabled=true, Collapsed. Это начальные значения Designer, а не проверка runtime-перекрытия. Прочие Browser отдельно не проверены.
- Project Settings → Engine → Input → Use Mouse for Touch=false. Значение не менялось.

Воспроизведение в Play (Windows ~20:46): стартовый экран виден, статус «Подготовка данных: 11 из 15». Два обычных нажатия «Начать демонстрацию», затем Tab/Enter и нажатие с удержанием 250 мс не открыли форму. При запуске на экране два сообщения `Uncaught SyntaxError: Unexpected token ')'`; источник/строка не определены, связь с отказом клика не доказана. Это новое подтверждение сбоя в CEF/Unreal, не результат проверки в Chrome. Использовано немаксимизированное окно Preview; активный Play не увеличивался.

Исправление пока НЕ подтверждено. Следующие диагностические проверки: установить получателя мыши в runtime (Widget Reflector/hit testing); сравнить запуск с явным фокусом после Create Widget/Add to Viewport, направляя его в BrowserSession; найти конкретный Script Text, вызвавший SyntaxError, и проверить итоговую строку JS. Проверять по одному изменению и повторным запускам. Не считать пустой Widget to Focus, ошибки JS или загрузку 11/15 доказанной причиной без сравнения.

## Список и подробная карточка — выпуск 22.10.2026

Актуальная полная последовательность: [APARTMENT_VIEWS.md](APARTMENT_VIEWS.md). Это самостоятельная инструкция с 11 изображениями, всеми именами/типами переменных, Canvas/URL, Exec/data-пинами и полным JS; заменяет прежние предложения подключения новых List/Details. Общие Left/Right уже собраны пользователем до request/resize с зелёным Compile/Save. Response → Left/Right ещё требует подтверждения; List/Details и новые функции в Unreal ещё не собраны/не проверены.

В текущих Vue/build реализованы отдельные panel=apartmentList и apartmentDetails: видимость через ui.panel.resize, defer=1, silent IdelWidget.applyApartmentState с пропуском собственного panel и без эха. UI списка, компактной карточки и подробностей переиспользован. Исправлено переполнение изображения в списке. BrowserSession остаётся владельцем API; токены/личные записи не передаются этим общим каналом. Материалы из квартирных view можно передать Saved/Toolbar отдельным дополнением листа 11; обратные команды Saved и серверное избранное не объявлены готовыми.

Chrome: build, npm test, panels.test.cjs, apartment-views.test.cjs, apartment-panels.test.cjs, combined-panels.test.cjs, apartments.test.cjs — PASS. Live read-only скрины List/Right/Details (API-квартира 1248 для карточек), без битых изображений. Тесты relay используют fixtures/mock host, а не Unreal. Play / packaged / touch не подтверждены.

Архив runtime: idel-widget-2026-10-22-apartment-views-full.zip; комплект рисунков/JS/плана: idel-apartment-views-guide-2026-10-22.zip. Остановить Play перед копированием файлов. Точка начала ручной сборки — Designer из листа 1, далее Cache лист 10, Layout 2–3, Relay 6+11, события 5, response 9, Open 4, Close/lifecycle 7–8.

## 22.10.2026 — запросы обеих панелей: Compile/Save подтверждены; ответы — уточнение по скрину

Пользователь подтвердил обе request/resize-цепи, зелёный Compile и Save. Play не подтверждён. Скрин Windows 10:07 показывает существующий data.response Branch → Execute Javascript BrowserToolbar → Execute Javascript BrowserNavigation и общий Append receive. Compile зелёный, All Saved на скрине. Добавление ответов квартирным панелям ещё не выполнено/не подтверждено.

Следующий шаг по схеме output/panel-resize-graph/26-response-extend-current.png: продолжить Navigation.ExecuteJavascript.Then → новый Execute Javascript Left.Exec → новый Execute Javascript Right.Exec. Target новых вызовов — Get BrowserApartmentLeft и Get BrowserApartmentRight соответственно. Script Text обоих — тот же существующий Append.Return Value, который уже идёт к Toolbar и Navigation. Append A=`window.IdelData.receive((`, B=Replace полного Message из BrowserSession (From IDEL:, To пусто), C=`).params);`. Существующие провода и session.ended/resetMaterials не менять; новый Contains/Branch/Append не нужен. Последний Then свободен. Каждый пакет data.response отправляется всем четырём получателям.

Проверка: Compile/Save, затем Play → вход → Выбор квартир → загрузка фильтров без тайм-аута BrowserSession. Доставка данных и синхронизация выбора правой карточки пока не подтверждены; ui.apartments.state подключается отдельно.

## 22.10.2026 — открытие по Toolbar подтверждено Compile/Save; данные квартир — следующий шаг

Пользователь подтвердил подключение ui.apartments → OpenApartmentPanels, зелёный Compile и Save; Play не подтверждён.

Схемы подключения данных: output/panel-resize-graph/24-apartment-data-request.png и 25-apartment-data-response.png. Контракт сверён с src/api/browserDataRuntime.js и DATA_CACHE.md; runtime не менялся. Для каждого существующего OnConsoleMessage BrowserApartmentLeft/Right: поставить перед прежней resize-цепью Branch. Event.Exec → Branch.Exec; Contains Search In=Message того же события, Substring=`"method":"data.request"`, Use Case=true → Branch.Condition. False → прежний первый Exec resize-цепи. True → Execute Javascript(Target=BrowserSession). Script Text=Append A=`window.IdelData.handleRequest((`, B=Replace(Message, From=`IDEL:`, To=пусто), C=`).params);`. Все строки содержат точную пунктуацию; исходный JSON не пересобирать вручную.

В существующей ветке data.response BrowserSession сохранить все прежние пересылки (Toolbar/Navigation/другие). После последнего Execute этой ветки добавить Execute Javascript(Target=BrowserApartmentLeft) → Execute Javascript(Target=BrowserApartmentRight). Script Text обоих=Append A=`window.IdelData.receive((`, B=Replace(Message именно BrowserSession, From=`IDEL:`, To=пусто), C=`).params);`. Можно использовать существующий Append с идентичной receive-обёрткой. Ветка распознаёт полный quoted method data.response. Сохранить session.started/ended. BrowserSession остаётся живым после Collapsed; URL не перезагружать. Передавать каждую часть ответа полностью. Чужие requestId получатели игнорируют.

Проверка следующего шага: Compile/Save → Play → вход → «Выбор квартир» → загрузка фильтров/каталога без тайм-аута ответа BrowserSession. Если пустой каталог или ошибка API, не считать обмен успешным без ответа/лога. Получение и показ правой карточки потребует также пересылки ui.apartments.state; она этим шагом не реализуется. Новые провода данных и Play пока не подтверждены. Локальные npm-тесты не запускались: изменения только в схемах и документации.

## 22.10.2026 — оба Configure подключены; следующий шаг — команда Toolbar

Пользователь подтвердил оба вызова ConfigureApartmentBrowser в OpenApartmentPanels, зелёный Compile и Save. Play не подтверждён.

Следующая схема: output/panel-resize-graph/23-toolbar-open-apartments.png. В EventGraph использовать существующий OnConsoleMessage BrowserToolbar. Если обработка ui.apartments уже есть, заменить только её действие на OpenApartmentPanels(self), не создавать дублирующую ветку. Иначе перед прежней цепью: Event.Exec → Branch.Exec; Message → Contains(String).Search In; Substring=`"method":"ui.apartments"` с кавычками без пробелов, Use Case=true, Search from End=false; Contains.Return Value → Branch.Condition; True → OpenApartmentPanels(self); False → прежний Exec-вход обработчиков Toolbar. Message содержит компактный JSON.stringify из bridge.js; поиск полного quoted method не совпадает с ui.apartments.state. Это специализированная проверка текущего формата сериализации, не общий JSON-парсер. Replace для двух браузеров панелей сохранить.

Проверка: Compile → Save → Play, войти в сессию, нажать «Выбор квартир». Ожидается открытие левой панели и ui.panel.resize; пустая правая может получить visible=false и Collapsed. Данные каталога, синхронизация между браузерами и выбор карточки требуют отдельной проверки. Подключение команды и Play пока не подтверждены. Источник команды сверён: src/components/PresentationPanel.vue отправляет ui.apartments в isolated toolbar.

## 22.10.2026 — ConfigureApartmentBrowser: Compile/Save подтверждены

Пользователь поменял провода Select: True=ApartmentLeftBasePosition, False=ApartmentRightBasePosition, Index=(Browser==BrowserApartmentLeft). Подтверждены зелёный Compile и Save. Play не подтверждён.

Следующий ручной шаг показан полностью в output/panel-resize-graph/22-open-both-configure.png. Существующее OpenApartmentPanels сохранить: Entry → CacheApartmentBasePositions(self) → Branch(Ready) → True → Set ApartmentPanelsActive=true → CloseNavigationDescription(self) → Set Visibility(Target BrowserApartmentLeft, Visible) → Set Visibility(Target BrowserApartmentRight, Visible). Продолжить последний белый Then → ConfigureApartmentBrowser #1.Exec → Then → ConfigureApartmentBrowser #2.Exec. У обоих Target=self; #1.Browser=Get BrowserApartmentLeft, #2.Browser=Get BrowserApartmentRight. Последний Then и Branch.False свободны. Это два вызова существующей функции, не новые функции. BasePosition и высоту в вызовы вручную не вводить.

Проверка следующего шага: Compile → Save; ожидается выполнение конфигурации обоих браузеров при вызове OpenApartmentPanels. Подключение этих двух вызовов пока не подтверждено, автоматического открытия по событию и Play этот рисунок не подтверждает. После сборки проверить фактический вызов OpenApartmentPanels и получение ui.panel.resize; данные каталога и показ правой карточки проверять отдельно.

## Скрыть Browser, кроме KeepOpen — схема 22.10.2026

По уточнению пользователя массив должен содержать только исключения; новые
Browser должны обнаруживаться автоматически. Актуальная схема:
[hide-browsers-except.png](../output/browser-bulk-hide/hide-browsers-except.png).
Прежний hide-extra-browsers.png со списком браузеров для скрытия для этой задачи
заменён новым вариантом. Это инструкция для ручной сборки, не готовая интеграция.
Vue, сборка и архив не менялись; версия архива на эту функцию UMG не влияет.

Исходные условия: `/Game/wbp-idelpreview`, все управляемые Web Browser — прямые
дети одного общего Canvas Panel. В Designer включить Is Variable у этого
существующего Canvas. Предлагаемое имя ссылки — `BrowserCanvas`; фактическое имя
ещё не сверено. Новый Canvas создавать не нужно. Родительский интерфейс видим;
«открыт» здесь означает собственную UMG Visibility браузера, а не CSS-состояние,
Render Opacity, загрузку URL или действующую сессию. Get All Children не обходит
внуков: Browser внутри Overlay/SizeBox/другого User Widget этим вариантом не
охватывается; при такой иерархии нужен отдельный обход вложенности.

Создать функцию `HideBrowsersExcept`. Один Input `KeepOpen`:
`Web Browser Object Reference`, контейнер Array; Outputs и локальные переменные
не нужны. KeepOpen содержит ссылки на конкретные Browser, не имена или классы.

Белые провода: Entry.Then → For Each Loop.Exec → Loop Body → Cast To WebBrowser.Exec;
Cast.Then (успешный cast) → Branch.Exec; Branch.True → Set Visibility.Exec.
Cast Failed, Branch.False, For Each Loop.Completed и Set Visibility.Then свободны.
Последний Then не подключать обратно к циклу: For Each Loop продолжится сам.

Данные: Get BrowserCanvas → Get All Children.Target; Return Value →
For Each Loop.Array; Array Element → Cast.Object. As Web Browser → одновременно
Contains Item.Item to Find, Is Visible.Target и Set Visibility.Target.
Entry.KeepOpen → Contains Item.Target Array. Contains.Return Value → NOT Boolean.A;
NOT.Return Value → AND Boolean.B; Is Visible.Return Value → AND Boolean.A;
AND.Return Value → Branch.Condition. Set Visibility.In Visibility = Collapsed.
Is Visible проверяет собственный UMG-флаг видимости: Hidden/Collapsed пропускаются;
также не учитывается скрытие предка или прозрачность/состояние Vue.

Вызов: перетащить функцию из My Blueprint в нужную Exec-цепочку, Target=self.
Make Array из Get BrowserToolbar и Get BrowserExit → вызов.KeepOpen — пример,
а не зафиксированный пользователем набор исключений. Другие исключения добавить
через Add pin. Пустой массив скрывает все видимые Browser на этом Canvas.
Исключения сохраняют текущую видимость; скрытый Browser из KeepOpen не открывается.
Новый Browser, добавленный прямо на тот же Canvas, обнаруживается при следующем
вызове без изменения KeepOpen. Не заменять это узлом Get All Widgets Of Class:
он предназначен для User Widget, а браузеры здесь — вложенные UWebBrowser.

Это только операция UMG Set Visibility, не выполнение JavaScript и не сброс
состояния панелей. Существующие обработчики могут позднее снова показать Browser.
В частности, общий вызов не заменяет логику закрытия квартир с
bApartmentPanelsActive=false и согласованным hidden:true в Vue, если закрытие
квартир предусмотрено текущим сценарием. Место подключения функции пока не выбрано.

Проверка: Compile → Save → Play; открыть несколько Browser, вызвать функцию с
исключениями Toolbar/Exit. Видимые не-исключения должны стать Collapsed; исключения
и уже Hidden/Collapsed — остаться без изменений. Повторить вызов, затем добавить
тестовый Browser прямо на Canvas и убедиться, что он скрывается без правки массива.
Проверить также пустой KeepOpen и скрытый Browser в исключениях. 22.10.2026
программно проверены 18 связей рисунка, 8 сочетаний фильтра и 10 сочетаний
видимости/исключений; рисунок визуально сверен. Это проверки схемы и модели,
а не Unreal. Сборка функции, Compile/Save, Play и packaged build не подтверждены.

## 22.10.2026 — OpenApartmentPanels подтверждён; ConfigureApartmentBrowser — схема для сборки

Пользователь подтвердил: Compile зелёный, сохранено. Подтверждение относится к цепочке OpenApartmentPanels: Entry → CacheApartmentBasePositions(self) → Branch(Ready) → True → Set ApartmentPanelsActive=true → CloseNavigationDescription → Set Visibility BrowserApartmentLeft=Visible → Set Visibility BrowserApartmentRight=Visible. Play этим сообщением не подтверждён.

Следующая функция ConfigureApartmentBrowser пока только нарисована: output/panel-resize-graph/20-configure-full-part1.png и 21-configure-full-part2.png; общий файл ConfigureApartmentBrowser-full.png. Единственный Input Browser: Web Browser Object Reference; Outputs нет. Локальные BasePosition:Vector2D, S:Float, MaxHeight:Float. Использовать существующие ApartmentLeftBasePosition, ApartmentRightBasePosition и ApartmentPositionCached, не создавать второй флаг.

Белая цепь: Entry → CacheApartmentBasePositions → Branch(Ready) → Branch(OR Browser==BrowserApartmentLeft, Browser==BrowserApartmentRight) → Set BasePosition → Branch(viewport X>1 AND Y>1 AND DPI>0) → Set S → Set MaxHeight → Set Position → Execute Javascript. Все False выходы завершают выполнение. Select Vector2D: Index=(Browser==BrowserApartmentLeft), True=ApartmentLeftBasePosition, False=ApartmentRightBasePosition. Его результат → Set BasePosition.

S=Min(Get Viewport Size.X/1920, Y/1080). MaxHeight=Max(1,Y/S-BasePosition.Y-40); предполагается верхний якорь панелей и Alignment.Y=0, настройки Designer требуют сверки. K=S/Get Viewport Scale. Set Position.Target=Slot as Canvas Slot(Browser), In Position=BasePosition×K (Vector2D×Float). Исходные позиции читаются кэшем один раз до масштабирования. Set Size здесь нет: его выполняет ApplyPanelResize после ui.panel.resize.

Execute Javascript.Target=Browser. Script=Append из пяти String: A=полное содержимое output/panel-resize-graph/open-panel-prefix.js (не путь, окончание `})(`), B=To String(Float) S, C=`,`, D=To String(Float) MaxHeight, E=`);`. JS ожидает IdelPanel/IdelWidget, задаёт setConstraints({scale:S,maxHeight:M}), вызывает setState({view:'apartments',hidden:false}), после разрешения Promise повторно отправляет ui.panel.resize через console.log('IDEL:'+JSON.stringify(...)). Полный JS хранится в указанном файле. Его отдельная браузерная проверка ранее пройдена; сборка этой функции в Unreal и Play не подтверждены.

После сборки: Compile → Save. Затем подключить хвост OpenApartmentPanels: Right.SetVisibility.Then → ConfigureApartmentBrowser(BrowserApartmentLeft) → ConfigureApartmentBrowser(BrowserApartmentRight). Эти два вызова пока не подтверждены. Проверить в Play открытие, позицию, отсутствие обрезания и resize; подключение данных каталога проверить отдельно. Метки дальних проводов на изображениях указывают источник пина, а не новые переменные.

# Отдельные панели в Unreal

## Вызов кэша в открытии — скрин 22.10 Windows 07:51

На пользовательском скриншоте визуально подтверждены соединения:
OpenApartmentPanels.Entry → CacheApartmentBasePositions(self) → Branch;
Cache.Ready → Branch.Condition; True → ApartmentPanelsActive=true →
CloseNavigationDescription(self) → Left.SetVisibility(Visible) →
Right.SetVisibility(Visible). False свободен. Ссылки Visibility соответствуют
BrowserApartmentLeft / BrowserApartmentRight. После Right.Then пока свободно.
Содержимое CloseNavigationDescription не показано, его внутренности не проверены.
Compile жёлтый, 1 Unsaved: успешные Compile/Save этого шага не подтверждены.
Следом Compile/Save; затем создание ConfigureApartmentBrowser только с Input
Browser:Web Browser Object Reference и выбор сохранённой локальной BasePosition.
Play не проверен; текущая цепочка ещё не выполняет JS открытия/constraints.


## Следующий ручной шаг: Cache в OpenApartmentPanels — 22.10.2026

Пользователь попросил продолжить, но отдельное подтверждение Compile/Save
последнего полного кэша ещё не получено. Его соединения подтверждены скриншотом
07:44; успешное выполнение/Play не считать проверенными.

[19-open-cache-step.png](../output/panel-resize-graph/19-open-cache-step.png):
в OpenApartmentPanels разорвать только Entry.Exec → Set ApartmentPanelsActive.Exec.
Поставить вызов уже созданной CacheApartmentBasePositions (Target=self).
Entry.Then → Cache.Exec; Cache.Then → Branch.Exec; Cache.Ready → Branch.Condition.
Branch.True → прежний Set ApartmentPanelsActive=true → CloseNavigationDescription
→ Set Visibility Left=Visible → Set Visibility Right=Visible. False свободен.
Содержимое CloseNavigationDescription не изменять на этом этапе; оно ещё не
показано на скриншоте. После Right.Then пока ничего не добавлять.
Затем Compile/Save и подтвердить результат перед настройкой Configure.
Это инструкция следующего шага, применение ещё не подтверждено. Play пока
не проверять как готовую интеграцию: Configure/JS и обмен данными не завершены.


## Кэш — полный граф на пользовательском скриншоте 22.10 Windows 07:44

Визуально подтверждены: верхний Branch по ApartmentPositionCached с True →
Return Ready=true; False → нижний Branch; два Slot as Canvas Slot разветвлены
к Get Position и чистым Is Valid; Is Valid.Return Value → два входа AND;
AND → нижний Condition. True → Set Left → Set Right → Cached=true → Return true.
False → отдельный Return Ready=false без галочки. Данные Get Position идут
в соответствующие Set Left/Right. Это подтверждение соединений на изображении,
не выполнения функции. Compile жёлтый, 1 Unsaved; на верхнем Return breakpoint.

Следующий шаг без изменения проводов: выделить верхний Return → F9, если
остановка не нужна; Compile → Save. Ждать подтверждения зелёного Compile и
сохранения перед переходом к подключению Cache в OpenApartmentPanels.
Вызов/результат в Play пока не подтверждены. Эталон полного графа:
[18-cache-complete.png](../output/panel-resize-graph/18-cache-complete.png).


## Полный граф CacheApartmentBasePositions — 22.10.2026

По запросу пользователя собрана единая схема со всеми проводами:
[18-cache-complete.png](../output/panel-resize-graph/18-cache-complete.png).
Она заменяет разрозненные фрагменты 13/15/16/17 для сборки именно этой функции.
Нумерация локальная для листа 18, не смешивать с номерами прошлых листов.
Отрисовка визуально сверена; применение проверки Slot, Compile/Save/Play ещё
не подтверждены. На последнем пользовательском скрине подтверждён Ready=true,
а нижний Branch по-прежнему константный.

Entry(1) → Branch(3) с Condition=Get ApartmentPositionCached(2).
3.True → Return(4), Ready=true. 3.False → Branch(12).
BrowserLeft(5) → Slot(6).Widget, BrowserRight(8) → Slot(9).Widget.
6.Return Value → Is Valid(7).Object И Get Position(14).Target.
9.Return Value → Is Valid(10).Object И Get Position(15).Target.
7.Return Value → AND(11).A, 10.Return Value → AND(11).B;
11.Return Value → 12.Condition. 12.False → Return(13), Ready=false.
12.True → Set Left(16) → Set Right(17) → Set Cached=true(18) → Return(4).
14.Return Value → 16.ApartmentLeftBasePosition;
15.Return Value → 17.ApartmentRightBasePosition.
Все Is Valid/Get Position/Slot/AND — чистые узлы без Exec; белые провода только
у Entry/Branch/Set/Return. Общие переменные: две Vector2D и Boolean=false;
Ready — Output:Boolean, не общая/локальная переменная. У Return(4) два
входящих белых провода от 3.True и 18.Then, что соответствует текущей сборке.
Проверка после сборки: Compile/Save; затем отдельно подключить вызов до первого
масштабирования и проверить повторное открытие без накопления позиции в Play.


## Кэш — Ready добавлен, скрин 22.10 Windows 07:36

На пользовательском скриншоте Return Node содержит Ready:Boolean=true.
Шаг добавления Output подтверждён изображением; предыдущие соединения Left,
Right и запись ApartmentPositionCached=true сохранены. Compile жёлтый,
1 Unsaved; успешная компиляция/сохранение текущего кэша ещё не подтверждены.

Следующий маленький шаг: [17 — проверка Slot](../output/panel-resize-graph/17-cache-validate-slots.png).
От Return Value левого Slot as Canvas Slot сделать дополнительное ответвление
в Object чистого Is Valid (не макрос с Exec); сохранить прежний Get Position.
То же для правого Slot. Boolean Return Value левого → AND.A, правого → AND.B;
AND.Return Value → Condition нижнего Branch вместо постоянной галочки.
Белый вход и True → Set Left оставить. False → новый Return Node Ready=false
(скопировать существующий Return, в копии снять галочку). Прежний Return=true
с двумя входящими Exec остаётся. При неготовых Slot не писать позиции/флаг.
Красная метка на Return — breakpoint; снять F9 при ненужной остановке.
После этого Compile/Save; применение проверки/успех компиляции пока не подтверждены.


## Кэш позиций — подтверждённая часть, скрин 22.10 Windows 07:32

Пользовательский скрин подтверждает обе цепочки данных:
Left → Slot as Canvas Slot → Get Position → Set ApartmentLeftBasePosition,
Right → Slot as Canvas Slot → Get Position → Set ApartmentRightBasePosition.
Белая цепочка нижнего Branch.True → Set Left → Set Right →
Set ApartmentPositionCached=true → общий Return Node. Верхний Branch по
ApartmentPositionCached.True также подключён к этому Return. Использовать
существующее имя флага пользователя ApartmentPositionCached, не создавать
дубликат с названием ApartmentBasePositionsCached из прежнего эскиза.

Это подтверждение соединений на скриншоте, не успешного исполнения:
Compile жёлтый, 1 Unsaved; нижний Branch пока имеет константу Condition=true,
а Output Ready на Return не виден. Проверка Slot/Ready/Compile/Save/Play не завершена.

Следующий один шаг: [16 — Ready](../output/panel-resize-graph/16-cache-ready-one-step.png).
Выделить Function Entry → Details → Outputs → +: Ready:Boolean. На существующем
Return Node поставить Ready=true (галочка). Сохранить оба белых входящих провода.
Затем отдельно заменить нижний Condition на IsValid(LeftSlot) AND IsValid(RightSlot),
False → отдельный Return Ready=false. Эти следующие действия пока не подтверждены.


## Точка ручного продолжения — 22.10, скрин Windows 07:28

Пользователь сообщил, что запутался. Дальше давать по одному небольшому
участку графа, а не несколько функций сразу. OpenApartmentPanels на скрине
имеет Entry → Active=true → CloseNavigationDescription → Visible Left →
Visible Right. Содержимое CloseNavigationDescription не показано, не считать
его внутренности проверенными. Кэш создан частично: первый Branch по флагу,
два Slot as Canvas Slot, нижний Branch с константой true и Set Left=(0,0).
Выходы Slot ещё свободны. Compile/Save и Ready-output этой функции не подтверждены.

Текущий единственный шаг:
[15 — прочитать левую позицию](../output/panel-resize-graph/15-cache-left-one-step.png).
BrowserApartmentLeft → Slot as Canvas Slot.Widget; его Return Value →
Get Position.Target (Target is Canvas Panel Slot); Get Position.Return Value →
уже созданный Set ApartmentLeftBasePosition.Value. Белый вход Set от нижнего
Branch.True пока сохранить. Это только часть сборки: константу проверки Slot
затем заменить реальным IsValid/AND; также доделать Right, флаг и Ready.
Не вызывать незавершённый кэш в Play и не объявлять его готовым. Применение
этого небольшого шага ещё не подтверждено.


## Исходная позиция из Canvas Slot — актуальный вариант 22.10.2026

По запросу пользователя координаты больше не вводятся во входах вызова
ConfigureApartmentBrowser. Единственный ручной источник — Position в Designer.
Новые схемы заменяют BasePosition-input на листах 10–11:
[13 — однократное чтение Canvas Slot](../output/panel-resize-graph/13-cache-canvas-position.png),
[14 — выбор сохранённой позиции](../output/panel-resize-graph/14-use-cached-position.png).
Графы отрисованы и визуально сверены. Применение новых узлов/Compile/Save/Play
в Unreal ещё НЕ подтверждены. Исходный JS листа 12 и расчёт масштаба сохраняются.
Vue/runtime/архив для этого изменения Blueprint не изменялись.

### Создаваемые переменные и функция кэша

Обычные общие Variables в wbp-idelpreview, НЕ Local Variables:
ApartmentLeftBasePosition:Vector2D, ApartmentRightBasePosition:Vector2D,
ApartmentBasePositionsCached:Boolean=false. У Vector2D оставить default (0,0):
это начальные значения памяти, не координаты для настройки. Их заполнят Get Position.

CacheApartmentBasePositions(): Inputs нет, Output Ready:Boolean.
Внутри: Entry.Exec → Branch.Condition от Get ApartmentBasePositionsCached.
True → Return Node(Ready=true), без повторного Get Position.
False → Branch с Condition=AND(Is Valid(LeftSlot),Is Valid(RightSlot)).
LeftSlot = Slot as Canvas Slot(Widget=BrowserApartmentLeft).Return Value;
RightSlot = Slot as Canvas Slot(Widget=BrowserApartmentRight).Return Value.
Is Valid — чистый Object→Boolean для каждого Slot; их Return Value → AND.A/B.
False проверки → Return Node(Ready=false), не записывать нулевые значения и флаг.
True → Set ApartmentLeftBasePosition → Set ApartmentRightBasePosition →
Set ApartmentBasePositionsCached=true → Return Node(Ready=true).
LeftSlot → Get Position.Target → Return Value → Set ApartmentLeftBasePosition.Value;
RightSlot → второй Get Position.Target → Return Value → Set ApartmentRightBasePosition.Value.
Оба Get Position имеют Target is Canvas Panel Slot, не Get Render Translation.

Вызвать Cache первым в Event Construct, ДО изменений новых Browser, затем
продолжить прежнюю белую цепочку Construct (не удалить Sky/Update и т.п.).
Ready в Construct можно оставить свободным. Для страховки вызов повторяется
первым в OpenApartmentPanels, после него Branch(Ready): False свободен,
True продолжает прежний Set ApartmentPanelsActive=true → скрытие Description /
Navigation → Visible Left/Right → Configure(Left) → Configure(Right).
Даже повторный Construct не должен сбрасывать ApartmentBasePositionsCached:
он относится к жизни инстанции, не к открытию квартир/сессии.
До первого успешного Cache никакой другой граф, включая UpdateIdelLayout,
не должен менять Position этих двух Browser; иначе кэш уже не будет исходным.

### Configure без дублирования координат

Удалить Input BasePosition. Единственный Input: Browser (Web Browser Object Reference).
После Compile обновить/Refresh Nodes у двух вызовов, убрать ручные координаты.
Создать LOCAL BasePosition:Vector2D. S и MaxHeight остаются LOCAL Float.

Белый Entry → CacheApartmentBasePositions → Branch(Ready); False конец.
True → Branch((Browser==BrowserApartmentLeft) OR (Browser==BrowserApartmentRight));
для этого два Equal(Object), Return Value → OR(Boolean) → Condition.
False конец. True → Set локальной BasePosition → прежний Branch G проверки
viewport/DPI (лист 11), затем прежние Set S → Set MaxHeight → Set Position → Execute Javascript.

Для Value Set BasePosition использовать Select(Vector2D) с Boolean Index:
Equal(Object): A=вход Browser, B=Get BrowserApartmentLeft → Select.Index;
Option True=Get ApartmentLeftBasePosition, Option False=Get ApartmentRightBasePosition.
Select.Return Value → Set BasePosition.Value. В случае неизвестного Browser
Branch выше не допускает чтения выбранного значения как конфигурации.

Метка P на старом листе 11 теперь означает Get локальной BasePosition,
а не пин входного узла. Этот Get → Break Vector2D.In Vec; Y=TOP для
MaxHeight=Max(1,Hviewport/S-TOP-40). Тот же Get → Vector2D-вход Multiply;
Float-вход K=S/GetViewportScale. Multiply.Return Value → Set Position.In Position;
Slot as Canvas Slot(Widget=вход Browser).Return Value → Set Position.Target.
Белый Set Position.Then → прежний Execute Javascript (Append и JS листа 12).
Никакого Get Position в повторном масштабировании: оно использует только кэш.
Имена LS/RS/P/B/IS LEFT и A/B на схемах — подписи конкретных соединений, не
дополнительные переменные.

### Проверка после ручной сборки

Compile/Save. В первом Play кэш должен совпасть с Designer. Открыть/закрыть/
открыть: исходный кэш сохраняется; текущая позиция каждый раз = кэш×K,
а не предыдущая позиция×K. При K=1,4/3,2 повторный вызов должен давать один
и тот же результат для текущего K без накопления. Проверить left/right и TOP.
Для изменения макета: Stop Play → изменить Designer → новая инстанция/новый Play.
Не сбрасывать флаг на уже масштабированных Canvas Slot; иначе их значения
будут ошибочно приняты за базовые. Это план проверки, не результат Unreal.


## Открытие двух панелей и доступная высота — 22.10.2026

Подтверждено пользователем: оба OnConsoleMessage подключены через Replace,
Compile зелёный, сохранено. Старые пометки «не подтверждены» в исторических
разделах ниже относятся к состоянию до этого сообщения. Play не проверен.

Новые схемы, пока НЕ применённые в Unreal:
[10 — открытие](../output/panel-resize-graph/10-open-panels.png),
[11 — расчёт](../output/panel-resize-graph/11-configure-height.png),
[12 — JS](../output/panel-resize-graph/12-open-javascript.png).
Схемы программно отрисованы и визуально сверены. Метки B/P/VX/VY/TOP/C
обозначают точные концы проводов по номерам, не новые переменные.

### Входы и белая цепочка

Создать OpenApartmentPanels() без Inputs. В существующем OnConsoleMessage
BrowserToolbar добавить проверку Contains(String): Search In=Message,
Substring=`"method":"ui.apartments"`, Use Case=true. Кавычки входят в строку,
пробелов внутри нет; это точный фрагмент JSON.stringify из src/bridge.js.
Нельзя искать только ui.apartments: это совпадёт также с ui.apartments.state.
Event.Exec → Branch.Exec, Contains.Return Value → Condition. True →
OpenApartmentPanels(self), False → прежние обработчики Toolbar. Если ветка
открытия квартир уже существует, заменить её действие, не дублировать событие.
Для произвольного JSON с пробелами вместо Contains нужен разбор method и Equal
Exactly(String); текущий bridge сериализует JSON компактно.

OpenApartmentPanels: Set ApartmentPanelsActive=true (уже созданная общая
Boolean из пользовательского графа; не создавать второй b-параметр) →
Set Visibility(BrowserDescription,Collapsed) →
Set Visibility(BrowserNavigation,Collapsed) →
Set Visibility(BrowserApartmentLeft,Visible) →
Set Visibility(BrowserApartmentRight,Visible) →
ConfigureApartmentBrowser(BrowserApartmentLeft,BasePosition=(40,355)) →
ConfigureApartmentBrowser(BrowserApartmentRight,BasePosition=(-40,128)).
Функции вызываются на self; Target всех Visibility — соответствующий Browser.
BrowserExit остаётся прежним. Показ перед настройкой даёт Browser viewport для
загрузки/измерения; очередной resize уточняет размер и скрывает пустую правую
панель. Это поведение UMG ещё нужно проверить в Play.

### ConfigureApartmentBrowser

Inputs: Browser (Web Browser Object Reference), BasePosition (Vector2D).
Создать локальные S и MaxHeight, оба Float. При вводе BasePosition можно
Split Struct Pin и вписать X/Y или подать Make Vector2D. Не использовать уже
умноженные на K координаты в качестве BasePosition.

Get Viewport Size.Return Value → Break Vector2D: VX=X, VY=Y.
Get Viewport Scale.Return Value = DPI. Входной Exec → Branch, Condition от
AND(VX>1,VY>1,DPI>0); False свободен, True → Set S → Set MaxHeight →
Set Position → Execute Javascript. Защита выполняется до деления.

S = Min(VX/1920,VY/1080). Оба Divide и Min — Float. Значение S → Set S.
Get S → знаменатель Divide(VY/S). BasePosition → Break Vector2D.Y = TOP.
Divide(VY,S) → Subtract(TOP) → Subtract(40) → Max(A=1,B=результат) → Set MaxHeight.
Затем Get S / DPI = K (Float). Multiply: A=BasePosition (Vector2D), B=K (Float).
Multiply.Return Value → Set Position.In Position; Slot as Canvas Slot(Widget=Browser)
.Return Value → Set Position.Target. После него Execute Javascript(Target=Browser).
Высоту Set Size здесь не задавать — её обновляет уже готовый ApplyPanelResize.

S — CSS масштаб Vue; K — UMG масштаб с компенсацией DPI. Не передавать K как
scale в JS. При 1920×1080 S=1: Left MaxHeight=1080-355-40=685,
Right=1080-128-40=912. На других разрешениях оба значения вычисляются, а не
хранятся как постоянные. При изменении viewport/DPI, если ApartmentPanelsActive,
вызвать Configure для обоих Browser с прежними BasePosition; не вызывать из
ветки ui.panel.resize, чтобы не создать цикл. Старый UpdateIdelLayout не должен
перезаписывать фиксированную высоту этих панелей.

### Полный JS: Append A–E

Append(String), пять входов:
A = весь следующий текст (он намеренно заканчивается `})(`), не путь к файлу;
B = To String(Float) от Get S; C = одна запятая `,`;
D = To String(Float) от Get MaxHeight; E = `);`.
Return Value → Execute Javascript.Script. Не применять локализованный To Text.
[Текст для входа A](../output/panel-resize-graph/open-panel-prefix.js).

```js
(function (S, M) {
  var generation = (window.__idelPanelOpenGeneration || 0) + 1;
  window.__idelPanelOpenGeneration = generation;
  function current() { return window.__idelPanelOpenGeneration === generation; }
  function run(attempt) {
    if (!current()) return;
    if (!window.IdelPanel || !window.IdelWidget) {
      if (attempt < 100) setTimeout(function () { run(attempt + 1); }, 100);
      else console.error('IDEL: apartment panel API is not ready');
      return;
    }
    window.IdelPanel.setConstraints({ scale: S, maxHeight: M });
    window.IdelWidget.setState({ view: 'apartments', hidden: false }).then(function () {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          if (!current()) return;
          var size = window.IdelPanel.getSize();
          if (size) console.log('IDEL:' + JSON.stringify({ method: 'ui.panel.resize', params: size }));
        });
      });
    }).catch(function (error) { console.error('IDEL: panel open failed', String(error)); });
  }
  run(0);
})(
```

Пример завершённого вызова: текст A + `1,685);` для Left на базовом экране.
Числа создаёт граф. Полный Script валиден только после добавления B–E.
JS ждёт API до 10 секунд, задаёт ограничения, вызывает асинхронный setState и
повторно отправляет последний resize после двух кадров. При API-запросах
setState может ждать data.request/response: отсутствие этих маршрутов не
исправляется графом открытия. Не выдавать пустую/загружающуюся панель за
подтверждённую интеграцию данных. Вызов открытия не задаёт propertyId и не
сбрасывает фильтры/выбранную квартиру.

### Закрытие и отмена отложенного открытия

При переходе scene.home, ui.info, ui.favorites, ui.gallery или session.ended:
сначала ApartmentPanelsActive=false; в каждом новом Browser Execute Javascript
со следующим текстом; затем Set Visibility обоих Browser=Collapsed.
Существующую логику перехода/выхода сохранить. После возврата описание и
навигация должны восстанавливаться своим прежним сценарием, не безусловно.
[Текст закрытия](../output/panel-resize-graph/close-panel.js):

```js
window.__idelPanelOpenGeneration = (window.__idelPanelOpenGeneration || 0) + 1;
if (window.IdelWidget) window.IdelWidget.setState({ hidden: true });
```

### Подтверждение и следующая проверка

22.10: node output/panel-resize-graph/test_open.cjs прошёл в Chrome с GET-only
тестовыми данными: синтаксис собранного Append, открытие, scale=1/2,
maxHeight, повтор resize, скрытие пустой правой панели, закрытие. Это проверка
JS/Vue, НЕ исполнения Blueprint. Runtime Vue в этом шаге не изменялся;
новый архив не требовался для этих схем, документация после выпуска дополнена.

После ручной сборки: Compile/Save → Play → вход → «Выбор квартир».
Ожидается: левая панель под Environment, правая пуста до выбора; для левой
приходят размеры. Затем проверить floor/selected-state relay, рост/уменьшение,
прокрутку, закрытие/повторное открытие, DPI. Данные/синхронизация и связь выбора
сценового объекта — отдельный следующий этап. Применение новых функций,
Compile/Save, Play/package/touch пока НЕ подтверждены.


## OnConsoleMessage двух панелей — ручное подключение 22.10.2026

Уточнение пользователя 22.10: выбран вариант **Replace, без Sequence** для
пока пустых событий новых Browser. Актуальная схема:
[09-console-replace.png](../output/panel-resize-graph/09-console-replace.png).
Ниже Right Chop/Sequence — предыдущий альтернативный вариант, не собирать оба.

В каждом событии: Exec → Branch.Exec; Message → Starts With.Source String и
Replace.Source String; Starts With.In Prefix=`IDEL:`, Case Sensitive;
Starts With.Return Value → Branch.Condition; True → HandlePanelResize.Exec;
Replace.From=`IDEL:`, To=пусто; Return Value → HandlePanelResize.JsonString.
Get соответствующего Browser → HandlePanelResize.Browser; Target=self.
Replace — чистый узел, без белого провода. Right Chop не нужен. Replace удаляет
все совпадения префикса; для произвольного текстового payload с IDEL: внутри
использовать предыдущий вариант удаления только первых 5 символов.
Compile/Save этих двух цепочек и Play пока не подтверждены. Прежние обработчики,
если они уже появились в событии, не отсоединять; тогда вернуться к разветвлению.


Пользователь подтвердил: «Compile зелёный, сохранил» после исправления типов
ApplyPanelResize. Успешные Compile и Save этого этапа подтверждены пользователем;
это не проверка вызова resize в Play. Старые пометки о жёлтом Compile ниже
относятся к предыдущим скриншотам.

[Актуальный граф обоих событий](../output/panel-resize-graph/08-console-to-handler.png).
Схема нарисована и визуально сверена; её применение ещё НЕ подтверждено.
Имена новых Browser предполагаются BrowserApartmentLeft/BrowserApartmentRight;
если пользователь выбрал другие имена, использовать фактические ссылки.

В Designer выбрать каждый Web Browser → Details → Events → плюс у
OnConsoleMessage (если уже существует — перейти к нему, не создавать дубликат).
В Event Graph для каждого события:
- OnConsoleMessage.Exec → Sequence.Exec. Then0 → существующая прежняя цепочка,
  если она есть; если нет, Then0 свободен. Then1 → Branch.Exec.
- Message (String) одновременно → Starts With.Source String и
  Right Chop.Source String. Starts With.In Prefix = `IDEL:`, Search Case =
  Case Sensitive. Starts With.Return Value (Boolean) → Branch.Condition.
- Branch.True → HandlePanelResize.Exec. False свободен.
- Right Chop.Count=5; Return Value (String) → HandlePanelResize.JsonString.
  В строке удалён только начальный IDEL:, остаётся JSON.
- Для события Left: Get BrowserApartmentLeft → HandlePanelResize.Browser.
  Для Right: Get BrowserApartmentRight → HandlePanelResize.Browser.
  Target вызова функции = self, не Web Browser.

Ветка намеренно передаёт все сообщения с префиксом IDEL: в HandlePanelResize;
внутри уже должна выполняться проверка Load.Success и точного method ==
ui.panel.resize. IDEL:DEBUG не является JSON и завершается на Load.Success=false.
Этот новый участок не заменяет обработку ui.ready, data.request/response или
ui.apartments.state; их прежние/будущие ветки выполняются отдельно через Then0.
Квартиры не показывать до bApartmentPanelsActive=true и настройки видимости.

Проверка этого шага: сравнить Browser-ссылки обоих вызовов, Right Chop.Count=5,
Compile → зелёный, Save. Затем открыть/настроить панели и проверить реальный
resize в Play; текущая схема сама по себе не подтверждает показ или загрузку API.
Следующий этап после подтверждения — ui.ready/constraints, открытие/закрытие,
общий кэш/состояние и Play. Ни этот Event Graph, ни Play ещё не подтверждены.


## Ручная сборка ApplyPanelResize — текущий шаг 21.10.2026

На последнем пользовательском скриншоте (Windows 21:17) после преобразования
нижнего входа B у Multiply в Float видны правильные типы: A=Vector2D (синий),
B=Float (зелёный), выход=Vector2D (синий). Результат деления S/DPI больше
не должен повышаться до Vector2D при подключении. Этот шаг визуально подтверждён.
Compile на скриншоте жёлтый, 1 Unsaved; успешный Compile/Save не подтверждены.

Контроль перед компиляцией: Width/Height входной функции → X/Y Make Vector2D;
Make.Return Value → Multiply.A; Divide(S,DPI).Return Value → Multiply.B;
Multiply.Return Value → Set Size.In Size; Slot as Canvas Slot(Widget=Browser)
.Return Value → Set Size.Target. Сложные пересечения на уменьшенном скриншоте
не дают основания подтвердить все конечные подключения; сверить подсказки
пинов. Белая цепочка → Set Size → Set Visibility(Visible). На входе функции
остаётся breakpoint; снять через F9, если диагностическая остановка не нужна.
После этого Compile/Save, затем проверка реального вызова и Play.


## Canvas двух Browser — схема размещения 21.10.2026

[Макет Canvas и URL](../output/panel-resize-graph/04-canvas.png),
[Hierarchy и Details](../output/panel-resize-graph/05-designer-settings.png).
Схемы предложены и визуально сверены, в Unreal НЕ применены.
База Canvas=1920×1080 при K=1; точечные Anchors Min=Max:

| Browser | Anchors | Alignment | Position X,Y | Начальный Size X,Y |
|---|---|---|---|---|
| BrowserApartmentLeft | (0,0) | (0,0) | 40,355 | 426,568 |
| BrowserApartmentRight | (1,0) | (1,0) | -40,128 | 227,337 |

Оба — прямые дети существующего Canvas, Is Variable=true,
Supports Transparency=true, Is Enabled=true, Auto Size=false,
Render Transform Scale=(1,1), Translation=(0,0), Render Opacity=1.
Предложенный ZOrder=10; сверить со слоями существующих модалок.
Для настройки рамок временно Visible, в конце Visibility=Collapsed,
Compile/Save. Начальные Size — не постоянная высота: позже заменить результатом
ui.panel.resize; позиции в runtime умножать на K. При открытии квартир
BrowserDescription Collapsed, поскольку занимает ту же область, что фильтры.
Выход BrowserExit сохранить; секции/статусы/попапы не добавляются этим шагом.

Initial URL Left:
`file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=apartmentLeft`

Initial URL Right:
`file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=apartmentRight`

Проверка этого этапа: в Hierarchy видны оба имени под Canvas, Details совпадают
с таблицей, Compile без ошибок и Save. HTML может не отображаться в Designer;
это не проверка API/Play. Применение, загрузка в UMG и работа в игре пока
не подтверждены. После размещения подключать графы из следующего раздела.

## Текущий порядок установки — 21.10.2026

1. Остановить Play. Установить полный `idel-widget-2026-10-21-combined-panels-full.zip`
   поверх `D:/UE_PROJECTS/IDEL/Content/idel-widget/`; index.html прямо в этой папке.
2. В /Game/wbp-idelpreview → Designer создать BrowserApartmentLeft/Right
   непосредственно в Canvas Panel. Эти Browser ещё НЕ размещены в реальном проекте.
3. Установить URL/якоря/прозрачность/начальную видимость по листу 3 ниже.
   Сверить позиции относительно существующих Environment/Compass, не дублировать Exit.
4. Затем собрать листы 1–2 (JSON → ApplyPanelResize), подключить data.request/response
   и ui.apartments.state; проверить вход, открытие/закрытие, resize и DPI в Play.

Архив обновляет Vue/HTML/CSS/assets, но не создаёт элементы Canvas и Blueprint.
Схемы ниже — инструкции для будущей сборки, не подтверждение настройки Unreal.


## Граф подключения ui.panel.resize — 21.10.2026

Графы перерисованы по уточнённому пользователем визуальному образцу:
[1 — чтение сообщения](../output/panel-resize-graph/style-01-receive.png),
[2 — размер/DPI/видимость](../output/panel-resize-graph/style-02-apply.png),
[3 — входы/настройка](../output/panel-resize-graph/style-03-setup.png).
Это актуальные изображения вместо плоских схем ниже. Цветные шапки,
Exec-стрелки и плавные провода — оформление; подписи A/J/B/W/H/V/OK/SIZE
обозначают точные концы соединений, не дополнительные переменные/узлы.
Нумерация новых листов независимая; ориентироваться по именам и пинам.
Схемы визуально сверены, но не собраны в Unreal и не подтверждены в Play.


Подготовлены три точные программные PNG-схемы для ручной сборки:
[приём JSON](../output/panel-resize-graph/01-receive.png),
[размер/видимость](../output/panel-resize-graph/02-apply.png),
[Designer/инициализация](../output/panel-resize-graph/03-setup.png).
Это предложенные графы, не скриншоты собранного Blueprint и не проверка Play.
Вариант ниже уточняет предыдущий договор: `params.panel` не нужен для выбора
Target, поскольку каждый OnConsoleMessage передаёт собственную ссылку Browser.

Создать в /Game/wbp-idelpreview:
- BrowserApartmentLeft и BrowserApartmentRight (Web Browser, прямо в Canvas;
  имена предложены, пока не созданы). URL из следующего раздела.
- HandlePanelResize(JsonString:String, Browser:Web Browser Object Reference).
  Передавать JSON после удаления начального IDEL: через прежнюю маршрутизацию.
  Load Json from String → Branch Success → Get Field method:String → Branch
  (Success AND Equal(String, ui.panel.resize)) → Get Field params:JsonObject →
  Branch Success → Get Field width:Float → Get Field height:Float → Get Field
  visible:Boolean. У всех трёх Json Object от params.Value; затем Branch с AND
  трёх Success → ApplyPanelResize(Browser, width.Value, height.Value, visible.Value).
- ApplyPanelResize(Browser:Web Browser Object Reference, Width:Float,
  Height:Float, Visible:Boolean). См. лист 2: все размеры — логические; K
  вычисляется заново, локальная LayoutFactor другой функции недоступна.
- bApartmentPanelsActive:Boolean=false. В Apply первый Branch проверяет
  Visible AND bApartmentPanelsActive: false → Set Visibility Collapsed;
  true → проверка размеров/DPI → Canvas Slot.Set Size → Set Visibility Visible.
  Это предотвращает показ до входа при раннем resize от загрузки страницы.

Открытие квартир: поставить bApartmentPanelsActive=true. В каждом Browser
выполнить следующий полный JS (после ui.ready и настройки constraints):

```js
window.IdelWidget.setState({view:'apartments',hidden:false}).then(function () {
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      var p = window.IdelPanel.getSize();
      if (p) console.log('IDEL:' + JSON.stringify({method:'ui.panel.resize',params:p}));
    });
  });
});
```

Повторная отправка необходима при повторном открытии и DPI-only изменении:
Vue подавляет одинаковые размеры, а Canvas Slot должен получить новый K.
Для уже открытой панели после смены DPI отправьте тот же JS, сохранив видимость;
для закрытой панели не запускайте код открытия. Ветка resize НЕ должна
повторно вызывать constraints/отправку размера, иначе получится цикл.
Закрытие квартир/сессии: bApartmentPanelsActive=false → выполнить в обоих
`window.IdelWidget.setState({hidden:true});` → Set Visibility обоих Collapsed.
При последующем открытии восстановить состояние из общего владельца данных.

Инициализация constraints показана на листе 3: Append с пятью String-входами
и To String(Float), не локализованный To Text(Float). Вычислить S и MaxHeight
для каждой панели отдельно. Top — верхний отступ Canvas Slot в логических px
(OffsetY / K), Bottom — выбранный логический запас снизу. Места панелей и
реальные отступы ещё нужно сверить в Designer; не считайте пример 800 постоянным.
Старый UpdateIdelLayout не должен задавать им фиксированную высоту на Tick.
Обработчики data.request/data.response и пересылка ui.apartments.state остаются
обязательными; схема высоты их не заменяет. Выход panel=exit не меняется.

Проверка после ручной сборки: Compile/Save, вход → открыть квартиры → рост
и уменьшение правой панели, выбор этажей и поиск, закрытие/повторное открытие,
смена размера/DPI, нативный ввод сцены вне Browser. На этом этапе схемы только
отрисованы/визуально сверены; применение, Play, package и touch не подтверждены.

## Объединённые квартирные панели и высота контента — 21.10.2026

Это актуальный вариант вместо раздельных Filters/Floors и Card из следующего
исторического раздела. `panel=apartmentExit` удалён: используйте существующий
`panel=exit`, отправляющий `ui.session.end`. В объединённых панелях выхода нет.
Прежние отдельные Filters/Floors/Card оставлены как совместимые режимы.

| URL-параметр | Состав | Логические размеры |
|---|---|---|
| apartmentLeft | ApartmentFilters + ApartmentFloors справа, только в режиме floors | ширина 297 без этажей / 426 с этажами; высота по содержимому |
| apartmentRight | ApartmentCard + очередь уведомлений избранного и снимков | ширина 227; высота по содержимому |

```text
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=apartmentLeft
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=apartmentRight
```

Источник данных прежний: API через BrowserSession и data.request/response;
`data=standalone` только для самостоятельного предпросмотра. Между Browser
по-прежнему нужно пересылать `ui.apartments.state {panel,apartments,materials}`
в `IdelWidget.setState({view:'apartments',apartments,materials})`, не отражая
снимок обратно отправителю. Код применяет состояние без эха. Для выбора объекта
передайте selectedId через apartments или используйте IdelApartments.select.
Материалы из других Browser передаются через materials/setMaterials; их новые
ID создают уведомления справа. После перезагрузки Browser порядок уведомлений
начинается заново; это очередь текущего отображения, не сохранённая история.

Справа карточка всегда первая; уведомления добавляются вниз в порядке появления
подтверждённых материалов. Закрытие уведомления убирает только уведомление,
не удаляет избранное/снимок. Повторная пересылка тех же ID не создаёт дубликат.
Снимки могут отображаться несколькими уведомлениями. Ожидание/ошибка захвата
показаны отдельно. Слева используется flex с align-items:flex-start и gap=8:
верх этажей совпадает с верхом фильтров, фиксированных координат этажей нет.
Высота фильтров определяется видимыми полями. Кнопка «По номеру» открывает поиск в браузере сессии через `ui.apartments.search.open`.

### Договор измерения Vue → UMG (Blueprint пока не подключён)

Внутренний контейнер не имеет height:100%; ResizeObserver измеряет его
естественную высоту, включая уведомления, изображения и смену состояния.
Внешний контейнер имеет max-height (по умолчанию 800 логических px) и прокрутку.
Для динамических режимов масштаб НЕ зависит от высоты viewport, иначе
изменение размера Browser создало бы цикл. По умолчанию scale=1; можно задать
`panelScale` в URL или передать ограничения через JS после ui.ready:

```js
window.IdelPanel.setConstraints({scale: 1, maxHeight: 800});
JSON.stringify(window.IdelPanel.getSize());
```

scale — CSS-пикселей Browser на один логический пиксель; это не DPI сам по себе.
При существующей формуле LayoutFactor = S / GetViewportScale(), где
S=Min(W/1920,H/1080), передавайте в JS scale=S. Максимальную доступную высоту
от верхнего якоря до нижней границы делите на S перед передачей maxHeight.
JS выше показывает базовый пример, в Blueprint значения должны вычисляться.

Событие через прежний IDEL:-канал (без координат указателя/команд камере):

```json
{"method":"ui.panel.resize","params":{"panel":"apartmentRight","width":227,"height":695,"contentHeight":695,"scale":1,"visible":true,"pixelWidth":227,"pixelHeight":695}}
```

width/height/contentHeight — логические px; height ограничена maxHeight,
contentHeight — полная высота. pixelWidth/pixelHeight — округлённые размеры
CSS viewport Browser. Событие отправляется при изменении результата, а не на
каждом Tick. Пустая/скрытая панель сообщает height=0, visible=false.
`IdelPanel.getSize()` возвращает последний такой результат; setConstraints
разрешён только для этих двух режимов, UI-состояние остаётся в IdelWidget.

Необходимая цепочка UMG, ещё НЕ собрана/не проверена в Unreal:
OnConsoleMessage соответствующего Web Browser → существующий разбор IDEL/JSON
→ сравнение method с ui.panel.resize → params.panel → выбор правильной ссылки
BrowserLeft/BrowserRight (это предложенные имена, фактические сверить).
Если params.visible=false: Set Visibility(Target=этот Browser, Collapsed).
Если true: Slot as Canvas Slot(Widget=этот Browser).Return Value →
Set Size.Target; Make Vector2D(X=params.width×LayoutFactor,
Y=params.height×LayoutFactor) → Set Size.In Size; белый exec затем →
Set Visibility(Target=тот же Browser, Visible). Для левой панели anchors/alignment
верх-слева (0,0); для правой верх-справа и alignment=(1,0), чтобы при resize
верхняя точка оставалась на месте. Координаты размещения сверить с текущими
компасом/фильтрами, они не проверены в этой работе.
Не подавайте pixelHeight напрямую в Canvas Slot: это уже масштабированный CSS
размер, а UMG дополнительно применяет DPI. Старый UpdateIdelLayout не должен
перезаписывать вычисленную динамическую высоту на Tick; при смене разрешения
пересчитайте ограничения JS и размер из последнего сообщения.
При повторном показе вызовите IdelWidget.setState({view:'apartments',hidden:false})
и примените актуальный IdelPanel.getSize(), включая случай ранее Collapsed.

Размер Browser остаётся прямоугольным: зазоры между элементами/под короткой
колонкой слева не являются автоматическими отверстиями для ввода. Динамический
размер убирает лишний хвост под всей панелью; нативное управление сценой
сохраняется вне прямоугольников Browser. Проход касаний в Play ещё проверить.

### Подтверждение

21.10, Chrome на Mac: `npm run build`, `npm test`, `node panels.test.cjs`,
`node apartment-panels.test.cjs`, `node apartments.test.cjs`,
`node combined-panels.test.cjs` — фактические результаты в TODO.
Новый тест проверяет оба порядка уведомлений, закрытие без удаления материалов,
рост/уменьшение, maxHeight, scale=2, скрытие и отсутствие resize-цикла после
применения нового viewport. Проверены выравнивание этажей и раскрытие поиска.
Скрипт `node scripts/capture_combined_panels.cjs` снял живой read-only каталог,
ID=1248: справа 337 → 483 → 695 → 549 px после закрытия избранного;
слева 297×515 без этажей, 426×568 с этажами. Ошибок JS/изображений нет.
Миниатюра снимка в этих примерах — существующий facade-background.png,
не новый снимок Unreal. Отчёт и PNG: ../output/combined-panels/.

Проверка в Unreal после подключения: выбрать квартиру → проверить resize;
добавить избранное/получить снимок в обоих порядках → закрыть уведомление;
проверить уменьшение и сохранность материалов; раскрыть этажи/поиск;
проверить прокрутку при лимите, DPI/resize, мышь и касания вне Browser.
Play, packaged build и сенсорный экран не проверены. На предыдущем этапе новый архив не создавался. Текущий выпуск —
`idel-widget-2026-10-21-combined-panels-full.zip`; размещение Canvas отдельно.

## Отдельные квартирные панели — 21.10.2026

Реализованы в Vue отдельные `panel=` режимы. Переиспользуются ApartmentFilters,
ApartmentSceneControls (новый необязательный список parts), ApartmentCard и
ApartmentDetails. Полный интерфейс full сохраняет прежний состав.
Новая оболочка ApartmentIsolatedPanel открывается сразу, без формы входа,
не рисует погоду/Toolbar/компас/фон фасада. Фон Browser прозрачный.
«Забронировано / Продано» — существующая информационная легенда, не действия
изменения статуса и не реализация бронирования/продажи.

| Режим | Содержимое | Базовый Browser, до масштаба |
|---|---|---|
| apartmentFilters | Только левые фильтры и переключатель режима | 297×546 |
| apartmentSections | Только нижний выбор секций и сворачивание | 910×122 |
| apartmentStatus | Только легенда Забронировано / Продано | 190×100 |
| apartmentExit | Удалён; существующий выход из сессии — panel=exit | — |
| apartmentCard | Только компактная правая карточка, при выбранной квартире; также её снимок | 227×764, содержимое прокручивается |
| apartmentList | Только попап-таблица, 10 карточек и пагинация | 1223×1000 |
| apartmentDetails | Только подробная карточка, при выбранной квартире и detailsOpen | весь экран, база 1920×1080 |
| apartmentFloors | Только выбор секции/этажа для режима этажей | 297×546 |

У компактных режимов createLayoutRuntime масштабирует их собственную базу;
в UMG использовать согласованный LayoutFactor и соответствующий базовый размер.
Начальные Canvas Slot/anchors и Blueprint-показ новых Browser пока не настроены.
Положение фильтров слева, секций снизу, карточки справа задаётся в UMG, а не
отступами внутри этих компактных Browser. List не содержит пустого левого поля.
Details содержит свой полноэкранный модальный фон. BrowserCard имеет запас высоты
под снимок; прозрачная пустая часть Browser сама не пропускает ввод сцене.

Каждый URL использует те же index.html/build/app.js/CSS/assets:

```text
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=apartmentFilters
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=apartmentSections
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=apartmentStatus
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=apartmentCard
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=apartmentList
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=apartmentDetails
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=apartmentFloors
```

По умолчанию эти Browser — потребители IdelData, данные берутся из BrowserSession
через существующие data.request/data.response и IdelData.handleRequest/receive.
Нужно включить все новые Browser в маршрутизацию ответов. Для независимого
просмотра без Unreal добавляйте `&data=standalone`: тогда GET идут прямо в API.
Источник — прежние properties/filters, properties и properties/apartment/{id}.
`propertyId=1248` выбирает реальный пример для предпросмотра; это не дефолтный ID
продукта. Без выбранного ID Card пуст; Details пуст без selectedId/detailsOpen.

У разных Browser своё состояние. После локального изменения отправляется
`ui.apartments.state {panel,apartments,materials}`. apartments содержит
mode, floorView, filters, selectedId, detailsOpen, revision; materials — прежние
favorites/screenshots. Unreal должен переслать состояние остальным Browser
через Execute Javascript (Target — конкретный Web Browser), например:

```javascript
window.IdelWidget.setState({
  view: 'apartments', hidden: false,
  apartments: {mode:'facade', selectedId:1248, detailsOpen:false}
});
```

Открытие подробного окна:

```javascript
window.IdelWidget.setState({
  view:'apartments', hidden:false,
  apartments:{selectedId:1248, detailsOpen:true}
});
```

При пересылке используйте фактические поля JSON события, не константу 1248.
setState возвращает Promise; операции применяются последовательно. Входящие
изменения не отправляют повторные ui.apartments.state/scene.apartments.query.
Локальные действия сохраняют прежние ui.apartment.details/close,
scene.apartments.query/results/select/mode/floor, ui.apartments.close,
scene.apartment.tour/window. На закрытие list mode становится facade; закрытие
Details сбрасывает detailsOpen. hidden=true скрывает конкретный Browser-контент;
UMG Visibility тоже переключать, иначе невидимый Browser может блокировать сцену.
Переключение видимости list/details/floors/sections зависит от mode/detailsOpen
и должно быть подключено в Blueprint; новых цепочек в Unreal этим изменением нет.
IdelApartments.select/details/sceneReady и API материалов/сессии сохранены.

Проверки: npm run build, npm test, panels.test.cjs, apartments.test.cjs и новый
apartment-panels.test.cjs. Новый тест проверяет восемь независимых режимов,
границы/прозрачность, отсутствие посторонних панелей, фильтр→таблица→карточка→
details, закрытие, синхронизацию избранного и silent setState, масштаб 2/3,4/3,2.
Скриншоты fixture лежат в ../output/apartment-panels; живые read-only скриншоты
API и отчёт — ../output/apartment-panels/live (пример propertyId=1248).
Перенос этой сборки, UMG-панели, Blueprint-синхронизация, Play/package/touch
пока не подтверждены. Новый архив этой работой пока не создавался; прежние ZIP
не содержат выделенные режимы автоматически.

## Общий поиск точек обзора — схема 21.10.2026

**Итог 21.10: пользователь подтвердил «Переключение по секциям работает».**
Подтверждение относится к Unreal после ручной сборки общего поиска. Последний
скриншот Windows 08:59 показывал свободный Object у Cast To BPC_EnvViewpoint;
последнее указание: внутренний Array Element → Cast.Object, затем Compile/Save
и Play из Main_WP. После него пользователь сообщил об успешных переходах.
Финальные Compile/All Saved и режим запуска отдельным снимком не подтверждены.
ENV-точки, неизвестный ID, streaming и packaged build пока отдельно не проверены.
Этот итог заменяет прежние отметки «ещё не собрано / не проверено» ниже.

По просьбе пользователя подготовлена [единая схема v3](../output/viewpoint-graph/BPC_EnvViewpoint-integrated-v3.png):
выполнение и данные показаны у одних и тех же узлов, без отдельной нижней
копии. Номера v3 отличаются от прежней PNG. Метки A–H/VP/PAWN — провода,
не Blueprint-узлы. Использовать именно файл integrated-v3; повторная
генерация imagegen также исказила соединения и не является инструкцией.
V3 отрисована детерминированно и визуально просмотрена; Blueprint/Play
по этой схеме всё ещё не проверены.

Подготовлена [точная схема PNG](../output/viewpoint-graph/BPC_EnvViewpoint-common-search.png).
Это инструкция для сборки, не подтверждение изменения Blueprint или Play.
Первую картинку imagegen не использовать: генератор неверно соединил пины.
Итоговая схема отрисована кодом; верх — выполнение, низ — данные к тем же
номерам узлов, это не второй набор дубликатов. A/B обозначают дальние провода.

По скриншотам пользователя: Main_WP содержит Level Instance LI_IDEL,
поле Level ссылается на нужный LI_IDEL (пользователь подтвердил).
BP_Section имеет Parent Class=Actor; VP_Section имеет тип BPC_EnvViewpoint.
В экземпляре BP_Section_5 ранее виден Point ID=IDL_K1_S5, в defaults компонента
Point ID=None. HandlePresentationCameraCommand читает params.cameraCoordinates
в String PresentationCameraId. Поиск BP_EnvViewpoint исключает BP_Section.
После смены Actor Class на BP_Section пользователь показал ошибки типов
массива старого цикла; общий поиск ещё не собран.

Предлагаемая замена блока после Set PresentationCameraId:
локальная Found:Boolean; Set Found=false → Get All Actors Of Class(Actor) →
внешний For Each Loop with Break.Exec; Out Actors → внешний Array.
Внешний Array Element → Get Components by Class.Target, Component Class=
BPC_EnvViewpoint; Return Value → внутренний For Each Loop with Break.Array.
Внешний Loop Body → внутренний Exec; внутренний Loop Body → Cast To
BPC_EnvViewpoint.Exec, внутренний Array Element → Cast.Object.
Cast.Success → Branch совпадения ID. Get Point ID.Target=Cast.As BPC;
Equal(Name): A=Point ID, B=String To Name(PresentationCameraId), результат →
Branch.Condition. True → Cast To BP_OrbitCameraPawn.Exec; Object от
Get Player Pawn(Index=0). Cast.Success → Move to Viewpoint, Target=As Pawn,
Viewpoint=As BPC. Move.Then → Set Found=true → внутренний Break (B).
Внутренний Completed → Branch(Condition=Get Found), True → внешний Break (A).
Внешний Completed → отдельный Branch(Get Found), False → Print String
`Viewpoint not found`, True свободен. Остальные False/Cast Failed свободны.
Completed не подключать прямо к Move. Старый разбор JSON сохранить.
Поиск только по команде, только среди загруженных акторов; Point ID уникален.
Родителей Blueprint не менять. Если Move latent/асинхронный, сверить его
реализацию до использования циклов; это текущая функция проекта, её внутреннее
устройство по этим скриншотам не проверено.

Проверка после сборки: Compile/Save; Play Main_WP, переход к секции и прежней
ENV-точке, неизвестный ID выводит сообщение без перехода, один переход на
совпадение. Всё перечисленное пока не подтверждено.

## Единый масштаб панелей — 20.10.2026

### Подключение через Windows App — текущий этап 20.10.2026

**Точка продолжения 21.10, Windows 05:58.** Play остановлен, оригинальный
wbp-idelpreview открыт в EventGraph у BrowserExit, Compile зелёный, All Saved.
Последний размер New Editor Window=1280×720. В третьем Play Environment,
Toolbar и Exit уменьшились согласованно и полностью видны. Navigation открыть
повторно не удалось: нажатия давали только hover. После остановки такая же
проблема обнаружена на обычных кнопках редактора Output Log и вкладке Main_WP:
они не открываются, хотя указатель перемещается. Повторная привязка Windows App
и Raise окна не помогли. Это указывает на проблему доставки ввода/удалённой
сессии, но причина не доказана; не считать это установленной ошибкой Vue.
Перед следующим изменением восстановить надёжные клики в редакторе (при
необходимости переподключить Windows App), затем повторить гостевой вход →
Информация → О проекте → Секция 1 → Exit; описание должно скрыться.
Далее проверить scene input, точные 1920×1080/2560×1440/3840×2160 с измерением
viewport/DPI, packaged build и реальный touch. Эти проверки не завершены.
На последней проверке использовано 57% пятичасового лимита; новый предел
пользователя — остановка при 60% использованного. Изменения сохранены до предела.

21.10, Windows 05:50–05:55: повторный PIE после сохранения исправления.
Экранная клавиатура вводит 1 и 2 в маску телефона; гостевой вход проходит.
Toolbar/Exit показаны, но нажатия в компактных браузерах дают лишь hover,
Navigation не открывается, Exit не выполняется. Причина пока не установлена;
проверка скрытия Description при выходе остаётся открытой. PIE остановлен.
Advanced Settings после этого показывает New Viewport Resolution=1914×1040:
это фактический сохранённый размер большого тестового окна, не 1920×1080.
Для контрольного третьего запуска до Play установлен размер 1280×720;
окно действительно меньше рабочего стола. Проверка продолжается.

21.10, Windows 05:44–05:49, агент: **первый Play текущей функции**.
Play → Advanced Settings → Level Editor–Play → Game Viewport Settings:
New Viewport Resolution=1920×1080 (до запуска), Position=(0,0), Always center
выключен. Выбран New Editor Window (PIE), затем Play. Окно ограничилось
рабочим столом 1920×1080; точные viewport/DPI не измерены, это не подтверждение
точного Full HD. Максимизация не выполнялась. Гостевой вход скрывает Session
и показывает Environment/Toolbar/Exit. Информация → Navigation → О проекте →
Секция 1 показывает описание под погодой. Переменная облачность меняет активную
кнопку; изменение неба не подтверждено. При выходе Description остался поверх
входа; Play остановлен.

21.10, Windows 05:49: **исправление скрытия описания сохранено**.
EventGraph → On Console Message (BrowserExit) → существующий Branch,
Condition от Contains(Message, `"method":"ui.session.end"`). Между True
и прежним Execute Javascript(Target=BrowserSession) вставлен Set Visibility
(Target is Widget), In Visibility=Collapsed, Target от Get BrowserDescription
(Web Browser reference). Белая цепочка True → новый Set Visibility → прежний
Execute Javascript → существующее продолжение. Compile зелёный, All Saved.
Повторный Play ещё нужен; другие варианты выхода (например Saved) не проверены.

21.10, Windows 05:43, агент: **начальная видимость сохранена**.
В Designer оригинального /Game/wbp-idelpreview выбран BrowserToolbar:
Behavior → Visibility уже Collapsed (проверено 05:41). BrowserExit изменён
с Visible на Collapsed через Behavior → Visibility. Его anchors Min/Max=(1,1),
Alignment=(1,1), Position=(-40,-40), Size=(96,100) сохранены.
Compile зелёный, All Saved (05:43). Проверка: запустить Play, убедиться,
что Toolbar/Exit отсутствуют до входа и появляются после session.started;
эта проверка пока не выполнена.

21.10, Windows 05:39, агент: **Construct/Tick подключены и сохранены**.
В Event Graph исходный Event Construct теперь идёт в Sequence:
Then 0 → прежний Get Actor Of Class (Ultra Dynamic…; точное имя класса
на экране усечено) → Set Sky Ref → прежняя цепочка Time Of Day=1200;
Then 1 → Update Idel Layout (Target=self). Старое выполнение сохранено.
Существующий ранее неподключённый Event Tick → второй вызов
Update Idel Layout (Target=self); My Geometry и In Delta Time свободны.
Event Pre Construct не подключался. Compile зелёный, All Saved.
Функция теперь будет выполняться при запуске и на Tick, но Play ещё
не проверен. Следующие шаги — начальная Visibility Toolbar/Exit и Play.

21.10, Windows 05:35, агент: **запись кеша выполнена и сохранена**.
В UpdateIdelLayout после Exit.Set Position белые провода идут в
Set IdelLastViewport → Set IdelLastDpi → Set IdelLayoutInitialized.
Значение первого setter получает исходный Get Viewport Size.Return Value
(Vector2D), второго — исходный Get Viewport Scale.Return Value (Float).
У последнего setter Boolean-флажок включён (true), проверен при Zoom 1:1.
Compile зелёный, All Saved. Функция ещё не вызывается из Construct/Tick,
Play не проверен. Прежний отдельный отключённый Set IdelLastDpi не участвует
в цепочке; новый setter в конце получает правильный исходный DPI.

21.10, Windows 05:28, агент через Windows App: **геометрия BrowserExit
выполнена и сохранена**. Get BrowserExit → Slot as Canvas Slot.Widget;
Slot.Return Value → Target Set Size и Set Position (Canvas Panel Slot).
Vector2D(96,100) × Get локальной Float LayoutFactor → Set Size.In Size;
Vector2D(-40,-40) × тот же Float → Set Position.In Position.
Белая цепочка Description.Set Position → Exit.Set Size → Exit.Set Position.
Compile зелёный / Good to go, All Saved подтверждены на экране.
Все пять компактных панелей теперь имеют геометрию в UpdateIdelLayout;
кеш и Construct/Tick ещё отсутствуют, Play этой функции не проверен.

21.10, Windows 05:23, агент через Windows App: **геометрия BrowserDescription
выполнена и сохранена** в `/Game/wbp-idelpreview.UpdateIdelLayout`.
Get BrowserDescription → Slot as Canvas Slot.Widget; Slot.Return Value →
Target обоих узлов Set Size и Set Position (Canvas Panel Slot).
Vector2D(297,280) × Get локальной Float LayoutFactor → Set Size.In Size;
Vector2D(40,355) × тот же Float → Set Position.In Position.
Белая цепочка Navigation.Set Position → Description.Set Size →
Description.Set Position; последний белый выход свободен для Exit.
Значения и провода сверены на экране, Compile зелёный, All Saved.
Выполнение в Play ещё не проверено. Далее Exit, кеш и Construct/Tick.
Пользователь 21.10 установил новый порог остановки: использовано 60%
пятичасового лимита (40% остаётся); прежний порог 15% отменён.

20.10, Windows 19:36, агент через Windows App: **шаг 3 — позиция Navigation
выполнен и сохранён** в `/Game/wbp-idelpreview.UpdateIdelLayout`.
`Slot as Canvas Slot` для BrowserNavigation, `Return Value` →
`Set Position.Target` (Target is Canvas Panel Slot).
Первый вход Multiply — Vector2D с полями X=0, Y=-40;
второй вход — Float от существующего локального `Get LayoutFactor`;
выход Vector2D Multiply → `Set Position.In Position`.
Белый выход Navigation.Set Size → белый вход Navigation.Set Position;
белый выход Set Position пока свободен для следующей панели.
Compile зелёный / Good to go подтверждён в 19:35; в 19:36 вкладка без
звёздочки и All Saved. Размер (910,180)×LayoutFactor сохранён с прошлого шага.
Это завершённая геометрия Navigation в графе, не проверка выполнения в Play.
Следующие: геометрия BrowserDescription/BrowserExit, запись кеша,
Construct/Tick; функцию пока не вызывать из Event Graph.

20.10, Windows 19:27, агент через Windows App: **ручной шаг 2 — размер
Navigation выполнен и сохранён** в `/Game/wbp-idelpreview.UpdateIdelLayout`.
`Get BrowserNavigation` → `Slot as Canvas Slot.Widget`;
Slot.`Return Value` → `Set Size.Target` (Canvas Panel Slot).
`Make Vector2D` X=910, Y=180 → первый вход Multiply;
`Get LayoutFactor` (локальный Float) → второй, Float-вход Multiply;
выход Vector2D Multiply → `Set Size.In Size`.
Прежний прямой провод Make Vector2D → In Size заменён выходом Multiply.
Белый выход Environment.Set Size → белый вход Navigation.Set Size;
белый выход Navigation.Set Size пока свободен для следующего Set Position.
Compile зелёный / Good to go, вкладка без звёздочки и All Saved подтверждены
на экране Windows 19:27. Это проверка графа и сохранения, не Play.
Следующий шаг — Navigation.Set Position=(0,-40)×LayoutFactor с тем же Slot
в Target; затем Description/Exit, запись кеша и вызовы Construct/Tick.
Функция пока не подключена к Event Graph. Архив runtime не менялся.

20.10, скриншот пользователя, часы Windows 19:12: в `UpdateIdelLayout`
оригинального `wbp-idelpreview` добавлены `Get BrowserNavigation` и
`Slot as Canvas Slot`; выход BrowserNavigation подключён к `Widget`.
`Return Value` нового Slot пока свободен. Это выполненный первый ручной
шаг Navigation; Set Size / Set Position ещё не добавлены. Compile жёлтый,
1 Unsaved: компиляция, сохранение и выполнение этого изменения не подтверждены.
Следующий шаг: Slot.Return Value → Set Size.Target,
Vector2D(910,180) × локальный Float LayoutFactor → Set Size.In Size;
белый выход Environment.Set Size → белый вход Navigation.Set Size.

20.10, Windows 18:57, агент через Windows App: в оригинальном
`/Game/wbp-idelpreview`, `UpdateIdelLayout`, добавлена геометрия
**BrowserToolbar**. `Get BrowserToolbar` → `Slot as Canvas Slot.Widget`;
`Return Value` этого Slot подключён к `Target` узлов `Set Size` и
`Set Position` (Target is Canvas Panel Slot). Vector2D(294,106) ×
локальный Float `LayoutFactor` → `Set Size.In Size`;
Vector2D(40,-40) × `LayoutFactor` → `Set Position.In Position`.
Float-входы обоих Multiply получают зелёный выход значения Set LayoutFactor.
Текущая белая цепочка после второго Branch:
True → Set LayoutFactor → Environment.Set Position → Toolbar.Set Size →
Toolbar.Set Position → Environment.Set Size. Это заменяет порядок,
зафиксированный ниже в 18:42; данные Environment остаются (40,40) и (297,312).
Compile зелёный («Good to go»), **All Saved** и отсутствие звёздочки
вкладки подтверждены на экране в 18:57. Выполнение этой функции в Play
ещё не проверено; вызовы из Construct/Tick не подключены.

**Точка продолжения:** добавить Canvas Slot / Set Size / Set Position для
BrowserNavigation (910,180; позиция 0,-40), BrowserDescription (297,280;
40,355), BrowserExit (96,100; -40,-40), умножая каждый Vector2D на LayoutFactor.
Продолжить белую цепочку от Environment.Set Size. После всей геометрии:
Set IdelLastViewport ← исходный Get Viewport Size.Return Value →
Set IdelLastDpi ← исходный Get Viewport Scale.Return Value →
Set IdelLayoutInitialized=true (между setter также белые провода).
Существующий отдельный Set IdelLastDpi со значением 0 пока отключён:
при подключении заменить 0 проводом исходного DPI. Затем подключить
Construct/Tick по итоговой последовательности ниже, сохранив прежнее
выполнение; Compile/Save и проверить фиксированные размеры Play.
До завершения этих шагов функцию из Event Graph не вызывать.
Отдельно остаются начальная Collapsed для Toolbar/Exit с проверкой показа
после session.started, QHD/4K, сенсорный экран и packaged build.
Архив runtime на этом шаге не пересобирался: менялись Blueprint и документация.

20.10, Windows 18:42, агент через Windows App: в оригинальном
`/Game/wbp-idelpreview`, функция `UpdateIdelLayout`, собрана геометрия
**BrowserEnvironment**. `Get BrowserEnvironment` → `Slot as Canvas Slot.Widget`;
его `Return Value` подключён к `Target` обоих узлов `Set Position` и `Set Size`
(Target is Canvas Panel Slot). Белая цепочка после второго Branch:
True → Set локальной Float LayoutFactor → Set Position → Set Size.
`Set LayoutFactor` (зелёный выход значения) подключён к Float-входу двух
операторов Multiply: Vector2D(40,40) × LayoutFactor → Set Position.In Position;
Vector2D(297,312) × LayoutFactor → Set Size.In Size.
Провода и значения проверены на экране; Compile зелёный, All Saved.
Это подтверждает сборку графа, не выполнение в Play. Геометрия остальных
четырёх компактных панелей, запись кеша и Construct/Tick ещё не подключены.
Функцию пока не вызывать из Event Graph до завершения этих шагов.

20.10, Windows 18:24, работа агента через Windows App: в `/Game/wbp-idelpreview`
собрана проверка изменений в `UpdateIdelLayout`. Белая цепочка:
вход функции → первый Branch (валидность) → True → второй Branch → True →
Set локальной Float `LayoutFactor`. False обоих Branch свободны.
Condition второго Branch = OR из трёх Boolean:
`NOT IdelLayoutInitialized`, `Not Equal Exactly (Vector2D)` между
`Get Viewport Size.Return Value` и `IdelLastViewport`,
`NOT Nearly Equal (Float)` между `Get Viewport Scale.Return Value` (A) и
`IdelLastDpi` (B). Фактический Error Tolerance = **0.000001** (стандартное
значение узла; прежний план указывал 0.0001). Результат
`Min(X/1920,Y/1080)/Get Viewport Scale` подан в значение Set LayoutFactor.
Compile зелёный, All Saved подтверждены на экране. Это пока только расчёт:
выход Set LayoutFactor свободен, применение геометрии к Canvas Slot,
запись кеша и вызовы функции из Event Graph ещё не подключены; Play не проверен.
Следующий шаг — добавить Set Size/Set Position для пяти компактных панелей
по таблице ниже, затем записать кеш и подключить Construct/Tick.

Скриншот пользователя 20.10 в 20:02:05: подтверждены X>1, Y>1 и
Get Viewport Scale.Return Value>0 → три входа AND → Condition первого Branch;
белый выход UpdateIdelLayout подключён ко входу этого Branch. True/False
свободны. Min(X/1920,Y/1080)/D подключён к значению локального Set LayoutFactor,
его белый вход пока свободен; отдельный Set IdelLastDpi отключён.
Следующий этап — второй Branch проверки изменений (NOT Initialized OR
ViewportSize != LastViewport OR NOT NearlyEqual(D,LastDpi,0.0001)), затем
его True → Set LayoutFactor. Сам второй Branch, Compile/Save и выполнение
по этому скриншоту ещё не подтверждены.

20.10, сообщение пользователя: создана локальная Float LayoutFactor,
результат последнего деления переподключён к Set LayoutFactor. Прежнее
ошибочное назначение K в IdelLastDpi исправлено по сообщению пользователя;
нового скриншота, Compile/Save и выполнения пока нет. Следующий этап —
Branch с Condition=(Break Vector2D.X>1 AND Y>1 AND Get Viewport Scale>0).
Белый выход входного узла UpdateIdelLayout должен идти в этот Branch;
True оставляется для последующей проверки изменения viewport/DPI.

Снимок пользователя 20.10, часы Windows 16:02: X/1920 и Y/1080 подключены
к Min; Min подключён к первому входу следующего деления, Get Viewport Scale
Return Value — ко второму. Математика K=Min(W/1920,H/1080)/D подтверждена
по проводам. Результат ошибочно направлен в Set IdelLastDpi; его нужно
переподключить в Set локальной Float LayoutFactor. IdelLastDpi в конце функции
должен получать исходный DPI из Get Viewport Scale, а не K. Белые пины входа
функции и Set свободны, локальная LayoutFactor на снимке не показана;
Compile жёлтый, 1 Unsaved, выполнение не проверено.

Снимок Windows App, переданный пользователем 20.10 (часы Windows 15:53):
Get Viewport Size.Return Value соединён с Break Vector2D.In Vec;
X идёт в первый вход деления с нижним входом 1920, Y — в деление с 1080.
Добавлен Get Viewport Scale; Return Value соединён со значением Set IdelLastDpi,
но белые пины Set не подключены. Вход функции также свободен, Min и деление
на DPI ещё отсутствуют; Compile жёлтый, 1 Unsaved. Это подтверждение структуры
по снимку, не выполнения. Set IdelLastDpi предназначен для конца успешного
обновления геометрии, а текущий DPI для расчёта нужно брать напрямую из
Get Viewport Scale.Return Value.

20.10, сообщение пользователя: добавлен Break Vector2D, появились выходы X и Y.
Это подтверждение пользователя, не новая проверка графа/Play. Следующий шаг:
добавить Get Viewport Scale, от X построить деление на 1920, от Y — на 1080;
Min и компенсация DPI остаются последующими шагами до проверки их подключения.

Скриншот пользователя 20.10 в 17:19:17 подтверждает: IdelLastViewport теперь
имеет тип Vector 2D; IdelLastDpi — Float, IdelLayoutInitialized — Boolean.
Это уточняет прежнюю неподтверждённую смену типа ниже. Значения defaults,
Compile/Save и выполнение функции на этом скриншоте не показаны.

Ручное продолжение, скриншот пользователя 20.10 в 17:18:38: в графе
UpdateIdelLayout добавлен pure-узел Get Viewport Size с единственным выходом
Return Value (вариант Viewport). Вход функции пока не подключён; Break Vector2D,
Get Viewport Scale и расчёт на этом скриншоте отсутствуют. Тип переменной
IdelLastViewport после обсуждения Vector2D отдельно не подтверждён; Compile/Save
новой функции и её выполнение пока не подтверждены.

Пользователь сообщил о переносе архива в Unreal. Через Windows App открыт
существующий `/Game/wbp-idelpreview`; исходный Blueprint скомпилирован и сохранён
(зелёный Compile, All Saved до изменений). Через File → Save As создана резервная
копия `/Game/wbp-idelpreview-layoutbackup-20261020`, затем вновь открыт оригинал.
Резервная копия видна отдельным ассетом в корне Content; её не подключать вместо
рабочего виджета в Controller.

В Designer оригинала выполнено:

- BrowserEnvironment: Size 340×400 → 297×312; прежние Anchors=(0,0),
  Alignment=(0,0), Position=(40,40), Visibility=Collapsed сохранены.
- BrowserToolbar: Size 340×160 → 294×106; Anchors=(0,1), Alignment=(0,1),
  Position=(40,-40) сохранены.
- BrowserDescription: Position Y 420 → 355, X=40, Size=297×280,
  Anchors/Alignment=(0,0), Visibility=Collapsed.
- BrowserExit: Size 120×124 → 96×100; Anchors/Alignment=(1,1),
  Position=(-40,-40) сохранены.
- BrowserNavigation уже имеет Size=910×180, Anchors/Alignment=(0.5,1),
  Position=(0,-40), Visibility=Collapsed — геометрия не менялась.
- BrowserSession и BrowserSaved: Stretch от (0,0) до (1,1), все четыре
  Offsets=0, Alignment=(0,0) подтверждены в Designer. BrowserCompass и
  BrowserGallery в просмотренной иерархии отсутствуют, новые не создавались.

После изменений Compile зелёный и All Saved подтверждены в Windows App
(экран Windows 11:50, 20.10.2026). Функция UpdateIdelLayout ниже ещё **не собрана**.
Точные файлы установленной сборки, фактический CEF/DPI и packaged build
новой геометрии пока не проверены. Частичная проверка Play описана ниже.
В Designer выбран preview 1280×720,
отображается DPI Scale 0.67 — это не результат запуска Play.

20.10, экран Windows 11:56–11:57: запущен IDEL Preview (Standalone 0),
отображаются сцена и экран начала демонстрации. До входа видны также Toolbar
и Exit (их начальная Visibility в Designer была Visible); пересечение кнопки
начала с Toolbar требует исправления начальной видимости, а не изменения CSS.
При нажатии Maximize окна Preview редактор завершился с Crash Reporter:
`D3D12Util.cpp:1030`, `WindowsD3D12Viewport.cpp:322`,
`SwapChain1->ResizeBuffers ... DXGI_ERROR_INVALID_CALL`, Size=(1936,1048),
Fullscreen=0, AllowTearing=1. Это подтверждённый сбой при изменении размера,
его первопричина не установлена; полной проверки нового масштаба в Play нет.
Отчёт закрыт через Close Without Sending; изменения слотов были сохранены
до запуска. В Explorer в Content/idel-widget виден новый layout.css, но
побайтовое соответствие runtime архива ещё не проверено. Начат повторный
запуск IDEL.uproject; проверять дальше в фиксированном окне без Maximize.

20.10, экран Windows 11:59–12:01: Unreal перезапущен, восстановлен оригинальный
wbp-idelpreview. В Designer повторно подтверждён сохранённый Toolbar 294×106.
Повторный Play в прежнем фиксированном окне прошёл без разворачивания: кнопка
«Начать демонстрацию» открыла форму, «Гостевой вход» закрыл форму и показал
погоду, нижний ряд погоды виден целиком. Кнопка информации Toolbar показала
BrowserNavigation, нижние края Toolbar/Navigation визуально совпали, панели
не пересекались. Это проверка одного окна, без измерения viewport/DPI;
Full HD/QHD/4K, описание выбранного объекта, касания и packaged build не проверены.
На момент остановки по лимиту Play оставлен открытым. Динамическая функция
UpdateIdelLayout не создавалась. Дальше пользователь продолжает вручную.

Ручное продолжение: остановить Play красной кнопкой Stop; открыть оригинальный
wbp-idelpreview. В Designer у BrowserToolbar и BrowserExit поставить начальную
Visibility=Collapsed, BrowserSession оставить Visible. После входа прежняя
цепочка session.started должна показывать Toolbar/Exit; после этой правки
проверить вход заново. Значения геометрии из списка выше уже сохранены —
их повторно вручную масштабировать не нужно. Затем собрать UpdateIdelLayout
по инструкции ниже только для существующих пяти компактных Browser:
Environment, Toolbar, Navigation, Description, Exit. BrowserSession/BrowserSaved
остаются Stretch. Сначала проверять каждый заранее заданный размер окна в
отдельной Play-сессии; Maximize и resize работающего окна пока не использовать
из-за зарегистрированного сбоя D3D12.

Этот раздел заменяет прежние размеры 340×340/340×120, положение описания
Y=420 и скачок CSS-масштаба при ширине 2500. Полный архив новой версии:
`idel-widget-2026-10-20-uniform-layout-full.zip`. **Vue и Chrome проверены;
о переносе архива сообщил пользователь, базовые слоты изменены в Designer;
частичный Play фиксированного окна проверен; динамическая функция,
проверка разрешений и packaged build пока не выполнены.**
Прежнее пользовательское подтверждение высоты погоды 400 относится к старой
сборке и сохраняется как история, а не проверка новой геометрии.

### Как теперь считается размер

Полный интерфейс использует логический макет 1920×1080. При размере игрового
окна W×H общий масштаб `S = Min(W / 1920, H / 1080)`. Например: Full HD — 1,
2560×1440 — 1.333333, 4K — 2. На широком экране панели остаются у краёв,
навигация — по центру; пропорции элементов не растягиваются.

`src/layout.js` пересчитывает масштаб при resize. Полный логический холст имеет
размер W/S × H/S; размеры в vh/vw используют этот холст. В компактном Browser
эталон — размер панели из таблицы ниже: Vue вписывает содержимое в фактические
`innerWidth × innerHeight`, сохраняя пропорции. Поэтому старые UMG-размеры у
разных Browser дадут разные масштабы: миграция всех компактных панелей обязательна.
Внутренние отступы, шрифт и кнопки навигации совпадают с полным интерфейсом.
Длинное описание прокручивается выше нижнего меню. Drag и полёт снимка учитывают
масштаб логических координат; формат внешних событий не менялся.

По умолчанию полный интерфейс шириной от 1000 CSS px использует новую схему;
более узкий полный интерфейс сохраняет мобильную вёрстку. Компактные панели
всегда используют новую схему независимо от их ширины. `&layout=uniform`
принудительно включает её; `&layout=legacy` возвращает прежние CSS-правила
конкретному Browser для сравнения. Параметр нужно ставить согласованно во всех
Browser. Сенсорный профиль с увеличенными зонами касания отдельно не добавлен:
физическую удобность на 55″ проверять на устройстве.

### Подготовка UMG: новые эталонные размеры

Исходные условия для следующей настройки: `/Game/wbp-idelpreview` добавлен в
Viewport, корневой Canvas занимает весь Viewport, каждый компактный Browser —
его непосредственный ребёнок (Canvas Panel Slot). Если в текущей иерархии есть
SizeBox/ScaleBox или дополнительный Render Transform, сначала сверить их:
нижеследующие формулы предполагают отсутствие дополнительного масштаба и
смещения. Render Transform Scale корня и Browser = (1,1), Translation = (0,0),
Size To Content = false. Supports Transparency/Is Variable = true.
Видимость и событийные Blueprint-цепочки сохраняются согласно подключённым
сценариям; функция геометрии не должна вызывать Set Visibility или Load URL.

Для компактных Browser задайте точечные Anchors (Min=Max) и Alignment из таблицы.
Числа Position/Size — **база**, которую функция ниже умножает на K, а не готовые
физические пиксели для любого экрана. При S=1 и DPI=1 K=1.

| Browser / panel URL | Anchors | Alignment | Position X,Y × K | Size X,Y × K |
| --- | --- | --- | --- | --- |
| BrowserEnvironment / `environment` | (0,0) | (0,0) | (40,40) | (297,312) |
| BrowserToolbar / `toolbar` | (0,1) | (0,1) | (40,-40) | (294,106) |
| BrowserNavigation / `navigation` | (0.5,1) | (0.5,1) | (0,-40) | (910,180) |
| BrowserDescription / `description` | (0,0) | (0,0) | (40,355) | (297,280) |
| BrowserCompass / `compass` | (1,0) | (1,0) | (-34,33) | (56,64) |
| BrowserExit / `exit` | (1,1) | (1,1) | (-40,-40) | (96,100) |

У погоды содержимое имеет высоту 310, ещё 2 единицы — прозрачный запас. Описание
начинается в Y=355: 40 + 310 + 5. У навигации область 180, содержимое выровнено
по её низу. У компаса локальное смещение кнопки (2,7), поэтому положение её
самой совпадает с полным макетом. BrowserExit сохраняет свой отдельный вариант
иконки 96×100; полная Vue-презентация по-прежнему использует прежний диалог выхода.

BrowserSession/BrowserSaved/BrowserGallery: Anchors Min=(0,0), Max=(1,1),
Offsets Left/Top/Right/Bottom=0, Alignment=(0,0). Их не умножать на K:
они заполняют экран, а Vue считает масштаб по полному размеру браузера.
Фильтры/карточки квартир пока доступны только в полном интерфейсе; новых
`panel=apartmentFilters` и других URL эта правка не создаёт.

URL каждого Browser:
`file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=ИМЯ`.
Путь взят из прежнего проекта, его существование на Windows нужно сверить.
Все Browser должны загружать один и тот же новый архив, включая `layout.css`.

### Функция UpdateIdelLayout: итоговая последовательность (собрана 21.10; Play проверен частично)

Настройка предназначена для нашего `/Game/wbp-idelpreview`; дизайнерские
Controller/Pawn и глобальную DPI Curve менять не требуется. Имена ниже —
**предлагаемые новые** переменные/функция, не подтверждённые ассеты проекта.

1. Создать функцию `UpdateIdelLayout` без входов/выходов. Создать переменные
   User Widget: `IdelLastViewport` — Vector2D, default=(0,0);
   `IdelLastDpi` — Float, default=0; `IdelLayoutInitialized` — Boolean, default=false.
2. Данные: `Get Viewport Size` **из Widget Layout Library**, World Context=Self,
   Return Value Vector2D → `Break Vector2D`; X=W, Y=H.
   `Get Viewport Scale` (Widget Layout Library), World Context=Self,
   Return Value=D. Это pure-узлы без белого провода выполнения.
3. Вход функции белым проводом → Branch с Condition=`W>1 AND H>1 AND D>0`.
   False завершает функцию. True → второй Branch, Condition =
   `NOT IdelLayoutInitialized OR W != IdelLastViewport.X OR H != IdelLastViewport.Y
   OR NOT Nearly Equal(D, IdelLastDpi, 0.0001)`. Его False тоже завершает функцию.
4. Рассчитать Float-узлами `W / 1920` и `H / 1080` → `Min` → S;
   `S / D` → K. Именно **деление на D**, иначе DPI Unreal повторно увеличит
   уже рассчитанные размеры. По Epic `Get Viewport Scale` возвращает текущий
   DPI, применяемый ко всем виджетам:
   [GetViewportScale](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/UMG/UWidgetLayoutLibrary/GetViewportScale).
5. True второго Branch → цепочка Set Size → Set Position для каждой существующей
   компактной панели из таблицы. Например, для погоды: ссылка `BrowserEnvironment`
   → `Slot As Canvas Slot` (Widget=эта ссылка), Return Value → **Target обоих**
   `Set Size` и `Set Position`. `Make Vector2D(X=297*K,Y=312*K)` → In Size;
   `Make Vector2D(X=40*K,Y=40*K)` → In Position.
   Белый выход Set Size → белый вход Set Position → Set Size следующей панели.
   Для Toolbar, Navigation, Description, Compass, Exit повторить с их базой.
   Отсутствующие панели не добавлять только ради расчёта; новые имена сверить
   с реальными переменными в Designer. Target здесь Canvas Panel Slot, не Browser.
6. После последнего Set Position белым проводом → Set IdelLastViewport
   (Value=исходный Return Value Get Viewport Size) → Set IdelLastDpi (Value=D)
   → Set IdelLayoutInitialized (true) → выход функции.
7. В Event Graph вызвать UpdateIdelLayout из Event Construct и Event Tick.
   Если эти события уже заняты, включить вызов через свободный Then у Sequence,
   сохранив существующие цепочки. Внутренняя проверка не меняет слоты каждый кадр:
   обновление выполняется только при изменении W/H/D или первом запуске.
   Если Tick отключён в классе, его нужно включить либо подключить другой
   подтверждённый механизм изменения размера; Construct один resize не обработает.
8. Compile, Save, затем Play. Наличие функции и проводов без проверки в Play
   не подтверждает правильный viewport CEF/масштаб самого Web Browser.

Пример: 2560×1440, D=1.333333 → S=1.333333, K≈1: погода остаётся 297×312
в единицах UMG и занимает 396×416 экранных пикселей. При D=1 K=1.333333,
физический результат тот же. На 3440×1440 S=1.333333; ширина панелей прежняя,
центральная навигация остаётся по центру всего Viewport.

### Установка и проверка

1. Остановить Play. Сохранить копию текущих Content/idel-widget и wbp-idelpreview.
   Распаковать новый полный архив поверх Content/idel-widget с заменой файлов.
2. Выполнить настройки слотов и собрать функцию выше. Не добавлять второй
   экземпляр User Widget. Сохранить изменения и начать новую Play-сессию.
3. В Full HD сравнить с `output/uniform-layout/location-1920x1080.png` на Mac:
   погода и Toolbar отступают на 40, навигация снизу на 40; нижняя погода видна,
   кнопки глав не уменьшены относительно остальных блоков. После входа
   BrowserSession должен быть Collapsed, как в прежней схеме.
4. Проверить 1280×720, 1920×1080, 2560×1440, 3840×2160, 3440×1440, 1920×1200.
   При resize панели меняют размер вместе; выбор сезона/главы не сбрасывается;
   границы клика/касания совпадают с кнопками. Проверить камеру вне Browser.
5. Диагностика внутри каждого нужного Browser через Execute Javascript:

   ```js
   console.log('IDEL_LAYOUT ' + JSON.stringify(window.IdelLayout.getState()));
   ```

   Для погоды 4K при корректной геометрии ожидается width≈594, height≈624,
   logicalWidth=297, logicalHeight=312, scale≈2. Если другое — сначала сверить
   реальный размер CEF, K/DPI и отсутствие дополнительного ScaleBox/Transform.
   Этот console.log не является новым событием IDEL: и не нужен для работы.
6. Отдельно проверить 55″ сенсорное устройство (точность нажатий, свайп,
   читаемость) и packaged build. Показ только браузерного превью этого не заменяет.

20.10.2026, Chrome на Mac: прошли npm run build, npm test, panels.test.cjs,
presentation-panels.test.cjs, apartments.test.cjs, location.test.cjs и
layout.test.cjs. Последний проверяет шесть разрешений, реальные размеры
внутренних элементов full/compact, отсутствие обрезки погоды, resize без сброса,
HiDPI, галерею 4K, координаты полёта снимка, drag при ×2 и прокрутку длинного
описания. PNG сохранены в `../output/uniform-layout/`; QHD просмотрен визуально.
Unreal Play, целевой сенсорный экран и packaged build новой схемы не проверены.

## Прокрутка без полос — 19.10.2026

В общем `widget.css` скрыты нативные полосы всех элементов: `scrollbar-width:none`
и `::-webkit-scrollbar` с display:none/нулевыми размерами. Приоритет правил
перекрывает прежние локальные `scrollbar-width:thin`. Overflow и сами области
прокрутки сохранены, в том числе описание, списки менеджеров/квартир, галерея.

В `ProjectPanel.vue` общий ряд `.project-targets` для project/architecture/park/
courtyard/entrance использует overflow-x:auto, overflow-y:hidden, ограничение
ширины контейнером. Колесо мыши переводится в горизонтальное перемещение;
горизонтальное движение тачпада также поддерживается. Ctrl+wheel не перехватывается.
Мышью можно тянуть ряд за кнопки: после порога 8 px включается захват указателя,
клик после перетаскивания подавляется. Обычный клик и Enter по кнопке сохранены.
Для touch оставлена нативная прокрутка `touch-action:pan-x` без JS-перетаскивания.
Изолированный BrowserNavigation и полный интерфейс используют один компонент.

Данные — существующий API объектов глав, новых маршрутов/команд/параметров нет.
URL, UMG-размеры, видимость и обратный setState не меняются. Полный архив:
`idel-widget-2026-10-19-hidden-scrollbars-full.zip`. Установка: остановить Play,
распаковать содержимое поверх `D:/UE_PROJECTS/IDEL/Content/idel-widget/`, заменить
файлы. Blueprint не изменять. Для проверки открыть главу с достаточным количеством
объектов, прокрутить к последнему, затем выбрать его; карточка и событие выбора
должны появляться только от клика, а не от перетаскивания. Открыть длинное описание
и проверить вертикальную прокрутку без видимой полосы.

Подтверждено в Chrome по локальной сборке 19.10: горизонтальное колесо/перетаскивание,
отсутствие выбора при drag, выбор кликом/Enter и прокрутка фокуса к последней кнопке,
переполнение ряда при 910×180 и 390×180, скрытые полосы и сохранённая вертикальная
прокрутка BrowserDescription 297×280. npm run build, npm test, panels.test.cjs и
presentation-panels.test.cjs прошли. Сенсорный свайп на устройстве, Unreal Play
и packaged build ещё не проверены.

## Обработчик камеры: начало сборки — 16.10.2026

17.10.2026, скриншот пользователя 21:14 Windows в Play: временный Print String
между True проверки события и вызовом обработчика вывел JSON
`scene.requestPresentationCamera`, params: chapter=`project`, scope=`object`,
id=1741, target=`section-1`, cameraCoordinates=`222`, sceneObjectKey=null.
Подтверждены отправка события для Секции 1 и прохождение ветки до Print в Unreal;
разбор JSON внутри функции, наличие найденного компонента и движение камеры
этим не подтверждены. Пользователь ранее сообщил, что перехода нет.
На скриншоте активен `Main_WP` (Play In Editor), а точка с PointID=222 ранее
осматривалась на `L_Layout_Test`. Наличие такой точки в загруженном Main_WP
нужно проверить; отсутствие пока не доказано. Дизайнерские точки не менять
и не переносить без отдельного согласования. Print String — временная
диагностика, после проверки убрать, восстановив прямой True → обработчик.

17.10.2026, скриншот пользователя 21:05 Windows: в Event Graph добавлены
Contains с Substring=`"method":"scene.requestPresentationCamera"`, Branch
и вызов `Handle Presentation Camera Command` (Target=self). Contains.Return Value
→ Condition Branch; True → белый вход вызова; Return Value существующего Replace
(From=`IDEL:`, To=пусто) → Json String вызова, напрямую, без Append.
Search In Contains и Source String Replace имеют входящие провода от прежней
цепочки Message; их исходный узел и точка входа белого провода находятся вне
этого кадра, ранее указано подключать от False проверки ui.presentation.description
именно BrowserNavigation. Новая ветка на этом скриншоте ещё не скомпилирована
(жёлтый значок Compile), `1 Unsaved`; прежнее подтверждение Compile/Save относится
к состоянию до добавления ветки. Следующая проверка: Compile без ошибок → Save →
Play → выбрать объект API с cameraCoordinates, совпадающим с PointID точки
BP_EnvViewpoint на активном уровне. Ожидается описание объекта и переход к его
камере. Значение 222 — ранее показанный пример точки, не подтверждение значения
конкретного элемента API. Проверка движения в Play ещё не выполнена.

17.10.2026, скриншот пользователя 20:50 Windows: `wbp-idelpreview` без
звёздочки, Compile зелёный, `All Saved` — сохранение собранного обработчика
подтверждено в редакторе. В Event Graph у Branch, Condition которого приходит
из Contains с Substring=`"method":"ui.presentation.description"`, выход False
свободен. Это точка расширения цепочки BrowserNavigation; другой Branch справа
проверяет `"visible":true` и управляет BrowserDescription — его не менять.
Ветка события камеры ещё не подключена, выполнение в Play не подтверждено.

17.10.2026, скриншоты пользователя 20:47 Windows: добавлен `Get Player Pawn`
с Player Index=0; Return Value → Object `Cast To BP_OrbitCameraPawn`.
True Branch сравнения PointID → белый вход этого Cast; успешный белый выход
Cast → белый вход `Move to Viewpoint`; `As BP Orbit Camera Pawn` → Target
вызова; `As BPC Env Viewpoint` предыдущего Cast → Viewpoint вызова.
Белый выход Move → Break `For Each Loop with Break`; Completed цикла
остаётся свободным. На более позднем из двух скриншотов Compile зелёный,
у Cast компонента синяя NOTE (текст примечания не раскрыт). Сохранение
не подтверждено: `1 Unsaved`. Сам обработчик собран по видимым проводам,
но его вызов из BrowserNavigation и переход в Play ещё не подтверждены.
Проверка следующего этапа: сохранить наш wbp-idelpreview, подключить вызов
только для scene.requestPresentationCamera с JSON без IDEL:, затем в Play
выбрать реальный объект с известным PointID. Дизайнерские Blueprint не менять.

17.10.2026, подтверждено скриншотом пользователя (20:41 Windows):
`Get Component by Class.Return Value` → `Cast To BPC_EnvViewpoint.Object`;
белый `For Each Loop with Break.Loop Body` → вход Cast; успешный белый выход
Cast → вход Branch сравнения. `As BPC Env Viewpoint` → `Target` Get Point ID;
`Point ID` → первый вход Equal (Name). Локальный Get `PresentationCameraId`
(String) → String to Name → второй вход Equal (Name); результат равенства
→ `Branch.Condition`. Оба выхода Branch пока свободны. Это подтверждение
соединений в редакторе; выполнение сравнения, Compile/Save, Play ещё не
подтверждены (`1 Unsaved`). MoveToViewpoint и Break пока не подключены.

Состояние 17.10.2026, скриншот пользователя с часами Windows 10:19:
после `Set PresentationCameraId` белый провод идёт в `Get All Actors Of Class`
(Actor Class=`BP_EnvViewpoint`), затем в Exec `For Each Loop with Break`.
`Out Actors` подключён к `Array` цикла; `Array Element` → `Target`
`Get Component by Class` (один компонент, Component Class=`BPC_EnvViewpoint`).
`Loop Body`, `Break`, `Completed` и `Return Value` получения компонента пока
свободны. Сравнение PointID и вызов MoveToViewpoint ещё не реализованы.
Compile/Save и Play не подтверждены (`1 Unsaved`). Это подтверждение сборки
части графа в редакторе, не выполнения обработчика.

Подтверждено скриншотом пользователя в редакторе (19:37 по времени Windows
на скриншоте): в нашем `wbp-idelpreview` создана функция
`HandlePresentationCameraCommand`, вход `JsonString` типа **String**.
Внутри добавлен `Load Json from String`: белый выход входного узла функции
подключён к белому входу Load; розовый выход `Json String` входного узла
подключён напрямую к `Json String` Load. Дополнительный Get Json String и
преобразование Boolean в String не нужны.

Состояние на 16.10.2026: два прямых провода — белый и розовый; выходы Load
`Json Object` и `Success` пока свободны. На скриншоте `1 Unsaved`, успешные
Compile/Save не подтверждены. Это незавершённый обработчик, к Event Graph
ещё не подключён; разбор params, поиск PointID и переход камеры не реализованы.
Версия/архив виджета не установлены по этому скриншоту. Проверки Play нет.

Продолжение 17.10.2026, подтверждено скриншотом пользователя: после Load
добавлен Branch с Condition от его Success; True ведёт в Get Field с
Field Name=`params`. После него второй Branch с Condition от Success,
True ведёт в Get Field с Field Name=`cameraCoordinates`. После второго
Get Field третий Branch с Condition от его Success. Выход Value второго
Get Field ещё серый (тип не задан), True последнего Branch свободен.
Синий провод к Json Object второго Get Field должен приходить именно от
Value Get Field `params`, не напрямую от Load; на скриншоте провод идёт
на одной высоте с несколькими пинами, источник требует дополнительной сверки.
Compile/Save не подтверждены (`1 Unsaved`), подключение к Event Graph и
переход камеры в Play не проверены. Предыдущая запись о свободных выходах
Load описывает только состояние 16.10, а не текущий граф.

Следующий подтверждённый этап — скриншот пользователя 17.10.2026 с часами
Windows 09:39: `PresentationCameraId` находится в Local Variables функции
`HandlePresentationCameraCommand`, тип String. `Value` Get Field
`cameraCoordinates` стал розовым и подключён к значению
`Set PresentationCameraId`; True последнего Branch подключён к белому входу
Set. На этом скриншоте также видно прямое соединение `Value` Get Field
`params` → `Json Object` Get Field `cameraCoordinates`: прежняя неоднозначность
источника снята. Белый выход Set свободен. Поиск компонентов и вызов камеры
ещё не добавлены, Compile/Save и Play не подтверждены (`1 Unsaved`).

## Исследование Point ID — 16.10.2026, только просмотр

Через Windows App в Unreal Editor проверен уровень `L_Layout_Test`: экземпляр
`BP_EnvViewpoint`, компонент `Viewpoint`, раздел Details `View Environment`,
`Point ID = 222`. Открыт `/Game/OrbitCameraSystem/Camera/BPC_EnvViewpoint`:
переменная `PointID` имеет тип **Name**, родитель — `BPC_Viewpoint`.
У родителя существуют `GetResolvedViewData` и `CopyFromViewpoint`.
Поиск Find in Blueprints по `GetResolvedViewData` показывает её вызов внутри
`/Game/OrbitCameraSystem/Camera/BP_OrbitCameraPawn`, функция `MoveToViewpoint`.
Это подтверждение структуры в редакторе, не проверка движения в Play.
Вход `MoveToViewpoint` проверен в редакторе после открытия пользователем другого
окна Blueprint: Access Specifier = Public; единственный вход `Viewpoint` —
ссылка на объект компонента `BPC_Viewpoint`, выходных параметров нет.
Белая цепочка начала функции: `MoveToViewpoint` → `Set Current Viewpoint` →
`Get Resolved View Data` → `Set View Data` → `Set Is Orbiting` (false) →
`Set Is Panning` (false) → `Set Anchor Location` → `Set Target Focus Location`.
Данные: вход `Viewpoint` → значение `Current Viewpoint`; выход установленного
`Current Viewpoint` → `Target` узла `Get Resolved View Data`; его `Resolved` →
`View Data`. Из `Break S Resolved View Data` выход `Focus Location` подключён
к `Anchor Location` и `Target Focus Location`. Продолжение функции полностью
не изучено; алгоритм анимации и вызов маркером в Play не проверялись.
Вызывающая цепочка маркера и поиск по ID ещё требуют просмотра.
Рабочая интеграция по этим сведениям пока не подтверждена.

Предлагаемое подключение, **ещё не реализовано**: в нашем обработчике получить
`params.cameraCoordinates`, преобразовать строку в Name, найти компонент
`BPC_EnvViewpoint` с равным `PointID` и передать ссылку на него в пин `Viewpoint`
существующего `MoveToViewpoint`; `Target` вызова должен быть действующим
`BP_OrbitCameraPawn` игрока. Это потомок `BPC_Viewpoint`, поэтому функция
принимает его как базовый тип. ID не подставлять непосредственно в объектный
пин. Способ перечисления точек и получения действующего Pawn ещё сверить;
при отсутствии точки/невалидном Pawn переход не вызывать. Ничего в
дизайнерском `MoveToViewpoint` для этого менять не требуется.

Дизайнерские Blueprint разрешено только читать. Новую маршрутизацию реализовывать
в наших интеграционных Blueprint, вызывая существующий переход. Сначала сверить
сигнатуру функции и способ получения компонента; не заменять дизайнерскую камеру.
Параметр события `scene.requestPresentationCamera.params.id` — ID записи API,
а строка камеры приходит в `params.cameraCoordinates`; не считать API ID равным
`PointID`. Применение строки `cameraCoordinates` как Point ID — сценарий пользователя,
который ещё нужно проверить на одном реальном элементе и в Play.

Воспроизведение просмотра: выбрать `BP_EnvViewpoint` в Outliner уровня
`L_Layout_Test` → компонент `Viewpoint` → сверить `Point ID` в Details;
открыть `BPC_EnvViewpoint` в `/Game/OrbitCameraSystem/Camera` и проверить тип
`PointID`; через Find in Blueprints найти `GetResolvedViewData` и открыть
`BP_OrbitCameraPawn.MoveToViewpoint`. Ожидается увидеть существующий вызов
получения данных точки. Версия/архив установленного виджета для этого просмотра
не определялись; Blueprint-подключения и JavaScript не изменялись.

## Актуально: сброс выбранной точки — 16.10.2026

Новое требование пользователя заменяет прежнее восстановление выбранного объекта при возврате. Начальные projectTarget и все chapterTargets равны null. При любой смене view (клик главы или setState из Unreal) прежние точки сбрасываются; начальный вход и reset сессии также не выбирают точку. Выбор появляется только после клика объекта либо явного IdelWidget.selectObject/setState с target.

Смена главы в Navigation отправляет ui.presentation.state с projectTarget=null и chapterTargets={architecture:null,park:null,courtyard:null,entrance:null}, затем ui.presentation.description с пустым текстом, visible=false, target=null. Уже подключённая ветка BrowserDescription сворачивает карточку. Общая камера главы по-прежнему вызывается, отдельная камера точки автоматически не выбирается. setState принимает null для снятия выбора без эха. Если в Unreal отдельно реализована подсветка нативного Actor, её сброс необходимо связать с этим состоянием; такая подсветка ещё не проверена.

Проверка: открыть «О проекте» — ни одна кнопка объекта не выделена; выбрать Секцию 1 — выделение/описание появляются; перейти в МОПы — выбор секции снят и описание скрыто, ни один МОП не выбран; вернуться — Секция 1 не восстанавливается. Выбрать объект можно новым кликом. Схема передачи данных/видимости BrowserDescription не меняется. Более ранние инструкции о восстановлении ниже — история прежнего требования.

## Объекты только из API — 16.10.2026

Build прошёл с ранее описанным временным обходом чтения Node. Браузерные проверки прошли: presentation-data-state.test.cjs (задержка без заглушек, отказ/повтор, объект только из API, пустой раздел), presentation-panels.test.cjs (включая возврат описания), panels.test.cjs и npm test. Установка в Play этой версии ещё не подтверждена. Патч idel-widget-2026-10-16-server-objects-only.zip содержит build/app.js, project.css и инструкции; распаковать поверх текущей установки без удаления остальных файлов. Blueprint остаётся прежним.

Убрана подстановка локальных projectTargets/detailChapters.targets в отображаемый список объектов: до ответа API кнопки секций/объектов не рисуются. Показывается «Загрузка объектов…», при отказе — ошибка и «Повторить», при успешном пустом items — «В этом разделе пока нет объектов». Повтор читает через тот же gateway BrowserSession (или напрямую в standalone), без изменения Blueprint. Тексты описаний остаются только из API. Названия шести глав и категории инфраструктуры — локальная конфигурация управления, а не подставной ответ сервера.

В коде отдельно сохранён явно включаемый деморежим входа realSession=false для тестов. В поставляемом index.html realSession=true; эта правка объектов не удаляет деморежим авторизации. Идентификаторы первоначального выбора в state не считаются загруженными объектами и не порождают кнопки без API.

## BrowserDescription: текст и возврат в главу — 16.10.2026

Обновление поставляется патчем idel-widget-2026-10-16-description-return.zip: build/app.js и инструкции, без неизменённых медиа. Распаковать поверх установленного idel-widget с заменой файла, сохранив assets и остальные файлы; остановить Play до замены. panels.test.cjs прошёл отдельно. npm test повторно остановился на page.goto timeout 90s; его прохождение в этой сборке не подтверждено.

Локальная проверка исправления: presentation-panels.test.cjs прошёл с регрессией возврата entrance → location → entrance и проверкой пустого текста. В открытой локальной вкладке http://127.0.0.1:5175/?mode=unreal&panel=navigation&data=standalone с живым API проверено: Секция 1 → Локация → О проекте, без повторного клика пришло ui.presentation.description с title=Секция 1, visible=true, «21 этаж», «365 квартир». Это подтверждение отправки восстановленного текста в браузере; отдельный UMG-показ после обновления ещё проверить в Play. Дополнительный data-hub.test.cjs остановился на тайм-ауте открытия страницы владельца, не на проверке описания.

Обычная сборка дважды остановилась на обрезанном асинхронном чтении session.js; отдельные readFileSync/синтаксические проверки читали полный файл. Сборка прошла с временным Node preload, заменяющим fs.promises.readFile на синхронное чтение; preload находится только в /private/tmp и в архив не включается. Runtime приложения этого обхода не требует.

Запись экрана пользователя подтвердила в Play показ и смену описаний секций. Возврат после другой главы оставлял карточку скрытой: Navigation отправлял visible=false, но не восстанавливал описание сохранённого объекта. Новая версия selectChapter ждёт контент и повторяет ui.presentation.description для выбранного объекта. Устаревшие переключения отсекаются проверкой главы/номера выбора. Пустой текст оставляет карточку скрытой. Исправление возврата ещё требует проверки в Play.

BrowserDescription: Web Browser, Is Variable/Supports Transparency=true, URL `file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=description`, anchors/alignment=(0,0), position=(40,420), size=297×280, начальная Visibility=Collapsed. Размещение сверять с DPI.

В wbp-idelpreview: On Console Message (BrowserNavigation) → Branch data.request, его False → Branch ui.presentation.description. Для второго Branch: Contains Search In=Message BrowserNavigation, Substring=`"method":"ui.presentation.description"`, Return Value=Condition. True белым проводом → Execute Javascript Target=BrowserDescription. Script Text=Append: A=`window.IdelWidget.setState((`, B=Message после Replace From=`IDEL:` To=пусто, C=`).params);`.

Белый выход Execute Javascript → Branch видимости; Condition=Contains с Search In=тот же Message BrowserNavigation, Substring=`"visible":true`. True → Set Visibility Target=BrowserDescription, Visible; False → Set Visibility того же Target, Collapsed. Не запускать эту проверку от On Console Message BrowserDescription: полученные params он не повторяет. Все белые входы должны быть соединены; одного Script Text недостаточно. Временные Print String не нужны для работы.

Проверка новой версии: О проекте → Секция 1 → Локация → О проекте: описание Секции 1 возвращается без повторного клика. Для Секции 6 с пустым текстом карточка не появляется. Восстанавливается текст; переход главы по-прежнему использует общую камеру главы, камера секции дополнительно не вызывается. Существующий Blueprint менять не нужно.

## Актуальное изменение 16.10.2026: единый кэш

Отдельные панели по умолчанию получают общие данные от BrowserSession через Unreal. Перед установкой новой сборки подключить data.request/data.response по [DATA_CACHE.md](DATA_CACHE.md). Прежние описания самостоятельных API-запросов панелей ниже относятся к предыдущей версии/standalone. BrowserDescription получает только готовый текст через setState. BrowserSession сохранять живым после Collapsed и logout. Новый обмен в Play ещё не подтверждён.

## Объекты презентации: новые отдельные Browser — 15.10.2026

Уточнение пользователя: дизайнер уже настроил точки и переходы к нужным сценам,
нажатие существующих точек вручную проверено им. Нужно вызвать эти же действия,
не создавать новые Camera Actor/движение камеры. Имена действующих Blueprint
и функции перехода ещё нужно сверить в самом Unreal.

Камеры разделены: GET /api/presentation/chapters → cameraCoordinates из
UF_MAIN_CAMERA раздела — общий вид при выборе главы. GET объектов →
cameraCoordinates из CAMERA_COORDINATES элемента — вид конкретной точки.
Значения строковые, не разбираются как координаты и не заменяются на target/ID.
В panel=navigation выбор с непустой камерой отправляет дополнительное событие
scene.requestPresentationCamera: `{chapter,scope:'chapter'|'object',id,target,
cameraCoordinates,sceneObjectKey}`. Для общей камеры id=ID раздела, target=null;
для точки id=ID элемента API, target=ключ кнопки. При пустом поле событие камеры
не отправляется; отсутствие камеры не мешает показу описания. setState камерных
событий не отправляет. Передавать cameraCoordinates в существующую функцию
дизайнерской точки в Unreal; реальные переходы этой цепочкой ещё не проверены.

15.10.2026 чтением живого API подтверждены тестовые значения пользователя:
раздел project ID 133 → "111"; courtyard-first-stage ID 1721 → "222";
courtyard-second-stage ID 1775 → "111". Это проверка транспорта строк,
не подтверждение существования камер с такими ID в Unreal.
Секции из /sections и элементы project могут иметь одинаковый target:
загрузчик объединяет их в одну кнопку, поля камеры элемента дополняют секцию,
непустое описание сохраняется. Повторы внутри одного ответа по-прежнему ошибка.

В Vue реализованы URL `?mode=unreal&panel=navigation` и
`?mode=unreal&panel=description`. Они заменяют прежний план ниже, где эти URL
помечены отсутствующими. Реальная маршрутизация в Blueprint ещё не выполнена.

- BrowserNavigation: 910×180 CSS px, низ по центру, anchors=(.5,1),
  alignment=(.5,1), position=(0,-40) при DPI 1; размер UMG сверять с DPI проекта.
  Только контекстный ряд фильтров/объектов и шесть глав: Локация, О проекте,
  Архитектура, Внешний пояс, Внутренний двор, МОПы. Начальное view=location.
- BrowserDescription: 297×280 CSS px, слева под окружением, ориентир
  position=(40,420), anchors/alignment=(0,0); высоту/позицию сверить с реальным
  BrowserEnvironment, длинный текст прокручивается. Описание выбранного объекта
  и кнопка «Вид» для МОПов. Начальное view=project.
- Оба Browser: Supports Transparency=true, Is Variable=true, начальная
  Visibility=Collapsed. Фон 3D, камера, погода и Toolbar не дублируются.

Данные: существующий `usePresentationContent`: GET /api/sections и
GET /api/presentation/objects?chapter=project для проекта, тот же маршрут
с chapter=architecture|park|courtyard|entrance для остальных глав.
С 16.10.2026 Navigation читает эти наборы через BrowserSession; Description получает готовые title/description без API. Локация использует локальные идентификаторы категорий; размещение маркеров принадлежит Unreal. При пустом описании BrowserDescription должен быть Collapsed (см. DATA_CACHE.md).

Синхронизация (план подключения, не готовая Blueprint-интеграция):
1. Toolbar на ui.info и scene.home, Navigation при выборе главы/объекта/фильтра
   дополнительно отправляют `ui.presentation.state` с params:
   `{view,categories,projectTarget,chapterTargets}`. Существующие события сцен
   сохраняются. Телефон, токен и материалы в этом сообщении отсутствуют.
2. On Console Message (BrowserToolbar) и (BrowserNavigation): выделить обычный
   IDEL JSON, для method=ui.presentation.state передать объект params всем
   трём экземплярам: Toolbar, Navigation, Description через Execute Javascript
   с правильным Target и `window.IdelWidget.setState(<params>);`.
   setState не отправляет обратных событий, петли не создаёт.
3. view=home: Navigation и Description Collapsed. view=location: Navigation
   Visible, Description Collapsed. Для project/architecture/park/courtyard/entrance:
   Navigation Visible, Description — только при ui.presentation.description visible=true. На session.ended оба Collapsed; перед новым входом установить
   согласованное начальное состояние. Toolbar обновлять вместе с ними, чтобы
   повторное нажатие info корректно возвращало home.
4. Камеры/Actor, scene.setInfrastructure, scene.selectProjectTarget,
   scene.selectChapterTarget и scene.requestInteriorView подключаются отдельно
   к реальным объектам. Наличие UI не подтверждает движение камеры в Play.

Проверять: info открывает навигацию; смена главы меняет контекстный ряд и
описание; выбор МОП/секции меняет текст; Домой скрывает обе панели и возвращает
Toolbar в home; выход скрывает их. Play/packaged build ещё не проверены.

15.10.2026: пользователь подтвердил регистрацию нового клиента через
BrowserSession в Play, вход в презентацию, создание клиента в Битриксе и
привязку MANAGER. Сценарий воспроизведения —
[MANAGERS_CLIENTS.md](../idel-backend/docs/MANAGERS_CLIENTS.md#регистрация-из-unreal--подтверждение-15102026).
Это не подтверждает передачу токена между Browser, серверное избранное,
загрузку PNG клиенту или packaged build.

## Очистка снимков при выходе — Play, 15.10.2026

Подтверждение пользователя: оба PNG удалились (включая снимок, ранее удалённый
из списка Vue), после нового входа «Сохранённое» пустое. Точная версия архива
не сверена. Удаление чужих/старых PNG, ошибки удаления и packaged build отдельно
не проверены. Эта запись актуализирует более ранние пометки «ещё не подключено».

Предусловия: каждый успешно полученный PNG в FinishScreenshotCapture добавляется
через Add Unique в переменную виджета SessionScreenshotPaths (String Array).
При удалении карточки этот массив не менять. Выход BrowserExit вызывает
`window.IdelSession.reset({save:false});` в BrowserSession; очистка запускается
в ветке `session.ended`, а не по самому нажатию кнопки.

Функция `/Game/wbp-idelpreview.CleanupSessionScreenshots`, без входов:
1. Создать локальную PathsToDelete типа String Array (Local Variables функции).
   Вход функции → Set PathsToDelete; значение Set получает Get SessionScreenshotPaths.
2. Белый выход Set → Exec For Each Loop. Array цикла получает отдельный
   Get PathsToDelete. Копия нужна, чтобы основной массив можно было менять при обходе.
3. Loop Body → Delete File (Blueprint File Utils), Filename=Array Element,
   Must Exist=false, Even If Read Only=false. Никакого Delete Directory.
4. Белый выход Delete File → Branch, Condition=Return Value удаления.
   True → Remove Item: Target Array=Get SessionScreenshotPaths, Item=Array Element
   цикла. False → Print String: In String=Array Element, чтобы видеть неудачный путь.
   Не очищать весь SessionScreenshotPaths: пути с ошибками остаются для повтора.
5. EventGraph: в конце подтверждённой ветки session.ended после переключения
   видимости вызвать CleanupSessionScreenshots (Target=self), затем два
   Execute Javascript: Target=BrowserToolbar и Target=BrowserSaved.
   Script Text в каждом: `window.IdelApartments.resetMaterials();`.
   Вход сессии/выход из BrowserSession описан ниже; его reset очищает собственную сессию.

Проверка для воспроизведения: Compile → Save → Play → вход → два снимка;
записать имена и пути PNG, один снимок удалить крестиком из Saved; нажать
BrowserExit. Убедиться, что оба конкретных файла исчезли; снова войти и открыть
Saved — список должен быть пустым. Пользователь подтвердил именно этот результат.
На этом шаге проверка выполнялась без сохранения избранного (save:false).

## Выход и видимость панелей — Play, подтверждено пользователем 15.10.2026

В BrowserExit событие On Console Message → Branch с Condition от Contains:
Search In=Message, Substring=`"method":"ui.session.end"`. True → Execute
Javascript, Target=BrowserSession, Script Text=`window.IdelSession.reset({save:false});`.
Это выход без сохранения избранного. Обработчик On Console Message (BrowserSession):
первый Branch проверяет Contains `"method":"session.started"` в Message;
True → BrowserSession Collapsed → BrowserEnvironment Visible → BrowserToolbar
Visible → BrowserExit Visible (Set Visibility с соответствующим Target).
False первого Branch → второй Branch с Contains `"method":"session.ended"`;
True → BrowserSaved Collapsed → BrowserToolbar Collapsed → BrowserEnvironment
Collapsed → BrowserExit Collapsed → BrowserSession Visible.
Начальная видимость Designer: Session Visible, остальные четыре Collapsed.
Пользователь сообщил «всё норм» после подключения. Отдельная очистка материалов
Toolbar/Saved и удаление PNG пока не подтверждены, packaged build не проверен.

## BrowserExit — кнопка выхода по Figma (15.10.2026)

Источник: Figma `7U00j5LuevrNh4HkzqaumQ`, `364:62688` (Log out).
Узел `141:6946` — изображение сцены, не размещение кнопки; фон в Unreal
остаётся живой сценой. Пользователь выбрал отдельную панель справа внизу.
URL: тот же index.html с `?mode=unreal&panel=exit`.
SessionExitButton использует существующий `assets/apartments/exit.svg`:
он побайтово совпал с выгруженной иконкой Figma, размер SVG 36×36.
Кнопка 96×100 CSS px, padding 32px 30px, радиус 16px, белый фон 90%, blur 4px.
Данные/API для отображения не нужны. Текстовой кнопки в Saved нет.

Подключение (план до проверки в Play):
1. Добавить Web Browser в Canvas `/Game/wbp-idelpreview`, назвать BrowserExit,
   включить Is Variable и Supports Transparency.
2. Anchors Min=Max=(1,1), Alignment=(1,1), Size=(96,100), Position=(-40,-40)
   в единицах UMG; проверить фактический масштаб DPI проекта. ZOrder выше
   сцены и ниже полноэкранных модальных Browser. Не растягивать на весь экран.
3. Initial URL — рабочий путь к index.html + `?mode=unreal&panel=exit`.
   До входа Visibility=Collapsed, после входа Visible; на окончание сессии
   снова Collapsed. При скрытии интерфейса можно передать
   `window.IdelWidget.setState({hidden:true})`, при показе hidden:false.
4. On Console Message (BrowserExit) принимает обычный `IDEL:` JSON,
   кнопка отправляет method=`ui.session.end`, params={}. Маршрутизация к
   владельцу BrowserSession и способ завершения ещё не подключены.
   Не считать запрос подтверждением выхода и не удалять PNG до завершения.

Кнопка в браузере должна показывать красную иконку выхода и отправлять
ровно один ui.session.end за клик. Реальный session.ended, очистка материалов,
удаление файлов SessionScreenshotPaths, Play и packaged build требуют
отдельной проверки. Предыдущая текстовая кнопка Saved отменена пользователем.

## Снимки: рабочая передача Toolbar → Saved (Play, 15.10.2026)

### Удаление карточки — подтверждено пользователем 15.10.2026

В `On Console Message (BrowserSaved)` из False проверки `ui.panel.close`
вести белый провод в Branch удаления. Его Condition: строковый Contains,
Search In=Message этого события, Substring=`"method":"ui.saved.removeScreenshot"`.
Тот же Message → Replace (From=`IDEL:`, To=пусто) → B строкового Append:
A=`var m=`, C=`;window.IdelApartments.removeScreenshot(m.params.id);console.log("IDEL_MATERIALS:"+JSON.stringify(window.IdelApartments.getMaterials()));`.
True Branch → Execute Javascript, Target=BrowserToolbar, Script Text=Append.
Ответ `IDEL_MATERIALS:` принимает существующая цепочка Toolbar и передаёт
в BrowserSaved через setMaterials. Пользователь подтвердил: снимок добавляется,
удаляется и не возвращается после повторного открытия. Не терять запрос
getMaterials в ветке сердца; без него список перестаёт обновляться.
PNG при удалении карточки не удаляется, путь остаётся в SessionScreenshotPaths
для будущей очистки на выходе. Очистка файлов пока не подключена.

### Ограничение выхода в отдельных панелях

По исходникам 15.10.2026 кнопка «Выйти из сессии» и её диалог доступны через
кнопку только в full (вне apartments). В отдельных toolbar/saved/environment
такой кнопки нет. App.reset отправляет session.ended только в экземпляре,
имеющем session.value; отдельный Toolbar не наследует сессию BrowserSession.
Для выхода в многобраузерной схеме требуется отдельно реализовать UI и
маршрутизацию к владельцу сессии, затем очистку PNG в Unreal.

Подтверждено скриншотом пользователя: BrowserSaved показывает «Скриншоты 1»,
загруженную миниатюру и счётчик «1 снимков». Точная версия архива на Windows
не сверена. Удаление, выход из сессии и packaged build этим не подтверждены.

Предусловия: в `/Game/wbp-idelpreview` существуют BrowserToolbar
(`?mode=unreal&panel=toolbar`) и BrowserSaved (`?mode=unreal&panel=saved`).
Используйте фактический путь к одному и тому же index.html на Windows.
BrowserSaved полноэкранный, начальная Visibility=Collapsed, Render Opacity=1.
BrowserToolbar владеет снимками: камера отправляет `scene.screenshot`, Unreal
создаёт PNG и вызывает в BrowserToolbar
`window.IdelApartments.setScreenshot({captureId,url})` с исходным captureId
и доступным `file:///D:/…/ScreenShot….png`. В Play подтверждались
`IDEL_SCREENSHOT_RESULT true` и загрузка PNG. Для полёта миниатюры нужны
включённые эффекты анимации Windows (ранее мешал reducedMotion=true).

1. В EventGraph обработчик `On Console Message (BrowserToolbar)` проверяет
   Message через Contains с подстрокой `"method":"ui.favorites"` → Condition
   Branch. Предшествующая обработка камеры сохраняется; сюда ведёт её False.
2. True сердца → Execute Javascript, Target=BrowserToolbar, Script Text:
   `console.log("IDEL_MATERIALS:"+JSON.stringify(window.IdelApartments.getMaterials()));`
   Затем Set Visibility (Target=BrowserSaved, Visible) → Execute Javascript
   (Target=BrowserSaved, `window.IdelWidget.setState({view:"saved",hidden:false});`).
   На показанной рабочей схеме после него Set Render Opacity=1 для BrowserSaved.
3. Ответ приходит асинхронно новым сообщением того же BrowserToolbar.
   False Branch сердца → отдельный Branch; его Condition получает Return Value
   строкового Starts With: Source String=исходный Message события,
   In Prefix=`IDEL_MATERIALS:`. Не подключать его к Source или Line события.
4. От того же Message → строковый Replace: Source String=Message,
   From=`IDEL_MATERIALS:`, To=пусто. Это отдельный Replace: существующий
   Replace с From=`IDEL:` для команд камеры не менять. Ошибка From=`IDEL:`
   здесь оставляла префикс в JavaScript, и список не наполнялся.
5. Строковый Append с тремя входами: A=`window.IdelApartments.setMaterials(`,
   B=Return Value нового Replace, C=`);`. Return Value Append → Script Text
   Execute Javascript с Target=BrowserSaved. Белый True Branch из шага 3
   подключить к этому Execute Javascript. JSON вставляется как объект,
   без дополнительных кавычек вокруг B. Переменные для передачи не нужны.
6. Закрытие: `On Console Message (BrowserSaved)` → Branch, Condition от
   Contains (Search In=Message, Substring=`"method":"ui.panel.close"`);
   True → Set Visibility (Target=BrowserSaved, Collapsed).

Проверка: Compile и Save; новая Play-сессия, вход, камера, дождаться результата,
сердце, прокрутить до «Скриншоты». Должна появиться карточка PNG и счётчик 1.
Каждое нажатие сердца повторно получает актуальные материалы владельца.
Проверка нескольких снимков, повторного открытия с ними и просмотра увеличенного
изображения ещё требуется. Print String с Message перед Branch полезен лишь
для диагностики; он не является обязательным звеном передачи данных.
Экспериментальные прогрев, заглушка, Delay и IDEL_SAVED_READY не входят в эту
подтверждённую цепочку; вспышка первого открытия остаётся отдельной проблемой.

Это пошаговый справочник подключения каждой панели. Обновляйте его при добавлении
экранов вместе с [реестром событий](EVENTS.md). Ниже отдельно отмечены работающие
режимы Vue и план подключения; проверка в Unreal пока не выполнена.
Карта локальных и удалённых папок со скриншотами находится в
[PROJECT_STRUCTURE.md](../PROJECT_STRUCTURE.md). В текущем проекте Unreal
User Widget создан под фактическим именем `/Game/wbp-idelpreview`.

![Виджет входа до начала сессии](preview-login-1920.png)

![Отдельная панель погоды после входа](preview-panel-environment.png)

Эти PNG показывают локальную Vue-сборку, не результат Play.

Сборка поддерживает девять URL-режимов панелей. Без параметра panel работает полный интерфейс.
Все пути ниже добавляются к вашему абсолютному file URL index.html.
Для актуального архива сначала выполните `npm run build`, затем
`python3 scripts/package_unreal.py ../idel-widget-2026-10-20-uniform-layout-full.zip`.

| Web Browser | Параметры URL | Базовый размер (умножать на K из раздела 20.10) | Базовое положение |
| --- | --- | --- | --- |
| BrowserSession | ?mode=unreal&panel=session | Весь экран | Stretch, offsets 0 |
| BrowserEnvironment | ?mode=unreal&panel=environment | 297 x 312 | Верхний левый угол, X=40 Y=40 |
| BrowserToolbar | ?mode=unreal&panel=toolbar | 294 x 106 | Нижний левый угол, alignment 0,1, X=40 Y=-40 |
| BrowserCompass | ?mode=unreal&panel=compass | 56 x 64 | Верхний правый угол, alignment 1,0, X=-34 Y=33 |
| BrowserNavigation | ?mode=unreal&panel=navigation | 910 x 180 | Низ по центру, alignment 0.5,1, X=0 Y=-40 |
| BrowserDescription | ?mode=unreal&panel=description | 297 x 280 | Верхний левый угол, X=40 Y=355 |
| BrowserExit | ?mode=unreal&panel=exit | 96 x 100 | Нижний правый угол, alignment 1,1, X=-40 Y=-40 |
| BrowserSaved | ?mode=unreal&panel=saved | Весь экран | Показывать поверх остальных панелей только при открытии сохранённого; при закрытии `Collapsed` |
| BrowserGallery | ?mode=unreal&panel=gallery | Весь экран | Показывать поверх остальных панелей только при открытии галереи; при закрытии `Collapsed` |

`environment` объединяет название проекта, логотип, время, сезон и погоду.
`toolbar` — нижнее меню действий (домой, информация, камера, скрытие, галерея,
выбор квартир, избранное). «Выбор квартир» — белая кнопка без активного выделения;
нажатие отправляет `ui.apartments`. Изолированный toolbar отправляет
`ui.gallery` и `ui.favorites` для открытия соответствующих Browser; полный
интерфейс открывает их локально. Фильтры квартир открываются только в полном интерфейсе; отдельный URL
для этой панели ещё не реализован. Навигация «Локация / О проекте / …» — другая панель.
Навигация, фильтры локации и выбор секции/объекта доступны в `panel=navigation`,
описание — в `panel=description`; маршрутизация состояния описана выше.
Планы ниже, называющие эти URL отсутствующими, относятся к прежним этапам.

## Подготовка и загрузка каждой панели

1. В текущем IDEL плагин Web Browser уже включён. Для другого проекта включите
   его в Plugins и перезапустите Editor, если он этого требует.
2. Соберите актуальные исходники через `npm run build` в `idel-widget/`.
   Перенесите `index.html`, `build/`, `assets/`, `widget.css`, `session.css`,
   `location.css`, `project.css`, `apartments.css`, `saved.css`, `layout.css` в `Content/idel-widget/`.
   Старый архив сам не обновляется.
3. Откройте существующий `/Game/wbp-idelpreview`: пользователь сообщил, что
   `BrowserSession` и `BrowserEnvironment` уже добавлены. Проверьте их фактические
   настройки; остальные Web Browser из таблицы добавляйте по мере подключения.
4. Для каждого браузера задайте размеры, anchors и отступы из таблицы. Включите
   Supports Transparency и Is Variable. Начальную видимость задайте по разделу ниже.
5. Подпишите **каждый** браузер на `On Console Message`, затем вызывайте `Load URL`
   с его URL. В обработчик передавайте также ссылку на браузер-источник.
   В установленной версии плагина проверьте доступность события: если его нет,
   нужен мост/расширение на C++, одной настройки URL для команд недостаточно.
6. Базовый URL формируйте из абсолютного Project Content Directory, например
   `file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html`; добавляйте параметры
   из таблицы. Существование файла по этому адресу в новом месте ещё нужно проверить.
   Для разработки можно использовать `http://127.0.0.1:5175/` с теми же параметрами,
   если Vite запущен на машине Unreal. На другой машине `127.0.0.1` указывает на неё саму.
7. В `BP_CameraPlayerController` уже собрана цепочка `Create Widget → Add to Viewport`
   для `/Game/wbp-idelpreview`. Compile прошёл, но Save Controller завершился ошибкой
   при истёкшем пароле Perforce; после восстановления доступа повторите сохранение.
   Не создавайте второй экземпляр при каждом переходе.
8. Дождитесь `ui.ready` от каждого браузера и передайте ему начальное состояние
   через `Execute Javascript`. При перезагрузке страницы повторите синхронизацию.
   Не заменяйте готовность произвольной задержкой.

`LoadURL`, `ExecuteJavascript` и событие `OnConsoleMessage` описаны в
[API UWebBrowser Epic](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/WebBrowserWidget/UWebBrowser).
Конкретные имена узлов и наличие события сверяйте с версией Unreal в проекте.

У компактных браузеров используйте точечные anchors, не Stretch. На всех
включите Supports Transparency, Is Variable, Visibility=Visible.
Размеры таблицы теперь являются логической базой; применяйте K=S/D по разделу
20.10 и проверяйте результат в Play. Vue вписывает содержимое в реальный viewport
каждого Browser, UMG задаёт его экранный прямоугольник. Отдельного CSS-скачка ×2
в новой схеме нет. Компас имеет запас под исходный SVG.

## Иерархия User Widget (`/Game/wbp-idelpreview` в текущем IDEL)

Canvas Panel содержит четыре Web Browser из таблицы. Корневой Canvas и сам
User Widget: Visibility = Not Hit-Testable (Self Only). Браузеры: Visible.
Не ставьте Self & All Children на корень: это отключит кнопки во всех панелях.
В Designer три компактные панели сначала Collapsed, BrowserSession Visible.

## После входа

1. На BrowserSession подпишитесь на On Console Message.
2. Отфильтруйте строки с префиксом IDEL:, разберите JSON и сравните method с session.started.
3. Set Visibility для BrowserSession = Collapsed (обязательно в UMG).
4. Set Visibility для трёх компактных браузеров = Visible.
5. Set Input Mode Game and UI для вашего Player Controller, Widget to Focus не задавайте,
   Hide Cursor During Capture=false; Show Mouse Cursor=true.
6. Set Focus to Game Viewport, чтобы клавиатура не оставалась в поле телефона.

После входа Vue в panel=session скрывает содержимое и отправляет session.started,
но сам прямоугольник Web Browser продолжает ловить мышь, пока Blueprint не установит
Collapsed. Только перенос файлов не исправляет полноэкранный hit testing.

Для диагностики без настройки события можно поставить BrowserSession Collapsed,
а три компактных браузера Visible сразу в Designer. Тогда Play сразу покажет
панели и позволит проверить камеру вне их прямоугольников, пропустив мок-вход.

## Команды и синхронизация

В каждой панели сохранены IDEL-команды и window.IdelWidget.setState/getState.
ui.ready содержит params.panel. Подключайте On Console Message каждого браузера
к общему обработчику команд. Состояние хранится в отдельных экземплярах Vue:
автоматического обмена между браузерами нет.
Реальный токен входа остаётся только в BrowserSession. Текущая схема отдельных
панелей не переносит его к Browser-владельцу квартир, поэтому серверное избранное
в ней пока не включайте. Не добавляйте токен в `session.started` или консольный мост.

На ui.toggleVisibility обработчик Blueprint должен вызвать Execute Javascript
на BrowserEnvironment и BrowserCompass:

```js
window.IdelWidget.setState({hidden: true});
```

Для возврата используйте hidden:false. На BrowserToolbar кнопку скрытия оставьте
доступной: она сама переключает собственное состояние и позволяет вернуть панели.
Чтобы скрытые Environment/Compass не перехватывали мышь, дополнительно меняйте
их UMG Visibility на Collapsed/Visible. Не сворачивайте BrowserToolbar целиком.

При выходе из сессии сверните компактные панели, покажите BrowserSession,
вызовите у него window.IdelSession.reset(), восстановите состояния остальных
панелей через setState({hidden:false}) и нужный режим ввода для входа.

## Проверка в Play

- Вход менеджером и гостем сворачивает именно BrowserSession.
- Над центральной частью сцены работают вращение, перемещение и колесо камеры.
- Над кнопками работают нажатия; они не запускают действие камеры одновременно.
- После клика по панели и возврата к сцене мышь снова управляет камерой.
- Нижняя кнопка скрытия может вернуть интерфейс.

Браузерные тесты подтверждают размеры и события, но итоговую передачу ввода
необходимо проверить в Unreal после перестройки UMG.

## Что подключать в каждой готовой панели

| Панель | Команды из Vue | Действие Unreal и обратное состояние |
| --- | --- | --- |
| BrowserSession | `session.started` | Свернуть полноэкранный браузер после успешного входа, показать компактные панели. Текущий `index.html` включает реальный API по HTTP. Команда содержит `client:{id}` и менеджера, но не телефон, ФИО клиента или токен. |
| BrowserEnvironment | `scene.setTime`, `scene.setSeason`, `scene.setWeather` | Вызвать реальные функции времени/сезона/погоды вашей сцены; сохранить значения `minutes`, `season`, `weather`. При изменении сцены другим способом вернуть значения через `setState`. |
| BrowserToolbar | `scene.home`, `scene.screenshot`, `ui.info`, `ui.toggleVisibility`, `ui.apartments`, `ui.gallery`, `ui.favorites` | Направить в соответствующие обработчики камеры/UI. В изолированном toolbar `ui.gallery` и `ui.favorites` открывают отдельные Browser; в полном интерфейсе переходы локальные. `ui.info` переключает `home → location`, из другого раздела возвращает `home`. |
| BrowserCompass | `scene.resetNorth` | Вызвать реальный поворот камеры на север. Передача текущего угла камеры в компас пока не реализована. |

Точные параметры всех команд приведены в [EVENTS.md](EVENTS.md).
BrowserSession содержит оба шага входа в одном URL: сначала телефон, для нового
клиента затем ФИО, менеджер и согласие. Источник данных — `/api/session`,
`/api/managers`, `/api/session/register`. Ответ о необходимости регистрации
не сворачивает браузер. На втором шаге телефон заблокирован; «Назад» возвращает
первый шаг. В форме регистрации документ согласия открывается в BrowserSession.
Для автономного превью задайте `IdelConfig.realSession=false` до `build/app.js`.
При загрузке из `file://` сервер принимает Origin `null` по отдельному разрешению пользователя;
HTTP сам по себе не отменяет проверку Origin. Проверка нового входа в Play
и packaged build остаётся отдельным этапом.
Например, начальное состояние BrowserEnvironment:

```js
window.IdelWidget.setState({minutes: 720, season: 'summer', weather: 'clear'});
```

Этот вызов меняет только UI. Он не отправляет команду назад и не меняет погоду
в Unreal: функции сцены нужно вызывать в Blueprint отдельно.

## Общее состояние между браузерами

Предлагаемая схема Blueprint (ещё не подтверждена в проекте): хранить состояние
презентации в одном владельце — например, `WBP_IdelPreview`. Названия обработчиков
ниже рекомендуемые, это не уже существующие функции ассета.

1. `HandleIdelCommand(Browser, Message)`: пропустить строки без `IDEL:` и
   диагностические `IDEL:DEBUG`; удалить префикс, разобрать JSON, проверить `method`
   и `params`. Неверный JSON игнорировать, не выполнять как JavaScript.
2. На `ui.ready` отметить браузер готовым и вызвать `SyncPresentationState` для него.
   Если состояние изменилось до готовности, отправить актуальный снимок после `ui.ready`.
3. На пользовательскую команду обновить общее состояние, вызвать нужное действие
   сцены и передать изменённые поля готовым браузерам через `setState`.
4. Владелец хранит как минимум `view`, `projectTarget`, `chapterTargets`, `categories`, `hidden`,
   `minutes`, `season`, `weather`. Для `ui.info` вычислять переход из общего `view`,
   поскольку в самой команде параметры пустые; синхронизировать также BrowserToolbar.
5. Формировать аргумент `setState` JSON-сериализатором. Не вставлять текст из API
   конкатенацией в JS-строку: кавычки и переносы должны экранироваться автоматически.

`getState()` возвращает значение внутри JS страницы, но `Execute Javascript` не
возвращает его в Blueprint. Для текущей схемы используйте команды и общее состояние
в Unreal; отдельного запроса состояния с ответом через мост сейчас нет.

## Как сейчас показать информацию о секции

Описание уже сверстано в `ProjectDescription.vue`, данные находятся в
`src/data/project.js`. В полном интерфейсе выбор кнопки секции меняет описание под
погодой и отправляет `scene.selectProjectTarget` с `params.target`.

Для **визуальной проверки полного интерфейса** в Unreal:

1. Откройте отдельный тестовый Web Browser на `index.html?mode=unreal`, без `panel`.
2. Пройдите мок-вход. Параметр `?view=project` в режиме Unreal вход не пропускает.
3. Вызовите `Execute Javascript` на этом же браузере:

```js
window.IdelWidget.setState({view: 'project', projectTarget: 'section-2'});
```

4. Покажется заголовок секции 2; абзацы загрузятся из API, если редактор их заполнил.
   Аналогично доступны `section-1`…`section-8`, `business-center`, `parking`, `storage`.
   Неизвестный target игнорируется.

Вызов на BrowserEnvironment **не покажет описание**: его шаблон пока не содержит
этот блок. Передача `description` в `setState` также пока не поддерживается.
Полноэкранный браузер используйте здесь для проверки вида: прозрачные участки
не обеспечивают управление 3D-сценой мышью.

### Отдельные описание и навигация — следующий этап реализации

Ниже план, а не работающие URL. Не используйте `panel=navigation` или
`panel=description` сейчас: неизвестный `panel` открывает полный интерфейс.

| Предлагаемый браузер | Содержимое | Размещение и показ | Что ещё реализовать |
| --- | --- | --- | --- |
| BrowserNavigation | Навигация по главам; над ней фильтры локации либо выбор секции/объекта | Низ по центру, стартовый размер 910 × 180 при DPI 1, отступ снизу 40; показывать для всех глав, кроме `home` | Отдельный режим `panel=navigation`, компактные стили, отображение нужного ряда по `view`, проверка пересечений с меню на малых экранах |
| BrowserDescription | Заголовок и абзацы выбранного объекта | Слева под BrowserEnvironment; ориентир ширины 297, высоты 280 с прокруткой; показывать для `project`, `architecture`, `park`, `courtyard`, `entrance` | Отдельный режим `panel=description`, компактные стили, обработка пустого текста и длинного описания |

Размеры новых панелей — начальные ориентиры, их ещё нужно проверить в браузере
и Play. Положение описания считать от нижней границы Environment плюс отступ,
чтобы прямоугольники Web Browser не перекрывались.

После реализации этих режимов подключение будет следующим:

1. Добавить два браузера в тот же Canvas, задать их URL и подключить к общему
   `HandleIdelCommand`, дождаться `ui.ready` и синхронизировать состояние.
2. На `ui.selectChapter {chapter:'project'}` записать `view:'project'`, показать
   навигацию с выбором секции и описание. При `location` скрыть описание и показать
   фильтры; при `home` свернуть обе новые панели.
3. На `scene.selectProjectTarget {target:'section-2'}` сохранить выбранный target,
   вызвать в Unreal найденную функцию выбора/камеры секции и передать
   `{view:'project', projectTarget:'section-2'}` обеим панелям. Повторное нажатие
   уже выбранной кнопки в текущем Vue не отправляет событие.
4. Если пользователь выбирает секцию кликом по зданию в Unreal, выполнить ту же
   синхронизацию из Blueprint. Точки, выделение здания и 3D-камера остаются в Unreal.
5. При скрытии UI сворачивать также новые браузеры. При возврате показывать
   описание только для пяти разделов с объектами (не `home` и не `location`). Toolbar оставлять доступным.

Это схема будущего подключения, а не подтверждённая цепочка в Blueprint.
Соответствие `section-2` конкретному Actor и числовому ID backend нужно определить
отдельно; строковый `target` из API не является числовым ID раздела Bitrix.

### Откуда брать настоящий текст

Сейчас описание меняется по локальному справочнику. Требования к backend сохранены
в [API_BACKLOG.md, API-01](../idel-backend/docs/API_BACKLOG.md): источник текста,
планируемый endpoint секций, поля ответа и файлы backend для изменения.
Endpoint и загрузка описаний во Vue пока не реализованы.

При подключении API нужно согласовать связь ID секции с target сцены, загрузить
текст выбранной секции и отобразить его в BrowserDescription. Если данные передаёт
Unreal, сначала потребуется расширить JS-контракт для текстовых данных; текущий
`setState` принимает только выбор объекта. Если API вызывает Vue, нужно отдельно
реализовать загрузку и состояния ожидания/пустого ответа. Эти два варианта пока
не выбраны; не добавляйте вызов несуществующего метода в Blueprint.

## Подключение экранов 07–10 после их вёрстки

Экраны работают в полном Vue-интерфейсе. Новых отдельных `panel`-режимов это
изменение не добавляет; BrowserEnvironment по-прежнему не выводит описание.
Для визуальной проверки используйте полный браузер `?mode=unreal`, пройдите
мок-вход и затем вызовите на нём:

```js
window.IdelWidget.setState({
  view: 'entrance',
  chapterTargets: {entrance: 'playroom'}
});
```

1. В общий снимок состояния Unreal добавьте `chapterTargets`: `architecture:
   pilasters`, `park: bratva`, `courtyard: fish-art`, `entrance: playroom`.
   Это начальные ключи выбора; при выходе из сессии восстановите их.
2. Обработчик `ui.selectChapter` должен принимать все шесть глав. Для четырёх
   новых глав открывайте соответствующий вид сцены и восстанавливайте сохранённый
   объект. Переход сам по себе не отправляет `scene.selectChapterTarget`.
3. На `scene.selectChapterTarget` прочитайте `params.chapter` и `params.target`,
   найдите Actor/ракурс по этой паре, сохраните выбор и отправьте обновление UI.
   Например, для колонн: `setState({view:'architecture',
   chapterTargets:{architecture:'columns'}})`.
4. Если выбор сделан в 3D, отправьте такое же обновление из Unreal. Оно обновит
   кнопку и описание без повторного события. Остальные главы сохраняют выбор.
5. Для МОПов подключите `scene.requestInteriorView {target, viewIndex}` от общего
   вертикального селектора «Вид» к реальному обработчику ракурса помещения.
   Vue показывает значения 3/2/1 и отправляет выбранный индекс; смены камеры в
   браузере нет.
6. После выделения BrowserNavigation/BrowserDescription передавайте им один
   снимок. Описание показывайте во всех пяти разделах с объектами, скрывайте на
   `location` и `home`; переключатель «Вид» нужен только в МОПах. При расчёте
   области описания предусмотрите место справа под кнопку «Вид» (в полном UI
   она высотой 48 px, с отступом 5 px от описания при масштабе 1).

Точки и подписи в сцене, камера и соответствие ключей Actor остаются задачами
Unreal. Ключи всех 19 кнопок перечислены по группам в [EVENTS.md](EVENTS.md).
Названия, подписи помещений и абзацы загружаются из `/api/presentation/objects`;
при пустом `description` Vue показывает сообщение об отсутствии описания.
Шаги выше описывают ожидаемое подключение, а не выполненную проверку в Play.

## Проверка после добавления каждой панели

- URL действительно открывает одну нужную панель, без второго экрана входа.
- `ui.ready` сообщает ожидаемый panel; команды приходят с правильными параметрами.
- После reload браузер получает актуальное состояние, а не сбрасывает выбор соседних панелей.
- Выбор секции кнопкой и выбор здания в 3D приводят к одному описанию и выделению.
- В состоянии home/при скрытом интерфейсе невидимые панели имеют UMG `Collapsed`.
- В Play проверены камера вне панелей, клики внутри, DPI и отсутствие перекрытий.
- В packaged build отдельно проверены загрузка локальных файлов и мост событий.

Различие `Collapsed`, `HitTestInvisible` и `SelfHitTestInvisible` описано в
[документации Epic по EVisibility](https://dev.epicgames.com/documentation/unreal-engine/API/Runtime/SlateCore/EVisibility).
Фиксируйте результаты отдельно в [TODO.md](../TODO.md): «Vue», «браузер», «Unreal».

## Квартиры: подключение экранов 11–13

Реализованы Vue-компоненты фильтров, выбранной квартиры, снимка и подробной
карточки. **Пока они отображаются только в полном интерфейсе без `panel`**;
отдельные URL `panel=apartmentFilters` и подобные не реализованы. Существующие
`environment`, `toolbar`, `compass`, `session` сохраняют прежние размеры.
Нажатие квартир в отдельном toolbar передаст команду, но не создаст другой UMG
Browser автоматически. Перед подключением к рабочей схеме из четырёх браузеров
нужно выделить новые panel-режимы и реализовать их синхронизацию.

Ориентиры полного макета при 1920×1080 (при 3840×2160 масштаб ×2):

| Блок | Vue-компонент | Размещение |
| --- | --- | --- |
| Фильтры | ApartmentFilters | В общей верхней колонке под погодой, ширина около 297, высота до 546; содержимое прокручивается. |
| Квартира | ApartmentCard | Справа 40, сверху 128, ширина 227; снимок появляется ниже в той же колонке. |
| Секции и статусы | ApartmentSceneControls | Снизу по центру и справа; общий нижний toolbar остаётся слева. |
| Этажи | ApartmentFloors внутри ApartmentSceneControls | Вертикальная панель рядом с фильтрами; по клику на этаж отправляет `scene.apartments.floor`. Выбор секции до появления панели — в центре. |
| Подробнее | ApartmentDetails | Модальный слой на весь экран; перехватывает ввод до закрытия. |
| Список, экран 20 | ApartmentList внутри ApartmentSceneControls | Панель слева 503, сверху 40, 1223×1000; сетка 5×2 карточки, пагинация внизу. При 3840×2160 размеры и отступы удваиваются. Правая карточка, секции и легенда статусов скрыты. |

Для будущего разделения выделите BrowserApartmentFilters, BrowserApartmentCard,
BrowserApartmentNavigation и полноэкранный BrowserApartmentDetails. Каждый
должен получить реализованный URL-режим и компактную область UMG. Невидимые
Browser переводите в Collapsed, особенно модальное окно. Прозрачный полноэкранный
Web Browser всё равно перекрывает ввод сцены: полный интерфейс удобен для
проверки, но сам по себе не решает передачу кликов к фасаду.

### Изображения квартир — 21.10.2026

Дополнение того же дня: в `panel=saved` карточки машино-мест и кладовых используют
API-поле `image`. У всех 159 машино-мест оно заполнено планом Profitbase, у 52
кладовых файлов нет. Геометрия/видимость BrowserSaved, события и передача
материалов прежние. Новых URL и Blueprint-узлов не добавлено.
Актуальный архив: `idel-widget-2026-10-21-profitbase-all-images-full.zip`.
Для браузерной проверки открыть собранный `index.html?mode=unreal&panel=saved&data=standalone`
через file:// и выполнить полный JavaScript (только GET API и локальные материалы):

```js
const response = await fetch('http://idel.yes-project.ru/api/properties/parking/1536');
const data = await response.json();
window.IdelWidget.setState({view: 'saved', materials: {favorites: [data.item], screenshots: []}});
```

Ожидается карточка машино-места №1.30 с загруженным планом. Подтверждено
21.10.2026 в Chrome на Mac; Unreal Play и packaged build не проверялись.

Этот блок относится к существующим `ApartmentCard`, `ApartmentList`, `SavedPanel`
и модальному `ApartmentDetails` в полном интерфейсе. Новый отдельный panel URL
не добавлен. Размеры UMG выше сохраняются; подробная карточка занимает весь
экран и блокирует ввод сцены до закрытия. Компактные панели сами её не создают.

Источник — тот же живой API каталога: основной план `apartment.planImage`,
массив планов этажей `apartment.floorPlanImages`, дом `image`, дополнительные
фото `gallery`. На сервере 21.10.2026 заполнены изображения всех 568 квартир
в пределах наличия в XML; у 14 собственного плана нет. Демо-подстановка убрана.
Серверная инструкция: `../idel-backend/docs/PROFITBASE_MEDIA.md`.

1. Использовать новый архив `idel-widget-2026-10-21-profitbase-images-full.zip`,
   распаковать его runtime/assets в текущую папку UI проекта вместо старой сборки.
   Фактический путь проекта на Windows в этой задаче не сверялся.
2. Для самостоятельной браузерной проверки открыть
   `http://127.0.0.1:5175/?view=apartments&data=standalone` после `npm run dev`.
3. Выбрать квартиру в списке или выполнить полный JavaScript:

```js
await window.IdelApartments.select({id: 1030});
await window.IdelApartments.details();
```

4. В №91 переключить «Планировка» → «План этажа 1» → «План этажа 2» → «Дом».
   Все файлы должны загрузиться. Использовать ID `1406` для №467: основного
   плана нет, вместо него сообщение; план этажа и дом доступны.
5. Нажатия и стрелки клавиатуры локально переключают выбранное изображение.
   Параметров обратного состояния и новых событий Unreal нет. При смене квартиры
   выбран основной план. «Без мебели» появляется только при отдельном файле.
6. Для Unreal сохранить существующие обработчики `ui.apartment.details {id}`
   и `ui.apartment.details.close {id}`: блокировка/возврат управления сценой,
   описанные ниже. Новые Blueprint-узлы для изображений не требуются.

Подтверждено 21.10.2026 в Chrome на Mac с живым API: №91, оба плана этажа,
дом и №467 без основного плана; изображения полностью декодированы и просмотрены.
Собранный `index.html` отдельно проверен через `file://` без Vite: №91, собственный
план, оба плана этажа и дом загружаются из API в Chrome.
Архив собран локально; перенос в Unreal, видимость/ввод в Play и packaged build
после этого изменения ещё не подтверждены. Не считать предыдущие проверки
других архивов подтверждением этого выпуска.

### Последовательность подключения к сцене

1. Загрузите актуальные `index.html`, `build/app.js`, все CSS и assets. Для каталога
   задайте `window.IdelConfig` **до** app.js (см. README). Проверьте CORS и доступ
   к планировкам из Web Browser. Локальный Vite proxy не входит в production.
2. После `ui.ready` зарегистрируйте приём сообщений `IDEL:` по существующей схеме.
   Выберите один экземпляр-владелец состояния квартир; у разных Browser отдельные
   запросы и revision. Не транслируйте события всех копий в камеру одновременно.
3. На `ui.apartments` откройте нужные UMG-панели. На `scene.apartments.query`
   запомните revision, снимите старую подсветку, отмените предыдущий переход и
   переведите камеру к нужному фасаду. Конкретный Camera Actor/Blueprint пока
   нужно определить в проекте, имена не выдумываем.
4. В момент завершения перехода выполните в Browser-владельце:
   `window.IdelApartments.sceneReady({revision: N})`. N берите из команды, а не
   фиксируйте числом в Blueprint. При фильтрации без движения камеры можно
   подтвердить готовность сразу. Vue дождётся также загрузки всех страниц API.
5. На `scene.apartments.highlight` найдите Actor квартиры по sceneObjectKey либо
   таблице ID→Actor, примените цвета комнатности/статуса. Не используйте номер
   квартиры как глобальный ID. Проверенные записи API пока имеют null в
   sceneObjectKey — привязку к Actor проверить в Unreal; текущий API
   выдаёт вычисленный ключ квартиры, но Blueprint ещё не проверен.
6. При клике на полигон квартиры в Unreal усилите её подсветку и выполните
   `window.IdelApartments.select({id: 680})` (пример ID, подставить выбранный).
   Vue запросит GET properties/apartment/{id} и откроет правую карточку.
   Обратный выбор из списка приходит как scene.apartments.select; null снимает
   выделение. Повторной команды после вызова select из Unreal не будет.
7. На scene.screenshot сохраните captureId, создайте реальный снимок сцены и
   верните `window.IdelApartments.setScreenshot({captureId: '...', url: '...'})`.
   Передавайте JSON через корректную сериализацию, не вставляйте путь строковой
   склейкой. При ошибке верните `{captureId,error:true}`. Желательно снимать
   сцену без интерфейса. Каждый подтверждённый снимок попадает в историю
   текущей сессии. Снимок можно запросить вне квартир с `propertyId:null`.
   Старый снимок не появится под другой квартирой.
8. Подробнее открывается во Vue. При ui.apartment.details блокируйте управление
   сценой; при ui.apartment.details.close возвращайте его. Тур вызывается
   `scene.apartment.tour` с ID квартиры. «Вид из окна» теперь открывает отдельный
   Vue-оверлей поверх сцены: `scene.apartment.window {id,sceneObjectKey,viewIndex}`
   выбирает ракурс 1–3 (начальный 2), `scene.apartment.window.pan` поворачивает
   взгляд, `scene.apartment.window.close` возвращает предыдущую камеру. В Unreal
   отметьте видовые точки на самой 3D-сцене; Vue их не рисует. Компас внутри
   оверлея отправляет обычный `scene.resetNorth`. При программной смене ракурса
   можно вызвать `IdelWidget.setState({apartments:{windowViewIndex:1}})` без эха.
   Пока API не отдаёт список реальных ракурсов квартиры: это задача API-03;
   картинки панорамы в браузерном превью — только материалы макета.
9. На ui.apartments.close отмените незавершённые переходы, уберите подсветку и
   скройте связанные панели. При смене фильтра игнорируйте результаты старой
   revision. Ошибка API не должна оставлять старую подсветку.
10. В режиме «Этажи» после `scene.apartments.results` обработайте
    `scene.apartments.floor {revision,sectionId,floor,items}`: переведите
    камеру к срезу этажа и подсветите только его квартиры. Конкретные Camera
    Actor и Blueprint-цепочки ещё не подтверждены в Play.
11. Для серверного избранного после настоящей авторизации передайте session
    token через setSessionToken в нужные экземпляры. Моковый вход создаёт только
    локальное избранное. Не записывайте token в логи или getState; endpoint
    требует HTTPS.

Режим «Списком» сейчас включается `scene.apartments.mode {mode:'list'}` только
в полном Browser, без отдельного URL `panel=apartmentList`. Крестик большой
панели вызывает тот же метод с `mode:'facade'`; нижняя кнопка выхода закрывает
весь выбор квартир через `ui.apartments.close`. 10 карточек и номер страницы
вычисляются в Vue из уже загруженных `GET /api/properties` результатов; пагинация
не меняет состояние Unreal. Планировка берётся из `apartment.planImage`, цена,
секция, этаж, ипотека и срок сдачи — из каталога. «Подробнее» запрашивает
`GET /api/properties/apartment/{id}`, затем открывает ApartmentDetails. При
выборе карточки передаётся `scene.apartments.select`; тур и вид из окна сначала
выбирают ID квартиры, затем отправляют свою команду. Избранное пишет в API только
при реальном HTTPS-токене; иначе хранится в памяти текущей сессии. Машиноместа и кладовые в заголовке пока отключены.
Для отдельного BrowserApartmentList в UMG потребуется собственный panel URL,
обратная синхронизация `mode/filters` и проверка передачи мыши в Play; это ещё
не реализовано.

Реестр параметров — [EVENTS.md](EVENTS.md), §9. Проверки в Play и packaged build,
точные Camera Actor, материалы подсветки и цепочки Blueprint ещё предстоят.

## Галерея, сохранённое и конец сессии — Vue 29.09.2026

Реализованы самостоятельные `?mode=unreal&panel=saved` и
`?mode=unreal&panel=gallery`. Их Web Browser занимают весь экран как временные
оверлеи; сама панель расположена в X≈503, Y=40, размер 1223×1000 при
1920×1080, при 4K масштаб ×2. В обычном полном Browser те же экраны доступны
через `?view=saved|gallery` для предпросмотра. Отдельного `panel=exit` нет:
диалог выхода вызывается в полном Browser.

13.10.2026: в `panel=saved` HTML скрывает `#app` до запуска Vue; Vue ждёт
загрузки шрифтов, размера окна больше 1×1 и трёх стабильных кадров разметки.
Подготовка повторяется при `setState({view:'saved'})` и изменении размера окна.
Для открытия в UMG: `BrowserSaved Visible` → Execute Javascript (Target BrowserSaved)
`window.IdelWidget.setState({view:'saved',hidden:false});`. Render Opacity браузера
должна быть 1; экспериментальные Delay, `IDEL_SAVED_READY` и Blueprint-переключения
Opacity больше не нужны. Закрытие: `ui.panel.close` → Collapsed. Устранение
вспышки этой сборкой в Unreal ещё требует проверки; события подготовки наружу нет.

| Компонент | Источник и событие | Видимость / обратное состояние |
| --- | --- | --- |
| GalleryPanel | По умолчанию 25 локальных изображений Figma из `assets/gallery`; при `IdelConfig.galleryApi=true` и `galleryComplexId` запрашивает будущий API-05. Кнопки сетки/стрелки локальные, команд Unreal нет. | Открывается в `panel=gallery` сразу; просмотр поверх всего экрана. Закрытие отправляет `ui.panel.close {panel:'gallery'}`. API-режим показывает загрузку, ошибку/повтор и пустое состояние; живой backend ещё не проверен. |
| SavedPanel | `IdelApartments.getMaterials()` в Browser-владельце, затем `setMaterials(...)` в BrowserSaved. | Открывается в `panel=saved` сразу. `ui.saved.openApartment`, `ui.saved.toggleFavorite` и `ui.saved.removeScreenshot` нужно переслать владельцу; закрытие отправляет `ui.panel.close {panel:'saved'}`. |
| Диалоги отправки | Макетные email/Telegram/MAX; провайдеров и серверного маршрута пока нет. | Кнопка отправки отключена; не считать это доставкой, QR или созданием PDF. |
| Завершение сессии | Кнопка справа внизу, `session.ended` после успешного выхода. | При «Сохранить избранное и выйти» пишет в IndexedDB только избранное; если запись не удалась, оставляет сессию открытой. При «Выйти без сохранения» очищает данные. В Unreal после `session.ended` нужно удалить PNG сессии, скрыть presentation Browser и показать стартовый. |

Пошагово для отдельных Browser: (1) скопировать свежие `saved.css`,
`assets/gallery`, `build/app.js` и добавить BrowserSaved/BrowserGallery с URL
из таблицы, начальное UMG Visibility=`Collapsed`; (2) в BrowserToolbar на
`ui.favorites` показать BrowserSaved, на `ui.gallery` — BrowserGallery;
(3) получить JSON из `IdelApartments.getMaterials()` Browser-владельца и
передать его BrowserSaved через `IdelApartments.setMaterials(...)` или
`IdelWidget.setState({materials:...})` **до** показа; повторять после изменения
избранного/снимков; (4) команды `ui.saved.*` применить в Browser-владельце и
затем снова синхронизировать; (5) на `ui.panel.close` перевести соответствующий
Browser в `Collapsed`; (6) на `session.ended` скрыть презентационные Browser и
показать стартовый. В full Browser переходы галереи/сохранённого локальные,
`ui.gallery`/`ui.favorites` не отправляются.

Камера в изолированном BrowserToolbar отправляет `scene.screenshot` с
`captureId`. В Play проверена цепочка `wbp-idelpreview.HandleScreenshotCommand`
→ `Shot`: PNG появляется в `Saved/Screenshots` без интерфейса. Для анимации
и списка нужно после готовности PNG вызвать в **BrowserToolbar**
`IdelApartments.setScreenshot({captureId,url})`: камера сама уже вызвала
`beginCapture`. После принятого ответа миниатюра летит к сердцу; затем
обновите BrowserSaved через `setMaterials`. Если владельцем материалов служит
другой Browser, сначала вызовите там `beginCapture({captureId})`, а ответ
верните в тот же Browser. Нельзя считать файл готовым сразу после отправки
команды `Shot`: ей нужен достоверный путь и признак завершения записи.

Снимки существуют только до конца сессии. Новые локальные архивы IndexedDB
сохраняют избранные объекты без снимков. Unreal должен вести список созданных
в этой сессии PNG и удалить именно их после `session.ended`, в том числе при
выходе без сохранения. Передача URL в Vue, синхронизация BrowserSaved и
удаление PNG ещё не проверены в Play и packaged build.

`IdelSession.listArchives/getArchive/deleteArchive` доступны только в том же
профиле Web Browser. Архив не содержит телефон и не передаётся клиенту.
`setMaterials` копирует данные только в конкретный Browser; он не создаёт
серверный архив и не синхронизирует экземпляры автоматически. Серверная
сессия, снимки, PDF, QR и доставка требуют API-04; до реализации и настройки
почты/ботов сценарий нельзя считать подключённым.

## Обновлённые GET-запросы контента, 28.09.2026

В полном Vue-интерфейсе при открытии главы запрос выполняется один раз и
кэшируется до перезагрузки страницы. Для `project` параллельно загружаются
`GET /api/sections` и `GET /api/presentation/objects?chapter=project`;
для остальных глав — `GET /api/presentation/objects?chapter=architecture|park|courtyard|entrance`.
Кнопки и описания сопоставляются по стабильному `target`, а не по позиции в
списке или отображаемому имени. Данные пустого `description:[]` не заменяются
макетным текстом. При сетевой ошибке доступны статические подписи кнопок и
кнопка повтора; неуспешный запрос не отмечается готовым.

Квартирный каталог использует `GET /api/properties/filters?type=apartment`,
страницы `GET /api/properties?type=apartment&status[]=...&page=...&limit=100`
и `GET /api/properties/apartment/{id}`. `residentialComplex` не передаётся.
Для Unreal без изменения остаются команды `scene.selectProjectTarget` и
`scene.selectChapterTarget` с параметром `target`; числовые ID секций/объектов
из API не являются Actor ID. Отдельные Browser для контента не созданы.

Ползунок времени отправляет `scene.setTime` на каждом `input` во время перемещения;
`params.minutes` — 0–1439, `params.hours` — minutes / 60. Обработчик Unreal должен
принимать последовательность значений до отпускания мыши. Пользователь подтвердил
приём команды прежней версии; непрерывная отправка новой версии в Play ещё не проверена.
Для BrowserEnvironment пользователь проверил высоту UMG 400: нижний ряд больше не обрезается.

### Структура секция → этаж — 13.10.2026

Переключатель ApartmentSceneControls выбирает секции из `options.section`.
ApartmentFloors требует выбрать секцию и показывает её этажи. В API нет
фильтра/метаданных корпуса. Передайте `sectionId` из `scene.apartments.floor`
в актуальный механизм выбора этажа Unreal; не читайте прежний `buildingId`.
Геометрия существующих UMG-панелей и их URL не менялись. Blueprint-подключение
нового параметра не проверено; браузерная проверка не подтверждает Play.
## WBP_WeatherSlider — Figma 143:12353 (работа начата, не завершена)

Источник: [Figma, node 143:12353](https://www.figma.com/design/7U00j5LuevrNh4HkzqaumQ/%D0%98%D0%BD%D1%82%D0%B5%D1%80%D0%B0%D0%BA%D1%82%D0%B8%D0%B2%D0%BD%D0%B0%D1%8F-%D0%BF%D1%80%D0%B5%D0%B7%D0%B5%D0%BD%D1%82%D0%B0%D1%86%D0%B8%D1%8F--%D0%9C%D1%83%D0%BB%D1%8C%D1%82%D0%B8%D0%B1%D0%B5%D0%BD%D0%B4%D0%BE%D0%B2%D1%8B%D0%B9---Copy-?node-id=143-12353&m=dev).
Это карточка окружения примерно 587×372: верхняя строка времени/иконок,
прозрачный трек с круглым бегунком, ряд сезонов и ряд погоды. Карточка в Figma
имеет светлую полупрозрачную подложку; само поле Slider должно оставаться
прозрачным вокруг тонкой линии и бегунка (ранее уточнение пользователя).

### Текущее подтверждённое состояние Unreal

- Открыт существующий `/Game/idelnativeui/WBP_WeatherSlider` в UMG Designer.
- Hierarchy: `WBP_WeatherSlider → SizeBox_65 → Border_0 → CanvasPanel_0 → Slider_Time`.
- У `SizeBox_65` включены Width Override=587 и Height Override=372.
- У `Border_0` Brush → Draw As=`Rounded Box`, Brush Color=`#FFFFFF00` (полностью
  прозрачный). Прозрачность подтверждается шахматным образцом цвета и исчезновением
  розовой заливки в Designer. Сам виджет карточки при этом ещё не построен.
- `Slider_Time`: Is Variable=true, Orientation=Horizontal, Value=0.33,
  Min=0, Max=1. Canvas Panel Slot Position=(40,96), Size=(507,32), Alignment=(0,0).
- Compile показал зелёную галочку; Save снял звёздочку со вкладки. Это проверка
  компиляции и сохранения в Unreal Editor; Play/runtime не проверены.

### Что ещё требуется сделать

Пока не добавлены часы, заголовочные иконки, кнопки сезонов, кнопки погоды,
Nunito и интерактивное состояние. Пользовательский Palette drag в текущем Designer
не добавил ни Text, ни другие контролы; поэтому нельзя считать разметку завершённой.
У Slider ещё не подтверждены настраиваемые кисти Normal/Hovered/Disabled,
толщина линии и вид бегунка. Не объявлять макет реализованным и не размещать
компонент в `wbp-idelpreview`, пока не настроены и не проверены эти элементы.

Целевые параметры по полученному Figma-контексту: card 587×372, скругление16,
внутренний отступ40; Nunito SemiBold; основной текст #050606; активный акцент
#D9FF1A; активный фон кнопки сезона #D9FF1A с контуром rgba(5,6,6,0.24).
Трек: прозрачная область, тонкая линия, тёмный thumb диаметром32 и малый жёлтый
центр. Все числа — параметры дизайна, а не подтверждённые настройки Unreal.


## 27.10.2026 — ConfigureBrowserViewport собран пользователем

По скриншоту 05:23:32 UTC функция в wbp-idelpreview создана: Browser → Is Valid → Execute Javascript (Target=Browser); Get Viewport Size → Break Vector2D → числовые To String → Append B/D; Get Viewport Scale → To String → Append F; Append Return Value → Script Text. Литералы A/C/E/G соответствуют предложенной сборке setViewport. Compile зелёный, All Saved. Это подтверждение графа в редакторе, не выполнения JavaScript или результата Play. Следующий шаг: вызов ConfigureBrowserViewport при ui.ready каждого браузера, затем при изменении полного viewport/DPI. Старые вызовы UpdateIdelLayout пока отключены.

## 27.10.2026 — BrowserSession ui.ready подключён

Пользователь подтвердил сборку и сохранение ветки On Console Message (BrowserSession): Contains с Substring `"method":"ui.ready"` → Branch; True → ConfigureBrowserViewport(Browser=BrowserSession), False → прежние проверки сообщений. Подтверждено сообщением пользователя, не проверкой Play. Следующий предложенный шаг — аналогичные отдельные ветки BrowserEnvironment, BrowserNavigation, BrowserSaved, с соответствующим Browser на входе функции. Старые обработчики сохраняются через False. Схема: output/session-start-four-panels/layout-05-three-ready.png. Обновление при изменении viewport/DPI ещё не подключено.

## 27.10.2026 — проверка Play: clipping сохраняется

По скриншоту 05:45:16 UTC окно Saved по-прежнему обрезано справа, навигация просвечивает под ним; исправление размеров не подтверждено. Скрин не подтверждает исполнение ui.ready или setViewport. Локальный App.vue устанавливает IdelPanel до send(ui.ready), но версия файлов на Windows не сверена. Предложена временная диагностика ConfigureBrowserViewport: IsValid → PrintString → ExecuteJavascript; Append.ReturnValue идёт и в PrintString.InString, и в ExecuteJavascript.ScriptText. PrintToScreen/Log=true, Duration15. Проверить после полного Stop/Play; если строка не появилась — проверить путь ui.ready, если появилась — сверить JS/числа и затем приём ui.panel.resize в соответствующем браузере. Диагностика не часть окончательной рабочей цепочки.

## 27.10.2026 — исправлен пустой Search In у ui.ready

На скриншоте 05:47:27 UTC в On Console Message (BrowserSaved) у Contains с Substring `"method":"ui.ready"` вход Search In был пуст: условие всегда False. Указано подключить Message этого события к Search In, проверить такое же соединение в BrowserEnvironment, BrowserNavigation, BrowserSession, выполнить Compile/Save и полный Stop/Play. После инструкции пользователь сообщил «всё ок». Это подтверждение пользователя после исправления; отдельный итоговый скрин размеров и проверка при изменении viewport ещё отсутствуют. Следующий этап — отправка нового viewport/DPI при их изменении.

## 2026-10-27: viewport resize graphs prepared

Proposed UpdateBrowserViewportIfChanged: compare viewport/DPI on Tick; send to all four browsers only when changed and valid. Preserve ui.ready and disabled legacy UpdateIdelLayout. Not yet confirmed built or tested. Full wiring and validation: PANEL_RESIZE_CURRENT.md.

## 2026-10-27: viewport resize confirmed by user in Play

User reports UpdateBrowserViewportIfChanged connected to Tick, saved, and working. This confirms user-reported runtime result after the previous Play/resize instructions; independent screenshot/log and packaged build remain unverified. Current reproduction: new PanelLastViewport Vector2D(0,0), PanelLastDpi Float0; Tick -> valid/changed condition -> save values -> ConfigureBrowserViewport for Session/Environment/Navigation/Saved. Preserve all ui.ready calls and keep old UpdateIdelLayout disabled. Full node/pin wiring and validation are in PANEL_RESIZE_CURRENT.md, proposed viewport-change section. Next check: native screenshot button end-to-end, including PNG delivered to session owner and visible in Saved; this result is still unconfirmed.

## 2026-10-27: native screenshot test confirmed; apartments next

After instructions to create two captures from different camera angles and inspect Saved, user replied that it works. Record as user-reported Play confirmation; no independent PNG inspection or packaged-build test.

User then requested the native apartment selection button. Proposed initial opening chain (not yet built/confirmed): WBP_ToolbarButtonText internal Button.OnClicked -> Call OnClicked (component dispatcher, no parameters, self). Actual internal Button name must be read in Designer; do not assume ButtonMain. In WBP_Toolbar rename the text instance Button_Apartments, IsVariable=true; create OnApartmentsRequested dispatcher without parameters; child OnClicked(Button_Apartments) -> Call OnApartmentsRequested(self). Compile/Save child then toolbar. Parent wbp-idelpreview.WBP_Toolbar event OnApartmentsRequested -> ExecuteJavascript(Target=BrowserEnvironment) -> SetVisibility(Target=BrowserEnvironment,Visible). Script below matches current local Vue setState API; installed Windows build still must support the same API.

```js
window.IdelWidget.setState({
  view: "apartments",
  hidden: false,
  apartments: { mode: "facade", detailsOpen: false }
});
```

Compile/Save parent, fresh Play/login, press apartment button: filters should appear under weather in BrowserEnvironment and expand through existing resize handling. This initial step does not establish apartment state/data relays, section/floor selection in the scene, list/details, favorite sync, native active color or close toggle; each needs subsequent verification. Do not revive BrowserApartmentLeft/Right. Diagram: output/session-start-four-panels/toolbar-apartments-open.png. JS file: output/session-start-four-panels/native-apartments-open.js.

## 2026-10-27: native apartment button opens filters in Play

User screenshot 09:33:18 UTC shows apartment filters displayed below weather after native-button wiring, with Loading filters / Loading apartments still visible and empty values. This confirms opening/rendering in Play only; successful API/data relay not confirmed. User mentions NewEventDispatcher: this is a default name, not proof of the actual asset containing it. Intended names remain OnClicked in WBP_ToolbarButtonText and OnApartmentsRequested in WBP_Toolbar. Next inspect data.request/data.response relay before claiming functional filters.

## 2026-10-27: proposed apartment data relay for four-browser setup

Status: proposed wiring, no successful filter-data response confirmed. Current local Vue exposes IdelWidget.handleMessage(raw) in all four profiles. It routes data.request only in sessionOwner (BrowserSession/fourFullscreen) to IdelData.handleRequest(params), and routes data.response in consumers to IdelData.receive(params), preserving requestId/chunk assembly. Windows installed API version still requires runtime verification.

1. BrowserEnvironment.OnConsoleMessage: insert a Branch after ui.ready False, preserving all old message/data connections. Condition=Contains(SearchIn=this event.Message, Substring='"method":"data.request"'). Branch.True -> ExecuteJavascript(Target=BrowserSession). False -> previous checks. If data.request already has a branch, replace its old relay instead of adding duplicate handlers. Build ScriptText with Append: A='window.IdelWidget.handleMessage('; B=RightChop(this Message,Count=5); C=');'. RightChop removes IDEL: and B remains raw JSON, not a quoted JS string.

2. BrowserSession.OnConsoleMessage: retain existing data.response Branch and preceding screenshot/material/session/ui.ready branches. Its Condition=Contains(Message,'"method":"data.response"'). True -> ExecuteJavascript(BrowserEnvironment) -> ExecuteJavascript(BrowserNavigation) -> ExecuteJavascript(BrowserSaved), white Exec sequential. All three ScriptText inputs use one Append built exactly as above from this BrowserSession Message, not the Environment event. Replace old data.response ExecuteJavascript destinations BrowserToolbar/ApartmentLeft/ApartmentRight; do not execute two relays for the same response. Keep False routed to original remaining checks. No SetVisibility changes in data transport.

3. Compile/Save and fully restart Play so timed-out data requests are recreated. Login, wait for session data readiness, press native apartment button. Expected: Loading filters ends and API-backed fields populate. Loading/error after this is not proof of success: inspect Console Message/Output Log and check owner API/cache/data relay next. Apartment scene actions, state synchronization, list/details routing, native active button and toggle remain separate pending work.

Diagrams: output/session-start-four-panels/apartments-data-request.png and apartments-data-response.png. No Vue source changes/build were made for this wiring instruction.

## 2026-10-27: requested active button state and close synchronization

User asks apartment button green state plus automatic reset when widgets close. Source inspection: closeSaved emits ui.panel.close with panel=browserPanel (fourCenter) and view; closeApartments changes view to home and calls apartments.close but does NOT emit ui.panel.close. Native navigation toggle already owns UMG visibility. BrowserEnvironment remains visible for weather when apartment filters close: IsVisible(BrowserEnvironment) is not a valid apartment-active condition. Data relay proposed in previous step is still unconfirmed.

Stage 1 proposed: add public SetActive(Active:Boolean) to WBP_ToolbarButtonText, same proven style-cache pattern as icon button. Variables DefaultStyle/ActiveStyle ButtonStyle; IsActive Boolean=false. OnInitialized cache inner Button.Style, copy to ActiveStyle, replace only Normal with DefaultStyle.Hovered (must already be green). SetActive -> SET IsActive=Active -> SetStyle(inner Button, Select ButtonStyle False=DefaultStyle True=ActiveStyle Index=IsActive). Inner button name in text asset must be checked; diagrams use ButtonMain as placeholder matching icon component. After apartment opening chain, call text instance SetActive(true) via WBP_Toolbar.Button_Apartments. This highlights UI opening, not successful catalog-data load.

Close synchronization plan: all native close functions reset matching SetActive(false); existing BrowserSaved ui.panel.close handler should collapse Saved and reset Button_Favorites. Apartment state requires parsing current ui.apartments.state params.view/apartments.active and/or confirmed presentation state; do not assume ui.panel.close exists for apartment filters. Session-ended must reset all persistent selection styles. Text SetActive, close handlers and apartment state listener not yet confirmed built/tested. Diagrams text-active-01-cache.png and text-active-02-function.png in output/session-start-four-panels.

## 2026-10-27: text button active confirmed; close reset proposed

User confirms WBP_ToolbarButtonText.SetActive is connected to the correct text-class instance and apartment button turns green. Screenshot earlier showed incompatible WBP_ToolbarButton.SetActive; corrected per user. Current successful catalog data relay remains unconfirmed.

Local useApartments.close(notify=true) emits existing ui.apartments.close (empty params) when active changes to false; PresentationPanel.closeApartments and selectChapter use notifying close. This corrects the previous incomplete description: there is no ui.panel.close for apartments, but ui.apartments.close DOES exist. Programmatic setState(home) uses close(false) and must reset the native button explicitly at that Blueprint call site.

Proposed function wbp-idelpreview.ResetApartmentsButton() without inputs: Entry.Exec -> SetActive.Exec; SetActive.Target = GetWBP_Toolbar -> GetButton_Apartments (WBP_ToolbarButtonText reference), Active=false. In BrowserEnvironment.OnConsoleMessage and BrowserNavigation.OnConsoleMessage, insert/retain a single Branch with Contains(SearchIn=this event.Message, Substring='"method":"ui.apartments.close"'). True -> ResetApartmentsButton(Target=self). False preserves previous checks (ui.ready/data/weather etc). Insert after ui.ready False if no existing close branch; do not duplicate close handlers. Do not collapse BrowserEnvironment or use its visibility as apartment state.

Compile/Save, fresh Play/login, open apartments -> green; close via existing Vue apartment-close control or switch from apartment mode to another navigation chapter -> button resets after pointer leaves it. If close originates from another Browser, route that event to the same helper after verifying its meaning. Existing SetState(home), native close/toggle and session-ended chains must call helper explicitly too. Mere app/window resizing, closing Saved/details, or temporary fullscreen occlusion is not apartment-mode closure. Diagram output/session-start-four-panels/apartments-active-reset.png; graph proposed, no Play reset confirmation yet.

## 2026-10-27: apartment reset works; Saved/Navigation close helpers proposed

User confirms apartment button resets when apartment widget closes. This is user-reported runtime confirmation of the previous ResetApartmentsButton step.

Next proposed functions in wbp-idelpreview (no inputs): CloseSavedPanel.Entry -> SetVisibility(Target=BrowserSaved,Collapsed) -> SetActive(Target=GetWBP_Toolbar.Button_Favorites,Active=false); CloseNavigationPanel.Entry -> SetVisibility(Target=BrowserNavigation,Collapsed) -> SetActive(Target=existing navigation icon-button getter via GetWBP_Toolbar,Active=false). Both SetActive calls use WBP_ToolbarButton (icon class), not text class. Display name previously shown for navigation getter is WBP Toolbar Button Navigation; retain actual existing variable. Existing CloseNavigationDescription contents are not known, so do not replace/delete that entire function.

BrowserSaved.OnConsoleMessage existing Contains(Message,'"method":"ui.panel.close"') -> Branch.True -> CloseSavedPanel, replacing just its direct collapse/active-reset pair. Preserve preceding ui.ready, materials/data handlers and Branch.False routing. Existing JS closeSaved emits ui.panel.close with panel=fourCenter and view=saved; closing screenshot preview/share dialogs emits no such panel-close event and should not reset the heart.

OnFavoritesRequested: existing IsVisible(BrowserSaved) True -> CloseSavedPanel (replace direct collapse/reset); False retains getMaterials/open logic and SetActive(true). OnNavigationRequested: existing IsVisible(BrowserNavigation) True -> CloseNavigationPanel; False retains visible/open + SetActive(true). Current Vue navigation has no dedicated panel-close console event; do not invent one. Route other Blueprint BrowserNavigation collapse paths through CloseNavigationPanel, preserving all other JS/camera/description actions. Route corresponding Saved collapse paths through CloseSavedPanel. In IsHiddenStarterWidgets/session-ended, replace only corresponding close pairs or append helper calls without removing cleanup/reset/session logic.

Compile/Save fresh Play: heart opens green, Saved main X closes and resets after cursor leaves, next heart click opens again; navigation toggle closes/resets, and closing it from another existing Blueprint path resets too. Do not reset navigation merely for scene chapter selection, apartment close, or temporary occlusion if navigation itself remains visible. No Play confirmation of these new helpers yet. Diagram output/session-start-four-panels/toolbar-close-saved-navigation.png.

## 2026-10-27: Saved/Navigation reset confirmed; apartment toggle proposed

User confirms prior close helpers work: Saved cross/toggle and navigation repeated close reset active color. User requests apartment repeated-click toggle retaining weather. Proposed next graph in wbp-idelpreview.OnApartmentsRequested: Event.Exec -> Branch.Exec, Condition=GetWBP_Toolbar -> GetButton_Apartments -> GetIsActive (text component IsActive variable Private=false, InstanceEditable not needed; compile text class first). False -> existing apartment opening chain unchanged, including view apartments, Environment Visible and text SetActive(true). True -> ExecuteJavascript(Target=BrowserEnvironment, ScriptText below) -> ResetApartmentsButton(Target=self).

```js
window.IdelWidget.setState({
  view: "home",
  hidden: false
});
```

No SetVisibility Collapsed/Hidden for BrowserEnvironment in close branch. Local PresentationPanel.applyState sets view home, closes apartment runtime with notify=false and aborts requests, without changing minutes/season/weather. Explicit ResetApartmentsButton is required since programmatic close(false) does not emit ui.apartments.close. Existing Vue-close listeners remain. Source supports queued setState; sending JS is not a verified execution acknowledgment.

Compile/Save text class then parent; fresh Play/login: click opens filters+green, second click removes filters+resets after cursor leaves, weather retains time/season/weather; third click opens again. Check viewport shrink after ui.panel.resize. No Play confirmation of toggle yet; diagrams output/session-start-four-panels/apartments-toggle-filters.png, code native-apartments-close.js. Existing data relay success still not independently confirmed.

## 2026-10-27: navigation click regression screenshots; proposed repair

User reports navigation buttons do not act. Screenshots 14:20 UTC confirm BrowserNavigation console chain contains data.request->owner and scene.requestPresentationCamera->HandlePresentationCameraCommand; their runtime success not established. In ui.presentation.description True branch, ExecuteJavascript is Disabled with empty Target=self, followed by Contains(Message,'"visible":true') Branch to two SetVisibility nodes BOTH Target=self (one Visible, one Collapsed). In this parent graph self=whole wbp-idelpreview; collapse can hide its entire UI and prevent clicks. This is concrete erroneous wiring; whether it is the only cause is unverified.

Proposed replacement for description True only: enabled ExecuteJavascript(Target=BrowserEnvironment), ScriptText Append A='window.IdelWidget.handleMessage('; B=existing Replace(Message BrowserNavigation,From='IDEL:',To=empty).ReturnValue; C=');'. Connect Branch(ui.presentation.description).True -> ExecuteJavascript, leave its output free. Remove only its downstream visible-check and both SetVisibility(self) nodes. Preserve description Branch.False and subsequent data/camera/close chains. Current Vue handles ui.presentation.description on left via setState; it owns description visibility and resize, weather browser stays visible. Do not replace self with BrowserEnvironment on the old Collapsed pair, because that would hide weather as well.

Additional screenshot error: apartment-close Contains reads singular ui.apartment.close, but current source emits plural ui.apartments.close. Correct this substring in shown handler and check its sibling Environment handler. Do not treat this typo as proven cause of all navigation clicks failing.

Compile/Save, full Stop/Play/login. Open navigation and click a chapter: navigation/native toolbar should remain responsive, left description should update (subject to content data availability). If root UI still present but scene camera does not move, next isolate Message log and HandlePresentationCameraCommand rather than assume this repair finished camera integration. No Play confirmation of repair yet. Diagram output/session-start-four-panels/navigation-fix-description-self.png. Apartment repeated-click toggle result not confirmed in these screenshots.

## 2026-10-27: video shows whole UI disappearing; camera isolation proposed

User says description repair applied, but category click still makes everything disappear. Inspected 7.216667s recording (user filename 19:48:48.mov); sampled frames show weather, navigation AND native toolbar before click, all absent by ~2s; camera later transitions to another view (~6s). Thus this is not only one CEF description failing, and navigation camera request reaches some functioning camera action. Entire WBP hidden/removed or another global UI/camera visibility path remains a hypothesis, not a proven exact node/function. Previous suggestion was insufficient to resolve this runtime case. Contact strip: output/navigation-disappears/contact-strip.jpg.

Next TEMPORARY diagnostic, not final repair: disable only the EventGraph call node HandlePresentationCameraCommand in scene.requestPresentationCamera Branch.True (Disable / Do Not Compile). Do not disable/edit its function body or description/data/resize branches. Compile/Save and full Stop/Play/login, click same chapter/category. Expected camera movement is intentionally absent. If UI remains, inspect the camera-handler execution path and its called helpers for visibility/removal; if UI still disappears, that call is not necessary to cause disappearance and inspect other console-message/global state paths. Keep result unconfirmed until user reports it; restore the call after isolation/repair. Diagram output/session-start-four-panels/navigation-isolate-camera.png. No production graph/code repair or packaged verification claimed.

## 2026-10-27: camera isolation did not resolve disappearing UI

User replied that disabling the HandlePresentationCameraCommand call did not help. Treat as user report that UI disappearance persists, not independent verification of disabled-node compilation. Restore that temporary camera-call disable. Next inspect current wbp-idelpreview SetVisibility nodes across EventGraph/functions for leftover Target=self after removing legacy browser widgets. In this parent context self is the whole preview widget. Do not blindly replace every self target or remove legitimate whole-session visibility; inspect each caller and purpose. Also consider RemoveFromParent/RemoveAllWidgets/SetRenderOpacity/SetVisibility on CanvasPanel_66 if no erroneous self visibility remains. Request current Find-in-Blueprint results and relevant node bodies before naming exact culprit. Full repair and new Play remain unconfirmed.

## 2026-10-27: mutually exclusive main modes with child-panel exceptions

User requests Navigation/Saved/Filters to close competing panels while preserving Navigation+description and Filters+apartment list in shared BrowserSaved. Current screenshots show populated filter data and panels coexisting, not the desired mode policy. Proposed MainUiMode/CenterUiMode Name fields, Prepare*Open helpers, left-content close, first-click heart behavior for list, late-response gates and child routing. Full reproducible spec and checks: UI_MODE_ROUTING.md. No Unreal mutations or runtime confirmation of this new policy.

2026-10-28: User reports the preceding mode-preparation edit saved in Unreal editor; Play not confirmed. Next manual connections are documented in `UI_MODE_ROUTING.md` with pin-checked Blueprint-style images `../output/session-start-four-panels/ui-mode-03-heart-saved.png`, `ui-mode-04-apartment-list.png`, `ui-mode-05-description.png`, and `ui-mode-06-list-close.png`: distinguish center Saved from ApartmentList on heart click; gate delayed Saved materials; open list from full `fourLeft` apartment state in BrowserSaved while keeping BrowserEnvironment filters; relay Navigation description to BrowserEnvironment only in Navigation mode. BrowserSaved list close returns to facade via `scene.apartments.mode` from fourCenter. These connections are instructions, not completed or Play-tested work. Browser URL/installed archive version still requires checking on Windows.
# Проверка списка через фильтр — 28.10.2026

В Windows App агент открыл Unreal Play и вошёл гостем: данные фильтров загрузились. После «Выбор квартир» → «Списком» кнопка выделилась, но список не появился. В `wbp-idelpreview` уже собрана ветка `open apartmentList`: проверяются `ui.apartments.state`, `fourLeft`, `mode=list` и `MainUiMode=Apartments`; далее выполняется JavaScript на `BrowserSaved`, устанавливаются `CenterUiMode=ApartmentList`, opacity 1 и `Visible`. Диагностический `Print String` `sdsHello` после `Set Visibility` появился в Play. Это подтверждает выполнение белой цепочки, но не успешное выполнение JavaScript или отображение списка. Совпадений по фильтру `SyntaxError` в просмотренном Output Log не найдено. Причина, версия установленной сборки, состояние JS и размеры/видимость слота требуют дальнейшей проверки; исправление не выполнено.

Повторная проверка агентом в Play: гостевой вход → сердце открыло избранное → «Выбор квартир» закрыл избранное и показал заполненные фильтры → «Списком» не показал панель сразу → сердце закрыло фильтр и загорелось, но панель сразу не появилась. Через несколько минут появилась панель списка с ошибкой «Не удалось загрузить квартиры. Попробуйте ещё раз.» и пустыми результатами, при активном сердце. В Designer `BrowserSaved` имеет URL `file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=fourCenter`, начальный размер Canvas Slot 1223×1000, центральные anchors и alignment, ZOrder 20. Это настройки в редакторе, не измерение размера во время Play.

В локальных исходниках `PresentationPanel.setState` ставит изменения в очередь и ожидает загрузку квартир, а `browserDataRuntime` по умолчанию ждёт ответ до 120 секунд. Наблюдение совместимо с отсутствующим ответом центральному браузеру и задержкой очереди; версия сборки Windows и конкретный оборванный участок ещё не установлены. Следующая проверка: `BrowserSaved` `data.request` → `BrowserSession` и обратный `data.response` → `BrowserSaved`, затем защита от позднего переключения. Исправление и успешное открытие списка в Play не подтверждены.

Проверка фактического графа 28.10.2026 через Windows App: в `wbp-idelpreview` у `On Console Message (BrowserSaved)` после проверки `ui.panel.close` выход `False` ведёт к `Branch` с проверкой `"method":"ui.saved.removeScreenshot"`. У этого `Branch` выход `False` не соединён; выход `True` ведёт к отключённому `Execute Javascript`. Обработчика `data.request` в просмотренной цепочке BrowserSaved нет, поэтому показанная цепочка не передаёт такой запрос в BrowserSession. Ветка удаления снимка отключена и не должна включаться без отдельной проверки. Существующая ветка `data.response` в BrowserSession последовательно вызывает `Execute Javascript` для BrowserEnvironment, BrowserNavigation и BrowserSaved; общий Script Text собран через `window.IdelData.receive((` + JSON без `IDEL:` + `).params);`. Провода ответа видны в редакторе, но доставка конкретного ответа в Play не подтверждена. Исправление ветки запроса и повторная проверка списка ещё не выполнены.

28.10.2026: после инструкции со схемой `../output/session-start-four-panels/browser-saved-data-request.png` пользователь сообщил «всё работает». Это пользовательское подтверждение работы списка и избранного после предложенного подключения; отдельной проверки агентом в Play и проверки версии установленной сборки нет. Точное итоговое расположение узлов и сохранение ассета не сверялись.

## 28.10.2026 — навигация и попадание мыши: работа продолжается

Пользователь сообщил: при открытии навигации выделена «Локация», но камера до ручного переключения не меняется; кнопки категорий локации переносятся; точка сцены не нажимается при включённом виджете. В исходниках fourNavigation `flex-wrap:wrap` заменён на `nowrap` с горизонтальной прокруткой. Добавлен `window.IdelWidget.openNavigation()` для BrowserNavigation: он выбирает `location`, загружает `presentation/chapters` и отправляет существующее `scene.requestPresentationCamera` с камерой главы, если она есть в ответе. Вызывать только при открытии навигации, после готовности BrowserNavigation, через Execute Javascript; при закрытии не вызывать. В текущем Blueprint этот вызов ещё не подключён; асинхронная загрузка и быстрое закрытие требуют проверки на поздний переход камеры.

Проверка Chrome с фиктивным API: build, npm test, panels.test.cjs, four-browsers.test.cjs прошли; тест подтвердил одну строку категорий и отправку камеры `location` по вызову openNavigation. Это не подтверждает фактические координаты API, Windows-файлы или Play. Для установки нужны текущие `build/app.js` и `four-browsers.css`; после этого Blueprint должен вызвать `window.IdelWidget.openNavigation();` на BrowserNavigation. Переход камеры зависит от значения `cameraCoordinates` у location и действующего приёма `scene.requestPresentationCamera`.

В Designer фактически найден `CanvasPanel_66` на весь экран, Visibility=Visible. В открытом редакторе агент установил `Not Hit-Testable (Self Only)` и скомпилировал; изменение пока несохранено и не подтверждено в Play. Это не изменяет hit test дочерних Browser; их прямоугольники могут перехватывать мышь. При запуске проверочной сессии виджет не появился, поэтому проверить нажатие по точке и работу кнопок не удалось. Нельзя считать этот шаг исправлением до проверки. До изменения в редакторе другой ассет `BP_CameraP...Controller` уже был несохранён.

Уточнение пользователя: клик по сцене проходит, но переход к точке не происходит при включённом виджете; без него переход происходит. Предположение о перехвате самим Canvas не подтверждено. Повторная проверка Designer показала `CanvasPanel_66.Visibility=Visible`: исходное значение уже восстановлено, агент в этот раз не менял его. На записи в `BP_CameraPlayerController` отключается белый Exec от `Set Input Mode Game And UI` к `Create Wbp-idelpreview Widget`: режим ввода остаётся, но сам виджет не создаётся. Это сравнение не устанавливает, где именно теряется действие точки. Нужно отдельно диагностировать при включённом виджете событие выбора конкретной точки, вызов перехода и вход функции камеры. На текущем графе виден добавленный пользователем Execute Javascript `window.IdelWidget.openNavigation()` после показа BrowserNavigation; выполнение и версия установленного JS ещё не подтверждены.

28.10.2026: пользователь сообщил, что исправил лишний `Set Visibility`; это пользовательское подтверждение исправления настройки, но точный узел и самостоятельная проверка перехода к точке агентом не установлены. Затем пользователь сообщил об ошибке загрузки «Внутренний двор». Локальный GET `https://idel.yes-project.ru/api/presentation/objects?chapter=courtyard` вернул HTTP 200 и 26 элементов. В ответе повторяются target `tennis` (id 1783/1904), `climbing` (1735/1905) и `closed-territory` (1734/1906), с разными cameraCoordinates. В локальном `src/composables/usePresentationContent.js` повтор target внутри одного ответа вызывает ошибку и приводит к сообщению о неудачной загрузке. Это установленная несовместимость текущего локального кода и полученного ответа; версия сборки на Windows и путь ответа в Play отдельно не сверены. Исправление не вносилось.

## 28.10.2026 — INFO и выбор точек: наблюдение перед интеграцией

Пользователь определил поведение: главная/выход скрывают точки; категория INFO
показывает только свою группу и ведёт к общему ракурсу. Смена категории
сбрасывает выделение точки/кнопки и описание. Клик по кнопке или точке должен
выделять обе стороны, показывать описание и вести камеру к ракурсу точки.

Осмотр Windows App, Main_WP, без изменения ассетов и без Play: временный Level
Blueprint, клавиша 2 → Get Player Pawn(0) → Cast To BP_OrbitCameraPawn →
Set Active Group(Group Tag=ViewGroup.Architecture). На 3 и 0 наблюдались
отдельные цепочки Get Player Pawn(0) → Cast → Set Active Group by Name с
Group Name=ViewGroup.Infrastructure у обеих; 0 не проверяет None в текущем
состоянии. В BP_OrbitCameraPawn.SetActiveGroupByName вход Group Name:Name,
Get All Widgets Of Class(WBP_PointMarker, Top Level Only=false) → For Each
Loop → Cast To WBP_PointMarker → Apply Group by Name; Group Name передан
входу функции маркера. Компилятор показывает примечание, что Cast избыточен;
граф не менялся. WBP_PointMarker.ApplyGroupByName читает Category владельца
BP_EnvViewpoint, сравнивает Get Tag Name с входом, выбирает видимость и вызывает
Set Visibility. Гарантированное скрытие всех по None и случаи пустой категории
требуют проверки в Play.

WBP_PointMarker.On Mouse Button Down: Get All Widgets Of Class(WBP_PointMarker,
Top Level Only=false) → For Each Loop → Cast → Set Selected(New Selected=false);
Completed → Set Selected(Target=self, New Selected=true) → Cast To
BP_OrbitCameraPawn(Object=Get Player Pawn(0)) → Move to Viewpoint
(Target=As BP Orbit Camera Pawn, Viewpoint=Owner Viewpoint) → Return Handled.
Передачи в BrowserNavigation в показанной цепочке нет. Пользователь подтвердил
визуальное выделение кликаемой точки; перелёт по этому коду в текущем Play и
связь с кнопкой не проверены. В локальном Vue selectObject({chapter,target/id})
загружает данные, выбирает объект и отправляет состояние/описание без запроса
камеры, но принимает chapter+target или числовой API id, а не Point ID.
Поэтому нужен проверенный сопоставитель Point ID ↔ chapter + target или API id;
нельзя считать их одинаковыми автоматически. Режим location этим методом не
поддерживается. При выборе из INFO отдельный механизм выделения маркера ещё
не выявлен. До схемы подключения сверить конкретный экземпляр и данные API,
а также действующий BrowserNavigation и реальную сборку в Unreal.

## 28.10.2026 — кандидат для теста «Арки»

Полученный 28.10 публичный API presentation/objects?chapter=architecture:
объект id=1722, name=«Арки», target=arches_1722,
cameraCoordinates=IDL_AR_ARCH, sceneObjectKey=null. Присланный скрин Bitrix
подтверждает ID 1722 и IDL_AR_ARCH; второй скрин показывает IDL_AR как общую
камеру раздела. Это данные Bitrix/API, не свидетельство наличия или работы
соответствующей точки в Unreal. В Play через Outliner выбран другой актор
BP_EnvViewpoint_BA01: Category=ViewGroup.Location, компонент Viewpoint
(BPC_EnvViewpoint) содержит Point ID=BA01. Эти наблюдения показывают место
хранения ID, но не связь с кнопкой «Арки».

Проверка остановилась на недоступном Windows App; Play агент не запускал и не
останавливал, ассеты не редактировал. Осталось найти экземпляр с Point ID
IDL_AR_ARCH, прочитать его Category и проверить совпадение в Play. Локальный
selectObject({chapter:'architecture',id:1722}) использует данные API и не
запрашивает камеру; вызов в Unreal не подключён и не протестирован. В версии
Vue, установленной в Unreal, контракт и актуальность target ещё не сверены.

## 28.10.2026 — «Арки»: совпадение Point ID с API подтверждено осмотром

В уже запущенном Main_WP (Play In Editor) через Windows App выбран актор
BP_EnvViewpoint_IDL_AR_ARCH. Его компонент Viewpoint (BPC_EnvViewpoint) имеет
Point ID=IDL_AR_ARCH. У актора View Environment: Category=ViewGroup.Architecture,
Show Marker=true, Ignore Distance=false, Is Chapter View=false, Click Action=Fly.
В полученном ранее 28.10 API объект «Арки» имеет chapter=architecture, id=1722,
target=arches_1722, cameraCoordinates=IDL_AR_ARCH. Таким образом, для этой пары
значение камеры API совпадает с Point ID компонента; категория соответствует
группе Architecture из сообщения дизайнера. Outliner по `arch` показал один
актор по имени, но это не проверка уникальности Point ID среди всех компонентов.

Это проверка значений в работающем PIE, не тест клика по точке или кнопке,
перелёта, выделения либо обратного вызова INFO. Текущая версия Vue в Unreal
не сверена. Предлагаемый маршрут: получить Point ID на клике; сопоставить его
с cameraCoordinates загруженных объектов главы; при единственном совпадении
передать проверенные chapter и id в BrowserNavigation.selectObject. Детали
механизма поиска, готовность Browser и отсутствие повторного перелёта требуют
проверки и реализации. Не редактировать тестовые данные или Blueprint до
выбора конкретного решения. Агент открыл свойства, данные ассетов не изменял.

## 28.10.2026 — временный тест скрытия всех точек при старте

Предложено, не реализовано и не проверено: Main_WP.Level Blueprint, существующий
Event BeginPlay → Delay(Duration=1.0) → Cast To BP_OrbitCameraPawn (Object от
Get Player Pawn, Player Index=0) → Set Active Group by Name (Target от As BP
Orbit Camera Pawn, Group Name=None). Копировать соответствующие три узла из
тестовой цепочки клавиши 0, заменить только Group Name у копии; исходные тесты
оставить. При занятом BeginPlay использовать Sequence, сохранив исходную ветку.
Проверить в Play: после старта все точки скрылись, нажатие 1/2/3 показывает
соответствующие тестовые группы, повторный Play воспроизводит поведение.
Задержка временна, не гарантирует готовность всех WBP_PointMarker: возможна
короткая видимость до её окончания и позднее появление точек. Нажатие тестовой
клавиши до истечения Delay будет перекрыто последующим None. Проверить отдельно
точки с пустой Category: равенство пустых имён может оставить их видимыми.
Итоговый запуск — после готовности точек/управление сохранённой активной группой.
Схема: ../output/info-marker-graph/start-hide-none.png.

## 28.10.2026 — предложение скрывать точки при начале сессии

Уточнение пользователя заменяет предложенную временную ветку BeginPlay уровня:
в существующей проверке session.started BrowserSession (wbp-idelpreview.EventGraph)
True → Sequence: Then0 → исходная цепочка начала сессии, ранее включавшая
IsVisibleStarterWidgets; Then1 → Cast To BP_OrbitCameraPawn с Object=Get Player
Pawn(0) → Set Active Group by Name с Target=As BP Orbit Camera Pawn и
Group Name=None. True, прежний получатель и связанные последующие действия
сверить по актуальному графу перед монтажом; False/Condition не менять.
Это вызов того же механизма, что тест клавиши 0. Функция только применяет
группу к уже созданным WBP_PointMarker. До входа скрытие не выполняется.
Проверка: Play → начать сессию → все точки скрыты; клавиши 1/2/3 показывают
группы; повторный вход и поздняя загрузка точек — отдельно. None при пустой
категории и своевременное создание маркеров остаются неподтверждёнными.
Схема: ../output/info-marker-graph/session-hide-none.png. Никаких изменений
Blueprint или подтверждённого Play по ней нет.

## 28.10.2026 — «Арки»: первоначальное предложение запроса (история)

Для первого теста в wbp-idelpreview.EventGraph, существующая ветка
session.started → Sequence, добавить Then2 → Execute Javascript(Target=
BrowserSession). Содержимое Script Text целиком взять из
../output/info-marker-graph/request-arches.js; прежние Then0/Then1 сохранить.
Скрипт вызывает существующий в локальных исходниках owner API IdelData.read для
`presentation/objects?chapter=architecture`, ожидает ответ, выбирает ровно
одну запись с cameraCoordinates=IDL_AR_ARCH и непустым name, затем console.log
`IDEL_POINT_LABEL:` и JSON {pointId,label}. Ошибки/неоднозначность идут с
`IDEL_POINT_LABEL_ERROR:`. Проверка: Compile/Save → Play → вход, наблюдать
сообщение OnConsoleMessage/Output Log; ожидаемая текущая запись: pointId
IDL_AR_ARCH и label «Арки». Если сообщение не видно, сверить реальный путь
логирования, готовность BrowserSession и версию установленной сборки.

Это только получение данных, НЕ установка названия на точку. WBP_PointMarker
SetLabel принимает Text `New Label` и вызывает Section Label.SetText; приём,
JSON-разбор, поиск маркера по Owner Viewpoint.Point ID и повтор после позднего
создания ещё не реализованы. Не вызывать SetLabel с фиксированным текстом.
Локальная имитация ответов (1/0/2 совпадения) прошла; реальный UE не проверен.
Схема ../output/info-marker-graph/arches-01-request.png. При осмотре Play уже
шёл, wbp-idelpreview имел несохранённые изменения; затем 2 Unsaved. Ничего в
Blueprint не редактировалось и не сохранялось. Вход для отладки не запускался.

### Подтверждение пользователя после проверки в Play

Пользователь подключил диагностический Execute Javascript к BrowserSession и
поменял местами ветки Sequence так, чтобы запрос выполнялся перед вызовом
IsVisibleStarterWidgets. Последний устанавливает BrowserSession в Collapsed.
В Output Log пользователь получил
`IDEL_POINT_LABEL:{"pointId":"IDL_AR_ARCH","label":"Арки"}`. Таким образом,
для этой сессии подтверждены чтение данных через IdelData.read и получение
названия; сетевой запрос к API в момент теста отдельно не подтверждён (данные
могли быть получены из кэша). Скрипт: ../output/info-marker-graph/request-arches.js.
Точные номера выходов Sequence и текущая конфигурация диагностических Print
String требуют сверки по актуальному графу; схема выше — первоначальный вариант.
Перестановка сработала в данном Play, но не доказывает готовность браузера или
ответа во всех запусках. Версия установленной сборки и packaged build неизвестны.

Название пока только выведено в лог: приём JSON, поиск нужного маркера и вызов
WBP_PointMarker.SetLabel для него ещё не подтверждены. Скрытие точек при входе
отдельно не подтверждено; ранее Cast To BP_OrbitCameraPawn отображался Disabled.

Продолжение, по скриншоту пользователя: в wbp-idelpreview создана функция
HandlePointLabel(JSON String:String): Load Json from String → Branch(Success)
→ Get Field(pointId) → Branch(Success) → Set локальной PointId:String →
Get Field(label) → Branch(Success) → Set локальной Label:String. Json Object
подключён к обоим Get Field, Value — к соответствующему Set. В Event Graph
показана проверка префикса и вызов функции, но расположение ветки и False ещё
нужно сверить целиком. На скриншоте у Compile жёлтый знак вопроса: успешная
компиляция и исполнение этой цепочки не подтверждены. При последующем осмотре
WBP_PointMarker подсказка Owner Viewpoint показала тип BPC Env Viewpoint Object
Reference; реализация поиска и вызов SetLabel остаются предложением.

### «Арки»: подпись одной точки показана в Play

29.10.2026 пользователь прислал снимок Play: рядом с точкой видна подпись
«Арки», в INFO открыта «Архитектура». Это подтверждает отображение одной подписи
в данном запуске; остальные названия, перезапуск, позднее создание маркеров и
packaged build отдельно не проверены. Скрин также показывает другие точки;
фильтрация по разделам этим испытанием не подтверждена.

Собранная пользователем цепочка, по ранее присланным скриншотам: ответ
`IDEL_POINT_LABEL:{"pointId":"IDL_AR_ARCH","label":"Арки"}` от BrowserSession
поступает в HandlePointLabel(JSON String:String), где Load Json from String →
Branch(Success) → Get Field(pointId:String) → Branch(Success) → Set локальной
PointId:String → Get Field(label:String) → Branch(Success) → Set локальной
Label:String. Затем Get All Widgets Of Class(Widget Class=WBP_PointMarker,
Top Level Only=false) → For Each Loop → Cast To WBP_PointMarker →
ApplyLabelForPoint(Target=As WBP Point Marker, RequestedPointId=PointId,
преобразованный String to Name, NewLabel=Label через To Text(String)).
Found Widgets → Array цикла, Array Element → Object Cast; Loop Body → Cast Exec,
успех Cast → ApplyLabelForPoint Exec.

В WBP_PointMarker функция ApplyLabelForPoint(RequestedPointId:Name, NewLabel:Text):
Get Owner Viewpoint → Is Valid(Input Object); Is Valid → Branch, Condition —
Equal(Name) между Owner Viewpoint.Point ID и RequestedPointId; True →
SetLabel(Target=self, New Label=NewLabel). SetLabel передаёт текст в
SectionLabel.SetText. Оба Blueprint были показаны на скриншотах до проверки;
кнопка Compile тогда имела жёлтый знак вопроса, точное состояние сохранения и
версия сборки неизвестны. Само отображение подтверждено последующим скриншотом
пользователя, а не повторным независимым прогоном.

Использован диагностический скрипт ../output/info-marker-graph/request-arches.js,
он выбирает только IDL_AR_ARCH. Порядок последовательности изменён пользователем:
запрос начинается до IsVisibleStarterWidgets, скрывающей BrowserSession. Это
сработало в наблюдаемом запуске и не гарантирует готовность при каждом запуске.
Расположение проверки префикса в полной цепочке сообщений, доступность
маркера при позднем создании и сохранение названия при пересоздании виджета
нужно проверить отдельно. Остальные точки ещё не подключены.

### 29.10.2026 — новые имена групп INFO

Пользователь сообщил, что дизайнер переименовал группы в соответствии с
краткими значениями поля «Основная камера раздела» в админке. На скриншотах
видны `ViewGroup.AR` в Level Blueprint и `AR` у раздела архитектуры в админке;
остальные переименованные группы самостоятельно не проверялись. Заявленное
соответствие: LOC → ViewGroup.LOC, AB → ViewGroup.AB, AR → ViewGroup.AR,
INF → ViewGroup.INF, CRT → ViewGroup.CRT, COM → ViewGroup.COM. Префикс содержит
точку: `ViewGroup.`. Прежние длинные имена в исторических записях требуют сверки.

В локальном PresentationPanel.vue выбор раздела отправляет ui.selectChapter
с chapter; отдельное scene.requestPresentationCamera со scope=chapter
отправляется после загрузки при непустом cameraCoordinates. Для отдельных
точек то же событие отправляется со scope=object. Версия установленного в Unreal
виджета и актуальный граф обработки этих сообщений требуют проверки. Формирование
имени группы и его подключение к Set Active Group by Name ещё не проверены;
None для скрытия не должен получать префикс.

Продолжение 29.10.2026: пользователь собрал в HandlePresentationCameraCommand
ветку переключения и сообщил «группы переключаются». По его скриншотам после
Set PresentationCameraId добавлен Sequence: Then 0 сохраняет прежнюю цепочку
Set Found(false) и поиска камеры; Then 1 читает Get Field(scope) из params,
проверяет Success и сравнивает со строкой chapter, затем Get Player Pawn(0) →
Cast To BP_OrbitCameraPawn → Set Active Group by Name. Group Name формируется
через Append(`ViewGroup.`, PresentationCameraId) и преобразование String → Name.
На первом скриншоте в сравнении было `charter`, а префикс выглядел без точки;
пользователю указаны исправления `chapter` и `ViewGroup.`. Точный финальный
скрин после исправления не предоставлен. Заявленное пользователем переключение
подтверждает работу в его проверке, но перечень проверенных разделов и точные
сообщения cameraCoordinates не зафиксированы. Сброс выделения, скрытие при
выходе, отсутствие камеры в ответе и packaged build отдельно не проверены.
Схема предложения: ../output/info-marker-graph/chapter-group.png.

29.10.2026: пользователь прислал скриншоты сброса выделения. В
ClearPointSelection: Get All Widgets Of Class(WBP_PointMarker, Top Level Only
false) → For Each Loop → Cast To WBP_PointMarker → Set Selected(Target=As WBP
Point Marker, New Selected=false). Found Widgets → Array, Array Element →
Object. В HandlePresentationCameraCommand новая функция подключена после
Set Active Group by Name внутри ветки scope=chapter. На скриншоте Compile с
жёлтым вопросом и 1 Unsaved; успешная компиляция, сохранение и сброс в Play
не подтверждены. Описание пользователь пока не подключал. Скрытие через None
при закрытии INFO требуется проверить отдельно по текущему графу закрытия.

29.10.2026 пользователь показал EventGraph: On Navigation Requested → Branch
по Is Visible(BrowserNavigation), True → CloseNavigationPanel, False → показ
панели. Find in Blueprints также показывает вызовы CloseNavigationPanel в
PrepareSavedOpen и PrepareApartmentsOpen. Скрин функции до новой правки:
Set Visibility(BrowserNavigation, Collapsed) → Set Active(кнопка Navigation,
false). После предложенного добавления Set Active Group by Name(None) и
ClearPointSelection пользователь сообщил «работает»; это его подтверждение
скрытия в проверке, без отдельного списка сценариев и результатов по каждой
группе. Исчерпывающая проверка None, повторного открытия, packaged build и
сброса выбора при переключении категории отдельно не зафиксирована.

Пользователь показал BP_OrbitCameraPawn.GoHome(Instant:Boolean): она получает
Home Point, проверяет его Is Valid и передаёт его Viewpoint в Snap to Viewpoint
при Instant=true или Move to Viewpoint при Instant=false. Это возврат камеры к
настроенной домашней точке; совпадение этой точки с нужным начальным ракурсом
в данном уровне в Play ещё не подтверждено. Пользователь уточнил: возвращать
камеру при любом закрытии INFO, в том числе при переходе в избранное/квартиры.
Предложено добавить Go Home(Instant=false, Target=As BP Orbit Camera Pawn) после
ClearPointSelection в CloseNavigationPanel: ../output/info-marker-graph/close-info-home.png.
Подключение и работа возврата камеры пока не подтверждены.

### 29.10.2026 — выбор точки в INFO выделяет маркер сцены

Пользователь собрал WBP_PointMarker.SelectIfPointIdMatches(RequestedPointId:
Name): Owner Viewpoint → Is Valid; его Point ID и вход сравниваются Equal(Name);
при совпадении вызывается Set Selected(Target=self, New Selected=true). В
wbp-idelpreview.HandlePresentationCameraCommand существующая проверка scope:
False от сравнения с chapter → Branch(scope=object) → ClearPointSelection →
Get All Widgets Of Class(WBP_PointMarker, Top Level Only=false) → For Each Loop
→ Cast To WBP_PointMarker → SelectIfPointIdMatches(Target=As WBP Point Marker,
RequestedPointId=PresentationCameraId, преобразованный String to Name).
Found Widgets → Array; Array Element → Object; Cast успех → вызов функции.

Диагностика: пользователь сообщил, что при выборе «Арки» выводился INFO_OBJECT,
но INFO_MATCH отсутствовал, а счётчик Get All Widgets возвращал 0. На скриншоте
Top Level Only был включён. После рекомендации снять галочку и повторить Play
пользователь сообщил «всё работает» — это пользовательское подтверждение
выделения точки при выборе в INFO, без подробностей по другим точкам или
packaged build. Наличие и удаление временных Print String после проверки не
подтверждено; они не являются частью итоговой цепочки. Схема
../output/info-marker-graph/select-from-info.png. Обратное направление — клик
по сцене → выбор кнопки INFO — ещё не подключено и не проверено.

### 29.10.2026 — тест выбора кнопки «Арки» при клике по сцене

По показанной ранее схеме WBP_PointMarker.On Mouse Button Down снимает выбор
остальных маркеров, выделяет self и вызывает Move to Viewpoint для Owner
Viewpoint. Предложен временный тест: после Move проверять Point ID=IDL_AR_ARCH,
найти wbp-idelpreview и вызвать его PreviewSceneArches; функция выполняет
JavaScript в BrowserNavigation:

```javascript
(function () {
  if (!window.IdelWidget || typeof window.IdelWidget.selectObject !== 'function') {
    console.log('IDEL_SCENE_SELECT_ERROR:selectObject недоступен');
    return;
  }
  Promise.resolve(window.IdelWidget.selectObject({ chapter: 'architecture', id: 1722 }))
    .then(function (selected) { console.log('IDEL_SCENE_SELECT_ARCHES:' + selected); })
    .catch(function () { console.log('IDEL_SCENE_SELECT_ERROR:выбор не выполнен'); });
}());
```

Пользователь сообщил «да выделилась» в ответ на проверку клика по «Арке» при
открытом INFO: это подтверждение выделения кнопки для одного фиксированного
примера. Снимки итогового графа, лога и packaged build не предоставлены. Закрытый
INFO, остальные точки и динамическое сопоставление Point ID с данными API ещё не
подтверждены. Схемы временного теста: ../output/info-marker-graph/scene-arches-preview.png
и ../output/info-marker-graph/scene-arches-click.png. Фиксированный API id 1722
не является общим решением для остальных точек.

### 30.10.2026 — динамический сопоставитель сцены с админкой: локальная сборка

По уточнению пользователя, и Point ID объектов, и группы берём из админки.
Проверен публичный GET `/api/presentation/chapters`: для каждой записи поля
`chapter` и `cameraCoordinates` связывают раздел и короткий код группы (например,
`architecture` ↔ `AR`). Проверены ответы `presentation/objects` по шести
разделам: `cameraCoordinates` объекта используется как Point ID; некоторые
объекты (например, в `entrance`) его не имеют.

В `src/api/scenePointSelection.js` реализован общий сопоставитель: он читает
`presentation/chapters`, затем объекты доступных INFO-разделов, находит запись
по `cameraCoordinates = Point ID` и получает её `chapter` и API `id` из ответа.
При единственном совпадении вызывает `IdelWidget.selectObject({chapter,id})`;
при нуле/дубликатах ничего не выбирает. Blueprint передаёт только Point ID,
без жёсткой таблицы групп. В `App.vue` функция опубликована как
`window.IdelSelectScenePoint({pointId})` в BrowserNavigation (и профиле full).
Обработчик не запрашивает повторный перелёт камеры.

`npm run build` завершился успешно 30.10.2026; обновлён `build/app.js`. Это
локальная реализация и сборка, не перенос в Unreal и не проверка Play. Blueprint
пока должен передать фактический Point ID маркера; одноточечный вызов
в `output/info-marker-graph/select-scene-point.js` — только пример для «Арки».
Схема: `../output/info-marker-graph/scene-point-api-connection.png`. Требуется
подключить динамический вызов в `WBP_PointMarker` /
`wbp-idelpreview`, собрать и передать актуальные файлы в Unreal, затем проверить
в Play несколько разделов, отсутствие/дубли совпадений, закрытый INFO и поздние
ответы API. `location`/объекты без `cameraCoordinates` не могут быть выбраны по
этому ключу. Тесты и Play в этом шаге не запускались.

### 30.10.2026 — убрать привязку выбора сцены к одной точке

Обнаружено несоответствие в первом динамическом варианте: Blueprint-образец
передавал только `pointId`, тогда как локальный `IdelSelectScenePoint` требовал
ещё `groupName`. Исправлено в Vue: функция теперь принимает только
`{pointId}`, читает список глав админки и параллельно запрашивает объекты каждой
главы. Точное единственное совпадение `cameraCoordinates === pointId` даёт
`IdelWidget.selectObject({chapter,id})`. Ноль или несколько совпадений ничего не
выбирают. Группа из Blueprint не нужна; статических Point ID, chapter и API id
в этой цепочке нет.

В `WBP_PointMarker.On Mouse Button Down` удалить временный Branch с условием
`Point ID == IDL_AR_ARCH`, строковую константу `IDL_AR_ARCH` и вызов
`PreviewSceneArches`/другую функцию, где записаны `architecture` или `1722`.
Сохранить существующие очистку выделения маркеров, `Set Selected(self,true)`,
Cast к `BP_OrbitCameraPawn` и `Move to Viewpoint(Owner Viewpoint)`. После
`Move to Viewpoint` провести Exec в динамический поиск `wbp-idelpreview`:
`Get All Widgets Of Class(Top Level Only=false)` → `For Each Loop` →
`Cast To wbp-idelpreview`. Из `Owner Viewpoint` взять `Point ID` (Name),
`Conv_NameToString`, передать эту строку в новый вызов JS на экземпляре
`wbp-idelpreview`.

Для JS собрать Append: A=`window.IdelSelectScenePoint({pointId:"`,
B=выход `Conv_NameToString`, C=`"});`. Выполнить через
`Execute Javascript(Target=BrowserNavigation, Script Text=Append.ReturnValue)`.
Не вставлять имя раздела, группу, `IDL_AR_ARCH` или число `1722`. На
`For Each Loop.Completed` вернуть штатный `Handled` в существующий Return Node.
Граф с пинами: [scene-point-api-connection.png](../output/info-marker-graph/scene-point-api-connection.png).

Текущая Vue-функция собрана в новом выпуске
`idel-widget-2026-10-30-admin-driven-info-dynamic-point-selection-full.zip`;
более ранний архив от этого дня содержал прежнюю несовместимую сигнатуру и для
этой схемы не подходит. `npm run build`, `npm test`, `node panels.test.cjs`,
`node data-hub.test.cjs` и `node scene-point-selection.test.cjs` прошли. В
`four-browsers.test.cjs` повторный прогон остановился на прежней проверке
мобильной геометрии карточки квартиры; это не тест сцены/INFO. После замены
архива, Compile и Save проверить в Play клики по двум точкам из разных разделов:
у каждой должна выделиться соответствующая кнопка INFO, камера продолжает
перелёт к выбранной точке. Для точки без cameraCoordinates ожидается отсутствие
выбора. Play после новой динамической цепочки ещё не подтверждён.

### 30.10.2026 — выбор сцены отображается в INFO: подтверждено пользователем в Play

После сборки `WBP_PointMarker.On Mouse Button Down` → поиск и Cast к
`wbp-idelpreview` → `Select Scene Point from API(Point ID)` пользователь
сообщил: «работает». Это подтверждает, что клик по точке сцены дошёл до Vue
INFO и выбрал связанный элемент в наблюдаемом Play. Обработчик Vue разрешает
точку через API `cameraCoordinates` → `chapter` + `id`; статический ID в нём не
используется. Пользователь не уточнил, сколько точек и разделов проверил, поэтому
покрытие всех групп, точек без cameraCoordinates и повторный запуск не считаются
подтверждёнными. Обновлённый архив: `idel-widget-2026-10-30-admin-driven-info-dynamic-point-selection-full.zip`.

### 30.10.2026 — описание сцены в BrowserSaved и активная кнопка INFO

**Устарело:** пользователь уточнил, что описание должно быть в BrowserEnvironment, не BrowserSaved. Не применять инструкцию этого раздела; актуальная инструкция ниже, «Динамические названия и BrowserEnvironment».

Пользователь подтвердил сценический выбор: `WBP_PointMarker` передаёт динамический
Point ID в `wbp-idelpreview.SelectScenePointFromAPI`, Vue находит уникальную
запись по `cameraCoordinates` из API, выбирает главу/объект и подсвечивает
соответствующую кнопку Navigation. Не заменять этот путь статическим вызовом
`selectObject({chapter:'architecture',id:1722})` или PreviewSceneArches: пример
на скриншоте фиксирован на «Арках» и не годится для общего подключения.

После выбора Vue уже отправляет `ui.presentation.description` с `title`,
`description[]`, `room`, `visible`, `view`, `target`. В этой реализации
`BrowserSaved` — `fourCenter`. Обновлённая Vue-панель принимает событие в роли
`center`, показывает карточку с названием и текстом над содержимым избранного,
сохраняет `view=saved` и не сбрасывает список. Пустое описание убирает карточку.
Активное состояние кнопки остаётся в BrowserNavigation; `BrowserSaved` только
получает заголовок/описание.

Blueprint relay в `wbp-idelpreview`: существующий
`On Console Message(BrowserNavigation)` → после более ранних обработчиков
`Contains(Search In=Message, Substring="method":"ui.presentation.description")`
→ `Branch(Condition=Contains.Return Value)`. False продолжает прежнюю обработку.
`Message` одновременно идёт в `Replace(Source String=Message, From=IDEL:, To="")`.
Из `Append` собрать A=`window.IdelWidget.setState((`, B=`Replace.Return Value`,
C=`).params);`. `Branch.True` → `Execute Javascript.Exec`; `Append.Return Value`
→ `Execute Javascript.Script Text`; `Target=BrowserSaved`.

Схема: [scene-point-description.png](../output/info-marker-graph/scene-point-description.png).
Это программно нарисованный Blueprint-граф, не скриншот и не подтверждение Play.
Production build Vue выполнен 30.10.2026; новый архив проверен упаковщиком.
Проверка Unreal ещё нужна: Compile/Save, открыть INFO и Saved, кликнуть
несколько динамически сопоставляемых точек. Ожидается активная кнопка в INFO и
карточка с API-названием/описанием в BrowserSaved при сохранённом содержимом
избранного. Play после новой передачи описания пока не проверен.

#### Исправление после сообщения о сбое выбора (30.10.2026)

Пользователь сообщил, что точка сцены сейчас не выбирает кнопку INFO. На
последнем присланном графе `PreviewSceneArches` вызывает статический JS
`window.IdelWidget.selectObject({chapter:'architecture',id:1722})`. После
обновления API `chapter` берётся из поля основной камеры раздела (например,
`AR`), поэтому этот старый тестовый chapter/id не соответствует актуальному
каталогу. Удалить фиксированную ветку из рабочего клика.

Подключить динамический маршрут из `WBP_PointMarker.On Mouse Button Down`:
сохранить `Move to Viewpoint`, затем `Get All Widgets Of Class(wbp-idelpreview,
Top Level Only=false)` → `For Each Loop` → Cast →
`Select Scene Point From API(Point ID)`. `Point ID` взять у `Owner Viewpoint`
этого маркера (`Name` → `Conv_NameToString`). Родительская функция собирает
Append: A=`window.IdelSelectScenePoint({pointId:"`, B=динамическая строка Point
ID, C=`"});`; `Execute Javascript.Target=BrowserNavigation`.
`IdelSelectScenePoint` находит ровно одну запись по `cameraCoordinates` во всех
разделах API и вызывает выбор по фактическим API `chapter` + `id`. Это должно
выбрать и подсветить пункт INFO. Схема подключения: выше, файл
`scene-point-api-connection.png`.

Это объяснение соответствует показанному в скриншоте статическому вызову; замена
графа и повторная проверка в Play пока не выполнены. Не считать прежнее
подтверждение текущего клика подтверждением после появления этого тестового
графа.

### 30.10.2026 — исправлен локальный вызов IdelSelectScenePoint

На локальной странице вызов `window.IdelSelectScenePoint({pointId:'IDL_AR_TER'})`
возвращал false. Причина в Vue: при `data=standalone` объект `IdelData` не имел
метода `read`, а полная страница `?mode=unreal` вообще не публиковала
`IdelSelectScenePoint`. Исправлено: standalone читает API через
`catalogRequestDirect`, selector доступен в полной странице и навигационной
панели, а `selectPresentationObject` перед выбором дожидается списка разделов.
Динамический ID и поиск через `cameraCoordinates` сохранены.

После `npm run build` в браузере с живым API проверены два URL:
`?mode=unreal&panel=fourNavigation&data=standalone` и `?mode=unreal`.
Для `IDL_AR_TER` вызов вернул true, view стал `AR`, у кнопки «Крышные террасы»
`aria-pressed=true`. Воспроизводимая проверка с тестовыми данными:
`node scene-point-browser.test.cjs`; дополнительно прошли `npm test`,
`node panels.test.cjs`, `node scene-point-selection.test.cjs` и
`node data-hub.test.cjs`. При `fourNavigation` без `data=standalone` доступ к
API по-прежнему идёт через relay BrowserSession; его работоспособность в Unreal
нужно отдельно проверить в Play. Новый Vue архив и изменения Blueprint из этой
проверки в Unreal не подтверждены.

Дополнение: после внешнего выбора Vue прокручивает строку кнопок к выбранному
пункту. Проверка на живом API после гостевого входа показала для IDL_AR_TER:
`true`, `view=AR`, `aria-pressed=true`, `scrollLeft=826` на полной странице и
в standalone Navigation. Регрессионный браузерный тест проверяет выбор и
прокрутку на локальных фиктивных данных. Один параллельный запуск data-hub
получил ошибки уничтоженного контекста при навигации; отдельный повтор прошёл.

### 30.10.2026 — клик сцены выбирает кнопку INFO: подтверждение после исправления кавычки

Пользователь сообщил: «всё работает проблема была в кавычке» после проверки
клика по точке сцены. Это подтверждение пользователем работы выбора кнопки INFO
в наблюдаемом Play; точное количество проверенных точек и состояние отдельного
показа описания в BrowserSaved не уточнены.

В `wbp-idelpreview.SelectScenePointFromAPI` вход `Point Id` имеет тип String.
Белый Exec функции соединён с `Execute Javascript.Exec`, Target — переменная
`BrowserNavigation`. `Point Id` подключён к B узла `Append`; A и C заданы так:

```text
A: window.IdelSelectScenePoint({pointId:"
B: Point Id (String)
C: "});
```

`Append.Return Value` подключён к `Execute Javascript.Script Text`. Двойные
кавычки в конце A и начале C обязательны: итоговый вызов для диагностического
примера имеет вид `window.IdelSelectScenePoint({pointId:"IDL_AR_TER"});`.
Идентификатор в рабочем потоке берётся из `WBP_PointMarker.Owner Viewpoint.Point
ID`, преобразуется из Name в String и передаётся функции; API находит раздел и
объект динамически. `Print String` и `.then(...console.log...)` использовались
для диагностики; они не требуются для выбора. Compile графа был успешен до
проверки. Сохранение ассета, версия размещённого архива и packaged build после
последнего изменения требуют сверки. Отдельные ошибки Accessed None у некоторых
OwnerViewpoint видны на предыдущем скриншоте и этой проверкой не закрыты.

Ранее отмеченная версия о том, что причиной сбоя был вызов PreviewSceneArches,
являлась предположением по скриншоту тестового графа; пользователь установил
причину текущего сбоя — отсутствующая кавычка в собранном JavaScript.
### 30.10.2026 — динамические названия и BrowserEnvironment

Пользователь уточнил: название и описание показываются в BrowserEnvironment
(fourLeft), BrowserSaved для этого не используется. Пользователь подтвердил
выбор кнопки INFO кликом по точке после исправления кавычки в JS. Его скриншоты
показывают существующие `ClearPointSelection`, `HandlePointLabel` и ветку
`On Console Message(BrowserSession)`: `Starts With` префикса `IDEL_POINT_LABEL:`,
`Right Chop` Count=17 → `HandlePointLabel.JSON String`. Проверка всех подписей
в Play пока не подтверждена.

В новой сборке BrowserSession (`panel=fourFullscreen` или `panel=session`)
экспортирует `window.IdelPublishPointLabels()`. Она запрашивает разделы и объекты
через API, сопоставляет `cameraCoordinates` с `name`, отправляет по одному
`IDEL_POINT_LABEL:{"pointId":"...","label":"..."}` в console. Повторяющиеся
Point ID (без учёта регистра) пропускаются; ошибки сообщает
`IDEL_POINT_LABEL_ERROR:`. В wbp-idelpreview, в существующей ветке
`HandlePresentationCameraCommand`, scope=chapter, после `Set Active Group by
Name` → `Clear Point Selection` добавить `Execute Javascript`, Target=BrowserSession,
Script Text=`window.IdelPublishPointLabels();`. Вызов повторяется при смене
раздела: обработчик может подписать только уже созданные маркеры. Если маркеры
появляются позже, повторить вызов после их создания; порядок проверить в Play.

Событие `ui.presentation.description` приходит в `On Console Message
(BrowserNavigation)`. Если обработчик уже существует, используйте его, не
добавляя дубликат. Его True → `Execute Javascript`, Target=BrowserEnvironment;
Script Text = Append A=`window.IdelWidget.handleMessage(`, B=Message после
`Right Chop` Count=5, C=`);`. Условие: Contains Search In=Message,
Substring=`"method":"ui.presentation.description"`; False ведёт к прежней
цепи. Сообщение содержит title, description, visible и другие поля. Не скрывать
весь BrowserEnvironment: в нём также погода. Для показа описания при отсутствии
текста API карточка скрывается. Схема:
`../output/info-marker-graph/dynamic-labels-environment.png`.

Локально после сборки прошли `npm test`, `node panels.test.cjs`,
`node data-hub.test.cjs`, `node scene-point-selection.test.cjs`,
`node scene-point-browser.test.cjs`, `node point-labels.test.cjs`,
`node scene-content-browser.test.cjs`. Последний воспроизводит публикацию имён,
выбор точки и передачу описания в fourLeft на тестовых данных. Новая сборка и
эти Blueprint-соединения в Play пока не проверены. Проверить: войти, открыть
INFO, переключить раздел, увидеть подписи точек, нажать точку и убедиться, что
кнопка активна и в BrowserEnvironment показаны её название и описание; сменить
раздел и проверить сброс описания, затем повторить для другой точки.
### 30.10.2026 — автоматическая отправка названий при запуске

После сообщения пользователя, что подписи и описание в Unreal пока не видны,
публикация подписей изменена: `BrowserSession` автоматически вызывает
`IdelPublishPointLabels` после завершения `dataRuntime.start()` и получения
разделов и объектов API. Прежний отдельный вызов после смены раздела больше не
нужен для начальной публикации. Поскольку стартовый кэш завершает и задачи с
ошибками, при недоступности данных функция повторяет чтение и сообщает
`IDEL_POINT_LABEL_ERROR:`; без успешного ответа подписей не будет. Не считать
завершение начальной загрузки подтверждением, что Blueprint получил названия.

Приём в показанном пользователем графе: `On Console Message(BrowserSession)` →
проверка `Starts With IDEL_POINT_LABEL:` → `Right Chop` 17 →
`HandlePointLabel`. Сообщения обрабатывают только существующие маркеры. Если
маркеры создаются после получения сообщений, повторить
`window.IdelPublishPointLabels();` на BrowserSession после их создания.

Для описания используется `BrowserEnvironment` с `?mode=unreal&panel=fourLeft`,
его отдельное состояние должно получать `ui.presentation.description` из
BrowserNavigation; настройки и схема передачи — в разделе «Динамические
названия и BrowserEnvironment». Карточка размещена ниже погоды; убедиться, что
цепочка `ui.panel.resize` расширяет Canvas Slot BrowserEnvironment по высоте,
иначе она может быть обрезана. Не скрывать весь BrowserEnvironment при сбросе.

Локально проверены автоматическая публикация после начальной загрузки
(`node point-labels-startup.test.cjs`), передача описания в fourLeft
(`node scene-content-browser.test.cjs`), `npm test` и `node panels.test.cjs`.
Новая сборка, время создания маркеров, доставка событий и размер в Unreal Play
пока не проверены. Пользователь сообщил, что в его текущем Play названий и
описания нет; считать это текущим результатом, а не успешной интеграцией.

### 30.10.2026 — подписи точек подтверждены пользователем

Пользователь сообщил «точки названия выводятся» после предоставления сборки с
автоматической публикацией. Это подтверждение показа названий в Unreal со слов
пользователя; полный охват всех точек и поведение повторного запуска не уточнены.
На скриншоте открытия фильтров Execute Javascript направлен в BrowserEnvironment
и вызывает `window.IdelWidget.setState({view:'apartments',hidden:false,apartments:
{mode:'facade',detailsOpen:false}})`. Это показывает способ управления фильтрами,
но не подтверждает подключение `ui.presentation.description`. Для описания нужно
передавать динамические параметры события из BrowserNavigation в тот же
BrowserEnvironment; показ описания пользователь пока не подтвердил.

### 31.10.2026 — описание в BrowserEnvironment: рабочая цепочка подтверждена в Play

Пользователь сообщил «а так работает» после замены ручного тестового
`window.IdelWidget.setState({...})` на передачу полного динамического сообщения
через `window.IdelWidget.handleMessage(...)`. Это подтверждает в наблюдаемом Play
появление карточки названия и описания в BrowserEnvironment. Названия точек были
подтверждены пользователем ранее. Полный перебор всех разделов и объектов не
проводился.

Итоговая цепочка находится в `wbp-idelpreview` → `On Console Message
(BrowserNavigation)`:

1. `Message` подключён к `Contains.Search In` и `Replace.Source String`.
2. `Contains.Substring` строго равен
   `"method":"ui.presentation.description"`; `Return Value` подключён к
   `Branch.Condition`.
3. `Branch.True` подключён к `Execute Javascript.Exec`. `Branch.False`
   сохраняет прежнее продолжение обработчиков.
4. `Replace`: `From=IDEL:`, `To` пустое, Search Case=Ignore Case.
5. `Append`: A=`window.IdelWidget.handleMessage(`,
   B=`Replace.Return Value`, C=`);`.
6. `Append.Return Value` подключён к `Execute Javascript.Script Text`;
   `Execute Javascript.Target=BrowserEnvironment`.

Пример фактической итоговой строки:

```javascript
window.IdelWidget.handleMessage({"method":"ui.presentation.description","params":{"title":"Секция 2","description":["6-20 этажей","Квартир 62"],"visible":true,"view":"AB","target":"section-2_1742"}});
```

`handleMessage` в fourLeft проверяет `method`, передаёт `params` в `setState`,
переключает `view` из `apartments` в фактический раздел и обновляет карточку.
При `visible=false` Vue очищает описание, поэтому карточка исчезает. Не заменять
эту цепочку постоянным тестовым `setState` с `visible:true`: он оставляет карточку
видимой и теряет реальные данные объекта. Отключённая Blueprint-проверка
`"visible":true` не нужна; видимостью управляет Vue.

Точная диагностика при восстановлении цепочки:

- временно вывести `Message BrowserNavigation` в `Print String` и проверить
  наличие `ui.presentation.description`, `title`, непустого `description`,
  `visible:true`, `view`;
- временно вывести `Append.Return Value` в `Print String`: строка должна
  начинаться `window.IdelWidget.handleMessage({` и завершаться `});`, без
  префикса `IDEL:` и лишних кавычек/скобок;
- для проверки API выполнить на BrowserEnvironment
  `console.log("IDEL_ENV_API:"+typeof window.IdelWidget?.handleMessage);` —
  ожидается `IDEL_ENV_API:function` в его `On Console Message`;
- при необходимости обернуть динамический вызов:
  A=`try{window.IdelWidget.handleMessage(`,
  B=`Replace.Return Value`,
  C=`);console.log("IDEL_DESC_OK:"+JSON.stringify(window.IdelWidget.getState()));}catch(e){console.error("IDEL_DESC_ERROR:"+e.message);}`.
  `IDEL_DESC_OK` подтверждает выполнение Vue; `IDEL_DESC_ERROR` показывает
  синтаксическую/ runtime-ошибку. После проверки диагностические узлы убрать.

BrowserEnvironment должен использовать URL с
`?mode=unreal&panel=fourLeft`. Если Vue принял сообщение, но карточка обрезана,
проверить обработку `ui.panel.resize` и изменение Canvas Slot по высоте. В
подтверждённом пользователем случае динамическая передача через `handleMessage`
заработала.

## Галерея: Swiper и четыре браузера — исходники 13.11.2026

Статус: локальный браузерный тест прошёл; импорт в Bitrix, связь браузеров в Unreal, Play и packaged build не подтверждены. Имена `BrowserSaved` (`panel=fourCenter`) и `BrowserSession` (`panel=fourFullscreen`) необходимо сверить с установленным проектом и фактической версией сборки. Список использует центральный размер BrowserSaved, просмотр — полноэкранный BrowserSession. 25 локальных изображений макета являются временным наполнением; отдельные исходники высокого разрешения не предоставлены.

Открытие: нативный обработчик галереи должен показать BrowserSaved и вызвать `window.IdelWidget.handleMessage({"method":"ui.gallery","params":{}});` в нём. При выборе фотографии BrowserSaved отправляет `ui.gallery.viewer.open` с массивом и индексом. Unreal должен передать полученный объект в `window.IdelWidget.handleMessage(...)` BrowserSession и показать BrowserSession поверх списка, предварительно сохранив его исходную видимость. Слайдер показывает детальное изображение и анонсы; активный анонс обведён. При `ui.gallery.viewer.close` от BrowserSession восстановить прежнюю видимость BrowserSession и вернуть ввод BrowserSaved. Не считать эту последовательность подключённой: фактические узлы, Z-order, ввод и пересылку ещё необходимо проверить в редакторе и Play. Требуемые схемы Blueprint следует подготовить после осмотра действующих графов, чтобы не придумать владельца, Target или провод.

Для API задать `IdelConfig.galleryApi=true` и `IdelConfig.galleryComplexId` равным ID проекта, использованному при импорте. `GET /api/presentation/gallery?residentialComplex=<ID>` возвращает `items` с `id`, `title`, `image`, `detailImage`, `sort`; пустой ответ, загрузка, ошибка и повтор показаны в панели. В четырёхбраузерном режиме запросы проходят через существующий relay данных; его работоспособность для BrowserSaved также должна быть подтверждена. Проверка после подключения: открыть галерею, выбрать не первую фотографию, пролистать стрелками и миниатюрой, убедиться в рамке и закрыть слайдер обратно в список; отдельно проверить закрытие списка и ввод сцены.
### Прокрутка категорий «Локаций» — 16.11.2026

Ряд категорий в `fourNavigation` и полном интерфейсе использует тот же обработчик горизонтальной прокрутки, что и ряд объектов. У `.location-categories` заданы `min-width: 0`, `max-width: 100%`, `overflow-x: auto`, `overflow-y: hidden`, отступ и зазор по 8 px. Колесо прокручивает переполненный ряд, мышью его можно перетащить без выбора категории, а касания используют нативный `pan-x`. Обычный клик и клавиатура выбирают категорию как прежде. Chrome с тестовым API подтвердил вычисленные стили, колесо, перетаскивание и выбор последней категории в `fourNavigation` при 910×180 (`node scene-content-browser.test.cjs`). Unreal Play на архиве `idel-widget-2026-11-16-location-scroll-full.zip` и касания на целевом устройстве ещё предстоит проверить.

## 19.11.2026 — подключение галереи к нативному тулбару

По коду App.vue и PresentationPanel.vue список галереи открывается на BrowserSaved/fourCenter через Execute Javascript с `window.IdelWidget.setState({view:"gallery",hidden:false});`, затем Set Visibility Visible. Вызов из On Gallery Request (WBP_Toolbar), Target браузера = BrowserSaved. Клик по изображению в fourCenter отправляет `ui.gallery.viewer.open` с `{items,index}`. В On Console Message(BrowserSaved) полный пакет после снятия IDEL: передать в `window.IdelWidget.handleMessage(JSON);` на BrowserSession/fourFullscreen, затем показать BrowserSession. Закрытие просмотра отправляет `ui.gallery.viewer.close` из BrowserSession; соответствующая ветка скрывает BrowserSession (Collapsed) в рабочей сессии. Закрытие списка отправляет `ui.panel.close {panel:"fourCenter",view:"gallery"}` из BrowserSaved; скрыть BrowserSaved и сбросить Active кнопки Gallery. Для BrowserSaved сохранить маршрут ui.panel.resize с B=BrowserSaved. Подключение по инструкции ещё не подтверждено в Play. Проверить открытие, клик изображения, закрытие просмотра с возвратом в список, закрытие списка и повторный цикл.

### 19.11.2026 — предлагаемые режимы галереи

Для галереи как основного раздела предложено новое значение Name `Gallery` в обеих переменных. В ветке открытия после существующей подготовки переключения раздела: `SET MainUiMode=Gallery → SET CenterUiMode=Gallery → Execute Javascript(BrowserSaved, window.IdelWidget.setState({view:"gallery",hidden:false});) → Set Visibility(BrowserSaved, Visible)`. Активность кнопки включается существующим SetActive(true). При ui.panel.close из BrowserSaved проверить params.view=gallery, CenterUiMode=Gallery и MainUiMode=Gallery; затем Collapsed BrowserSaved → CenterUiMode=None → MainUiMode=None → Button Gallery.SetActive(false). Повторный клик активной кнопки использует ту же ветку закрытия. ui.gallery.viewer.open и ui.gallery.viewer.close управляют видимостью BrowserSession; обе переменные в течение просмотра и возврата в список имеют Gallery. На session.ended обе сбрасываются в None. Gallery является дополнением к существующей схеме режимов, внедрение и Play пока не подтверждены. Проверка: открыть галерею, открыть и закрыть картинку, закрыть список, повторно открыть и закрыть кнопкой тулбара. Ожидается Gallery/Gallery до закрытия списка, затем None/None.

### 19.11.2026 — актуальное решение пользователя для галереи

Пользователь указал использовать только `MainUiMode: Name`. Это заменяет предложение назначать Gallery в обе переменные выше. Открытие: после подготовки смены раздела `SET MainUiMode=Gallery → Execute Javascript(BrowserSaved, window.IdelWidget.setState({view:"gallery",hidden:false});) → Set Visibility(BrowserSaved, Visible) → Button Gallery.SetActive(true)`. Закрытие списка: `ui.panel.close` из BrowserSaved, `params.view=gallery`, `MainUiMode==Gallery` → Collapsed BrowserSaved → SET MainUiMode=None → Button Gallery.SetActive(false). Повторный клик при MainUiMode==Gallery вызывает ту же цепочку закрытия. Открытие и закрытие картинки через BrowserSession сохраняют MainUiMode=Gallery. В схеме галереи проверки и назначения CenterUiMode исключены. Подключение по новой схеме и Play пока не подтверждены. Схема output/panel-resize-graph/gallery-main-ui-mode.png.

19.11.2026 — Gallery close instruction: On Console Message(BrowserSaved).Message -> Read Method -> Branch(Success) -> Switch(ui.panel.close). Parse full Message after IDEL: removal, Get Field params (Json Object), then view (String), check all Success flags, view==gallery and MainUiMode==Gallery. True -> Execute Javascript(BrowserSaved, window.IdelWidget.setState({view:"home",hidden:false});) -> Collapsed BrowserSaved -> MainUiMode=None -> Button Gallery.SetActive(false). Read Method returns Method/Success only. Diagram output/panel-resize-graph/gallery-close-readmethod.png. Compile/Save and Play pending.

### 19.11.2026 — увеличенная картинка через Read Method

WBP_IdelPreview.EventGraph. On Console Message(BrowserSaved).Message с IDEL: -> Read Method.Message. Then -> Branch.Exec, Success -> Condition, True -> Switch on String.Exec, Method -> Selection. Case ui.gallery.viewer.open -> Branch(MainUiMode==Gallery) -> Execute Javascript(Target=BrowserSession) -> Set Visibility(BrowserSession, Visible). Script Text собирается Append: A=window.IdelWidget.handleMessage(, B=Replace(Message, From=IDEL:, To=пусто).Return Value, C=);. B содержит весь пакет, включая params.items и params.index.

On Console Message(BrowserSession) -> отдельный Read Method с исходным Message -> Branch(Success) -> Switch on String. Case ui.gallery.viewer.close -> Branch(MainUiMode==Gallery) -> Set Visibility(BrowserSession, Collapsed). MainUiMode во время просмотра и возврата имеет Gallery. Текущий App.vue при закрытии очищает galleryViewer и отправляет ui.gallery.viewer.close. Для остальных case сохранить существующую маршрутизацию обоих Browser. Схема output/panel-resize-graph/gallery-viewer-readmethod.png. Это инструкция; Compile/Save и Play не подтверждены. Проверка: открыть картинку, сменить изображение, закрыть крестом, вернуться к списку, повторить с другой картинкой; MainUiMode=Gallery, BrowserSession после закрытия Collapsed.

19.11.2026, скриншот пользователя 11:06:29: Read Method -> Switch on String(ui.gallery.viewer.open) -> Set Visibility(BrowserSession, Visible). На показанной ветке отсутствует Execute Javascript с передачей полного пакета в BrowserSession, Success Read Method не проверяется. Пользователь сообщает, что открытие не работает. Требуется вставить Execute Javascript перед Set Visibility, Script Text=Append(window.IdelWidget.handleMessage(, JSON из исходного Message BrowserSaved после снятия IDEL:, );). Проверить Success и источник Message. Исправление и Play пока не подтверждены.

### 19.11.2026 — осмотр подключения Gallery и CloseEvent по скриншотам

Источник — три скриншота пользователя 12:26:51, 12:28:07, 12:28:51. WBP_IdelPreview.EventGraph: Read Method.Then -> Switch on String, Method -> Selection, case ui.gallery.viewer.open -> Execute Javascript(Target=BrowserSession) -> Set Visibility(BrowserSession, Visible). Append A=window.IdelWidget.handleMessage(, B=Replace.Return Value, C=);; Replace From=IDEL:, To пусто. Источник Message за кадром, Success Read Method свободен. Пользователь сообщает о подключении закрытия через BrowserSession, но соответствующая ветка на этих кадрах не показана.

On Gallery Request(WBP_Toolbar) -> Branch(IsActive(Button Gallery) AND MainUiMode==Gallery): True -> CloseEvent(self); False -> Set Visibility(BrowserSaved, Visible) -> Button Gallery.SetActive(true) -> Execute Javascript(BrowserSaved, window.IdelWidget.setState({view:"gallery",hidden:false});) -> SET MainUiMode=Gallery.

CloseEvent — функция WBP_IdelPreview: вход -> Switch on Name(Selection=MainUiMode), case Gallery -> Set Visibility(BrowserSaved, Collapsed) -> Button Gallery.SetActive(false) -> Execute Javascript(BrowserSaved, window.IdelWidget.setState({view:"home",hidden:false});). Конец функции правее кадра. Если сброса ещё нет, добавить SET MainUiMode=None после Javascript. Ветви Home/Saved/Navigation/Apartments/Default на кадре свободны. Назначение CloseEvent — закрытие активного основного раздела. Крест картинки ui.gallery.viewer.close скрывает BrowserSession и сохраняет MainUiMode=Gallery для возврата к списку. Compile/Save и Play новых цепочек отдельно не подтверждены.


## 19.11.2026 — переносимый путь в packaged build

Фото пользователя: ERR_FILE_NOT_FOUND, браузер запрашивает исходный D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html. Предложены BuildIdelPanelURL и четыре Load URL из Event Construct, упаковка idel-widget через To Copy. [Полная инструкция и схемы](PORTABLE_BUILD.md). Blueprint не изменён; Compile/Save, Play и повторный packaged build не подтверждены.


19.11.2026, скриншот пользователя 19:22:22: в WBP_IdelPreview создана BuildIdelPanelURL, Pure включён (галочка и заголовок графа pure). Видны правильные строки file:///, ?mode=unreal&panel=, idel-widget/index.html, Replace From=обратный слеш и To=прямой слеш; цепочка данных соответствует инструкции. Белое соединение Entry → Return внутри Pure-функции допустимо; прежнее утверждение о его обязательном исчезновении ошибочно. Pure убирает Exec у узла вызова функции. Compile/Save, вызовы Load URL, Play и packaged build пока не подтверждены.


19.11.2026, сообщение пользователя: BuildIdelPanelURL скомпилирована и сохранена без ошибок. Это подтверждает Compile/Save функции, но не загрузку URL или packaged build. Следующий предложенный шаг: Event Construct → Sequence Then 0…3 → Load URL четырёх Browser с BuildIdelPanelURL; Then 4 сохраняет прежнюю стартовую цепочку. Отдельная схема: output/portable-widget/03-load-only.png. Подключение и Play пока не подтверждены.


19.11.2026, скриншот 19:28:55: Event Construct уже идёт в Sequence; Then 0 → Get Actor Of Class → SET Sky Ref → SET Time Of Day=1200.0 → Get Actor Of Class → SET Weather Ref; Then 1 → Update Idel Layout (Disabled). Предложение уточнено: сохранить обе ветки, добавить Then 2 → новый Sequence → четыре Load URL по схеме output/portable-widget/04-existing-construct.png. Не включать старый Update Idel Layout. Подключение новых загрузок, Play и packaged пока не подтверждены.


19.11.2026, скриншот пользователя 19:35:55: новый Sequence Then 0…3 подключён к четырём Load URL; Target и Panel соответствуют BrowserSession/fourFullscreen, BrowserEnvironment/fourLeft, BrowserNavigation/fourNavigation, BrowserSaved/fourCenter. URL каждого BuildIdelPanelURL соединён с New URL своего Load URL. Источник Exec нового Sequence за кадром; подключение от прежнего Sequence.Then 2 не подтверждено этим снимком. Initial URL в Designer, Compile/Save после добавления вызовов, Play и packaged build ещё не подтверждены. Следующая проверка: четыре Initial URL=about:blank, Compile/Save, Stop/Play, вход и панели.


19.11.2026, сообщение пользователя после подключения Load URL: «В Play всё работает». Зафиксировано как пользовательское подтверждение Play переносимого URL и загрузки панелей; независимый лог не предоставлен. Новый packaged build и запуск на другом ПК не подтверждены. Следующий шаг: Packaging → Additional Non-Asset Directories to Copy → idel-widget (без дубликата, относительно Content), новая папка упаковки, проверка внешних runtime-файлов и перенос всего пакета. Схема output/portable-widget/05-packaging.png. Версию runtime/архива для этого прогона ещё требуется зафиксировать.


20.11.2026 — пользователь выбрал сброс при закрытии списка квартир. Предложено в существующей ветке закрытия списка: Execute Javascript(Target=BrowserSaved, Script Text=window.IdelWidget.setState({view:"home",hidden:true});) → Set Visibility(Target=BrowserSaved, Collapsed) → прежняя логика закрытия. По локальному PresentationPanel.vue applyState переход view!=apartments вызывает apartments.close(false), сбрасывает windowViewIndex; useApartments.close снимает active, отменяет запросы, очищает выбор. Это не глобальный сброс фильтров BrowserEnvironment. Повторное открытие BrowserSaved должно передавать view:apartments,hidden:false; точный текущий граф открытия сверить. Схема output/portable-widget/06-close-apartment-list.png. Подключение, Compile/Save и Play не подтверждены; точный call site закрытия за кадром.


20.11.2026 — глазик, первый предлагаемый шаг. На скриншотах пользователя On Hidden Request(WBP_Toolbar) → SET MainUiMode=None → CloseEvent; CloseEvent переключается по MainUiMode, Default закрывает несколько панелей. Это закрытие, не обратимое скрытие. Предложено заменить только цепочку события глазика: On Hidden Request → SET bInterfaceHidden; значение = NOT(Get bInterfaceHidden). Новая переменная WBP_IdelPreview.bInterfaceHidden:Boolean, default=false. MainUiMode и CloseEvent в этой ветке не вызывать. Схема output/portable-widget/07-eye-toggle.png. Это только переключение флага, без применения видимости/подсветки; точное имя ссылки на кнопку глазика пока неизвестно. Compile/Save и Play нового шага не подтверждены. Проверка breakpoint SET: первый вход true, второй false.


20.11.2026: пользователь подтвердил переключение bInterfaceHidden. Скриншоты 21:08:19 и 21:09:32: BrowserSession/Environment/Navigation/Saved, WBP_Toolbar и WBP_ButtonExit — отдельные дети CanvasPanel_66; внутри WBP_Toolbar кнопка глазика Button_Hidden. Предложен следующий шаг: SET bInterfaceHidden.Then → SetActive.Exec; Target=Get WBP_Toolbar → Get Button_Hidden, Active=Get bInterfaceHidden. Схема output/portable-widget/08-eye-active.png. Compile/Save и Play подсветки пока не подтверждены. Управление скрытием/восстановлением Browser и объектов сцены, сохранение режима при переходах и автоматическое включение в Apartments/Gallery/Saved ещё не реализованы этой схемой.


20.11.2026: user confirmed Button_Hidden highlight works in Play. Proposed panel toggle: SetActive.Then -> Branch(bInterfaceHidden). True: capture BrowserEnvironment/Navigation/Saved GetVisibility in EyeEnvironmentVisibility/EyeNavigationVisibility/EyeSavedVisibility (ESlateVisibility), then collapse all three. False: restore saved enum values. Keep Toolbar/Exit and BrowserSession unchanged. Diagram: output/portable-widget/09-eye-panels.png. Intermediate test only, without section transitions. Transition handling, Apartments/Gallery/Saved exceptions, scene actors and resize visibility overrides remain outstanding. New wiring and Play unconfirmed.


20.11.2026: user confirmed panel hide/restore after using saved enum GET values. Screenshots 22:28-22:29: Navigation uses IsVisible; Apartments uses button IsActive; Gallery uses button IsActive AND MainUiMode==Gallery; Favorites uses BrowserSaved.IsVisible AND CenterUiMode==Saved. Proposed ForceInterfaceVisible (impure, no inputs): Branch(bInterfaceHidden), false return; true restore three saved visibilities, set flag false, Button_Hidden.SetActive(false), return. Call before original Branch in Apartments/Gallery/Favorites events. Diagram output/portable-widget/10-force-interface-visible.png. New implementation/Play unconfirmed. Home/Navigation persistence, resize overrides, scene actors remain outstanding.


21.11.2026: user confirmed ForceInterfaceVisible works, eye highlight turns off. Proposed next intermediate route handling: BeginHiddenTransition (impure): if bInterfaceHidden restore three saved visibilities without clearing flag/highlight; otherwise return. EndHiddenTransition: if hidden capture all three current visibilities then collapse panels, else return. Navigation: Begin before existing IsVisible Branch; End after CloseNavigationPanel in True and after ExecuteJavascript in False. Home: Begin before EnableHomeButton; End after ResetApartmentsButton, plus CastFailed -> End. Diagram output/portable-widget/11-hidden-routes.png. New wiring/Compile/Save/Play unconfirmed. Async ui.panel.resize/other visibility writers and scene actors remain outstanding; helpers assume synchronous route functions (no Delay).


21.11.2026: detailed proposed BeginHiddenTransition diagram output/portable-widget/12-begin-hidden-transition.png. Impure no parameters: entry -> Branch(GET bInterfaceHidden); False -> Return; True -> SetVisibility BrowserEnvironment/EyeEnvironmentVisibility -> Navigation/EyeNavigationVisibility -> Saved/EyeSavedVisibility -> Return. Use saved enum GET nodes, not live GetVisibility. Do not modify flag, MainUiMode or highlight. Compile/Save and route calls not yet confirmed.


21.11.2026: user reports BeginHiddenTransition built and compiled without errors; Save and route Play not explicitly confirmed. Next proposed EndHiddenTransition (impure, no parameters): Entry -> Branch(GET bInterfaceHidden); False -> Return; True -> SET EyeEnvironmentVisibility(GetVisibility BrowserEnvironment) -> SET EyeNavigationVisibility(GetVisibility BrowserNavigation) -> SET EyeSavedVisibility(GetVisibility BrowserSaved) -> SetVisibility Environment Collapsed -> Navigation Collapsed -> Saved Collapsed -> Return. All snapshots before any hiding. Keep flag/MainUiMode/highlight/Vue unchanged. Diagram output/portable-widget/13-end-hidden-transition.png. End function and route calls still unconfirmed.


21.11.2026: user reports EndHiddenTransition built and compiled without errors. Begin compile previously confirmed; Save not explicitly reported. Proposed call-site diagram output/portable-widget/14-route-calls.png: Navigation event -> Begin -> original IsVisible Branch; True EnableHomeButton -> CloseNavigationPanel -> End; False existing DeactivateHomeButton -> SetVisibility -> SetActive -> ExecuteJavascript -> End. Home event -> Begin -> EnableHomeButton -> existing Cast; success existing CloseNavigationPanel -> CloseSavedPanel -> ExecuteJavascript -> ResetApartmentsButton -> End; CastFailed -> separate End. Targets Self for helpers. New call wiring, route Play, async visibility protection and scene hiding unconfirmed.


21.11.2026: agent observed Windows PIE. Home -> eye: weather and logo disappeared, eye active; toolbar and exit remained. Navigation clicked while eye active: eye remained highlighted but weather/logo, navigation panel, scene markers reappeared. Runtime test failed hidden-mode persistence; exact visibility writer / asynchronous timing not determined. Home click attempted afterwards but observed no change; cause not established. Package not tested.


21.11.2026, agent inspected EventGraph after standalone Play: Navigation False/open branch ends at Execute Javascript(openNavigation), Then unconnected; missing EndHiddenTransition explains why Begin restores BrowserEnvironment and it stays visible. Retest after prior End function Return wiring still reproduced weather/logo reappearance with eye active. No call-site fix or successful Play confirmed. EndHiddenTransition last SetVisibility Then was connected to existing Return Node and compiled; asset remained unsaved (1 Unsaved). PIE Message Log showed Accessed None errors; full sources not inspected.


21.11.2026: user reports Navigation False branch EndHiddenTransition connected, compiled and saved. Agent tested current Windows PIE: Home -> eye enabled: logo/weather hidden, toolbar/exit remained; Navigation: eye remained highlighted, logo/weather and Navigation panels stayed hidden; scene markers appeared (separate outstanding feature). Eye clicked again: weather/logo and Navigation panel returned. This confirms this specific transition in PIE, not all Home transitions, async resize paths, or packaged build. Editor displayed 1 Unsaved during test; identity/source of unsaved change not independently established.


22.11.2026: пользователь сообщил: при нажатии сердца в списке квартира визуально отмечается, но в Favorites отсутствует, а после возврата в список сердце снова не выбрано. Подтверждено сообщением пользователя; версия runtime/тип сессии и экземпляр списка требуют сверки. Локальный Vue fourCenter публикует ui.apartments.state с materials.favorites через watch; BrowserSession.getMaterials служит источником общего Favorites. Гипотеза отсутствия/неполноты relay между экземплярами, не доказана. Следующий временный шаг: breakpoint на On Console Message BrowserSaved, после клика сердца проверить Message ui.apartments.state и materials.favorites; схема output/portable-widget/15-favorite-diagnostic.png. Не добавлять новую пересылку до осмотра существующей маршрутизации.


22.11.2026 screenshot 20:44:46: shown Read Method -> Switch on String: case ui.apartments.state -> diagnostic Print String, data.request -> Set Data Browser Saved. Source On Console Message and Message payload offscreen; association with BrowserSaved needs confirmation. Proposed add Execute Javascript(Target=BrowserSession) to ui.apartments.state branch, Script Text Append(window.IdelWidget.handleMessage(, Replace(original Message, IDEL:, empty), );), then existing diagnostic Print. Preserve data.request/gallery. Local four-browser handler applies packet and materials; installed runtime/version and presence of favorites in actual packet unconfirmed. Diagram output/portable-widget/16-favorites-relay.png. Wiring/Compile/Save/Play unconfirmed.


22.11.2026: user reports relay ui.apartments.state from BrowserSaved to BrowserSession works: apartment appears in Favorites. On reopening apartment selection/list, heart is not selected; other views suspected but not verified. Prior user log fourCenter contained favorites apartment 1248. Hypothesis: fourLeft ui.apartments.state used by OpenApartmentList may carry stale empty materials and overwrite center; not established. Next diagnostic inspect existing Print/message when opening list, specifically fourLeft mode=list materials.favorites; diagram output/portable-widget/17-favorite-reopen-check.png. Actual packet and installed version unknown. New fix not yet applied.


22.11.2026: пользователь предоставил фактический лог OpenApartmentList: ui.apartments.state, panel=fourLeft, view=apartments, apartments.mode=list, materials.favorites=[] и screenshots=[] после добавления квартиры 1248 и подтверждённого открытия Favorites. Это подтверждает, что исходящий fourLeft содержит пустые материалы. Ранее показанная схема OpenApartmentList передаёт полный пакет в BrowserSaved; установленная версия и время фактического применения пакета требуют проверки. Вероятная причина сброса сердечка — перезапись materials более старым fourLeft, не считать полностью доказанной до изоляции. Пользователь подтвердил успешное появление квартиры в Favorites после relay fourCenter -> BrowserSession. Синхронизация обратно и остальных экранов, серверное сохранение и packaged build не подтверждены.


22.11.2026: fourLeft list packet confirmed empty favorites after favorite 1248 exists in BrowserSession. Proposed narrow diagnostic fix in OpenApartmentList: preserve existing view/list initialization then forward fourLeft JSON after deleting params.materials in a local JS object, preserving existing BrowserSaved materials. Diagram output/portable-widget/18-favorite-list-materials.png. This does not copy BrowserSession materials; assumes current BrowserSaved received canonical materials during Favorites open. Current full Append script not completely visible in prior screenshot; verify before replacement. Changes/Compile/Save/Play and cross-browser/server sync unconfirmed.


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

25.11.2026: при реальном входе клиента BrowserSession (panel=session или fourFullscreen) запрашивает `GET /api/client/materials`. Токен остаётся в запросе BrowserSession. Существующая пересылка `ui.apartments.state` из BrowserSession в BrowserSaved применяет `params.materials` через `window.IdelWidget.setState({materials: packet.params.materials})`. Внутри материалов — `status` (loading/error/ready), полные DTO `favorites` и `screenshots` с числовым `serverId` и строковым UI ID. При ошибке кнопка «Повторить» использует уже имеющуюся обратную пересылку `ui.apartments.state` из BrowserSaved в `window.IdelWidget.handleMessage(packet)` BrowserSession; пакет содержит `panel` и `materialsRetry:true`. При выходе обе панели очищают материалы через существующий `session.ended`. Проверка в Play после выкладки: войти тестовым клиентом с объектом и снимком в Bitrix, открыть «Сохранённое», сверить обе карточки, затем выйти и войти другим пользователем. Подключение новых файлов на рабочем сервере, Play и packaged build ещё не проверены.

25.11.2026: клиентское избранное меняется через `PUT/DELETE /api/client/favorites/{type}/{id}` в BrowserSession. BrowserSaved отправляет состояние кнопки как намерение `ui.apartments.state` с `{panel,favoriteChange:{type,id,present}}` по существующему пути в `window.IdelWidget.handleMessage(packet)` BrowserSession. BrowserSession отвечает обычным `ui.apartments.state` с подтверждённым списком и полями `favoriteBusy/favoriteError` в `params.materials`. В BrowserSaved карточка меняется после 204. Проверка Play после выкладки: войти тестовым клиентом, добавить объект, выйти и войти снова, увидеть его в «Сохранённом», удалить и повторить вход. Chrome с подменой API прошёл; Play и packaged build не проверены.

- PNG из Unreal: `IdelApartments.applyScreenshotUpload({id,captureId,url})` вызывается в BrowserSession после проверенного HTTP 200/201. Подтверждённый снимок заменяет локальный по Capture ID, сохраняет serverId и пересылается BrowserSaved через `ui.apartments.state`. Bearer передаётся привязанному нативному объекту и не добавляется к событиям. Chrome с заглушкой прошёл, CEF и Unreal Play ещё не проверены.

- `session.started` у BrowserSession (panel=session/fourFullscreen): в сообщении `IDEL:` для Blueprint дополнительно передаются `params.sessionToken` и `params.screenshotUploadUrl` для реального клиента; для гостя строки пустые. Сессионное DOM-событие, `IdelSession.getState()` и сообщения BrowserSaved токен не включают. Исходное сообщение с токеном не печатать и не пересылать. `session.ended`: очистить обе переменные Blueprint. Реальная пересылка в Unreal Play пока не проверена.

25.11.2026: для удаления PNG в WBP_IdelPreview.EventGraph, On Console Message (BrowserSaved), case `ui.saved.removeScreenshot` направить в Execute Javascript(Target=BrowserSession): A=`window.IdelWidget.handleMessage(`, B=исходный Message после Right Chop(5), C=`);`. Если case уже вызывает removeScreenshot(id), заменить Script Text. Существующий обратный `ui.apartments.state` из BrowserSession передаёт `params.materials` в BrowserSaved без изменения видимости. [Схема](../output/screenshot-upload/WBP_IdelPreview-screenshot-delete.png). После выкладки виджета: Play с тестовым клиентом, крестик одного серверного снимка → 204, одна карточка исчезает и запись пропадает из SCREENSHOTS, после повторного входа остаётся удалённой. OPTIONS на рабочем домене подтвердил маршрут; авторизованный DELETE в реальном Unreal открыт.

26.11.2026: пользователь подтвердил удаление серверного снимка в Unreal и в рабочем Битриксе после обновления виджета. Для штатного режима вернуть Append.A = `window.IdelWidget.handleMessage(` в BrowserSaved и снять временный логгер `IDEL_SHOT_DELETE_DIAG:` по [схеме](../output/screenshot-upload/WBP_IdelPreview-screenshot-delete-cleanup.png). Обратная передача ui.apartments.state остаётся. Повторный вход, Play после очистки и packaged build отдельно не подтверждены.

### Камера Home при открытии квартир — 27.11.2026

Пользователь сообщил об успешном переходе камеры в Play после сборки схемы `../output/facade-filter/facade-home-current.png`. В `WBP_IdelPreview` после `Set Active(true)` кнопки квартир в ветке открытия вызывается `GoHomeForFacade` на Self; функция без входов использует `Get Player Pawn(0) → Cast To BP_OrbitCameraPawn → Go Home(Instant=false)` и Target от успешного Cast. Исходное условие проверки: другой ракурс → открыть квартиры → фильтры открываются, камера плавно переходит в Home. Подтверждение перехода — сообщение пользователя; сохранение и packaged build отдельно не подтверждены. Возврат из списка в фасад и выбор секции этой проверкой не подтверждены.
# 27.11.2026 — ID обзорных точек фасада

Новый runtime-архив: `../idel-widget-2026-11-27-facade-overview-full.zip`. Временная [схема проверки JSON](../output/facade-filter/facade-overview-message-diagnostic.png) читает `params.context.facadeViewpointId` и выводит ID; она не перемещает камеру. Вызывать диагностическую функцию только из проверенной ветки `scene.apartments.query` с исходным JSON без `IDEL:`. При секции 2 ожидается `IDL_K1_S2`; при отсутствии выбранной точки поле отсутствует и Print не выполняется. Обработка `viewName=Overview`, маршруты обоих Browser и защита от повторного перемещения ещё не подключены. Windows App на 27.11 вернул ошибку 0x204: класс камеры и тип/владелец тега не проверены; до финальной схемы требуется осмотр экземпляра. Unreal не изменялся, Compile/Save/Play не проводились.

Рабочий `GET https://idel.yes-project.ru/api/properties/filters?type=apartment&status[]=available` возвращает `facadeViewpointId` из `UF_FACADE_CAMERA` в `options.section`. При выборе секции по числовому `filters.section` локальная сборка виджета передаёт в событии `scene.apartments.query` поле `context.facadeViewpointId` и `context.viewName: "Overview"`; без выбранной точки `context` пуст. В отдельном Chrome-предпросмотре `index.html?mode=unreal&data=standalone&panel=apartmentFilters` с рабочим API 27.11 проверены секции 2 (`21`, `IDL_K1_S2`) и 5 (`64`, `IDL_K1_S5`); отдельного запроса `/api/sections` при этом не было. Это не проверка relay отдельных Web Browser или камеры в Play; сборка в Unreal пока не перенесена. Параметры команд см. в [EVENTS.md](EVENTS.md).

## 28.11.2026 — типы объектов в фильтре

В `ApartmentFilters` доступны две кнопки: «Квартиры» и «Паркинг и кладовые»; вторая открывает парковки, кладовые выбираются вкладкой списка. Для парковки остаются размер, особенности, площадь и цена; для кладовой — площадь и цена. Выбор типа сбрасывает несовместимые фильтры, открывает режим списка, запрашивает `properties/filters?type=...&status[]=available` и `properties?type=...&status[]=available`; возврат к квартирам включает фасад. Размеры XL/E из макета выключены: сервер принимает S/M/L; в рабочем Bitrix на 28.11.2026 метаданные размеров и особенностей парковки пусты. Поведение каждого фильтра проверено на фикстуре браузера, получение объекта кладовой и фильтров — чтением рабочего API. `ui.apartments.state` содержит `apartments.propertyType` для передачи в Browser списка. BrowserSession использует общий `data.request/data.response`; `scene.apartments.query/results/highlight` не используются для парковок и кладовых. Существующая Blueprint-цепочка relay и видимость списка после выбора нового типа, обработка `ui.catalog.type`, Play и packaged build не проверялись. Поиск по номеру и кнопки режимов «Фасад»/«Этажи» доступны; работа этих режимов в сцене Unreal для парковок и кладовых ещё не подтверждена.

28.11.2026: вкладки в списке также выбирают тип и сохраняют режим списка, включая возврат к квартирам. При раздельных Browser снимок `ui.apartments.state` из Browser списка нужно передать в Browser фильтров вызовом `window.IdelWidget.applyApartmentState(packet.params)`; `packet` — разобранное сообщение после удаления префикса `IDEL:`. В Chrome с fixture API передача между `fourCenter` и `fourLeft` проверена для всех трёх типов. Наличие такой цепочки в Blueprint, Play и packaged build не подтверждено.

## 28.11.2026 — пустое «Сохранённое»

Форма E-mail приведена к макету: поле, общая экранная клавиатура, варианты Telegram/МАКС и текст согласия. При наличии `IdelConfig.consentUrl` ссылка ведёт на документ; иначе отображается текст. Браузерная проверка подтвердила ввод с клавиатуры и переключение каналов. Кнопка отправки отключена: почтовый сервис не подключён. Unreal Play не проверен.

Диалоги Telegram и МАКС используют `ShareQrDialog` и локальные файлы `assets/share/telegram-qr.png` и `assets/share/max-qr.png`, экспортированные из Figma. В браузерном тесте проверены изображения, число шагов и переключение каналов. Коды статичны, боты и передача материалов текущей сессии не подключены; Play и packaged build не проверялись.

Дополнение: квартира в «Сохранённом» использует тот же `ApartmentListCard`, что список. Кладовые и машиноместа используют общий `SavedPropertyCard`; каталоги этих типов подключены локально позже, см. раздел «типы объектов в фильтре». Для тура и вида из окна BrowserSaved отправляет `ui.saved.openApartment` с `action: 'tour'` или `'window'`; Blueprint должен учитывать новое поле, реализация и проверка Play пока не подтверждены. В полном Browser действия выполняются через существующую цепочку. Нижние углы панели отправки скруглены; отсутствие наложения вертикальной планировки на текст проверено в Chrome.

`panel=saved`: после загрузки материалов пустые категории скрыты; если нет избранного и снимков, показывается пустое состояние с кнопкой «Выбор квартир». При наличии материалов видны только непустые категории и три кнопки отправки. Кнопка выбора в отдельном Browser отправляет `ui.panel.close` и `ui.apartments {mode:'facade',filters}`; Unreal должен закрыть BrowserSaved и показать фильтры по существующим обработчикам. Проверено в Chrome с автономным BrowserSaved; Blueprint, Play и packaged build не проверены. Отправка материалов пока не подключена. Для воспроизведения: открыть `index.html?data=standalone&mode=unreal&panel=saved`, убедиться в пустом состоянии, нажать «Выбор квартир» и проверить оба события `IDEL:` в консоли.


28.11.2026: для поиска парковки или кладовой Browser фильтров отправляет `ui.apartments.search.open` с `params.type`; пересылка полного сообщения в BrowserSession через `IdelWidget.handleMessage` открывает поиск соответствующего типа. Для квартир params остаётся пустым. Chrome с fixture API подтвердил поиск парковки и пересылку квартирного поиска; отдельная проверка переноса типа между Browser в Play и действие режимов сцены для парковки/кладовых остаются открытыми.

28.11.2026: список парковок и кладовых показывает до 15 общих карточек на странице в сетке 5 × 3 при достаточной ширине; карточка также используется в поиске по номеру и сохранённом. Данные берутся из DTO каталога, отсутствующие значения обозначены прочерком. Chrome с fixture API: отрисовка и фильтрация проверены; Play и packaged build не проверены.

28.11.2026: карточка парковки отображает `section.name` или `parking.sourceSection`, при их отсутствии прочерк; ЖК при пустом API использует ту же строку «Идель. Квартал на Сенной», что и карточка квартиры. `parking.sourceSection` подготовлено локально в backend, на сервере не опубликовано, данные источника и Play не проверены.

28.11.2026: карточки берут название ЖК из `residentialComplex.name`; если связи нет, показывают отсутствие значения, без фиксированного названия. Превью `residentialComplex.previewImage` отдаётся API для дальнейшего использования; изображения квартир и объектов не подменяются. Реальный сервер ещё не обновлён.

29.11.2026: общий список квартиры/машиноместа/кладовые показывает слой загрузки над областью карточек и навигации. Если текущий тип уже загружался, под слоем остаются его предыдущие результаты; при первом открытии и смене типа предыдущие объекты другого типа не показываются. На ошибке слой снимается и выводится сообщение ошибки. Вкладки и крестик остаются доступны. Пагинация — общий `BasePagination`, переключение страниц локальное. Chrome с fixture API проверил загрузку, смену типов, блокировку, страницы и ошибку; работа в Unreal Play и packaged build не проверена.

29.11.2026: при закрытии списка квартир выбор очищается перед возвратом к фасаду, чтобы справа не появлялась ранее выбранная карточка. Уведомление о добавлении в избранное остаётся. Проверка Chrome: выбрать квартиру 2, добавить квартиру 1 в избранное, закрыть список; в правой панели нет карточки, уведомление остаётся, повторный выбор снова открывает карточку. Для раздельных Browser требуется передача `ui.apartments.state` с `apartments.selectedId:null`; в реальном Blueprint/Play эта цепочка для данного сценария не подтверждена.

30.11.2026: окно отсутствия интернета сверстано как `OfflineDialog`; для просмотра полного интерфейса используется `index.html?preview=offline` без `mode=unreal`. Отдельная UMG-панель, определение отсутствия сети, гостевой вход и цепочка Blueprint не созданы. Chrome 1920×1080 и 3840×2160: открытие и закрытие предпросмотра проверены, Play и packaged build не проверены.
# Сообщение о потере связи в BrowserSession — 30.11.2026

В существующий `BrowserSession` (`fourFullscreen`) добавлено модальное окно;
новый Web Browser не нужен. Подготовленный контроллер проверяет `GET /api/complexes`,
показывает BrowserSession, передаёт состояние и восстанавливает его прежнюю
видимость. Синхронизация с другими графами видимости требует проверки; подробности в
[`IdelConnectivity/README.md`](../unreal-integration/IdelConnectivity/README.md).
Контроллер ещё не подключён в UMG и не проверен в Play.

30.11.2026: согласие на обработку персональных данных открывается поверх формы
регистрации в существующем BrowserSession (`session`/`fourFullscreen`), без
добавления браузера и без отдельного события. Содержимое временно хранится в
`src/data/consentDocument.js`, редактор админки и получение по API не подключены.
Предпросмотр `index.html?preview=consent`. Окно, закрытие и независимость
чекбокса проверены в Chrome; Unreal Play и packaged build не проверены.

## Выбор ЖК — BrowserSession, 30.11.2026

`ComplexSelection` отображается в существующем BrowserSession (`fourFullscreen`, также `session`), отдельный Web Browser не нужен. Предпросмотр: `index.html?preview=complexes` без `mode=unreal`. Для текущего запуска экран по умолчанию отключён: демонстрационные ЖК ещё не привязаны к серверу и сценам. Для локального эксперимента до запуска приложения можно установить `window.IdelConfig.complexSelectionEnabled=true`: после «Начать демонстрацию» откроется выбор. Для явного показа в BrowserSession: `window.IdelWidget.openComplexSelection();`; если браузер скрыт, его видимость должен выставить Unreal. `window.IdelWidget.setState({screen:'complexes'})` поддерживается `fourFullscreen`. При выборе отправляется `ui.complex.select`, но экран сам не закрывается и сервер не вызывается. Последующий переход и передача ID между браузерами/в API не подключены. Макетовые данные и изображения хранятся локально, каждому ЖК доступен один кадр; компонент поддерживает массив кадров. Chrome проверен, Blueprint, Unreal Play и packaged build не проверены.

Кнопка «Закрыть» в левом верхнем углу показывается, когда есть выбранный ЖК;
она возвращает предыдущий экран и отправляет `ui.complex.close`. Выбранная
карточка отображает «Выбран» и галочку. Выбор пока локальный и не подтверждён
backend/Unreal. Для демонстрационного просмотра состояния используйте
`?preview=complexes&selectedComplexId=demo-alpha-omega`; в `fourFullscreen`
demo ID также принимается через `IdelWidget.setState({selectedComplexId:...})`.
Действия Unreal по событиям пока не подключены.

30.11.2026: для движения в туре готовится отдельный нативный UMG-джойстик, без нового Web Browser. Исходники и ограничения — `../unreal-integration/IdelTourJoystick/README.md`; существующие панели, видимость в туре, расположение и работа через Unreal пока не проверены.

01.12.2026: исправлен размер галочки выбранного ЖК: глобальное правило button img больше не уменьшает SVG повторно; размер на логическом холсте 18×18. Chrome: complex-selection.test.cjs; Play в Unreal не проверялся.


## 02.12.2026: отдельная правая колонка fourRight (локальная реализация)

URL: `index.html?mode=unreal&panel=fourRight`. Область содержит выбранную квартиру и карточки добавлений в избранное и снимков; данные берутся из существующего состояния квартир и материалов. Кнопка «Закрыть» убирает только уведомление. Карточки идут вниз; при превышении ограниченной высоты область прокручивается. Первый полный снимок материалов используется как исходное состояние и не создаёт уведомлений; последующие изменения отображаются как уведомления.

Ширина до 227 логических единиц. `window.IdelPanel.setViewport({width, height, dpiScale})` задаёт масштаб и ограничение по размеру экрана; нижнюю границу над статусами хост может задать через `window.IdelPanel.setConstraints({maxHeight: ...})` в логических единицах. Панель отправляет `ui.panel.resize` с размером и `visible`; изменение размеров и позиции UMG выполняет Unreal. Разместить верхнюю границу на уровне погоды, нижнюю — выше блока «Забронировано / Продано»; координаты зависят от viewport и DPI.

Для наполнения нужны маршруты существующих `ui.apartments.state` к `window.IdelWidget.handleMessage(...)` этой панели и обратно к владельцу сессии, а также маршруты `data.request/data.response`. Источник и получателей конкретных сообщений требуется проверить в фактическом Blueprint; отдельная передача `session.ended` очищает материалы. Новые уведомления автоматически закрываются через 6 секунд; закрытие не удаляет материал.

Проверка после интеграции: выбрать квартиру, добавить в избранное и сделать снимок; убедиться, что карточки появляются в правильном порядке, растут вниз и прокручиваются до границы, затем закрыть уведомление и проверить уменьшение области и сохранность материала. Исходники и сборка подготовлены локально; подключение Blueprint, передача сообщений, Play и packaged build не проверены.

02.12.2026: уведомления в полной и правой панели используют общий `MaterialNotice`: изображение снимка и планировка квартиры поступают из данных, закрытие убирает только уведомление. Варианты квартиры, парковки, кладовой и снимка проверены локально в Chrome; подключение/отображение в Unreal не подтверждено. На макете показана зачёркнутая цена, но подтверждённого поля старой цены в текущих данных нет, поэтому она не отображается.

02.12.2026: в полной странице карточка квартиры и уведомления объединены в правую колонку, чтобы не перекрывать друг друга; новые уведомления добавляются вниз. Проверка Chrome на localhost: карточка, добавление в избранное и имитация снимка показаны одновременно в таком порядке. Избранное в проверке использовало тестовый ответ каталога. Unreal Play не проверен.


02.12.2026: локально для `fourRight` исправлены автоматическое закрытие через 6 секунд и тихая первоначальная загрузка полного состояния материалов, в том числе после `session.ended`. Пока первый полный набор с `favorites` и `screenshots` не получен (при наличии статуса — `ready`), уведомления не создаются; после него фиксируются новые элементы. Проверка Chrome: `right-notifications.test.cjs` PASS; передача первого состояния из Unreal, Blueprint и Play не подтверждены.

02.12.2026: подготовлен runtime-архив `../idel-widget-2026-12-02-right-panel-runtime.zip`, SHA-256 `0be1ccfb335287634b6559e9c503fe0b7fb73e5cb90524994b413e3da7a57238`. Состав: index.html, CSS, build/, assets/; все 193 файла в архиве сверены по SHA-256 с локальными файлами. Локальная сборка и `right-notifications.test.cjs`, `panels.test.cjs` прошли. Для предлагаемой загрузки нового BrowserRight через существующий BuildIdelPanelURL см. `../output/right-panel-unreal/01-load-browser-right.png`. Передача владельцем сессии полного начального `materials` и последующих изменений, маршрутизация data.request/data.response, ui.panel.resize, session.ended и UI-событий к фактическому Blueprint требуют сверки; Unreal Compile/Save, Play и packaged build не подтверждены.

02.12.2026, пользователь показал текущий Designer и граф WBP_IdelPreview: BrowserRight создан как прямой ребёнок CanvasPanel_66; Is Variable включён, Visibility=Collapsed, Anchors=(1,0), Position=(-60,438), Size=(315,619.619629), Alignment=(1,0.5), ZOrder=20. В EventGraph Sequence.Then 4 → Load URL с Target=BrowserRight, но Build Idel Panel URL.Panel ошибочно равен fourCenter. Предложено изменить на fourRight по `../output/right-panel-unreal/02-correct-url.png`; отдельно для неподвижного верха при изменении высоты предложено Alignment.Y=0 и Position.Y≈128.19 (текущий верх 438−619.619629/2). Supports Transparency и Initial URL на снимках не видны. Коррекции, Compile/Save, загрузка, маршрутизация и Play не подтверждены.

02.12.2026: пользователь сообщил BrowserRight Size X=227. Для ui.ready/ui.panel.resize предложена схема `../output/right-panel-unreal/03-ready-resize.png`: On Console Message(BrowserRight).Message → Read Method.Message и Right Chop.Source String (Count=5); Read Method.Then → Branch.Exec, Success → Condition, Branch.True → Switch on String.Exec, Method → Selection. ui.ready → Configure Browser Viewport(Browser=BrowserRight), ui.panel.resize → Handle Panel Resize(Json String=Right Chop.Return Value, B=BrowserRight); Target обеих функций self. Схема предложена, не подтверждена; обработка fourRight/Default и visibility внутри HandlePanelResize требует осмотра. URL= fourRight, прочие настройки, Compile/Save, передача материалов, Play и packaged build также требуют проверки.

02.12.2026, скриншот BrowserRight EventGraph: On Console Message → Read Method → Branch(Success) → Switch(ui.ready/ui.panel.resize); готовность вызывает Configure Browser Viewport(BrowserRight), resize — Handle Panel Resize(B=BrowserRight). Вход Replace.Source String подключён ошибочно к On Console Message.Source; для JSON нужен On Console Message.Message. Предложенная коррекция `../output/right-panel-unreal/04-fix-message.png`: Message также в Replace.Source String, From=IDEL:, To пусто, Return Value → Handle Panel Resize.Json String. Исправление и проверка ещё не подтверждены.

02.12.2026: пользователь сообщил, что исправил провод On Console Message(BrowserRight).Message → Replace.Source String, скомпилировал и сохранил. Исправленный граф независимо не осмотрен. Для следующего шага нужен скриншот Handle Panel Resize со Switch on String, case и Default; Play не проверен.

02.12.2026, скриншот пользователя 17:44 подтвердил исправление EventGraph: Message BrowserRight идёт в Read Method и Replace.Source String; Replace.Return Value → Handle Panel Resize.Json String, B=BrowserRight, ui.ready → Configure Browser Viewport(BrowserRight), ui.panel.resize → Handle Panel Resize. Compile зелёный, статус All Saved. Внутренности Handle Panel Resize и Play на снимке не показаны.

02.12.2026: предложено в существующей ветке BrowserSession `ui.apartments.state` дополнить отправку материалов в BrowserSaved вторым Execute Javascript на BrowserRight, используя тот же существующий Append и сохраняя исходную цепочку. Схема `../output/right-panel-unreal/05-session-materials.png`. Данные: On Console Message(BrowserSession).Message → Replace(From IDEL:, To пусто).Return Value → Append.B; Append.A=`window.IdelWidget.setState({materials:(`, Append.C=`).params.materials});`. Белый провод: Switch.ui.apartments.state → новый Sequence.Exec; Then 0 → прежний Execute Javascript(BrowserSaved), Then 1 → новый Execute Javascript(BrowserRight). Append.Return Value → Script Text обоих, новый Target=BrowserRight. В случае отличий от фактического графа сначала сверить участок. Нужны отдельные начальная синхронизация, видимость и маршруты; Compile/Save/Play не подтверждены.

02.12.2026, пользовательский скриншот показывает `ui.apartments.state` → Sequence → два Execute Javascript: BrowserSaved и BrowserRight получают один Append `window.IdelWidget.setState({materials:(<JSON>).params.materials});`. Replace удаляет IDEL:, источник Message за пределами кадра. Compile/Save и Play по этому снимку не подтверждены. Начальная синхронизация и управление видимостью BrowserRight остаются открытыми.

02.12.2026, скриншот пользователя показал session.started → Sequence.Then 0–3. Предложена временная инициализация по `../output/right-panel-unreal/06-initialize.png`: добавить Then 4 → Set Visibility(BrowserRight, Not Hit-Testable Self & All Children) → Execute Javascript(BrowserSession, `if(window.IdelSession&&IdelSession.getState())IdelWidget.publishApartmentState();`); после BrowserRight ui.ready → Configure Browser Viewport выполнить такой же вызов BrowserSession. Условие исключает намеренную публикацию до начала сессии. Показ без перехвата мыши временный: ручное закрытие недоступно; обновление видимости и сброс на session.ended необходимо подключить отдельно. Граф, порядок доставки, Compile/Save, Play и packaged build не подтверждены.

02.12.2026: пользователь сообщил о подключении обоих участков `06-initialize.png` и успешных Compile/Save; независимый осмотр и Play ещё не выполнены. Предложенный следующий шаг `../output/right-panel-unreal/07-session-ended.png`: Branch.True проверки session.ended → новый Sequence.Exec; Then 0 → прежняя цепочка Is Hidden Starter Widgets → Cleanup Session Screenshots; Then 1 → Execute Javascript(Target=BrowserRight, `window.IdelWidget.handleMessage({method:'session.ended',params:{}});`) → Set Visibility(Target=BrowserRight, Collapsed). Исходная False и продолжение прежней цепочки сохраняются. Передача JS и очистка до Collapsed, повторный вход и Play не проверены; окончательная интерактивная видимость ещё не подключена.

02.12.2026: пользователь сообщил о подключении очистки/Collapsed BrowserRight и Compile/Save; независимо граф и Play не осмотрены. Предложен `../output/right-panel-unreal/08-visibility.png`: в WBP_IdelPreview создать bRightSessionActive Boolean=false, установить true в session.started перед Set Visibility BrowserRight и false в session.ended перед JS очистки. После Handle Panel Resize в BrowserRight проверить активность, затем исходный On Console Message.Message через Contains (Substring точно `"visible":true`, Use Case=true, Search from End=false). При true → BrowserRight.Set Visibility(Visible), иначе → Not Hit-Testable (Self & All Children). Это использует текущий формат JSON.stringify; новые ветки, CEF, Play и package не проверены. Окончательная передача data.request/data.response и команд карточки остаётся открытой.

02.12.2026: пользователь сообщил, что подключил схему видимости с `"visible":true`; Compile/Save, фактические провода и Play отдельно не подтверждены. Предложена схема передачи `data.request` из BrowserRight в BrowserSession `../output/right-panel-unreal/09-data-request.png`: существующий Switch On String добавить case data.request → Execute Javascript(Target=BrowserSession); Script Text из Append A=`window.IdelWidget.handleMessage(`, B=Replace(Return Value от Message BrowserRight без IDEL:), C=`);`. Прежние ready/resize сохранить. Маршрут ответа data.response, команды и проверка Unreal открыты.

02.12.2026: предложена обратная пересылка data.response BrowserSession → BrowserRight по `../output/right-panel-unreal/10-data-response.png`: в существующей ветке data.response вставить Sequence, Then 0 → прежний маршрут, Then 1 → Execute Javascript(Target=BrowserRight), Script Text Append A=`window.IdelWidget.handleMessage(`, B=Right Chop(On Console Message BrowserSession.Message, Count=5), C=`);`. Не пересылать session.started или токен; существующих получателей не изменять. Схема 09 и обратный маршрут, Compile/Save и Play не подтверждены сообщением «что дальше?».

02.12.2026, скриншот 21:33:34 показал граф Set data: проверка data.response → Branch.True → Sequence; Then 0 сохраняет BrowserEnvironment → BrowserNavigation → BrowserSaved, Then 1 вызывает Execute Javascript(Target=BrowserRight). Script Text собирается из `window.IdelWidget.handleMessage(` + Replace входного Source String (префикс удаляется; значение From на узле `IDEL:`) + `);`. Источник входных Source String и Search In, Compile/Save и Play на снимке не видны. Передачу данных и выбор квартиры нужно проверять отдельно.

02.12.2026: запись BrowserEnvironment уже содержалась в реестре: четырехпанельный fourLeft отправлял ui.apartments.state в OpenApartmentList, при этом его materials исключались из копии сообщения во избежание перезаписи актуального избранного. Для выбранной квартиры в BrowserRight предложена отдельная безусловная по режиму списка ветка `../output/right-panel-unreal/11-left-selection.png`: On Console Message(BrowserEnvironment).Exec → Sequence; Then 0 → прежний обработчик, Then 1 → Branch(Contains Message `"method":"ui.apartments.state"`) → Execute Javascript(BrowserRight). Append A=`(function(m){if(m.params)delete m.params.materials;window.IdelWidget.handleMessage(m);})(`, B=Right Chop исходного Message, Count=5, C=`);`. В Chrome на фикстуре selectedId=1 был принят fourRight, ранее полученное избранное сохранено; Blueprint, Compile/Save и Play не подтверждены.

02.12.2026, скриншоты функции OpenApartmentList: первый Branch проверяет ui.apartments.state; его True ведёт ко второму Branch с AND (panel=fourLeft, mode=list, MainUiMode=Apartments), затем к существующему списку BrowserSaved. Предложенная схема по фактическому месту — `../output/right-panel-unreal/12-open-list-right.png`: вставить Sequence после первого Branch.True, Then 0 → прежний второй Branch, Then 1 → новый Branch, Condition от существующего Contains fourLeft, True → Execute Javascript(BrowserRight). Source String входа функции → Right Chop(5) → Append.B; A=`(function(m){if(m.params)delete m.params.materials;window.IdelWidget.handleMessage(m);})(`, C=`);`. Сохранить входы существующих Contains, провод в AND и весь путь BrowserSaved. Наружное подключение Source String не видно: перед применением проверить, что туда приходит полный Message с префиксом IDEL:. JS проверен на образце; изменения Blueprint и Play не подтверждены.

02.12.2026, скриншот OpenApartmentList 21:38: Sequence.Then 0 → новый Branch fourLeft → Execute Javascript(BrowserRight), Then 1 → прежняя ветка списка/BrowserSaved; порядок обратен предложенному, но обе цепи присутствуют. Новый Append.B получает существующий Replace.Return Value, который удаляет IDEL: во всей строке. Зелёный Compile и All Saved видны. Полный текст A/C и внешний источник Source String неразборчивы. Предложено подключить новый Append.B через Right Chop(вход Source String функции, Count=5), сохранив старый Replace для BrowserSaved, при условии что вход Source String — полный Message с IDEL:. Схема `../output/right-panel-unreal/13-source-prefix.png`. Проверка исправления, передачи состояния и Play открыта.

02.12.2026: пользователь решил оставить общий Replace вместо Right Chop в новой ветке OpenApartmentList → BrowserRight. При проверке учитывать, что Replace удаляет IDEL: во всей строке, а не только начальный префикс. Текущий Play и сохранность полного сообщения не подтверждены.
## 02.12.2026: гостевое избранное из fourCenter

03.12.2026: покадровая диагностика локального mock-сценария фильтра показала изменения содержимого загрузка/ошибка/готовность и измерения панели 765→812→695 до стабилизации. 120ms debounce отправил одно итоговое сообщение; ошибка в этой фикстуре не означает ошибку рабочего API. Протокол и ограничения — BLUEPRINT_REGISTRY.md; Unreal перерисовка и устранение дёргания не подтверждены.

03.12.2026: пользователь сообщил, что эксперимент с задержкой размеров не помог; версии установленного runtime и какие панели проверены отдельно не подтверждены. Не считать задержку исправлением и не считать откат выполненным.

03.12.2026: экспериментальный runtime для fourLeft/fourRight объединяет изменения ui.panel.resize в пределах 120 мс стабильности, не меняя расчёт размеров; подробные результаты и ограничения — BLUEPRINT_REGISTRY.md. Для испытания в Unreal требуется существующий путь HandlePanelResize → ApplyPanelResize → Set Size, целостная установка тестового архива и отдельная проверка Play открытия/закрытия фильтра и нескольких уведомлений, перехвата ввода и изменения размера окна. Версия idel-widget-2026-12-03-panel-resize-settle-test.zip, SHA-256 97fd9bbb5eb6483f6e544e02746d91438f37815234bf927fa306a424164e7d17. В Unreal не установлена и не проверена.

03.12.2026: локальная диагностика filter-resize-investigation.cjs: fourLeft с пустым mock каталога, программное открытие и закрытие фильтра и имитация изменения размеров viewport; scale 0.50185185, размеры погоды и font в DOM не меняются. При открытии отправлены height 765 и затем 695, при закрытии 314. В пользовательском Unreal логе другое второе значение (812), CEF рендер не воспроизведён. Протокол и ограничения — BLUEPRINT_REGISTRY.md.

03.12.2026: пользователь также показал растяжение BrowserEnvironment/fourLeft при раскрытии фильтров. Локальный panel-resize-scale.test.cjs проверяет неизменность DOM размеров и масштаба fourLeft/fourRight при изменении высоты viewport; PASS в Chrome. Проверка не моделирует текстуру Unreal Web Browser; исправление и проверка Play остаются открыты.

03.12.2026: пользователь сообщил о вертикальном растяжении текста в BrowserRight при добавлении нескольких уведомлений. На записи после входа по номеру видны две карточки и ui.panel.resize fourRight; источник растяжения и исправление в Unreal пока не подтверждены. Предыдущую гипотезу о guest следует проверять отдельно для реального типа сессии.

03.12.2026: пользователь подтвердил, что после исправления Target кнопки в Play снова работают. Уведомление при добавлении квартиры из списка по его сообщению по-прежнему не появляется; само сохранение и фактическая версия runtime ещё требуют проверки.

03.12.2026: на скриншоте пользователя оба Set Visibility в ветке resize BrowserRight имеют Target=self (родитель WBP_IdelPreview). Предлагаемое исправление: Get BrowserRight → Target каждого Set Visibility, сохранив существующие Exec и значения Visible / Not Hit-Testable (Self & All Children). Схема ../output/right-panel-unreal/14-fix-visibility-target.png; Compile/Save и проверка кнопок в Play после снимка не подтверждены.

Локально изменённый гостевой snapshot материалов от fourCenter, принятый fourFullscreen, сразу публикуется другим браузерам; неизменённое состояние повторно не публикуется. Проверка и статус Unreal зафиксированы в BLUEPRINT_REGISTRY.md; работа в Play после обновления не подтверждена.

## 03.12.2026 — расследование рывка: план фиксированной поверхности BrowserEnvironment

Статус: конкретный кандидат для безопасного подключения, НЕ установлен и НЕ проверен в Unreal. Источник факта: пользователь подтверждает отсутствие рывка при постоянном размере и временное растяжение при Set Size; debounce 120 мс не помог. Код `src/fourBrowsers.js` по-прежнему содержит экспериментальную задержку. Исследование не отменяет её и не меняет runtime/сборку. Причина рассогласования размера Slate и последнего кадра CEF — рабочая гипотеза, не доказанная трассировкой движка. Два запроса официальной документации завершились сетевой ошибкой; поведение clipping/hit testing выбранной версии UE необходимо проверить непосредственно.

![План подключения](../output/browser-clip-investigation/clip-environment-plan.png)

### Решение и границы

Разделить размер поверхности рендеринга и размер видимого/интерактивного прямоугольника. Дерево: `CanvasPanel_66 → ClipEnvironment (новая CanvasPanel) → BrowserEnvironment (существующий Web Browser)`. Фиксировать внутреннюю поверхность на максимальном размере для текущего viewport/DPI, менять внешний Canvas Slot по ui.panel.resize. Это устраняет изменение разрешения браузера при открытии контента; при изменении самого окна/DPI переразмеривание поверхности всё ещё требуется и отсутствие переходного кадра тогда не гарантируется.

Предпочесть CanvasPanel с фиксированным дочерним Canvas Slot: Border/SizeBox с Fill может продолжить передавать браузеру меняющийся размер. ScaleBox/Render Scale растягивают содержимое и здесь не решают задачу. RetainerBox добавляет буфер/задержку и сам не гарантирует синхронизацию кадра CEF. Постоянный большой Browser без внешнего ограничения сохраняет лишний захват ввода. Прозрачный HTML и CSS pointer-events не являются сквозным Slate hit test. Если нужна произвольная область ввода с отверстиями между карточками, одного прямоугольного clip недостаточно: понадобятся отдельные браузеры/виджеты либо собственный Slate hit testing. Если clipping конкретной версии не ограничивает Web Browser hit test, этот кандидат не принят: следующий вариант — C++/Slate-обёртка с явным ограничением входных координат и стабильным viewport браузера, после изучения исходников установленной версии UE.

### Размеры, DPI и инициализация

W,H — полный игровой viewport, D — Get Viewport Scale, не размер Browser. В текущем коде S=1 при W<900 и H>W, иначе min(W/1920,H/1080). M=16 в этом портретном режиме, иначе 40. Для fourLeft:

```
Mw = max(1, round(min(426, max(1, W/S - 2*M))))
Mh = max(1, round(min(H/S, max(1, H/S - 2*M - 188))))
BrowserSurfaceUMG = (ceil(Mw*S)/D, ceil(Mh*S)/D)
ClipSizeUMG = (params.umgWidth, params.umgHeight)
```

188 = резерв 180 + зазор 8 из setViewport. При 1920×1080,D=1 поверхность 426×812, а не 426×900. Начальные limits 900 в JS заменяются setViewport. Round повторяет setConstraints; ceil даёт место последнему пикселю. Не умножать ClipSizeUMG снова на S/D. Код layout.js ограничивает переданный scale диапазоном 0.1–4: для экстремальных viewport вне этого диапазона сначала согласовать вычисления host/runtime, не считать формулу проверенной. Все числа должны быть конечными и положительными; при минимизированном/нулевом viewport сохранить последнее допустимое состояние.

На Construct установить поверхность, когда viewport валиден; на ui.ready BrowserEnvironment снова вызвать существующий ConfigureBrowserViewport. Он выполняет:

```javascript
if(window.IdelPanel){window.IdelPanel.setViewport({width:W,height:H,dpiScale:D});}
```

W/H/D здесь обозначают подставленные числа, не JS-переменные страницы. Сохранить фактическую сборку Append из ConfigureBrowserViewport (числа с точкой). При смене полного viewport/DPI сначала обновить поверхность, затем ConfigureBrowserViewport; получать размер clip от следующего ui.panel.resize. Не вычислять поверхность из очередного размера контента. Не посылать конфигурацию каждый неизменившийся Tick. При ui.ready повторить отправку даже если Tick уже записал PanelLastViewport/PanelLastDpi. До первого валидного resize оставить Browser в существующем скрытом состоянии; не вводить автоматический показ из ApplyPanelResize. Если приходит устаревший resize больше новой поверхности, ограничить clip поверхностью и ждать нового замера; для строгого порядка при быстрых сменах окна потребуется версия viewport в протоколе, сейчас её нет.

### Графы, позиции и видимость

Схема выше показывает изменение ApplyPanelResize после существующей проверки IsValid(Browser) и Visible&&Width>0&&Height>0. Ветка Browser==BrowserEnvironment получает слот ClipEnvironment; остальные браузеры сохраняют текущий путь. Проверить валидность слота контейнера до Set Size; ошибка должна диагностироваться, а не возвращать resize внутренней поверхности. HandlePanelResize сохраняет umgWidth, umgHeight, visible и AND всех трёх Success: не ставить постоянные размеры в общий Default. Ветка fourFullscreen и другие маршруты сохраняются. Поле `ungHeight` ошибочно.

ClipEnvironment: Is Variable=true; прямой ребёнок CanvasPanel_66; anchors/alignment=(0,0), Position=(60,40), ZOrder=10 по последнему осмотру реестра, Auto Size=false. Clipping=`Clip to Bounds - Always`, Visibility=`Not Hit-Testable (Self Only)` — дети доступны. BrowserEnvironment: anchors/alignment=(0,0), Position=(0,0), Auto Size=false, Render Transform scale=(1,1), фиксированная Size по формуле; исходная Visibility=Collapsed и все URL/обработчики/ссылки сохраняются. Нельзя использовать Not Hit-Testable(Self & All Children) на контейнере при интерактивной панели. Проверить отсутствие ScaleBox и дополнительных масштабов у предков. При оборачивании Unreal ранее сбрасывал внутренний размер в 100×30: явно задать его заново.

Перед переносом через Find References проверить ВСЕ реальные обращения к BrowserEnvironment, SlotAsCanvasSlot, Set Position/Size/Offsets/Anchors/Alignment/AutoSize, bindings, анимации и сохранённые CanvasSlot references. Внешние позиции и ZOrder должны адресовать ClipEnvironment, внутренний Browser остаётся в (0,0). После переупаковки пересоздать кеши слотов: прежний слот может быть невалиден либо ссылаться на старое размещение. Внешний Set Size разрешён только обработчику контента; внутренний — только инициализации/смене viewport. Список активных call sites по локальным текстам доказать невозможно: .uproject и исходники UE в рабочем дереве не найдены.

UpdateIdelLayout по последнему сообщению пользователя нигде не используется. Не включать его ради контейнера и не объявлять неподключённый Widget его внутреннего SlotAsCanvasSlot причиной текущего рывка. Если позже функцию будут возвращать, отдельно разделить операции внешнего позиционирования и внутренней поверхности; не подключать её одновременно с новой схемой до аудита. Действующий UpdateBrowserViewportIfChanged/ConfigureBrowserViewport сохранить.

Существующие session.started/session.ended, скрытие интерфейса «глазом», режимы и visibility BrowserEnvironment сохраняют приоритет. ApplyPanelResize не должен показывать скрытую панель. При BrowserEnvironment=Collapsed внешний контейнер Self Only без других интерактивных детей не должен ловить мышь; это отдельный критерий Play. Если текущая логика оставляет Browser Visible при params.visible=false, для этого состояния нужно явно отключать его hit testing с учётом сессии/режима, а не прятать WBP_IdelPreview или обходить текущие режимы. Контейнер сам не решает устаревшую политику видимости.

### Безопасная проверка в Unreal и откат

До мутаций определить источник ранее наблюдавшегося `1 Unsaved`. Не выполнять Save All/Discard вслепую. Зафиксировать исходный граф и настройки, сохранить предназначенные изменения точечно и сделать отдельную резервную копию текущего .uasset вне Content. Только после этого испытать левую обёртку; правую пока не трогать. Если безопасную исходную точку получить нельзя — оставить этот план без редактирования UE. В текущем расследовании Unreal не открывался и данные редактора не менялись.

Compile/Save целевого ассета, затем свежий Play: погода → фильтры → этажи → закрыть этажи → закрыть фильтры, повторить быстро. Наблюдать отдельно размеры внешнего/внутреннего слота и записать видео текста погоды: внутренний размер одинаков во всех переходах, внешний совпадает с umgWidth/umgHeight. Widget Reflector: камера должна получать НОВОЕ нажатие непосредственно за правой/нижней границей clip и на месте закрытых этажей; внутри работают кнопки, колесо, drag ползунков. Drag, начатый внутри, может сохранять mouse capture за границей — не смешивать это с ошибочным новым попаданием. Проверить гостевой/менеджерский вход, выход/повторный вход, «глаз», описание/селектор видов, смену окна, DPI и fullscreen; не повторять старый опасный Maximize Preview без учёта зарегистрированного D3D12 падения. Проверить фактическое CEF innerWidth/innerHeight и экранную геометрию, а не выводить их только из D. После Play нужен отдельный packaged build.

При провале восстановить родителя BrowserEnvironment, прежние slot-настройки и все перенесённые Targets/кеши из сохранённой исходной точки; восстановить прежнюю ветку ApplyPanelResize. Не отключать Set Size глобально для остальных браузеров. Откат и повторную проверку записать отдельно.

Перенос вправо только после приёмки слева: ClipRight с исходными anchors/alignment=(1,0), Position=(-60,128), ZOrder=20 из последнего реестра (перед переносом сверить); внутренний BrowserRight anchors/alignment=(0,0), Position=(0,0). Ширина поверхности в формуле 227 вместо 426, Mh по той же viewport-формуле. Правая граница внешнего слота фиксируется Alignment X=1; внутренний браузер остаётся слева внутри него, не добавлять второй правый offset. Сохранить bRightSessionActive и существующие visibility/data relay; проверить несколько уведомлений, исчезновение последнего и выбор квартиры. Правый перенос в этом расследовании не выполнен.

### Фактические проверки этого расследования

03.12.2026: `node output/browser-clip-investigation/check-fixed-surface.cjs` из корня — PASS, exit 0. На текущей локальной браузерной сборке с пустым mock API проверены 1920×1080/D=1, 1280×720/D=1.25, 3840×2160/D=2, 3440×1440/D=1.5, 800×1200/D=1. В каждом случае пять состояний home/apartments/home/apartments/home: неизменные viewport браузера, scale и DOM-размеры погоды, корректное umgHeight=height*S/D и вхождение контента в поверхность. В Full HD поверхность 426×812, контент меняется 297×314 ↔ 297×695. Это программное открытие фильтров на пустом каталоге: этажи, CEF, Slate clipping/hit testing, drag и Play не моделируются. [Полный протокол](../output/browser-clip-investigation/results.json), [воспроизводимый тест](../output/browser-clip-investigation/check-fixed-surface.cjs).

Схема отрисована программно и осмотрена; концы четырёх нарисованных связей сверены: Equal.ReturnValue→Branch.Condition; Branch.True→SetSize.Exec; Slot.ReturnValue→SetSize.Target; MakeVector2D.ReturnValue→SetSize.InSize. Именованные внешние входы и False указаны явно. Это план изменения, не экспорт настоящего графа. Исходники Vue, build и архивы не менялись; повторная сборка и общий набор npm-тестов для документационного изменения не запускались. Существующие незакоммиченные правки сохранены.
# 03.12.2026 — эксперимент с собственной геометрией боковых панелей

Для `fourLeft` и `fourRight` корневые `body`, `#app` и `#presentation` имеют размер по содержимому; область HTML скрывает выходящий за неё контент. `ui.panel.resize` по-прежнему измеряет видимые внутренние элементы, учитывает scale/DPI и передаёт динамический размер в Unreal. После изменений DOM измерение планируется через Vue `nextTick` и `requestAnimationFrame`; существующая стабилизация 120 мс сохранена. Другие профили не переводились на эту геометрию.

Локально: сборка, session, panels, `filter-resize-investigation.cjs`, `panel-resize-scale.test.cjs` и `right-resize-settle.test.cjs` прошли в Chrome. Это проверка DOM, а не отрисовки CEF/Slate. Новая сборка в Unreal, Play и packaged build не проверены; устранение растяжения в Unreal не подтверждено.

Тестовый runtime: `idel-widget-2026-12-03-intrinsic-panel-test.zip`, SHA-256 `a5f457beba380e4a1be3a66b3c12c311083e1be297e78b16f279a6ff35f99845`. После сборки проверены целостность ZIP и совпадение всех 193 файлов с локальным runtime. Остановить Play, сохранить прежний `Content/idel-widget`, распаковать содержимое архива в эту папку с заменой файлов. В Play открыть и закрыть фильтр, затем добавить несколько уведомлений; сравнить растяжение и проверить ввод. `Set Size` должен оставаться подключённым с динамическими значениями. Установка и Play не подтверждены.

Пользователь сообщил об установке этого архива и сохранении визуального увеличения при изменении размера в Unreal. Локальный стенд `preview-environment-resize.html` загружает реальный fourLeft в iframe и применяет к рамке pixelWidth/pixelHeight из ui.panel.resize. В Chrome при открытии и закрытии фильтра погода имела 293.5 × 186 px, сообщения Vue — 297 × 314 → 297 × 765 → 297 × 314; эффект Unreal этот тест не воспроизводит. Это сравнение, не исправление и не проверка CEF/Slate.

После этого по просьбе пользователя значения `max-content` у корневых блоков боковых панелей заменены на `fit-content`: простое удаление вернуло бы им размер 100% окна. Локально прошли сборка, npm test, panels.test.cjs, panel-resize-scale.test.cjs и filter-resize-investigation.cjs. В Unreal новая версия не установлена и не проверена; ранее выпущенный архив её не содержит.

Затем по просьбе пользователя корневое переопределение `fit-content` удалено. Снова действуют общие размеры viewport: `#presentation` занимает 100% высоты, тело получает размеры из layout.css. Локально сборка, npm test, panels.test.cjs и filter-resize-investigation.cjs прошли; panel-resize-scale.test.cjs не прошёл проверку неизменности размера корня fourLeft при изменении окна. Unreal не проверен, новый архив не создан.

После следующего уточнения правила размера исключены для `body`, `#app` и `#presentation` панелей fourLeft/fourRight; другие экраны продолжают использовать прежнюю геометрию. Боковые корни используют inline-block без объявлений width/height, ограничения самих компонентов сохранены. Сборка, npm test, panels.test.cjs, panel-resize-scale.test.cjs, filter-resize-investigation.cjs и right-resize-settle.test.cjs прошли. Проверки Unreal и нового архива нет.

Текущий тестовый архив: `idel-widget-2026-12-03-panel-no-root-size-test.zip`, SHA-256 `3804e031db3dd8e433a82ddce050487d972bfe909ded6dc2aa7bb7d2126e8d6c`. Сборка повторена, ZIP проверен, все 193 файла сверены с локальными. Остановить Play, сохранить резервную копию `Content/idel-widget`, распаковать содержимое архива туда с заменой файлов. Проверить открытие и закрытие фильтра и уведомлений при динамическом Set Size; ввод и отображение. Установка и Play этой версии не подтверждены.

## 03.12.2026 — подтверждённое подключение ClipEnvironment

Пользователь сообщил, что после создания Canvas Panel с clipping панель работает хорошо и растяжение исчезло. Это результат по сообщению пользователя; агент отдельно Play не проверял. Проверка разных viewport/DPI и packaged build отдельно не подтверждена. Версия runtime, использованная в этом запуске, неизвестна. Прежний раздел с формулами — исследование, а не инструкция к текущему подключению; по решению пользователя дополнительный расчёт поверхности не требуется.

В `WBP_IdelPreview` иерархия `CanvasPanel_66 → ClipEnvironment (Canvas Panel) → BrowserEnvironment (Web Browser)`. Для `ClipEnvironment`: Is Variable=true, Anchors/Alignment=(0,0), Position=(60,40), исходный Size=(426,900), Size To Content=false, ZOrder=10, Visibility=Not Hit-Testable (Self Only), Clipping=Clip To Bounds - Always (Advanced). Для `BrowserEnvironment`: Position=(0,0), Size=(426,900), Alignment=(0,0), Size To Content=false, исходная Visibility=Collapsed; исходные URL, события и управление видимостью сохраняются. Редактор после оборачивания сбрасывает размер дочернего браузера, поэтому его задают явно.

В `ApplyPanelResize(Browser: Web Browser, Width, Height, Visible)` белая цепочка: Is Valid(Browser) → Branch с условием `Visible && Width>0 && Height>0` → True → Branch с условием `Browser == BrowserEnvironment`. Его True → Is Valid(Input Object=Slot as Canvas Slot(ClipEnvironment)) → Is Valid → Set Size(Target=тот же Canvas Slot, In Size=Make Vector 2D(Width, Height)). Его False → отдельный Set Size(Target=Slot as Canvas Slot(Browser), In Size=тот же Make Vector 2D). Выходы Is Not Valid не подключены. `HandlePanelResize` передаёт `umgWidth`, `umgHeight`, `visible`; ConfigureBrowserViewport сохраняет передачу размеров viewport и DPI в `window.IdelPanel.setViewport(...)`.

Проверка: открыть и закрыть фильтры, наблюдать текст погоды и содержимое панели. Ожидается изменение границы панели без растяжения; пользователь 03.12.2026 сообщил, что работает отлично. Compile графа ранее был зелёный; сохранение после изменений отдельно не подтверждено.

## 03.12.2026 — подключение clipright для BrowserRight

Агент настроил `CanvasPanel_66 → clipright (Canvas Panel) → BrowserRight (Web Browser)`. Контейнер: Is Variable=true, Anchors/Alignment=(1,0), Position=(-60,128), исходный Size=(227,619.619629), Size To Content=false, ZOrder=20, Visibility=Not Hit-Testable (Self Only), Clipping=Clip To Bounds - Always (Advanced). Внутренний BrowserRight: Anchors/Alignment=(0,0), Position=(0,0), Size=(227,619.619629), Size To Content=false, исходная Visibility=Collapsed; URL, события и управление видимостью сохраняются.

В `ApplyPanelResize` после Branch сравнения Browser с BrowserEnvironment его False ведёт в Branch сравнения Browser с BrowserRight. True → Set Size(Target=Slot as Canvas Slot(clipright), In Size=существующий Make Vector 2D(Width,Height)); False → прежний Set Size(Target=Slot as Canvas Slot(Browser), In Size=тот же Make Vector 2D). Проверка слота clipright через Is Valid не добавлена. Левый маршрут сохранён. Размер внутренней поверхности фиксированный, расчёт по viewport/DPI не добавлялся.

Compile зелёный, целевой виджет сохранён. Проверить в Play: добавить и убрать несколько уведомлений, убедиться, что карточки не растягиваются, кнопки и прокрутка внутри работают, а новые нажатия вне видимой области проходят к сцене; также проверить выбор квартиры, скрытие панели и повторный вход. Результат Play и packaged build пока неизвестен. Высота поверхности ограничена текущим значением; поведение при большем содержимом и иных viewport не подтверждено.

03.12.2026: пользователь подтвердил проверку в Unreal Play: правая панель работает нормально, карточки больше не растягиваются. Проверка границ ввода, изменения viewport/DPI и packaged build отдельно не подтверждена.

## Home через YesConnector — 03.12.2026

В `WBP_IdelPreview.EventGraph`: `On Home Requested (WBP_Toolbar)` → `Begin Hidden Transition` → `Enable Home Button` → `Request Go Home` (`Target` — выход `Yes Connector Subsystem`, `Instant=false`) → `Close Navigation Panel` → `Close Saved Panel` → `Execute Javascript` на `Browser Environment` → `Reset Apartments Button`. Все перечисленные функции виджета используют `Target=self`. JavaScript: `window.IdelWidget.setState({view: "home", hidden: false});`.

На снимке пользователя все белые провода были подключены, выход подсистемы оставался свободным; затем пользователь получил указание соединить выход подсистемы с `Request Go Home.Target` и сообщил «работает». Это пользовательское подтверждение; точные условия проверки, Compile/Save, подписка камеры и packaged build отдельно не подтверждены. Проверка при воспроизведении: в Play отвести камеру от домашнего ракурса, нажать Home; ожидается плавный возврат и закрытие панелей.

## Погода YesConnector — 04.12.2026

Панель окружения (`environment` / `fourLeft`, также полный интерфейс) показывает три равные кнопки сезона и три кнопки погоды. В зимнем режиме третья кнопка показывает снег вместо дождя. Визуальный источник — Figma `105:13132`, `1187:83394`; управление временем не изменено. Данные и события погоды описаны в [EVENTS.md](EVENTS.md#погода-по-figma-и-yesconnector--04122026). Реальный источник `window.ue.yes` — Yes Web Browser с мостом, работа которого в текущем Unreal ещё не подтверждена; при отсутствии моста погода и сезон только выводятся в консоль, без запасного маршрута. Blueprint подписки на `On Weather Changed` и `On Season Changed` также не подтверждён. Проверка: переключить сезоны, нажать ясную погоду, облачность, дождь и зимой снег; в Yes Web Browser ожидать соответствующий JSON, в Play — смену сцены после подключения подписчиков. Packaged build не проверен.

## Сброс погоды при смене сезона — 04.12.2026

Пользователь подтвердил подключение через YesWidget и сообщил: после зимнего снега при переходе на лето UI выбирает солнце, а сцена остаётся дождливой. Исправление в Vue: `setSeason` отправляет сезон, затем вызывает `setWeather('clear')` при несовместимых сочетаниях `rain → winter` или `snow → summer/autumn`. Архив `../idel-widget-2026-12-04-season-weather-fix-full.zip`, SHA-256 `1f052a9181e38ebd2cbb65f62ff16009181da2c2dd2527985f52bad18c841e20`; сборка и тесты сессии/панелей прошли. Тест использует заглушку коннектора. Проверка исправления в Unreal Play и packaged build не выполнена: выбрать зиму, снег, затем лето — должен подсветиться и примениться clear; проверить также дождь → зима.

## Единый маршрут погоды и сезона — 04.12.2026

По уточнению пользователя резервный маршрут `scene.setWeather` / `scene.setSeason` из виджета удалён: обе команды идут только в `window.ue.yes.command`; при отсутствии моста выводятся в консоль без передачи сцене. Это не затрагивает время: `scene.setTime` пока идёт через `IDEL:`. Старые Blueprint-узлы не удалены и их использование другими источниками не проверено. Архив `../idel-widget-2026-12-04-yesconnector-weather-only-full.zip`; проверка в Play после установки и packaged build остаётся открытой.

## Время через YesConnector — 04.12.2026

Текущие Vue-исходники и `build/app.js` отправляют для ползунка `{cmd:'time',hour:minutes/60}` через `window.ue.yes.command` при каждом `input`; формат `scene.setTime` больше не отправляется. Для 18:30 передаётся `18.5`. Требуется Yes Web Browser и обработчик сцены, подписанный на `On Time Changed`; конкретный Blueprint, подписка, сохранение и работа в Play не подтверждены. Проверка: загрузить новую сборку, двигая ползунок проверить непрерывное изменение времени и соответствие отображаемым часам; проверить отсутствие ошибок и повторить в packaged build. Архив после этого изменения не собирался по просьбе пользователя.

## Время YesConnector: результат проверки — 04.12.2026

Пользователь запустил виджет в Unreal и предоставил Output Log: `LogYesConnector: UI command: {"cmd":"time","hour":12.5}` и другие значения при перемещении ползунка. Это подтверждает получение команд коннектором в указанном прогоне. По сообщению пользователя освещение при этом не меняется. Наличие и выполнение подписки `On Time Changed`, состояние `SkyRef` и дальнейший вызов `Set Time Of Day` не проверены; причину отсутствия изменения света ещё нужно установить. Packaged build не проверен.

## 05.12.2026 — справочник ЖК, локальный этап

При `window.IdelConfig.complexSelectionEnabled=true` BrowserSession (`fourFullscreen` или `session`) и полный виджет показывают существующий экран выбора по `GET /api/complexes`; демонстрационный `?preview=complexes` сохранён отдельно. У записей используются числовые ID Bitrix, название, `logo`, `images` или `previewImage`; показаны состояния загрузки, пустого списка и повторной попытки. Выбор отправляет `ui.complex.select` и сохраняет ID в `IdelWidget.getState()`. `npm run build`, `node complex-directory.test.cjs` (один, два, пустой, ошибка/повтор), `node complex-selection.test.cjs`, `node session-cache.test.mjs`, `npm test` и `node panels.test.cjs` прошли в Chrome с фикстурой API. Этап ограничен экраном: приём события в Unreal, автоматический выбор единственного ЖК, передача ID другим браузерам и фильтрация последующих запросов ещё не подключены. Включать режим в рабочем Unreal до завершения этих этапов нельзя. На сервере Иделя `/api/complexes` ранее вернул пустой список, реальный список двух ЖК и Play не проверены.

## 05.12.2026 — локальная проверка двух ЖК

Адрес для локального просмотра: `http://127.0.0.1:5175/` (полный виджет, без Unreal). `/api/complexes` загружается при открытии страницы; после «Начать демонстрацию» при одном ЖК он выбирается автоматически, при нескольких показывается выбор карточки, затем открывается форма сессии. Выбранный строковый ID сохраняется в `IdelWidget.getState().selectedComplexId`, отправляется событием `ui.complex.select`, добавляется к запросам презентации. Компонент презентации пересоздаётся при выборе, чтобы прежние данные не оставались на экране. При отсутствии или ошибке списка показывается состояние и при ошибке кнопка повтора. Это только локальный режим; другие Browser и Unreal не синхронизируются. Chrome 05.12.2026 с реальным API подтвердил запрос до нажатия кнопки и показ двух карточек; сценарий с одним ЖК проверен на фикстуре.

Реальный Chrome и API Иделя 05.12.2026: список показал ID 1947 и 1948; запрос глав после выбора 1947 вернул HTTP 200 и 6 глав, после выбора 1948 — HTTP 404 `complex_content_not_found` (нет связанной ветки презентации). Прямой серверный запрос квартир с каждым из ID вернул одинаковые 79 квартир: фильтрация по ЖК ещё не настроена. Поэтому в локальном режиме запросы каталога и секций намеренно отклоняются с сообщением о неподключённой связи; они не должны показывать один каталог для другого ЖК. Галерея, смена ЖК внутри активной сессии и Play не проверены. `npm run build`, `complex-local.test.cjs`, `complex-directory.test.cjs`, `complex-selection.test.cjs`, `session-cache.test.mjs`, `npm test` и `panels.test.cjs` прошли с фикстурами, отдельно проведена проверка реального API в Chrome.


### Название и логотипы выбранного ЖК — 06.12.2026

В панели окружения над погодой первая карточка показывает название и `logo` выбранного комплекса, вторая — его `developerLogo` из `GET /api/complexes`. Пустые файлы не заменяются логотипом другого ЖК. В локальном полном интерфейсе данные берутся из выбранного комплекса. Для отдельного браузера окружения Unreal должен передать выбранный ID, например `window.IdelWidget.setState({selectedComplexId:'1947'});`; панель запросит справочник. Это интерфейс передачи, а не подтверждение готовой Blueprint-связи: передача между браузерами и Play не проверены. Изображения необходимо заполнить в инфоблоке 15; API с полем `developerLogo` нужно установить на соответствующий сервер.

Проверка 06.12.2026: обе сборки и `complex-local.test.cjs` прошли в Chrome с фиктивными данными двух ЖК; отдельная панель проверена с `data=standalone`. В обычном режиме отдельных браузеров загрузка справочника зависит также от настроенного обмена `data.request/data.response` с BrowserSession; этот обмен вместе с передачей ID в Unreal не проверялся. `npm test` и `node panels.test.cjs` прошли для Иделя. Реальные изображения и отображение в Play не проверены.

06.12.2026: стартовый экран поддерживает `developerLogo` из справочника ЖК, когда у всех загруженных комплексов один и тот же логотип; иначе сохраняется прежняя заставка. Реальный логотип проверен в Chrome только для локальной Омеги; Unreal Play не проверен.

06.12.2026: для логотипа застройщика на заставке восстановлена светлая карточка с отступами; старый встроенный логотип Иделя остаётся запасным вариантом. Локальная проверка настоящего SVG выполнена на Омеге, Unreal Play не проверен.

06.12.2026: размеры логотипа застройщика в карточке окружения приведены к макету Figma: область изображения 114 × 20 px, положение слева с отступом 20 px, карточка высотой 56 px при базовом размере 1920 × 1080; изображение сохраняет пропорции. Проверено в Chrome на тестовом ответе API; реальные данные Иделя и Unreal Play не проверены.

07.12.2026: собран архив `idel-widget-2026-12-07-full.zip`, API `https://idel.yes-project.ru/api`. Проверены сборка, целостность архива и браузерные тесты; Unreal Play и packaged build не проверены.

## 08.12.2026 — команды фасада YesConnector

BrowserEnvironment (`fourLeft`) должен быть Yes Web Browser с `window.ue.yes.command`. При входе Vue отправляет `home {instant:false}`, затем при входе и смене режима — `pickActive {on:true}` → `pick {view:"facade"|"top"}`. При этом квартирные фильтры возвращаются к исходным значениям, после чего загружаются и публикуются исходные результаты и счётчики. При выборе секции в режиме «Фасад» UI отправляет `sectionView {pointId}`; `pointId` напрямую берётся из `facadeViewpointId` секции. В режиме «Этажи» отдельный перелёт `sectionView` не отправляется: после загрузки объектов UI отправляет `floor {corpus,section,floor}` для первого доступного этажа, затем повторяет `floor` при выборе другого этажа. Номера корпуса и секции разбираются из `_K<номер>_S<номер>` в backend `facadeViewpointId`; Bitrix ID секции для этого не используется. В Bitrix `UF_FACADE_CAMERA` должен содержать полный ID точки секции с таким числовым суффиксом; Vue передаёт `pointId` в `sectionView` как есть. В фасадном режиме для этажного селектора старое событие `scene.apartments.floor` не используется; другие владельцы квартир сохраняют legacy-событие. `sectionCounts` остаётся отдельной командой с числовыми `corpus`, `section` и `count`. Тихое восстановление состояния соседнего браузера не сбрасывает фильтры. Промежуточная карточка «Выберите секцию…» удалена; выбор и подсветку секции выполняет коннектор. Приём команд и фактическое поведение коннектора в Unreal пока не проверены. Архив `idel-widget-2026-12-08-facade-yesconnector-full.zip` собран до этих изменений; перенос и пересборка архива не выполнялись.

06.12.2026: после обновления API и загрузки SVG пользователем на Омеге реальный `GET https://aa.yes-project.ru/api/complexes` вернул оба логотипа ЖК 1947. Проверка локального `http://localhost:5175/` в Chrome после гостевого входа: название ЖК отображается, оба изображения загружаются. Unreal Play не проверен.

06.12.2026: стартовый экран использует `developerLogo` из справочника ЖК, когда у всех загруженных комплексов указан один и тот же логотип; иначе оставляет прежнюю заставку. Локальная Омега `http://localhost:5175/`: до начала демонстрации в Chrome загрузился SVG STRUCTURA GROUP из реального API. При включённом выборе ЖК панель сессии также предварительно загружает справочник. Unreal Play и несколько разных застройщиков в рабочем API не проверены.

06.12.2026: у заставки восстановлена светлая полупрозрачная карточка прежнего размера; логотип застройщика из API помещён внутрь с сохранением пропорций. Локально на Омеге проверено в Chrome: карточка видима, SVG загружен и расположен внутри. Unreal Play не проверен.

07.12.2026: собран архив `omega-widget-2026-12-07-full.zip`, API `https://aa.yes-project.ru/api`. Проверены сборка, целостность архива и браузерные тесты; Unreal Play и packaged build не проверены.

07.12.2026: для Омеги подготовлен runtime-архив `omega-widget-2026-12-07-full-with-docs.zip` с семью файлами документации. Сборка и браузерные тесты прошли; в Unreal Play не проверено.

07.12.2026: пользователь сообщил об отсутствующих иконках погоды/закрытия и неоформленной клавиатуре в Unreal (фотографии). Архив `omega-widget-2026-12-07-full-with-docs.zip` проверен локально: файл `build/idel-widget.css`, `assets/saved-close.svg`, `assets/weather-figma-*.svg` и `assets/session/` присутствуют; при открытии распакованного архива через file:// в Chrome стиль клавиш и иконки погоды загружены без ошибок локальных файлов. Файлы Windows-проекта, URL фактических Web Browser и CEF не проверены; причина в Unreal не установлена.

07.12.2026: исследование регрессии по фото пользователя. Коммит `2a9efe2` перенёс стили клавиатуры и поля в стили Vue-компонентов, попадающие в `build/idel-widget.css`, и заменил изображение крестика на `assets/saved-close.svg`; иконки погоды `assets/weather-figma-*.svg` добавлены позже. Локально из архива Omega через file:// в Chrome искусственное блокирование указанного CSS, SVG крестика и SVG погоды воспроизвело маленькие системные кнопки клавиатуры, рамку поля и отсутствие изображений: клавиши 23×21 px вместо 48×48 px. Все эти файлы содержатся в архиве. Это воспроизведение симптомов, не доказательство отсутствия файлов на Windows или причины в Unreal CEF; фактический URL и файлы на Windows не проверены.

07.12.2026: подготовлен архив `omega-widget-2026-12-07-current-full-with-docs.zip` для Омеги. Сборка, npm test, panels.test.cjs и complex-local.test.cjs прошли локально. Unreal Play и packaged build для этой сборки не проверены.


## Омега: выбранный ЖК и логотипы в Unreal — 07.12.2026

08.12.2026: по просьбе пользователя временно отключена подстановка `residentialComplex` в API; BrowserSession загружает данные без ожидания выбора. Экран выбора и логотипы ЖК сохранены. Сборка и локальная браузерная проверка не подтверждают работу в Unreal. См. DATA_CACHE.md.

Обновление 07.12.2026: BrowserSession добавляет выбранный ID к запросам каталога, фильтров, секций и презентации из панелей, а также разделяет прогрев каталога по ЖК. Проверка двух ЖК выполнена в Chrome на фикстуре; обновлённый виджет в Unreal и фактическая серверная фильтрация двух ЖК пока не проверены. См. `DATA_CACHE.md`.

В `index.html` Омеги включён `complexSelectionEnabled`; адрес API задаётся при сборке в `.env`. BrowserSession загружает `GET /api/complexes`: один ЖК выбирается автоматически после «Начать демонстрацию», при нескольких показывается выбор. После выбора форма сессии открывается; значение `selectedComplexId` хранится у владельца сессии. Пустое состояние панели окружения не подменяется логотипом Иделя.

BrowserEnvironment (а также fourLeft) запрашивает у BrowserSession служебное состояние `widget/selected-complex` через существующие `data.request/data.response`, затем запрашивает справочник `complexes` через тот же мост и выводит имя, `logo` и `developerLogo` выбранной записи. Состояние запрашивается повторно для обновления при смене ЖК. В Blueprint требуется действующий двусторонний маршрут именно для BrowserEnvironment: On Console Message BrowserEnvironment, `data.request` → Execute Javascript BrowserSession с `window.IdelData.handleRequest((` + Message без префикса `IDEL:` + `).params);`; On Console Message BrowserSession, `data.response` → Execute Javascript BrowserEnvironment с `window.IdelData.receive((` + Message без `IDEL:` + `).params);`. Оба направления описаны в DATA_CACHE.md. Не удалять существующие маршруты остальных событий. Без этого моста отдельная панель не получит выбранный ЖК.

Проверка: `complex-unreal.test.cjs` имитирует два браузера и оба направления моста; прошли выбор и смена ЖК, проверены оба адреса логотипов. Сборка, `npm test`, `panels.test.cjs`, `complex-local.test.cjs` также прошли. Реальный API Омеги вернул один активный ЖК с двумя логотипами. Blueprint Омеги, Play и packaged build данной версии не проверены. Переключение сцены и фильтрация каталога разных ЖК этим изменением не подтверждены.

07.12.2026: `omega-widget-2026-12-07-welcome-logo.zip`: стартовый экран Омеги получает логотип застройщика из справочника API; запасной логотип Иделя при загрузке и ошибке не подставляется. Запрос BrowserSession не ожидает последовательную загрузку других ресурсов. Проверены сборка, браузерные тесты, задержанный ответ и загрузка реального изображения из API Омеги в Chrome с file://; Unreal Play и packaged build не проверены. Если список пуст, застройщиков несколько с разными логотипами или API недоступен, карточка остаётся пустой.


07.12.2026: по просьбе пользователя отменены изменения последней итерации с ожиданием выбора ЖК и принудительной подстановкой residentialComplex через кэш. Исходники и build возвращены к состоянию архива omega-widget-2026-12-07-welcome-logo.zip; index.html, build/app.js и build/idel-widget.css совпадают с архивом побайтно. Архив omega-widget-2026-12-07-complex-requests.zip отменён для дальнейшего использования. Unreal-проект и Play при откате не проверялись. Сборка, npm test, panels.test.cjs, complex-local.test.cjs и complex-unreal.test.cjs прошли.
## Омега: ID выбранного ЖК в панелях — 07.12.2026

Сборка `omega-widget-2026-12-07-panel-complex-id.zip` передаёт выбранный ID в запросах презентации и разделяет кэш по ЖК. Для обмена между окнами необходим мост `data.request/data.response`; схема и ограничения описаны в DATA_CACHE.md. Браузерная имитация двух окон прошла; Play и packaged build не проверены. Серверная фильтрация каталога для нескольких ЖК не подтверждена.

07.12.2026: Омега — пользователь сообщил об успешной сборке проекта после копирования IdelUploadScreenshot.h/.cpp в Source. Доступность узла Upload Screenshot PNG в WBP_IdelPreview, связь с существующими Blueprint, отправка из Play и packaged build не проверены; шаги подключения подтверждаются отдельно.

08.12.2026 — Омега: ползунок BrowserEnvironment отправляет `scene.setTime` (`minutes`, `hours`) через On Console Message; обработчик Unreal должен быть подключён к соответствующему событию. Погода и сезоны остаются на YesConnector. Браузерные тесты прошли; Blueprint Омеги и Play не проверены.


## 08.12.2026 — Омега: категории локации и маркеры

Локальная версия `fourNavigation`: при входе в LOC список выбранных категорий пуст; сообщение `scene.setInfrastructure` содержит пустые `categories` и `cameraCoordinates`. При выборе категорий передаются их ID и объединённые через `|` ID точек из API. В BrowserSession публикуются `IDEL_POINT_LABEL` с названием и, при наличии, цветом и иконками категории. Выбранные кнопки имеют цвет категории, невыбранные — белые. Это поведение фронтенда; состояние маркеров и подписи устанавливаются в Unreal.

Требуемое поведение Unreal: в LOC скрыть невыбранные точки, показывать точку и её подпись при выборе категории, сохраняя цвет категории из `iconBg`; при снятии выбора снова скрывать точку. `WBP_IdelPreview.HandleInfrastructureCommand` и `WBP_PointMarker` следует сверить с текущими ассетами: исторический обработчик вызывал `Set Selected`, а выбранный цвет мог перекрывать цвет категории. Не считать перенос архива реализацией этой логики. Состояние реальных Blueprint, Compile/Save, Play и packaged build для этого требования не подтверждены. После подключения проверить вход в LOC, включение и выключение нескольких категорий, цвет, подписи и смену раздела.

08.12.2026, со слов пользователя, после правок `WBP_PointMarker.ApplyGroupByName` и `SetLocationCategoryActive` точки по категориям работают в Play; на скриншоте подписи имеют жёлтый фон. Схема проводки и подтверждённые снимки зафиксированы в [BLUEPRINT_REGISTRY.md](../BLUEPRINT_REGISTRY.md). Причина, подлежащая проверке: обе ветки `HandleInfrastructureCommand` вызывают `SetSelected(true)`, а `UpdateVisual` окрашивает LabelBox по `IsSelected`. Предложено установить false в обоих вызовах: [схема](../output/info-marker-graph/omega-label-no-selection-20261208.png). Эта правка и повторный Play ещё не подтверждены; packaged build не проверен.

## 09.12.2026 — общие исходники двух проектов

Профиль по умолчанию — «Идель»; в каждом отдельном Browser «Омеги» в URL необходимо добавить `project=omega`, сохранив его существующие `mode` и `panel`. Профиль выбирает сервер Омеги и прежнюю конфигурацию фасада. Это реализация в общей рабочей копии; перенос этих URL, работа выбора ЖК, моста данных, фасада и всех панелей в Unreal Play не подтверждены.

## 09.12.2026 — выбор вида холлов временно скрыт

В общем интерфейсе и BrowserEnvironment (`fourLeft`) селектор «Вид» 1/2/3 для холлов временно закомментирован в `PresentationPanel.vue`. Выбор объекта и его описание остаются. Для возврата селектора снять комментарий вокруг `VerticalSelector` и восстановить условие контейнера для холла без описания. Play и packaged build после изменения не проверялись.

## 09.12.2026 — общие активность и галерея

Общие исходники отправляют `ui.activity` из каждого Browser; Unreal должен сбрасывать свой таймер по каждому источнику и сценическому вводу. В галерее выбранный ID ЖК вызывает загрузку API; без выбранного ID остаются демонстрационные изображения. Для Омеги параметр `residentialComplex` передаётся только для галереи, при сохранении `scopeRequestsByComplex=false` для остальных запросов. Проверить передачу ID, активность и галерею в обоих проектах в Play; packaged build не проверен.
## Галерея и параллельная загрузка — 09.12.2026

После начала сессии BrowserSession/fourFullscreen либо полный виджет запускает запрос галереи выбранного ЖК в общем кэше параллельно с независимыми запросами. Открытие GalleryPanel использует готовый ответ либо ожидает уже выполняющийся запрос; при ошибке доступна повторная попытка. Для отдельных браузеров требуется действующий relay `data.request/data.response`; до передачи выбранного ID загрузка не начинается. Кэшируются данные и URL, файлы картинок заранее не скачиваются. Play и packaged build не проверены.

## Индикатор загрузки галереи — 09.12.2026

Панель показывает спиннер списка квартир при загрузке ответа галереи. Каждая миниатюра и изображение в просмотре показывает такой же индикатор до завершения загрузки файла; при ошибке вместо него отображается сообщение. Миниатюры сетки сохраняют `loading="lazy"`. Проверка в Chrome с задержанными ответами и ошибкой файла; Unreal Play и packaged build не проверены.

## Кнопка закрытия просмотра галереи — 09.12.2026

Кнопка «Закрыть» в полноэкранном просмотре размещена слева, имеет белый фон без рамки, высоту 48 px, скругление 8 px и иконку X из макета Figma (узел 141:6382, масштаб виджета 1:2). Закрытие и событие `ui.gallery.viewer.close` не менялись. Проверка Unreal Play не проводилась.

## Идель: галерея из API по умолчанию — 09.12.2026

В профиле Иделя `index.html` задаёт `galleryApi=true` и `galleryComplexId=1947`; `selectedComplexId` при наличии заменяет значение по умолчанию. Причина: в отдельных браузерах Unreal ID ЖК не появляется автоматически, и прежняя сборка показывала локальные картинки. Фоновая загрузка при начале сессии использует тот же ID. Chrome в файловом режиме с `data=standalone` без передачи ID получил 25 изображений реального API. При обычном многобраузерном запуске необходим работающий relay `data.request/data.response`; его состояние в Unreal и Play данной сборки не подтверждены.

## 09.12.2026 — начальное время из сцены

Текущий `BrowserEnvironment` (`fourLeft`) поддерживает `window.IdelWidget.setState({minutes:N})`, где N — целые минуты 0–1439; локальный Chrome подтвердил для 1110 значение 18:30 без отправки обратного `scene.setTime`. Для Unreal нужно получить фактическое текущее время активной сцены, пересчитать в минуты и передать после `ui.ready` браузера, учитывая порядок инициализации источника; при повторной загрузке Browser также синхронизировать заново. Исторически `WBP_IdelPreview` имел SkyRef/Ultra_Dynamic_Sky и сам назначал Time Of Day=1200 в Construct; актуальную проводку и единицы требуется сверить, чтобы не перезаписать сцену и правильно преобразовать минуты. Подключение Blueprint и Play не выполнены.

## 09.12.2026 — клиентские снимки в правой панели

Пользователь подтвердил: в `WBP_IdelPreview.FinishScreenshotCapture` малый Append.A содержал `file;///`; после замены на `file:///` изображение появилось. Это сообщение пользователя, режим входа, конкретная панель и Compile/Save отдельно не уточнены. В цепи Captured Screenshot Path подаётся в Append.B, Return Value — в D большого Append Script Text для BrowserSession; затем исполняется запрос загрузки. Установка тестового архива клиентских снимков, запрет нативного Shot гостю и проверка всех сценариев Play ещё не подтверждены.

Снимок пользователя 22:53:36 показывает PATH, начинающийся `/api/file;///...` и содержащий путь локального PNG в Saved/Screenshots/WindowsEditor. Вероятная ошибка — точка с запятой после file; в `FinishScreenshotCapture` малый Append.A нужно сверить и при наличии `file;///` заменить на `file:///` (двоеточие), схема `../output/screenshot-upload/20261209-prefix-fix.png`. Доступ CEF к file URL после исправления не подтверждён. Дополнительный `right-guest-relay.test.cjs` PASS; `client-materials.test.cjs` снова завершился timeout на ожидании `.saved-card` с `101` (30 секунд), как и ранее; причина не установлена.

Пользователь уточнил: гостю скриншоты создавать и показывать не нужно; клиенту снимок показывать в BrowserSaved и BrowserRight. При предыдущей диагностике в гостевом уведомлении `PATH` указывал на `/api/...` с локальным путём; отдельный точный путь не расшифрован. Со слов пользователя изображение в BrowserSaved отображается, в BrowserRight — нет; сессионный режим этого наблюдения не уточнён. Локально добавлены запрет beginCapture без клиентского токена и отображение уведомления BrowserRight после serverId, с обновлением URL существующего уведомления при изменении снимка. Нативный OnScreenshotRequested обязан не отправлять Shot при beginCapture=false; текущую проводку и Script Text требуется сверить, визуальное скрытие камеры у гостя пока не реализовано. Исключение старых гостевых снимков из всех браузеров отдельно не подтверждено.

Сборка `../idel-widget-2026-12-09-client-screenshot-full.zip`: 197 файлов, тот же перечень что `../idel-widget-2026-12-09-idle-activity-full.zip`, отличается только build/app.js; CSS сборки совпадает с текущей локальной. SHA-256 `bd1436e826aed2cbfe0bd8210548836b5ebc8b46032a61958daf718a72815eab`. npm run build, npm test, panels.test.cjs, screenshot-session-policy.test.cjs, right-notifications.test.cjs — PASS. Архив включает другие текущие локальные правки в app.js; установка в Unreal, реальные клиентские загрузка и показ, запрет Shot и PNG для гостя, packaged build не проверены.


10.12.2026: BrowserSession показывает HTML/text согласие из `privacyPolicy` выбранного ЖК; BrowserSaved передаёт `telegramQr`/`maxQr` в диалоги отправки. Источник — `GET /api/complexes`, потребителям нужен существующий data relay и `selectedComplexId`; профиль Иделя использует настроенный `galleryComplexId` при отсутствии выбора. При отсутствии данных показывается сообщение. На фикстуре Chrome проверены текст, очистка HTML и оба QR в отдельной панели. Серверное API с полями и Unreal Play пока не проверены.

### 11.12.2026 — политика и QR в сборке Иделя

Архив `../output/idel-widget-2026-12-11-policy-qr.zip`, SHA-256 `4ce0c7bad4c6c102943b3f9ca4edbaead54efa43b75a0817741d29ad540b1a8b`. BrowserSession (`fourFullscreen`) получает `/api/complexes` и показывает `privacyPolicy` ЖК 1947 в окне согласия; BrowserSaved (`fourCenter`) получает `telegramQr`, `maxQr` через существующие `data.request`/`data.response` и показывает их в диалоге отправки. При включённом выборе ЖК должен передаваться актуальный `selectedComplexId`; профиль Иделя без выбора использует `galleryComplexId=1947` из `index.html`. Текст HTML очищается от активного содержимого. Отсутствие данных показывает сообщение, статичные коды не подставляются.

В Chrome file:// подтверждены реальный GET и отображение документа в BrowserSession с mock-сессией, а также загрузка и декодирование обоих QR в отдельном BrowserSaved при программной имитации relay между двумя страницами. Unreal Blueprint, текущая установленная версия, Play и packaged build не проверены: Windows App сообщила разрыв соединения. Для проверки после установки архива: включить существующий relay BrowserSaved→BrowserSession (`data.request`) и BrowserSession→BrowserSaved (`data.response`), запустить Play, открыть документ на регистрации; после входа открыть сохранённое и диалоги Telegram и МАКС. Ожидается текст из ЖК 1947 и QR обоих сервисов. Фактический результат и версию установленного архива записать после проверки.


## 13.12.2026 — этажи через YesConnector

Подготовлен полный runtime-архив `../idel-widget-2026-12-13-yesconnector-floors-full.zip` (203 файла; SHA-256 `d298747240fe97dab5435d4b55624839409aefaae530fc62abeebd78b5733d21`) и sidecar `.sha256`. Он содержит актуальные исходники, build и документацию, включая переход по `floor {corpus,section,floor}`; README упаковщика проверил ZIP. Прошли `npm run build`, `npm test`, `node panels.test.cjs` и `node facade-yesconnector.test.mjs`. `node apartment-panels.test.cjs` не прошёл: таймаут на устаревшем `.apt-floor-sections`. Локальная страница на `127.0.0.1:5175` отвечает HTTP 200. Архив в Unreal не установлен; Blueprint/Yes Constructor, Play и packaged build не проверены.

14.12.2026 — При входе через «Выбор квартир» fourLeft (Yes Web Browser) вызывает window.ue.yes.command: {"cmd":"home","instant":false} один раз перед pickActive и pick facade. Повторное открытие активного подбора и Фасад ↔ Этажи не отправляют home. Проверить в Play плавный возврат при входе и отсутствие сброса камеры командой home при смене режима. Поддержка instant в JSON и Play не подтверждены. Build, npm test, panels.test.cjs и facade-yesconnector.test.mjs прошли.

## 14.12.2026 — Идель, 3D-тур через YesConnector 0.3.9

Архив idel-widget-tour-20261214.zip запускает Идель без project. В общей копии index.html?project=idel&mode=unreal&panel=fourRight. Нужен Yes Web Browser в окне кнопки (fourRight — карточка, fourCenter — список и сохранённое, fourFullscreen — подробности, поиск, вид из окна). Геометрия прежняя.
При tourYesConnector=true кнопка отправляет window.ue.yes.command(JSON.stringify({cmd:'flat',flatId:item.sceneObjectKey.trim(),view:'tour'})). Без ключа или моста прежний путь scene.apartment.tour {id,sceneObjectKey}. Для отдельного сохранённого в таком случае переслать ui.saved.openApartment {id,action:'tour'} в window.IdelWidget.handleMessage окна fourFullscreen для загрузки квартиры по id. Омега по умолчанию использует прежний путь.
В Play проверить View Words → tour, точку квартиры, On Flat View, flatView с нужным ключом и фактический вход. viewState mode=tour зависит от уведомления сцены. tourExit рассылает OnTourExit, возврат камеры требует обработчика. Видимость UMG и выход не менялись. Chrome на фикстуре подтвердил карточку, сохранённое, приём пересылки и старый путь без моста в карточке. Build, npm test, panels.test.cjs и facade-yesconnector.test.mjs прошли. Play и packaged build не проверены.

14.12.2026 — output/idel-widget-tour-console.zip. Идель без mode=unreal: нажать «3D-тур» у квартиры с sceneObjectKey, в консоли yes → объект {cmd:"flat",flatId:sceneObjectKey,view:"tour"}. В mode=unreal без моста сохранён старый маршрут. Build, npm test, panels.test.cjs и Chrome с фикстурами fourRight, fourCenter и пересылки fourFullscreen прошли. Play не проверен.
# Идель · 14.12.2026 · гостевой вход перед отправкой

1. На idel.yes-project.ru API уже обновлён. Повторная загрузка PHP и изменение инфоблоков не нужны. PDF использует всю карточку клиента.
2. Остановить Play. Сохранить прежнюю папку виджета вне Content. Распаковать idel-widget-guest-2026-12-14.zip в действующую папку виджета. Для проекта из PANELS.md это D:/UE_PROJECTS/IDEL/Content/idel-widget/. index.html, session.css, build и assets должны лежать прямо в ней. Сохранить действующие URL панелей. Перезапустить редактор.
3. Войти гостем, добавить квартиру, сделать снимок, дождаться подтверждения загрузки. Открыть «Сохранённое», нажать Telegram. Закрыть форму входа и убедиться, что подборка сохранилась. Повторить с MAX либо email.
4. Для проверки взять тестовую карточку с двумя другими квартирами и действующим менеджером. Ввести телефон. Новый клиент проходит регистрацию с ФИО, менеджером и согласием. После входа ожидаются три квартиры, старые и новые снимки и окно выбранного канала. Проверить карточку и общий PDF. При сбое переноса повторить с тем же клиентом. Если у существующей карточки отсутствует действующий менеджер, текущий API вернёт invalid_manager.
5. Если окно не открылось, проверить передачу ui.apartments.state с params.shareLogin из fourCenter или saved во владельца fourFullscreen или session и видимость BrowserSession поверх сохранённых. При отсутствии снимка проверить, что Unreal использует session.started.params.screenshotUploadUrl и sessionToken для гостя и обновляет их после входа. Не публиковать токены и полные логи.
6. В браузере проверены формы и перенос на имитации API. В Play, packaged build и на реальной карточке перенос не проверен. MAX и Telegram открывают QR, отправка email по-прежнему отключена.

## 14.12.2026 · guest-input · уточнение по Play
В предыдущем ZIP пользователь подтвердил гостевые снимки и открытие окна, сообщил о неработающем вводе и избранном. Для idel-widget-guest-input-2026-12-14.zip URL прежние. BrowserSaved/fourCenter отправляет shareLogin, форма SessionForm находится в BrowserSession/fourFullscreen. Передача полного пакета в window.IdelWidget.handleMessage уже нужна для открытия. В WBP_IdelPreview использовать существующий Switch on String метода BrowserSession, схема output/guest-input/browser-session.png в корне проекта. При ui.share.login.open отключить hit testing BrowserSaved, включить и показать BrowserSession, назначить ему клавиатурный фокус. При ui.share.login.close скрыть BrowserSession и вернуть Visible для BrowserSaved. Проверка — добавить квартиру из списка, открыть Telegram, нажать 9 и крестик, повторить с MAX. Проверено в Chrome с имитацией API и пересылки пакетов, изменения UMG и Play не подтверждены.

Уточнение 14.12.2026, 23:29. Предыдущую схему browser-session.png не применять. При отключении новых веток переключение BrowserSaved у пользователя восстановилось. Пока оставить их отключёнными, порядок диагностики в BLUEPRINT_REGISTRY.md. Установка нового JS для этой проверки не требуется.

## 15.12.2026 · Закрытие fourCenter
Сборка output/idel-widget-center-close-2026-12-15.zip. Поверх guest-input от 14.12 заменить build/app.js и перезапустить оба Web Browser. Существующие панели BrowserSaved (fourCenter) и BrowserEnvironment (fourLeft), размеры и URL без изменений.
WBP_IdelPreview → On Console Message (BrowserSaved) → Timer Active Panel → HandleCloseSavedPanel. Схема output/blueprint-audit/close-list-v2.png заменяет close.png. В Inputs Search In (String) подключить оба Contains. Первый ищет "method":"ui.panel.close", False → Else → Go Tour Id. True → второй Branch по Contains "view":"apartments". Оба Use Case и Search from End выключены. Второй False → Close Event(self), True → Execute Javascript (Target BrowserEnvironment, Script Text ниже) → Set Visibility (BrowserSaved, Collapsed) → Set Center Ui Mode (None). Список обходит Close Event, Main Ui Mode остаётся Apartments. Без Sequence.
```js
window.IdelApartments.returnToFacade()
```
Возврат требует активного раздела квартир в fourLeft и использует closeList со штатным сбросом фильтров. Для повторного открытия вызвать setState с view apartments и apartments.mode list до handleMessage, как в OpenApartmentList.
Проверить в Play оба порядка список ↔ сохранённое и галерею. Список закрывается с возвратом к фасаду, прочие основные окна закрываются без смены режима. В Chrome проверены сообщения, отдельно вызов API fourLeft и задержанные ответы. Play и сборка Unreal не проверены.

По снимку 08:12:53 CloseEnvironmentContent задаёт view home и вызывает Reset Apartments Button. Поэтому закрытие списка обходит эту функцию. Схема close-list-v2.png также вложена в архив center-close-v2.

15.12.2026 · center-close-v3. Список fourCenter отменяет запросы при закрытии и переходе к saved/gallery/home. После закрытия из home не публикуется устаревший mode list. Подключение Blueprint v2 сохраняется. Тест в Play — гость → список → крестик → сердце → крестик → список, проверить оба порядка и вращение камеры после каждого закрытия. Пока проверен только Chrome.

## 15.12.2026 · center-v4 · предложение для WBP_IdelPreview
Сначала заменить build/app.js и перезапустить все экземпляры виджета. Прежняя схема работает без обработки новых событий. Не ставить ожидание готовности со старым JS. В Chrome проверен fourCenter, реальный Play v4 не проверен.
Схемы ready-v4.png и gallery-v4.png в ZIP. BeginCenter (новая функция, вход Mode типа Name) устанавливает Center Ui Mode, отключает hit test и обнуляет opacity BrowserSaved. При смене режима в начале функции снять Set Active(false) у WBP Toolbar → Button Favorites и Button Gallery. Далее активировать соответствующую кнопку в вызывающей ветке. Не вызывать CloseGalleryPanel при переключении в другое окно, она отправляет home.
В On Console Message(BrowserSaved) сохранить существующий маршрут Timer Active Panel → обработчик закрытия → Go Tour Id → Read Method → Switch on String. От свободного Default сравнить Method с Append из префикса ui.center.ready. и Center Ui Mode (Name → String). Регистры должны совпадать. Только True восстанавливает opacity 1 и Visible. Удалить немедленный показ в трёх открывающих ветках. При отсутствии события посмотреть Method и режим, не оставлять пустой BrowserSaved Visible.
- Gallery Request по gallery-v4.png. До JS задать Main Ui Mode Gallery, BeginCenter(Gallery), активировать Button Gallery. Target BrowserSaved, Script Text window.IdelWidget.setState({view:"gallery",hidden:false});
- OpenSavedWithMaterials только при Main Ui Mode Saved, перед Execute Javascript вызвать BeginCenter(Saved), сохранить Append A window.IdelApartments.setMaterials( B Materials Json C );window.IdelWidget.setState({view:"saved",hidden:false}); и Set Active(true) для Favorites.
- OpenApartmentList только в ветке fourLeft/list при Main Ui Mode Apartments, перед Execute Javascript на BrowserSaved вызвать BeginCenter(ApartmentList). Оставить существующий Append и передачу пакета fourLeft. Удалить повторные Set Center Ui Mode после JS.
- CloseSavedPanel и CloseGalleryPanel после Collapsed сбрасывают Center Ui Mode в None. Ветка списка остаётся по close-list-v2.png. В Play проверить все шесть переходов без крестика и с ним, активность кнопок и вращение камеры после закрытия. Сигнал означает наличие элемента с геометрией в DOM, не подтверждает кадр CEF. Запоздалые сигналы другого режима отсекаются, два открытия одного режима по ID не различаются.

# BrowserSaved v5 · WBP_IdelPreview · 15.12.2026

Предложение для Play. Установить build/app.js v5 на все панели, перезапустить Play после подключения. Сохранить резервную копию графов перед заменой. Другие Blueprint не меняются. URL и размеры сохранить. Проверить panel=fourCenter у BrowserSaved и panel=fourLeft у BrowserEnvironment. BrowserSaved изначально Collapsed, Enabled=true, CenterUiMode и MainUiMode типа Name, исходно None. Номера относятся к узлам внутри листа.

## Порядок сборки

1. Лист 04. Создать две функции переключения MainUiMode. На входе в галерею получаем Gallery / Gallery, в сохранённое Saved / Saved, в список Apartments / ApartmentList. При закрытии списка сохраняется Apartments / None. После Gallery или Saved получаем None / None. Навигация без окна — Navigation / None.
2. Лист 01. Создать SyncCenterButtons, затем заменить тело BeginCenter. Белый Then узла 5 → Sync Main From Center (self) с листа 04. Никаких дополнительных Set Main Ui Mode после BeginCenter. Пока идёт переключение, BrowserSaved прозрачен и не перехватывает мышь.
3. Лист 03. Сначала создать CloseCenter(Return Facade: Boolean), затем подключить обработчики. Вывести старый HandleCloseSavedPanel из белой цепочки. Timer Active Panel → Go Tour Id → Read Method → существующий Switch on String. Сохранить Message на прежних розовых входах. Добавить ui.panel.close и подключить Default по схеме. Не менять data.request, ui.ready, открытие фото, детали, избранное, удаление скриншотов и передачу материалов. У строкового Append A точная строка ui.center.ready. с точкой на конце, B — CenterUiMode через To String (Name). Имена чувствительны к регистру. Только совпадение даёт opacity 1 и Visible. Это подтверждает геометрию элемента в DOM, не завершение кадра CEF.
4. Лист 02. Подключить три входа. На листе 03 узел 24 — это тот же Switch BrowserEnvironment, что узел 1 листа 02. Добавить два case. Оставить обработку BrowserRight в OpenApartmentList. Отключить старую цепочку открытия BrowserSaved от ui.apartments.state, включая Execute Javascript с Promise.resolve, Set Center Ui Mode, opacity и Visible. Обновления фильтров передавать через JS 7 только когда CenterUiMode == ApartmentList, без BeginCenter. Сохранить основной маршрут BrowserEnvironment → OpenApartmentList → Timer Active Panel → Read Method → Switch.
5. Gallery Request и Favorites Requested после Force Interface Visible заменить ветками 2 и 3 листа 02. Отсоединить прежние AND, PrepareSavedOpen, ручное переключение кнопок и прямой показ. В BrowserSession оставить разбор IDEL_MATERIALS: и передать JSON без префикса в OpenSavedWithMaterials. Внутри заменить проверку на CenterUiMode == Saved. Запоздалые материалы другого экрана не должны открывать Saved. Убрать старые Set Visibility/Opacity после JS. При переходе на главную или в навигацию закрыть центр через CloseCenter(false) до установки нового MainUiMode. Другие вызовы CloseEvent не удалять. Не подключать его к крестику BrowserSaved.
6. Компилировать после сборки всех листов. Сначала проверить в Play, затем сохранить. При откате вернуть старый JS и прежние графы одновременно. Со старым JS новые события не придут.

## Script Text

JS 1 · BrowserSaved, Append. A
```js
window.IdelWidget.handleMessage(
```
B — выход Replace из Message BrowserEnvironment, удалить префикс IDEL: без добавления кавычек. Только case ui.center.list. C
```js
);
```

JS 2 · BrowserSaved
```js
window.IdelWidget.setState({view:"gallery",hidden:false});
```

JS 3 · BrowserSession
```js
(function(){
  var api = window.IdelApartments;
  if (!api || typeof api.getMaterials !== "function") {
    console.error("IDEL_MATERIALS_ERROR: API not ready");
    return;
  }
  console.log("IDEL_MATERIALS:" + JSON.stringify(api.getMaterials()));
})();
```

JS 4 · BrowserSaved, Append. A
```js
window.IdelWidget.setState({view:"saved",hidden:false,materials:
```
B — вход Materials Json (String), без IDEL_MATERIALS: и без внешних кавычек. C
```js
});
```

JS 5 · BrowserEnvironment, только закрытие списка крестиком
```js
window.IdelApartments.returnToFacade();
```

JS 6 · BrowserSaved, после Collapsed
```js
window.IdelWidget.setState({view:"home",hidden:false});
```

JS 7 · BrowserSaved, обновление фильтров списка. Использовать прежнее условие fourLeft/list внутри OpenApartmentList и добавить CenterUiMode == ApartmentList. Append A
```js
(function(m){delete m.params.materials;window.IdelWidget.handleMessage(m);})(
```
B — JSON сообщения ui.apartments.state от fourLeft без IDEL:. C
```js
);
```

## Проверка

Галерея → выбор квартир → Списком → крестик. Ожидается ui.center.list из BrowserEnvironment, ui.center.ready.ApartmentList из BrowserSaved, затем ui.panel.close. Должны остаться фасад и управление сценой. Проверить Saved → Gallery → список → Saved → список → Gallery → Saved и повторное нажатие активной кнопки. Проверить вложенный просмотр фото отдельно. Если не открылось, остановиться на Switch BrowserSaved и смотреть Method и CenterUiMode. Если нет IDEL_MATERIALS: проверить JS 3. При отсутствии ready автоматического показа нет, повторное нажатие Gallery или Favorites снимает ожидание. Одноимённые события разных открытий не различаются по ID. Проверено в Chrome с фикстурами, без живой авторизации, UE Play и packaged build не проверены.

## 15.12.2026 · Повторное открытие списка в предыдущей схеме Unreal

Пользователь подтвердил работу после замены Collapsed на Not Hit-Testable (Self & All Children) в существующем Set Visibility для BrowserSaved при закрытии списка. Эта запись относится к графу без BeginCenter. При открытии сохранена цепочка Set Render Opacity (Target BrowserSaved, 1.0) → Set Visibility (Target BrowserSaved, Visible). Проверка в Play со слов пользователя — список → закрыть → список снова отображается. Итоговое скрытие содержимого при закрытии и packaged build отдельно не проверены.

### Закрытие «Сохранённого» в графе без BeginCenter

В WBP_IdelPreview.CloseSavedPanel белая цепочка со снимка 12:52:23 идёт от входа функции в Set Visibility (Target BrowserSaved, Not Hit-Testable (Self & All Children)), затем в Set CenterUiMode (Name = None) и Set Active (Target WBP Toolbar → Button Favorites, Active=false). Перед правкой здесь был Collapsed и отсутствовал сброс CenterUiMode. В Play пользователь подтвердил, что после закрытия «Сохранённого» через крестик «Выбор квартир → Списком» снова показывает список. Источник — сообщение и снимки пользователя от 15.12.2026. Сохранение ассета и packaged build не подтверждены.

### Закрытие списка при переключении в BrowserEnvironment

Предложение для WBP_IdelPreview без BeginCenter. Схема output/blueprint-audit/close-list-on-mode.png. Добавить CloseApartmentListIfOpen без входов. Если CenterUiMode == ApartmentList, вызвать рабочий CloseSavedPanel (self) со снимка 12:52:23, затем Execute Javascript (Target BrowserSaved) со строкой `window.IdelWidget.setState({view:"home",hidden:false});`. False свободен. MainUiMode и BrowserEnvironment сохраняются.

В существующем Switch on String BrowserEnvironment добавить case scene.apartments.mode, если его ещё нет. Для mode facade или floors вызвать CloseApartmentListIfOpen. На обоих Contains Search In получает сырой Message от On Console Message(BrowserEnvironment). Substring строго "mode":"facade" и "mode":"floors", Use Case и Search from End выключены. Если case уже используется, сохранить прежние узлы и выполнить новую цепочку дополнительной веткой Sequence. В ui.apartments.search.open поставить CloseApartmentListIfOpen перед прежним открытием BrowserSession. Проверить каждый из трёх переходов в Play из открытого списка, затем снова «Списком». Фасад, этажи и поиск должны открываться как прежде, центральный список должен исчезнуть. В UE не проверено. JS сборки менять не требуется.

### Общая подготовка при переключении с тулбара

Предложение для WBP_IdelPreview без BeginCenter. Схема output/blueprint-audit/toolbar-switch.png. Вставить вызов PrepareToolbarSwitch на ветках открытия трёх существующих событий, после ForceInterfaceVisible и проверки повторного клика, до установки нового MainUiMode. Передать Keep Apartments=false для Favorites и Gallery, true для Apartments. Внутри использовать CloseSavedPanel со снимка 12:52:23, BrowserSaved Set Render Opacity 0, Button Gallery Set Active(false), затем при MainUiMode == Apartments и !Keep Apartments вызвать CloseEnvironmentContent. Существующие непосредственные дубли вызовов в PrepareSavedOpen можно убрать после сверки, сохранив закрытие навигации и остальные узлы. Не вызывать старый CloseGalleryPanel в переходе, где он ещё устанавливает Collapsed.

Для Gallery оставить Execute Javascript с view gallery (BrowserSaved), присвоить MainUiMode и CenterUiMode значение Gallery и восстановить BrowserSaved opacity 1 и Visible в цепочке открытия, включить Button Gallery. Сохранить путь Favorites → BrowserSession IDEL_MATERIALS: → OpenSavedWithMaterials и прежнее восстановление видимости. BrowserEnvironment через CloseEnvironmentContent получает view home и Reset Apartments Button. При входе в Apartments прежняя цепочка открывает фасад, при закрытии списка из левого меню действует отдельный CloseApartmentListIfOpen.

Проверка в Play: квартиры со списком → сердце, галерея → сердце и сердце → галерея. При уходе из квартир закрываются список и фильтры, при смене Gallery и Saved гаснет предыдущая кнопка, повторный клик закрывает текущее окно. Compile, Play и packaged не проверены.

### ApplyToolbarState (предложение для графа без BeginCenter)

В WBP_IdelPreview создать ApplyToolbarState (Target self, входы Next Main и Next Center типа Name). Вызывать из существующих веток Toolbar и BrowserEnvironment до записи нового режима. По схеме output/blueprint-audit/toolbar-state.png сначала сравниваются текущее и новое состояния, закрывается прежний центр при смене CenterUiMode и сбрасывается фильтр при уходе из MainUiMode Apartments. CloseEnvironmentContent сохраняет общий BrowserEnvironment для погоды. Затем функция устанавливает обе переменные и выставляет галерею, сердце и выбор квартир по трём сравнениям на схеме.

Ветки открытия передают Saved/Saved, Gallery/Gallery и Apartments/None. Ветка открытия списка передаёт Apartments/ApartmentList, а уход из списка к фасаду, этажам или поиску — Apartments/None. Закрытие основного раздела с возвратом на главную передаёт None/None. Повторный клик проверять по текущему состоянию до вызова. При закрытии списка крестиком отдельно оставить штатный returnToFacade. При переключении в другой основной раздел его не вызывать.

Сохранить из прежних веток открытие JS, запрос материалов и показ BrowserSaved (Render Opacity 1 и Visible после установки содержимого). Для Gallery, если этих узлов нет, добавить восстановление opacity и Visible по той же цепочке показа, что у Saved и списка. Снять дубли Set Main/Center и Set Active только в перенесённых ветках. Из PrepareSavedOpen сохранить закрытие навигации и остальные действия, исключить повторный CloseSavedPanel после ApplyToolbarState, иначе он сбросит уже установленный CenterUiMode. Другие вызовы PrepareSavedOpen требуют сверки перед изменением тела. Логика навигации, глаза, снимков и поиска остаётся в их графах. Схема заменяет предложение PrepareToolbarSwitch для этих переходов. Compile, Play и packaged не проверены.
