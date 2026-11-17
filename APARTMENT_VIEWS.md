# Квартиры: список, компактная и подробная карточки — 22.10.2026

## Результат и границы проверки

View реализованы в текущем Vue/build/app.js. Использованы существующие ApartmentList, ApartmentCard, ApartmentDetails; новые копии компонентов не создавались. Для изолированных браузеров добавлены управление видимостью List/Details через ui.panel.resize, отложенный старт `defer=1` и `IdelWidget.applyApartmentState`. Исправлено наложение высокой планировки на цену в списке. Отдельная карточка подробностей скрывает список; её закрытие возвращает список. Крестик списка возвращает режим фасада и не завершает сессию.

Chrome: пройдены сборка, session.test.cjs (npm test), panels.test.cjs, apartment-views.test.cjs, apartment-panels.test.cjs, combined-panels.test.cjs, apartments.test.cjs. Проверены данные через имитацию data.response частями, выбор, пагинация, избранное, открытие/закрытие Details, отсутствие эха и границы при масштабах 2/3, 4/3, 2. Закрытие/сброс и отменённый отложенный запуск проверены отдельными действиями нового теста. Скрины live получены read-only из настоящего API (квартира 1248 для карточек), без POST/DELETE; нет битых изображений. Fixture-скрины явно помечены и используют фасад как техническую заглушку планировки. Live-скрины используют настоящие планировки. Файлы отчётов: ../output/apartment-views/test-report.json, live-report.json.

В Unreal эти новые List/Details, их новые графы и Play пока НЕ подтверждены. Ранее пользователь подтвердил Compile/Save открытия Left/Right и request/resize двух панелей. На скрине BrowserSession уже есть response → Toolbar → Navigation; добавление response → Left/Right до текущего запроса не было подтверждено. Не считать локальные тесты проверкой uasset, packaged build или сенсорного экрана.

## Состав

| Browser | Содержимое | Условие показа |
|---|---|---|
| BrowserApartmentLeft | Фильтры и выбор этажа | Режим квартир активен |
| BrowserApartmentRight | Компактная карточка, уведомления избранного/скриншотов | Есть контент; размер по содержимому |
| BrowserApartmentList (новый) | Сетка списка, 10 карточек на страницу | mode=list и detailsOpen=false |
| BrowserApartmentDetails (новый) | Подробная карточка, планировки/изображения | detailsOpen=true |
| BrowserExit (существующий) | Выход из сессии | Прежняя логика; новый Exit не создаётся |

Сценарий: «Выбор квартир» → фильтры → «Списком» → выбрать свободную квартиру → компактная карточка справа → «Подробнее» → полноэкранная карточка → «Закрыть» → возврат списка. Сердце в списке/карточке сохраняет локальный материал и передаёт его другим view; Saved/Toolbar получают материалы по листу 11. Серверное избранное с токеном и обратные команды Saved этими графами не реализуются. Камеры/туры/подсветка требуют реальных UE-обработчиков отдельно.

## Установка

Полный runtime-архив: `idel-widget-2026-10-22-apartment-views-full.zip` в родительской рабочей папке. Остановить Play; распаковать содержимое поверх `D:/UE_PROJECTS/IDEL/Content/idel-widget/`, без дополнительной вложенной папки. В корне должны оказаться index.html, CSS, build/app.js, assets. Старые ZIP от 21.10 не содержат applyApartmentState и новой видимости оверлеев. uasset автоматически не меняется. Графы и JS-тексты для вставки находятся в отдельном `idel-apartment-views-guide-2026-10-22.zip`.

Порядок сборки: Designer (лист 1) → Cache (лист 10) → Layout (листы 2–3) → Relay (лист 6 + 11) → события четырёх Browser (лист 5) → ответы Session (лист 9) → расширение Open (лист 4) → Close/выход/layout (листы 7–8). После каждого этапа Compile/Save; готовность отмечать отдельно от Play. Номера листов отражают темы; лист 10 вынесен отдельно, потому что начальные значения берутся из Designer, а не дублируются в вычислениях.

## Designer — лист 1

![Designer](../output/apartment-views/graphs/01-designer.png)

