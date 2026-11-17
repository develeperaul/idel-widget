# Нативное сердце → материалы → BrowserSaved

26.10.2026. Родитель wbp-idelpreview, toolbar WBP_Toolbar.
У BrowserSession URL заканчивается panel=fourFullscreen; у BrowserSaved —
panel=fourCenter. Полный путь: file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=fourCenter.
Установка конкретного архива на Windows пока не сверена.

## Подтверждение запроса

Пользователь сообщил «Сделал» после настройки Button_Favorites.OnClicked →
Call OnFavoritesRequested в toolbar и события в родителе → Execute Javascript
(Target=BrowserSession), который читает getMaterials и отправляет IDEL_MATERIALS:.
Это подтверждение сборки пользователем, не получения ответа в Play.
API локальных исходников getMaterials возвращает {favorites,screenshots};
setMaterials принимает такой объект. Скриншот камеры после переноса ещё не проверен.

## Функция открытия в wbp-idelpreview

Создать OpenSavedWithMaterials с входом MaterialsJson:String.
Exec: FunctionEntry → Execute Javascript → Set Render Opacity → Set Visibility
→ SetActive.
Три первых Target: BrowserSaved (Web Browser Object Reference).
RenderOpacity.InOpacity=1.0; SetVisibility.InVisibility=Visible.
SetActive.Target: Get WBP_Toolbar → Get Button_Favorites;
Active=true. Функция SetActive принадлежит WBP_ToolbarButton, не WebBrowser.
Для ExecuteJavascript.ScriptText собрать Append с тремя строковыми входами:

A:
```js
window.IdelApartments.setMaterials(
```
B: вход функции MaterialsJson (raw JSON, не строка в кавычках).
C:
```js
);window.IdelWidget.setState({view:"saved",hidden:false});
```
Append.ReturnValue → ExecuteJavascript.ScriptText.
Схема: ../output/session-start-four-panels/favorites-03-open.png.

## Приём в существующем OnConsoleMessage(BrowserSession)

Сохранить True и Condition имеющейся проверки скриншота.
В её False вставить новую Branch для материалов. Из Message события:
StartsWith.SourceString=Message, InPrefix=IDEL_MATERIALS:, SearchCase=CaseSensitive;
ReturnValue→новая Branch.Condition.
Replace.SourceString=Message, From=IDEL_MATERIALS: (двоеточие включено),
To пусто, SearchCase=CaseSensitive. Replace.ReturnValue→
OpenSavedWithMaterials.MaterialsJson.
Новая Branch.True→OpenSavedWithMaterials.Exec (Target=self).
Новая Branch.False→прежняя обработка session.started, которая раньше получала
False проверки скриншота. Все старые data-провода сохранить.
Схема: ../output/session-start-four-panels/favorites-02-receive.png.
Пунктирный блок поясняет старую цепь; это не новый узел.

## Проверка и ограничения этапа

Compile→Save. В Play после входа нажать сердце. Ожидается показ центрального
окна «Сохранённое» и зелёное сердце после ухода курсора. Пустой массив материалов
означает пустой список; наличие карточек снимков не обещать до проверки камеры.
Проверить, что вход и запросы данных по старым веткам продолжают работать.
На этом этапе цвет отражает установленную native Visibility, не асинхронное
подтверждение выполнения JavaScript в CEF. Закрытие, повторный клик, ui.panel.close,
блокировка нижних панелей/сцены и приоритет fullscreen пока не подключены.
Согласовать их с политикой FOUR_BROWSERS.md до завершения интеграции.

## Что проверено фактически

Схемы отрисованы программно и просмотрены. Собранный JS проверен в Node VM
с подставными API: материалы передаются объектом до переключения view=saved,
hidden=false. Это не проверка Unreal. Создание функции/маршрута пользователем,
Compile, открытие в Play, карточки PNG и packaged build пока не подтверждены.
Vue-src/build/архив этим шагом не изменялись.

## Исправление по скринам18:58–18:59 UTC

Новая Branch материалов была подключена к тому же StartsWith
IDEL_NATIVE_SCREENSHOT:, что и Branch скриншота. При входе из False
скриншота этот же Boolean остаётся false, поэтому OpenSaved недостижима.
MaterialsJson также ошибочно подключён к screenshot-Replace, который
не убирает IDEL_MATERIALS:. Создать отдельную пару StartsWith+Replace
с IDEL_MATERIALS: и перенести только Condition средней Branch и вход
MaterialsJson на эту пару. Старые screenshot-провода и Exec сохранить.
Функция открытия по скрину соответствует предложенной схеме; фактическое
исполнение JS пока не подтверждено. Compile→Save→проверить сердце в Play.

## 27.10.2026 — открытие подтверждено; повторное сердце (предложено)

Пользователь подтвердил открытие Сохранённого после исправления отдельной
пары StartsWith/Replace. Режим запуска и содержимое списка отдельно не уточнены.
Теперь изменить существующее OnFavoritesRequested в wbp-idelpreview:
Event.Exec→Branch.Exec, Condition=IsVisible(Target=BrowserSaved).
True→SetVisibility(BrowserSaved,Collapsed)→SetActive(Button_Favorites,false).
False→прежний ExecuteJavascript(BrowserSession), запрашивающий IDEL_MATERIALS:.
Get WBP_Toolbar→Get Button_Favorites→SetActive.Target. Не создавать новое
событие вместо существующего; снять его прежнюю прямую Exec-связь с JS.
OpenSavedWithMaterials и приём материалов сохраняются. Схема:
../output/session-start-four-panels/favorites-04-toggle.png.
Compile→Save. Проверить цикл: открыть → закрыть → увести курсор (обычный фон)
→ открыть снова. Toggle ещё не подтверждён. Закрытие другими путями и
modal/input не подключены. Защита от повторных запросов до прихода материалов
и различение Saved/List общего BrowserSaved также требуют дальнейшего этапа.
