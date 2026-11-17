# Временное отключение старых Browser в wbp-idelpreview

27.10.2026. Запрошено пользователем: скрыть старые WebBrowser и отключить
их вызовы через Disabled, сохранив графы. Пока это инструкция, не подтверждение
изменений в Unreal. Повторное сердце также ещё не подтверждено пользователем.

## Сохранить включёнными

BrowserSession(fourFullscreen), BrowserEnvironment(fourLeft),
BrowserNavigation(fourNavigation), BrowserSaved(fourCenter), native WBP_Toolbar.
BrowserSaved/Navigation имеют управляемую видимость; Collapsed по Designer
для них не значит, что нужно отключать их работающие обработчики.

## Designer: старые экземпляры

Существующие BrowserToolbar, BrowserApartmentLeft, BrowserApartmentRight,
BrowserExit, BrowserDescription, BrowserApartmentList: Visibility=Collapsed,
IsEnabled=false. Имена подтверждались прежними скринами, актуальное наличие
каждого нужно сверить в Hierarchy. Не удалять экземпляры/ассеты на этом этапе.
Collapsed и IsEnabled=false не уничтожают WebBrowser, не останавливают JS
и не гарантируют выгрузку страницы. Цель этого шага — выключить старый UI
и его native вызовы; это ещё не снижение количества CEF-экземпляров.

## Разрешить Disable для узлов

Edit→Editor Preferences, искать `disabling` / `disable`. Включить
Allow Explicit Impure Node Disabling; в новых версиях отображаемое имя
Show Node Enable/Disable Options. Настройка Blueprint Editor, не Project Settings.
ПКМ по узлу с Exec-пинами→Disable (Do Not Compile); ожидается Disabled/серый вид.
Источник API Epic: https://dev.epicgames.com/documentation/unreal-engine/API/Editor/BlueprintGraph/UBlueprintEditorSettings
Официальный issue UE-120832 отмечает прежнюю проблему отключения узлов внутри
функций (Affects4.26); версия текущего UE не сверена, поэтому реальное исполнение
после Compile/Play проверить. Если Disabled-узел внутри функции всё же исполняется,
обойти его белым Exec-проводом в качестве отдельного исправления.

## Найти только старые действия

В Variables выбрать старый Browser→ПКМ→Find References. Пройти результаты,
включая функции, и отключить вызывающие действия, относящиеся к этому Browser:
Execute Javascript, Load URL и layout-изменения старых слотов; показывающие
Set Visibility(Visible) и включающие Set Is Enabled(true). Отключается потребитель
Get-ссылки с Exec-пинами; сам pure getter не требуется выключать.
Узлы, явно скрывающие старые Browser через Collapsed, можно сохранить.
Если старый Browser входит в общий массив со свежими панелями, убрать только
старые элементы; общий обработчик не выключать. В старых OnConsoleMessage
отключать вызовы старых обработчиков в их ветках, не определения общих функций.
Схема примера: ../output/session-start-four-panels/legacy-browser-disable.png.

Особо проверить видимые на прошлых скринах resetMaterials BrowserToolbar в
session.ended и relay data.response на BrowserToolbar/ApartmentLeft/ApartmentRight:
их старые вызовы отключить. Это не создаёт отсутствующую новую пересылку на
четыре текущие панели: её миграция остаётся отдельной работой. BrowserNavigation
в том же relay — текущая панель, её вызов не выключать.

Не отключать целиком OnConsoleMessage(BrowserSession), IsVisibleStarterWidgets,
CleanupSessionScreenshots, HandleScreenshotCommand, FinishScreenshotCapture,
OpenSavedWithMaterials, новые screenshot/materials Branch, native toolbar events.
UpdateIdelLayout/HideBrowsersExcept и общие layout-функции нужно проверить внутри,
а не отключать целиком: они могут обслуживать актуальные панели.

## Проверка

Compile→Save. В Play войти, проверить показ нового toolbar/environment,
открытие/закрытие Navigation и показ Saved; старые панели не должны появляться.
При ошибках проверить, что отключались именно legacy-вызовы, а не общие
обработчики. Направление скриншота в BrowserSession сохраняется. Полная миграция
relay, размеры, модальность, старые callback и packaged ещё не подтверждены.
