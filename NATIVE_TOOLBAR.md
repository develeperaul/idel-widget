# Нативный toolbar: активный фон кнопки

Дата: 26.10.2026. Ручная сборка в Unreal, wbp-idelpreview → WBP_Toolbar →
WBP_ToolbarButton. Путь WBP_ToolbarButton ранее подтверждён как
/Game/idelnativeui/WBP_ToolbarButton. Установленная версия Vue-архива не влияет
на локальную смену стиля UMG; подключение JS-подтверждений — отдельный этап.

## Подтверждено и предложено

Пользователь сообщил, что соединил On Clicked (ButtonMain) с Call OnClicked.
Повторный скрин, Compile/Save и нажатие в Play отдельно не проверены.
Ниже предложена схема SetActive; её сборка ещё не подтверждена.

## Условия

В Designer WBP_ToolbarButton выбрать ButtonMain → Appearance → Style.
Hovered должен содержать нужный зелёный фон. Числовой цвет по текущим скринам
неизвестен: не подставлять случайный оттенок. Схема копирует весь Hovered brush,
включая tint, изображение, округления. Если Hovered не зелёный, сначала настроить
его цвет в Designer. Нормальный исходный фон сохраняется как часть DefaultStyle.

## Переменные экземпляра WBP_ToolbarButton

- DefaultStyle: Button Style (FButtonStyle), приватная.
- ActiveStyle: Button Style (FButtonStyle), приватная.
- IsActive: Boolean, начальное false, приватная.

Не делать IsActive доступной для прямой внешней записи: родитель должен
вызывать функцию SetActive, чтобы одновременно обновлялась внешность.

## EventGraph: сохранить стили один раз

Схема: ../output/session-start-four-panels/active-01-cache.png.
Event On Initialized.Exec → SET DefaultStyle.Exec → SET ActiveStyle.Exec
→ Set members in ButtonStyle.Exec.
Get ButtonMain.output → Get Style.Target; Get Style.Style → SET DefaultStyle.value.
Get DefaultStyle.output → SET ActiveStyle.value и Break ButtonStyle.Button Style.
Get ActiveStyle.output → Set members in ButtonStyle.Struct Ref.
Break ButtonStyle.Hovered (Slate Brush) → Set members in ButtonStyle.Normal.
У Set members в Details → Pin Options включить только Normal; другие поля
не раскрывать. Struct Ref редактирует ActiveStyle, не DefaultStyle.
Style — свойство ButtonMain; искать Get Style/Style из его синего выхода.
Существующие PreConstruct назначения иконки и dispatcher клика сохранить.

## Публичная функция SetActive

Схема: ../output/session-start-four-panels/active-02-function.png.
Вход Active: Boolean; Access Specifier=Public.
SetActive.Then → SET IsActive.Exec → Set Style.Exec.
SetActive.Active → SET IsActive.value.
Get ButtonMain.output → Set Style.Target.
Select с Index типа Boolean и результатом Button Style:
False=Get DefaultStyle, True=Get ActiveStyle, Index=Get IsActive.
Select.Return Value → Set Style.In Style.
Эту функцию вызывать после инициализации экземпляра.

## Подключение к действию и проверка

После подтверждённого открытия панели родитель вызывает SetActive(true) на
конкретном экземпляре кнопки. После закрытия — SetActive(false). Не включать
активность автоматически внутри OnClicked до результата действия. Для JS
ожидать соответствующее подтверждение состояния; точное событие ещё не выбрано.
Кнопки разовых действий не обязаны сохранять выделение: политика по действиям
ещё требует подключения. Текстовая WBP_ToolbarButtonText — отдельный класс,
наследование этой логики там не подтверждено; позже повторить или вынести общую основу.

Compile → Save. В Play: после SetActive(true) увести курсор — зелёный фон
сохраняется; после SetActive(false) увести курсор — обычный фон восстановлен.
Пока курсор над кнопкой, обычный Hovered продолжает действовать, поэтому сброс
состояния проверять после ухода курсора. Pressed/Disabled и остальные поля стиля
не изменяются. Повторный клик остаётся доступен. Play ещё не проверен.

Официальное API: https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/UMG/UButton

## Проверка сборки по скринам пользователя

26.10.2026, скрины16:30:37 и16:33:30 UTC: все перечисленные выше соединения
инициализации и SetActive присутствуют, включая Hovered → Normal,
ActiveStyle → Struct Ref и Select → Set Style.In Style. Подтверждено
скрином редактора; жёлтый Compile и1 Unsaved. Compile/Save и Play ожидают
проверки. Public и значение по умолчанию IsActive на этих скринах не видны.

## Открытие навигации из wbp-idelpreview (предложенная цепь)

