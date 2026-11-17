# Текущая миграция размеров четырёх Browser

27.10.2026. Состояние: промежуточная инструкция, исправление Play не завершено.

Подтверждено пользователем: старый UpdateIdelLayout временно отключён.
После этого погода стала помещаться на скрине Play, но Saved/Navigation обрезаны.
ApplyPanelResize ещё использует старые логические width/height, повторно
масштабирует min(W/1920,H/1080)/D и управляет видимостью через apartment gate.

## Предлагаемый шаг: только UMG-размер

В wbp-idelpreview.ApplyPanelResize сохранить входы Browser, Width, Height, Visible.
Browser — ссылка текущего WebBrowser; Width/Height — Float UMG-единиц;
Visible — Boolean видимости HTML-контента из resize.
Exec→Is Valid(InputObject=Browser).IsValid→Branch.
Branch.Condition=AND(Visible,Width>0,Height>0).
True→SetSize(Target=SlotAsCanvasSlot(Widget=Browser),
InSize=MakeVector2D(X=Width,Y=Height)). False и IsNotValid — без действий.
Никаких MIN/умножений/делений на scale/DPI здесь.
ApartmentPanelsActive и SetVisibility из этой функции убрать; видимость
на текущем этапе остаётся у обработчиков сессии/кнопок. Resize/modal-политику
подключать отдельно, не смешивая её с применением размера.
Схема: ../output/session-start-four-panels/layout-02-apply-umg.png.

## Необходимое продолжение

HandlePanelResize должен извлекать именно umgWidth/umgHeight, а не width/height;
маршрутизировать fourLeft→BrowserEnvironment, fourNavigation→BrowserNavigation,
fourCenter→BrowserSaved. Fullscreen BrowserSession остаётся stretch.
Текущий HandlePanelResize ещё не показан: его разбор, проверки Success и вызовы
надо сверить перед заменой. На ui.ready/изменении полного viewport передавать
IdelPanel.setViewport({width:W,height:H,dpiScale:D}); никакой бесконечной передачи
неизменившихся значений каждый Tick. Старые UpdateIdelLayout остаются отключены
до подключения новой согласованной схемы.

Compile→Save после сборки; затем сверить HandlePanelResize и viewport sender.
Финальная проверка Play: все элементы панели целиком, без clipping, при разных
размерах viewport. Ни новые соединения, ни итоговая проверка пока не подтверждены.

## Подтверждение Apply и следующий sender

27.10.2026, скрин05:01:19 UTC: ApplyPanelResize полностью соответствует
прямому применению UMG-размеров, Compile зелёный, All Saved. Видна точка
останова на FunctionEntry; перед проверкой удалить, если мешает выполнению.
В живом UI HandlePanelResize содержит umgWidth/umgHeight; Exec от GetField(visible)
подключён к Branch проверки Success. Итоговый Play ещё не выполнен.

Следующий шаг (ещё не создан): ConfigureBrowserViewport с входом Browser
типа Web Browser Object Reference. Entry→IsValid(Browser)→ExecuteJavascript
(Target=Browser). GetViewportSize→BreakVector2D X/Y→ToString(Double),
GetViewportScale→ToString(Float). Append7входов:
A=if(window.IdelPanel){window.IdelPanel.setViewport({width:
B=X String
C=,height:
D=Y String
E=,dpiScale:
F=DPI String
G=});}
ReturnValue→ExecuteJavascript.ScriptText. В результате обычные числа с
десятичной точкой, без локализованного FloatToText. Схема:
../output/session-start-four-panels/layout-03-configure-viewport.png.
Не вызывается каждый неизменный Tick: ещё предстоит ui.ready и отслеживание
изменений полного viewport/DPI. Это следующий этап, не выполненное подключение.

## 27.10.2026 — ConfigureBrowserViewport собран пользователем

По скриншоту 05:23:32 UTC функция в wbp-idelpreview создана: Browser → Is Valid → Execute Javascript (Target=Browser); Get Viewport Size → Break Vector2D → числовые To String → Append B/D; Get Viewport Scale → To String → Append F; Append Return Value → Script Text. Литералы A/C/E/G соответствуют предложенной сборке setViewport. Compile зелёный, All Saved. Это подтверждение графа в редакторе, не выполнения JavaScript или результата Play. Следующий шаг: вызов ConfigureBrowserViewport при ui.ready каждого браузера, затем при изменении полного viewport/DPI. Старые вызовы UpdateIdelLayout пока отключены.

## 27.10.2026 — BrowserSession ui.ready подключён