В оригинальном `/Game/wbp-idelpreview` добавить **прямыми детьми общего Canvas** BrowserApartmentList и BrowserApartmentDetails. Is Variable=true, Supports Transparency=true; Anchors Min=Max=(0,0), Alignment=(0,0), Auto Size=false. Общий Canvas Not Hit-Testable (Self Only), браузеры при показе Visible. List: Position=(365,40), Size=(1223,1000), ZOrder=20, Visibility=Collapsed. Details: Position=(0,0), Size=(1920,1080), ZOrder=100, Visibility=Collapsed. В runtime Details занимает весь viewport, в том числе при другом соотношении сторон.

Для предлагаемого макета Left расположен X=40 с шириной 297 (край 337), List занимает X=365…1588, Right предлагается X=1653 с шириной 227. Фактические Left/Right пользователя требуют сверки; их существующий кэш и позиции не переписываются этими графами. Если нужно сдвинуть List, меняется только Designer до начала Play: Cache прочитает положение. Размер логического списка в этой версии — 1223×1000, его не менять произвольно.

```text
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=apartmentList&defer=1
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=apartmentDetails&defer=1
```

`defer=1` не выполняет запросы до setState/первой синхронизации. Для отдельного браузерного предпросмотра допустим `&data=standalone&propertyId=1248` БЕЗ defer; это обход BrowserSession только для просмотра, не рабочая URL в Unreal. Остальные существующие browser URL сохранить. Прозрачность сама по себе не передаёт мышь сцене; неактивные List/Details должны быть Collapsed.

## Новые переменные и функции

| Имя | Где | Тип / Inputs / Outputs |
|---|---|---|
| ApartmentOverlayLayoutCached | Переменная виджета | Boolean, default false; отдельная от существующего ApartmentPositionCached |
| ApartmentListBasePosition | Переменная виджета | Vector2D, сохраняется из Canvas Slot.Get Position |
| ApartmentListBaseSize | Переменная виджета | Vector2D, сохраняется из Canvas Slot.Get Size |
| CacheApartmentOverlayLayout | Функция | Inputs нет; Output Ready:Boolean |
| UpdateApartmentOverlayLayout | Функция | Inputs/Outputs нет; локальные K:Float, ViewportUMG:Vector2D |
| RelayApartmentState | Функция | Input JsonString:String, JSON без IDEL:; Outputs/локальных нет |
| CloseApartmentPanels | Функция | Inputs/Outputs/локальных нет |
| ResetApartmentViewMaterials | Функция | Inputs/Outputs/локальных нет |

Если одноимённая функция уже создана — дополнять её, не создавать вторую. Существующие ApartmentPanelsActive, HandlePanelResize, ApplyPanelResize, CacheApartmentBasePositions, ConfigureApartmentBrowser, OpenApartmentPanels сохраняются.

## Кэш Designer — лист 10

![Кэш Designer](../output/apartment-views/graphs/10-cache-designer.png)

Entry → Branch(Get ApartmentOverlayLayoutCached). True → Return Ready=true. False → Branch AND(IsValid SlotList, IsValid SlotDetails). False → Return Ready=false. True → Set ApartmentListBasePosition(Get Position SlotList) → Set ApartmentListBaseSize(Get Size SlotList) → Set ApartmentOverlayLayoutCached=true → Return Ready=true. SlotList=Slot as Canvas Slot(Get BrowserApartmentList), SlotDetails аналогично. Оба Get Position/Get Size.Target — именно SlotList, не Web Browser. Is Valid здесь чистая версия с Boolean Return Value. Флаг не сбрасывать при закрытии/смене сессии, иначе будут повторно считаны уже масштабированные координаты.

## Геометрия — листы 2–3

![Расчёт](../output/apartment-views/graphs/02-layout-math.png)

![Canvas Slot](../output/apartment-views/graphs/03-layout-slots.png)

Entry → CacheApartmentOverlayLayout(self) → Branch(Ready AND viewport X>1 AND Y>1 AND DPI>0). False завершает функцию. Get Viewport Size — UMG-версия с Vector2D; Break Vector2D.X/Y. DPI — Return Value Get Viewport Scale, отдельная переменная DPI не нужна.

