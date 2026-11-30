# Четыре браузера — актуализация 05.11.2026

## 17.11.2026 — проверка размеров BrowserEnvironment

Текущий `fourLeft` в Chrome с fixture API при S=D=1 отправляет `umgWidth=422, umgHeight=868` с этажами и `umgWidth=297, umgHeight=837` после закрытия. В обоих сообщениях `visible=true`, поскольку фильтры остаются. Высота зависит от контента и ограничений viewport. В Windows Blueprint исправлено имя поля высоты. [Подключение и статус Play](PANELS.md#17112026--размер-fourleft-при-закрытии-этажей).

Актуальный архив: `idel-widget-2026-11-05-original-domain-full.zip`; API: `https://idel.yes-project.ru/api`. URL панелей и relay ниже сохраняются; установку этой сборки в Windows и работу в Play ещё предстоит проверить. Данные нового сервера не копировались на прежний.

## Историческая актуализация 04.11.2026

Текущий архив: `idel-widget-2026-11-04-restored-backend-full.zip`; адрес API: `https://168.113.183.220/api`. Установку в Windows и Play с восстановленным API ещё не проверяли. Состав и URL панелей ниже сохраняются, но старое название архива и адрес API в историческом описании относятся к выпуску 26.10.2026. Не добавляйте `data=standalone` к рабочим URL: владельцем общего кэша остаётся BrowserSession, а состояние передаётся существующим Blueprint relay.

## Историческое описание выпуска 26.10.2026

Архив приложения: **idel-widget-2026-10-26-four-browsers-https-full.zip**.
Реализован согласованный состав и фиксированная основная левая колонка.
Это новая веб-сборка и инструкция подключения. Графы Unreal этим ZIP
не изменены, .uasset в нём нет; требуется ручное подключение по разделам ниже.
Ни пять полноэкранных hud-слоёв, ни прежний ZIP separate-panels не использовать
как описание новых четырёх режимов. Старые индивидуальные URL оставлены совместимыми.

API по умолчанию: https://idel.yes-project.ru/api. HTTPвход отключён.
Реальный публичный GET из Chrome/file:// успешно вернул200JSON; реальные
вход/POST/личные операции не проверялись.

## 1. Размещение файлов

Остановить Play/Standalone. Распаковать ZIP непосредственно в
`D:\UE_PROJECTS\IDEL\Content\idel-widget\`, чтобы index.html лежал рядом с
build/,assets/,four-browsers.css. Старые JS/CSS заменить файлами выпуска.
Нативные WBP_Toolbar/WBP_ToolbarButton этим не удаляются и не подключаются.
Тулбар, выход и компас не добавлены произвольно в эти четыре Browser: их место
в новом составе пользователь пока отдельно не определял.

## 2. Ровно четыре экземпляра Web Browser

| Имя в UMG (предлагается) | panel | Содержимое |
|---|---|---|
| BrowserLeft | fourLeft | Погода/время/сезоны, ниже фильтры ИЛИ описание; этажи справа от фильтров после выбора секции |
| BrowserNavigation | fourNavigation | Категории/объекты презентации, секции квартир; по центру снизу |
| BrowserFullscreen | fourFullscreen | Вход/сессия и подробная карточка квартиры на весь экран |
| BrowserCenter | fourCenter | Избранное ИЛИ список квартир; компактное окно по центру |

```text
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=fourLeft
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=fourNavigation
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=fourFullscreen
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=fourCenter
```

Каждый — прямой ребёнок корневого Canvas Panel, Is Variable=true,
Supports Transparency=true, Is Enabled=true, Size to Content=false,
Render Transform Scale=(1,1), Render Opacity=1.

База при1920×1080,DPIscale1:

| Browser | Anchors Min=Max | Alignment | Position | Стартовый Size | ZOrder | Начальная Visibility |
|---|---|---|---|---|---|---|
| Left |(0,0)|(0,0)|(40,40)|426×900|10|Collapsed|
| Navigation |(0.5,1)|(0.5,1)|(0,-40)|910×180|10|Collapsed|
| Fullscreen |растяжение Min(0,0),Max(1,1)|(0,0)|Offsets все0|viewport|30|Visible|
| Center |(0.5,0.5)|(0.5,0.5)|(0,0)|1223×1000|20|Collapsed|

Left900 и Center1000 — стартовые ограничения, не фиксированная высота.
Реальный размер после ui.ready/resize задаётся через протокол ниже.
Fullscreen сохраняется живым после входа: его Collapsed скрывает ввод/отрисовку,
но не должен разрушать экземпляр/перезагружать URL. Он единственный владелец
общего кэша в этой схеме. Остальные три — потребители.

Нельзя получить четыре браузера, просто скрыв лишние старые: Collapsed не
удаляет экземпляр. Старые Browser убрать из Designer только после переноса
их графовых ссылок, событий, данных и видимости. Точное текущее состояниеWBP
нужно сверять по скрину. Compile/Save с пустыми Target недопустимы.

## 3. Размер viewport и динамические размеры UMG

На ui.ready каждого Browser выполнить Execute Javascript на ЭТОМ Browser.
То же повторять при изменении Get Viewport Size или Get Viewport Scale,
а не при каждом неизменном Tick. Пример для W1920,H1080,D1:

```js
window.IdelPanel.setViewport({width:1920,height:1080,dpiScale:1});
```

W/H брать из реального Get Viewport Size, D из Get Viewport Scale. Это размеры
игрового viewport, НЕ текущего компактного Browser. Вставлять числа в JS
через JSON/формат с десятичной ТОЧКОЙ, не локализованный FloatToText с запятой.
Не подставлять навсегда1920/1080 в рабочий Blueprint. После resize/поворота
Android передавать актуальные W,H,D заново.

Веб-приложение использует S=min(W/1920,H/1080) на desktop. На узком
вертикальном экране W<900,H>W S=1; размеры колонок ограничиваются шириной
экрана, чтобы не сжимать весь desktop-холст в телефон. Отступы40 desktop,
16 узкий portrait. Left резервирует180логических единиц под навигацию и gap8;
при нехватке высоты нижнее содержимое прокручивается. У fullscreen адаптация
карточки при узкой ширине, а сессия использует существующий компонент входа.
Это проверено в Chrome, не на физическом Android.

Доступен низкоуровневый API для точных ограничений:

```js
window.IdelPanel.setConstraints({scale:1,maxWidth:426,maxHeight:800});
window.IdelPanel.getSize();
```

Изменение CSS viewport одного компактного Browser не служит причиной
пересчитывать масштаб всего приложения: scale приходит от полного viewport.
Это исключает прежний цикл «уменьшили Browser → уменьшился весь UI».

Событие ui.panel.resize отправляется по изменению и содержит:

```json
{"panel":"fourLeft","width":426,"height":760,"scale":1,"pixelWidth":426,"pixelHeight":760,"umgWidth":426,"umgHeight":760,"visible":true,"modal":false}
```

Числа height760 — пример, а не обязательное значение.
width/height — логические CSSединицы; pixelWidth/Height — CSSviewport послеS;
**umgWidth/umgHeight уже учитывают D**, именно их использовать для Set Size.
Не умножать их повторно на S или DPI. До setViewport D по умолчанию1,
поэтому перед показом сначала применить реальные ограничения.

Blueprint обработчик On Console Message:

```text
Message → Starts With("IDEL:{", Case Sensitive) → Branch
True → Right Chop(Message,5) → JSON parse → Get Field method
method=ui.panel.resize → params → panel/umgWidth/umgHeight/visible/modal
```

Для Left/Navigation/Center по params.panel получить соответствующий Get Browser,
подать его в Slot as Canvas Slot. Return Value → Target у Set Size;
Make Vector2D(umgWidth,umgHeight) → In Size. Белое выполнение только через
успешные JSON/Field проверки. Fullscreen оставить растянутым, ему Set Size
на компактные размеры не вызывать. visible используется политикой раздела5.
Не разбирать IDEL:DEBUG или произвольные console.log как JSON.

Position Left=(margin*S/D,margin*S/D); Navigation=(0,-margin*S/D), Center=(0,0).
Это отдельные Set Position с теми же Slot Target, а не WebBrowser/self.
На Content размер и Position применять одну систему масштаба.

## 4. Обмен данными и состояниями

У каждого On Console Message используются его Message/Source, не чужой выход.
Три уровня ответственности: Unreal применяет размер/видимость; JS обработчик
синхронизирует четыре Vueэкземпляра; существующие функции Blueprint управляют
небом, погодой, камерой и сценой. Новая сборка не заменяет MoveToViewpoint.

В четыре браузера добавить fan-out Execute Javascript после проверки JSON.
Белая цепь: Left → Navigation → Fullscreen → Center. Target каждого — его
Browser getter, не self. Script Text всех четырёх — один Append:

```text
A = window.IdelWidget.handleMessage(
B = Right Chop(Message,5)
C = );
```

Например, Script Text после сборки:

```js
window.IdelWidget.handleMessage({method:"ui.apartments.state",params:{panel:"fourLeft",view:"apartments",apartments:{mode:"floors",filters:{section:151}}}});
```

Не заключать B в строковые кавычки, не экранировать JSON повторно. Копии одного
data.request в consumerJS игнорируются; только Fullscreen.owner обрабатывает
его через IdelData.handleRequest. data.response принимают consumers через
IdelData.receive с проверкойrequestId. Собственный state.source пропускается;
remote snapshots применяются без эха. Не добавлять рядом второй ручной relay
того же snapshot, иначе сообщения будут дублироваться.

Обработчик handleMessage реализован для:

- data.request/data.response — owner/consumer транспорт;
- ui.apartments.state — квартирное состояние/материалы между четырьмя режимами;
- ui.presentation.state — состояние Left/Navigation;
- ui.presentation.description — описание только Left;
- ui.favorites — открыть Saved в Center;
- ui.apartments — фильтры/навигация, Center показывает список только mode=list;
- ui.apartment.details и ui.saved.openApartment — открыть Fullscreenкарточку;
- session.ended — сброс материалов/видов потребителей.

Все остальные команды возвращаютfalse и требуют действующих Blueprintцепей.
В частности scene.setTime/Weather/Season идут прежним Handle...Command;
scene.requestPresentationCamera — действующим поиском точки и MoveToViewpoint.
Не перенаправлять их в JavaScript вместо функций сцены.

## 5. Политика видимости и модальности

В WBP хранить флаги SessionStarted:Boolean, FullscreenVisible:Boolean,
CenterVisible:Boolean. Имена предлагаются, в проекте ещё не созданы.

- Начало: SessionStarted=false, FullscreenVisible=true, CenterVisible=false.
- session.started: SessionStarted=true; fullscreen после входа сам сообщает
  visible=false; кэш при этом продолжает работать. Показать Left/Navigation.
- ui.panel.resize от Fullscreen обновляет FullscreenVisible.
- ui.panel.resize от Center обновляет CenterVisible.
- Fullscreen Visible тогда и только тогда, когда FullscreenVisible=true.
- Center Visible только SessionStarted && CenterVisible && !FullscreenVisible.
- Left/Navigation Visible только SessionStarted && !FullscreenVisible.
  Когда CenterVisible=true, дополнительно запретить ввод Left/Navigation и сцены,
  не меняя их сохранённые view. После закрытия Center восстановить ввод.
- Все невидимые Browser = Collapsed. RenderOpacity0 не использовать вместо этого.
- При session.ended SessionStarted=false, CenterVisible=false; Fullscreen
  возвращает welcome, при необходимости снова ждём его resizevisible=true.

Центр не должен показываться поверх fullscreen. Приложение сохраняет Saved
как фон при открытии карточки из избранного; после закрытия карточки вернётся
Saved. Для списка после закрытия карточки восстановится список. Nativeмодальность
и ввод камеры должен применить WBP/PlayerController; CSS не блокирует сцену UE.

ЛевыйBrowser остаётся прямоугольником. Прозрачный участок над выступающей
панелью этажей внутри этой области может принимать мышь; сложную форму
нативного hit test эта сборка не реализует. Остальную сцену освобождает
компактный размер Browser. Не обещать CSSпрозрачность как решение кликов.

## 6. Проверяемые вызовы API (ручные примеры)

Они должны выполняться на указанном Target после ui.ready.

```js
// BrowserLeft: только погода.
window.IdelWidget.setState({view:"home",hidden:false});
// BrowserLeft: описание (фильтры исчезают).
window.IdelWidget.setState({view:"project",title:"Секция 1",description:["Текст описания"],visible:true});
// BrowserLeft: фильтры; после выбораsection этажи появляются справа.
window.IdelWidget.setState({view:"apartments",apartments:{mode:"facade",filters:{section:151}}});
// BrowserNavigation: квартирные секции.
window.IdelWidget.setState({view:"apartments",apartments:{mode:"facade"}});
// BrowserCenter: избранное.
window.IdelWidget.setState({view:"saved",hidden:false});
// BrowserCenter: список.
window.IdelWidget.setState({view:"apartments",hidden:false,apartments:{mode:"list",detailsOpen:false}});
// BrowserFullscreen: карточка выбранной квартиры — подставить настоящийid.
window.IdelWidget.setState({view:"apartments",hidden:false,apartments:{selectedId:1248,detailsOpen:true}});
```

Гостевой вход/регистрация и реальные авторизационные настройки сохранены из
предыдущего приложения. Кэш не равен авторизации; успех браузерных fixtureтестов
не подтверждает productionавторизацию, личные записи или синхронизацию сервера.

## 7. Фактическая проверка и границы

Вебсборка: npm run build. four-browsers.test.cjs проверяет4режима, взаимное
исключение фильтра/описания, неизменную ширину погоды относительно фильтра,
выступающие этажи, размеры320/390 и масштабы1/1.333/2, DPIформулу и setViewport,
стабилизацию resize, состояние секций из соседнего Browser, команды погоды/камеры,
guest,10цикловSaved, список→карточка→список, возвратSaved и отсутствие stateэха.
Отдельная часть использует настоящий JSgateway: скрытый после входа owner,
consumer без прямых HTTPзапросов, request/response. API в тестах fixture/mock.

Копирование в Windows, четыре UMGслота, размерnativeWebBrowser, JSONпровода,
модальность камеры/маркеров, PIE/Standalone/packaged и реальный Android —
**ещё не проверены**. Работоспособность этой схемы в Unreal не объявляется
по одним JSтестам. Нужен последовательный ручной монтаж по текущим скриншотам.