После сообщения пользователя «Сделал» создание Button_Info и
OnNavigationRequested в toolbar принято как подтверждённое пользователем.
В wbp-idelpreview выбрать WBP_Toolbar → Events → + On Navigation Requested.
Событие → Set Visibility(BrowserNavigation, Visible) → SetActive(Button_Info,true).
Ссылка на кнопку: Get WBP_Toolbar → Get Button_Info; SetActive.Target — именно
этот экземпляр общей кнопки. Перед этим SetActive должен быть Public,
Button_Info — IsVariable. Схема: ../output/session-start-four-panels/preview-navigation-open.png.
Compile → Save. Проверка после остальных подключений: клик по info показывает
BrowserNavigation, после ухода курсора кнопка остаётся зелёной. Эта цепь
подтверждает только UMG Visible; не является JS-подтверждением готовности Vue.
Привязка закрытия с SetActive(false) ещё не сделана. Play ещё не проверен.

## Подтверждение родительской цепи

Скрин17:45:51 UTC26.10.2026 подтверждает цепь события → BrowserNavigation.Visible
→ SetActive(true). Getter кнопки отображается как «WBP Toolbar Button Navigation»,
а не предложенное Button_Info; точное внутреннее имя ещё не сверено. Использовать
существующий getter из скрина. Compile зелёный,1 Unsaved; Save/Play не подтверждены.
CloseNavigationDescription присутствует в списке функций; тело перед изменением
закрытия требуется проверить. Само название не подтверждает её назначение.

## Повторное нажатие Navigation (актуальная предложенная замена)

Пользователь подтвердил сохранение простого открытия, затем запросил toggle.
Вместо прямой цепи события использовать Branch с Condition=Is Visible
(Target=BrowserNavigation). True: Set Visibility(BrowserNavigation,Collapsed)
→ SetActive(существующая кнопка Navigation,false). False: Set Visibility
(BrowserNavigation,Visible) → SetActive(та же кнопка,true). Белый вход Branch
от существующего OnNavigationRequested(WBP_Toolbar). Кнопка получается прежним
Get WBP_Toolbar → Get «WBP Toolbar Button Navigation»; не переименовывать.
Схема: ../output/session-start-four-panels/preview-navigation-toggle.png.
Compile → Save. В Play после входа два клика открывают и закрывают панель;
цвет проверять после ухода курсора, поскольку обычный Hovered остаётся зелёным.
Повторить цикл. Создание переключателя и Play пока не подтверждены.
Независимое закрытие другими событиями и завершение сессии должны в будущем
тоже вызывать сброс SetActive(false); это подключение ещё не выполнено.

## Подтверждённый результат переключения Navigation

26.10.2026 пользователь сообщил, что повторный клик закрывает навигацию
и цвет сбрасывается. Поведение подтверждено пользователем; режим запуска
не уточнён, packaged не проверен.

## Следующая кнопка: домик (предложено)

В WBP_Toolbar.Designer выбрать домик, назвать экземпляр Button_Home,
Is Variable=true. В WBP_Toolbar создать dispatcher OnHomeRequested без
параметров, Compile. В Details Button_Home → Events → On Clicked → +.
В EventGraph: On Clicked(Button_Home).Exec → Call OnHomeRequested.Exec,
Target=self. Compile → Save. Схема: ../output/session-start-four-panels/toolbar-home.png.
После этого принимать событие родителем wbp-idelpreview, сверив реальную
цепь возврата камеры. Не включать постоянное выделение домика автоматически:
это разовое действие, политика выделения пока не определена. Сборка не подтверждена.

## Перенос скриншота: первый шаг (предложено)

По скрину18:03:26 UTC FinishScreenshotCapture ещё направляет PNG в BrowserToolbar.
В последнем Execute Javascript заменить только Target на Get BrowserSession,
сохранив существующие Exec и Script Text. Схема:
../output/session-start-four-panels/screenshot-owner-target.png. Compile → Save.
Точный Script Text на скрине не читается; проверка результата и Play впереди.
До подключения кнопки камера должна зарегистрировать beginCapture в BrowserSession
и направить оттуда scene.screenshot с тем же captureId в HandleScreenshotCommand.
Конец маршрутизатора On Console Message(BrowserSession) ещё требуется сверить.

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

## 2026-11-05: тема 02 подтверждена в Unreal Editor/Play

Пользователь подтвердил полный сценарий нативного toolbar: `INFO → Saved →
Apartments → Home`, повторные клики, кресты, взаимоисключение режимов, возврат
камеры и чистый повторный вход.

Фактическая камера Home: `Get Player Pawn(0)` → `Cast To BP_OrbitCameraPawn` →
`Go Home(Instant=false)`. При `session.ended` после скрытия Browser добавлены
`MainUiMode=None`, `CenterUiMode=None` и `SetActive(false)` для Navigation,
Favorites, Apartments и Home. Пользователь подтвердил Compile без ошибок, два
прогона после Stop/Play и чистый Output Log. Packaged build не проверен.