`K=Min(X/1920,Y/1080)/DPI`. Деления/Min — Float. Branch.True → Set K → Set ViewportUMG (Get Viewport Size / DPI, тип Vector2D/Float) → List.Set Size → List.Set Position → Details.Set Size → Details.Set Position.

List.Target обоих Set=Slot as Canvas Slot(BrowserApartmentList). In Size=Get ApartmentListBaseSize×Get K; In Position=Get ApartmentListBasePosition×Get K (Vector2D×Float: A синий, B зелёный). Details.Target обоих Set=Slot as Canvas Slot(BrowserApartmentDetails); In Size=Get ViewportUMG; In Position=Make Vector2D(0,0). Метки номеров обозначают дальние провода, не новые переменные/узлы. Make Vector2D — обычная нода с указанными X/Y.

## Состояние — листы 6 и 11

![Общее состояние](../output/apartment-views/graphs/06-state-relay.png)

RelayApartmentState.Entry → Branch(Get ApartmentPanelsActive). False свободен. True → Execute Javascript Left → Right → List → Details. Target каждого — соответствующий Get BrowserApartment…; Script Text всех четырёх один и тот же Append.Return Value:

```text
A: window.IdelWidget.applyApartmentState((
B: JsonString (Input этой функции)
C: ).params);
```

Полный пример итогового JS (пакет приходит динамически, ID не вводить вручную):

```js
window.IdelWidget.applyApartmentState(({method:'ui.apartments.state',params:{panel:'apartmentList',apartments:{mode:'list',selectedId:1248,detailsOpen:false},materials:{favorites:[],screenshots:[]}}}).params);
```

Получатель сверяет packet.panel и пропускает свой пакет. Чужой snapshot применяется очередью через silent setState; состояние после применения не отправляется обратно. Инициализация silent. Закрытые view не публикуют изменения материалов. Фильтры/ID/режимы идут из снимка; запись JSON/Script вручную не подменять только selectedId — иначе потеряются фильтры и detailsOpen.

![Материалы Saved](../output/apartment-views/graphs/11-materials-saved.png)

В конце той же RelayApartmentState после Execute(Details) → Execute(Saved) → Execute(Toolbar). Для них другой общий Append:

```text
A: window.IdelWidget.setState({materials:(
B: JsonString (Input RelayApartmentState)
C: ).params.materials});
```

Target: BrowserSaved, BrowserToolbar. Не передавать им view=apartments: это только обновление материалов существующих панелей. Обратные `ui.saved.toggleFavorite/openApartment/removeScreenshot`, серверная запись и сохранение архива требуют своих уже существующих/будущих обработчиков; их не удалять и не считать настроенными по этому листу.

## OnConsoleMessage всех четырёх — лист 5

![Маршрутизация](../output/apartment-views/graphs/05-dispatch.png)

Для каждого Browser используется его существующее/новое OnConsoleMessage и его же Message. Один Replace(Source String=Message, From=`IDEL:`, To=пусто) общий для JSON и Append. Event.Exec → Branch Starts With(Message, `IDEL:`, Case Sensitive). False свободен. True → Branch Contains `"method":"data.request"`. Его True → Execute Javascript(Target=BrowserSession):

```text
A: window.IdelData.handleRequest((
B: Replace.Return Value
C: ).params);
```

Его False → Branch Contains `"method":"ui.apartments.state"`. True → RelayApartmentState(self), JsonString=Replace.Return Value. False → HandlePanelResize(self), JsonString=Replace.Return Value, B/Browser=Get соответствующего Browser этого события. Contains.Search In=Message, Use Case=true, Search from End=false; кавычки входят в Substring, пробелов нет. Это проверка компактного JSON.stringify текущего bridge, не универсальный JSON-парсер.

Соответствие B: событие BrowserApartmentLeft → Get BrowserApartmentLeft, Right → Right, List → List, Details → Details. Нельзя оставлять первый StartsWith.True напрямую на HandlePanelResize: тогда request/state не будут обработаны.