Пользователь подтвердил сборку и сохранение ветки On Console Message (BrowserSession): Contains с Substring `"method":"ui.ready"` → Branch; True → ConfigureBrowserViewport(Browser=BrowserSession), False → прежние проверки сообщений. Подтверждено сообщением пользователя, не проверкой Play. Следующий предложенный шаг — аналогичные отдельные ветки BrowserEnvironment, BrowserNavigation, BrowserSaved, с соответствующим Browser на входе функции. Старые обработчики сохраняются через False. Схема: output/session-start-four-panels/layout-05-three-ready.png. Обновление при изменении viewport/DPI ещё не подключено.

## 27.10.2026 — проверка Play: clipping сохраняется

По скриншоту 05:45:16 UTC окно Saved по-прежнему обрезано справа, навигация просвечивает под ним; исправление размеров не подтверждено. Скрин не подтверждает исполнение ui.ready или setViewport. Локальный App.vue устанавливает IdelPanel до send(ui.ready), но версия файлов на Windows не сверена. Предложена временная диагностика ConfigureBrowserViewport: IsValid → PrintString → ExecuteJavascript; Append.ReturnValue идёт и в PrintString.InString, и в ExecuteJavascript.ScriptText. PrintToScreen/Log=true, Duration15. Проверить после полного Stop/Play; если строка не появилась — проверить путь ui.ready, если появилась — сверить JS/числа и затем приём ui.panel.resize в соответствующем браузере. Диагностика не часть окончательной рабочей цепочки.

## 27.10.2026 — исправлен пустой Search In у ui.ready

На скриншоте 05:47:27 UTC в On Console Message (BrowserSaved) у Contains с Substring `"method":"ui.ready"` вход Search In был пуст: условие всегда False. Указано подключить Message этого события к Search In, проверить такое же соединение в BrowserEnvironment, BrowserNavigation, BrowserSession, выполнить Compile/Save и полный Stop/Play. После инструкции пользователь сообщил «всё ок». Это подтверждение пользователя после исправления; отдельный итоговый скрин размеров и проверка при изменении viewport ещё отсутствуют. Следующий этап — отправка нового viewport/DPI при их изменении.

## 2026-10-27: proposed viewport-change update (not yet built/tested in Unreal)

Create widget member variables PanelLastViewport: Vector2D default (0,0), and PanelLastDpi: Float default 0. Use new names to keep disabled legacy layout independent. Create UpdateBrowserViewportIfChanged with no inputs.

Entry.Exec -> Branch.Exec. Condition = AND(OR(GetViewportSize != PanelLastViewport [Vector2D], GetViewportScale != PanelLastDpi [Float]), viewport.X > 0, viewport.Y > 0, DPI > 0). GetViewportSize -> BreakVector2D for X/Y. Greater.B = 0. Branch.False: no action.

Branch.True -> SET PanelLastViewport = GetViewportSize -> SET PanelLastDpi = GetViewportScale -> ConfigureBrowserViewport(BrowserSession) -> ConfigureBrowserViewport(BrowserEnvironment) -> ConfigureBrowserViewport(BrowserNavigation) -> ConfigureBrowserViewport(BrowserSaved). Every Configure Target=self, Browser input uses the corresponding WebBrowser getter. Connect white Exec wires in sequence. No visibility or slot changes here.

EventTick -> UpdateBrowserViewportIfChanged(Target=self). If other active Tick calls exist, preserve them using Sequence.Then0 and put this call in Then1. Keep old UpdateIdelLayout disabled. Preserve independent ui.ready calls for all four browsers: the first Tick can occur before JS readiness, and ui.ready resends the configuration. ConfigureBrowserViewport uses the existing Append JS contract.

Compile/Save, Stop/Play, enter session, open navigation and Saved. Change viewport size and check panels fit; hidden panels must stay hidden. When size/DPI stop changing, no repeated JS calls should occur. Temporary PrintString in ConfigureBrowserViewport can show sends during resize/readiness; remove after verification, restoring IsValid -> ExecuteJavascript. No runtime/packaged confirmation yet. Diagrams: output/session-start-four-panels/layout-07-resize-check.png and layout-08-resize-send.png.

## 2026-10-27: viewport resize confirmed by user in Play

User reports UpdateBrowserViewportIfChanged connected to Tick, saved, and working. This confirms user-reported runtime result after the previous Play/resize instructions; independent screenshot/log and packaged build remain unverified. Current reproduction: new PanelLastViewport Vector2D(0,0), PanelLastDpi Float0; Tick -> valid/changed condition -> save values -> ConfigureBrowserViewport for Session/Environment/Navigation/Saved. Preserve all ui.ready calls and keep old UpdateIdelLayout disabled. Full node/pin wiring and validation are in PANEL_RESIZE_CURRENT.md, proposed viewport-change section. Next check: native screenshot button end-to-end, including PNG delivered to session owner and visible in Saved; this result is still unconfirmed.