List сообщает ui.panel.resize `{panel:'apartmentList',width:1223,height:1000,visible}`. Details сообщает логические width/height своего viewport с компенсацией CSS scale, поэтому после ApplyPanelResize покрывает viewport. При невидимости visible=false, а не прозрачный перехватывающий экран. На resize нет отдельной state-рассылки. Существующая функция HandlePanelResize разбирает method/width/height/visible и вызывает ApplyPanelResize. Она не должна фильтровать только имена Left/Right; в ранее собранной схеме такого ограничения нет, фактический граф проверить.

## Ответы данных — лист 9

![data.response](../output/apartment-views/graphs/09-data-response.png)

Существующая ветка BrowserSession data.response сохраняет Toolbar/Navigation и других ранее настроенных получателей. Для всех шести текущих Browser: Toolbar → Navigation → Left → Right → List → Details. Если Left/Right уже есть, повторять их не нужно. Один Replace сообщения **BrowserSession** и один Append на всех:

```text
A: window.IdelData.receive((
B: Replace(Message BrowserSession, IDEL: → пусто)
C: ).params);
```

Append.Return Value → Script Text всех Execute. Target каждого — его Browser, не self, не BrowserSession. Последний Then свободен. Каждый data.response chunk передаётся целиком; IdelData.receive собирает части и игнорирует чужие requestId. BrowserSession после входа сохраняется живым, его можно Collapsed; не пересоздавать и не перезагружать URL. Прежние session.started/ended и resetMaterials не менять.

## Открытие — лист 4

![Открытие](../output/apartment-views/graphs/04-open.png)

Существующий OpenApartmentPanels уже содержит CacheApartmentBasePositions → Branch Ready → Set ApartmentPanelsActive=true → CloseNavigationDescription → Visible Left → Visible Right → Configure Left → Configure Right. Продолжить Right.Then → UpdateApartmentOverlayLayout(self) → Execute Javascript(Target=BrowserApartmentList) → Execute Javascript(Target=BrowserApartmentDetails). Script Text обоих — полное содержимое initialize-overlay.js, приведённое ниже. List/Details вручную Visible здесь не ставить; пока mode=facade/detailsOpen=false, они остаются Collapsed. Нельзя вызывать старый ConfigureApartmentBrowser с List/Details: он обрабатывает только Left/Right.

Открытие всего режима остаётся от ui.apartments Toolbar. «Списком» и «Подробнее» передаются снимком ui.apartments.state, после silent-применения view сообщает ui.panel.resize. Отдельные ветки видимости по scene.apartments.mode/ui.apartment.details не нужны и могут конфликтовать.

## Закрытие и изменения viewport — листы 7–8

![Закрытие режима](../output/apartment-views/graphs/07-close.png)

CloseApartmentPanels: Entry → Set ApartmentPanelsActive=false → для Left, Right, List, Details по очереди Execute Javascript(close-apartment-view.js) → Set Visibility(Collapsed) того же Browser. JS отменяет отложенную инициализацию и скрывает Vue. Не сбрасывать оба флага кэша. Эта функция не стирает избранное при обычной смене раздела. Крестик списка и «Закрыть» подробностей сюда не подключать: они меняют mode/detailsOpen через snapshot и resize.

![Жизненный цикл](../output/apartment-views/graphs/08-lifecycle.png)

UpdateIdelLayout: в рабочую цепь после последнего Set геометрии вставить UpdateApartmentOverlayLayout(self), затем продолжить прежние Set IdelLastViewport/IdelLastDpi/IdelLayoutInitialized. Входы Construct/Tick и проверку изменения размеров оставить прежними; новую геометрию не гонять независимо каждый Tick.

Перед уходом в другой раздел (существующие ветки ui.info/ui.favorites/ui.gallery/scene.home и иные фактически открывающие разделы) сначала CloseApartmentPanels, затем прежнее действие. Точные места всех веток пользовательского EventGraph ещё нужно сверить: не добавлять дубли обработчиков, править успешный True соответствующей существующей проверки. Если реализован общий HideBrowsersExcept, включить новые браузеры в его правила и согласовать ApartmentPanelsActive; один только Collapsed без сброса Active не закрывает режим логически.

ResetApartmentViewMaterials: Entry → четыре Execute Javascript(Target Left → Right → List → Details, Script Text=reset-view-materials.js). В session.ended перед прежним IsHiddenStarterWidgets вставить CloseApartmentPanels → ResetApartmentViewMaterials, затем всю прежнюю цепь CleanupSessionScreenshots/resetMaterials Toolbar/Saved/показ Session. Это локальная очистка новой четвёрки, не команда удаления серверных избранных.

## Полный JavaScript для вставки

В Script Text вставлять **содержимое**, не путь к файлу. Файлы также лежат рядом со схемами в комплекте.

### initialize-overlay.js

```js
(function () {
  var generation = (window.__idelApartmentViewGeneration || 0) + 1;
  window.__idelApartmentViewGeneration = generation;
  function run(attempt) {
    if (window.__idelApartmentViewGeneration !== generation) return;
    if (!window.IdelWidget) {
      if (attempt < 100) setTimeout(function () { run(attempt + 1); }, 100);
      else console.error('IDEL: apartment view API is not ready');
      return;
    }
    window.IdelWidget.setState({ view: 'apartments', hidden: false }).catch(function (error) {
      console.error('IDEL: apartment view initialization failed', String(error));
    });
  }
  run(0);
})();
```

### close-apartment-view.js

```js
window.__idelApartmentViewGeneration = (window.__idelApartmentViewGeneration || 0) + 1;
window.__idelPanelOpenGeneration = (window.__idelPanelOpenGeneration || 0) + 1;
if (window.IdelWidget) window.IdelWidget.setState({ hidden: true });
```

### reset-view-materials.js

```js
if (window.IdelApartments) window.IdelApartments.resetMaterials();
```

## Приёмка в Unreal — ещё не выполнена

1. Остановить Play; установить новый ZIP. Создать два Browser и функции по листам; Compile/Save.
2. Запустить фиксированное 1920×1080; войти, дождаться данных BrowserSession, нажать «Выбор квартир». Должны появиться фильтры, без пустого fullscreen List/Details.
3. «Списком»: виден список с API-планировками, количеством и пагинацией. Проверить 2-ю страницу и возврат. Проданные/забронированные объекты имеют блокирующую плашку; для выбора нужна свободная квартира.
4. Выбрать свободную: справа компактная карточка того же ID. Изменить фильтр: список и выбор согласованы, чужая квартира не остаётся.
5. Сердце в списке и справа: совпадающее выделение, уведомление справа. Открыть существующее Saved: добавленный материал доступен после листа 11. При обычном переходе материалы не удаляются.
6. «Подробнее»: Details поверх сцены, список Collapsed; изображения и кнопки доступны. «Закрыть»: Details Collapsed, прежний список возвращается. Крестик списка: mode=facade, List Collapsed, сессия продолжается.
7. Вне активных прямоугольников Browser камера получает нативный ввод; Details намеренно модальный на весь экран. Проверить мышь, клавиатуру и позже реальный touch.
8. Завершить сессию существующей кнопкой: все четыре панели Collapsed, локальные материалы очищены. Повторный вход не показывает старую карточку/пустой fullscreen.
9. Отдельно до запуска задать 2560×1440 и 3840×2160. Не максимизировать активный Play — ранее это вызывало D3D12 ResizeBuffers crash. Проверить масштаб/границы. Дополнительно проверить другие пропорции: Details должен покрывать весь viewport.
10. Packaged build и целевой сенсорный экран — отдельная приёмка по доступности; сейчас не подтверждены.

При проблеме данных проверить обе стороны канала: data.request из конкретного Browser, data.response из BrowserSession, доставку каждой части и отсутствие ошибки ожидания. Зелёный Compile сам по себе не подтверждает загрузку каталога. При проблеме UI проверить ui.apartments.state и ui.panel.resize, фактический Target Browser и ApartmentPanelsActive.

## Дальнейшие задачи вне этого комплекта

Привязка sceneObjectKey к мешам/подсветке, движение камер квартир/тур/вид из окна; авторизованное серверное избранное и личный токен; обратные команды Saved; подтверждённое сохранение материалов сессии в общий архив. Новые графы показывают UI/данные списка и карточек, не объявляют эти функции завершёнными.
