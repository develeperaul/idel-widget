# Нативная кнопка скриншота — подключение к BrowserSession

26.10.2026. Ассет родителя: wbp-idelpreview; toolbar: WBP_Toolbar.
Точный установленный архив на Windows не сверялся. Требуется существующий
публичный window.IdelApartments.beginCapture (проверен в локальных исходниках).
Никаких изменений Vue-src или пересборки в этом шаге не делалось.

## Подтверждено

- По скринам: HandleScreenshotCommand(JsonString) читает params.captureId,
  сохраняет ScreenshotCaptureId, запускает Shot и таймер FinishScreenshotCapture.
- По скрину: FinishScreenshotCapture находит PNG, сохраняет путь и учитывает
  его в SessionScreenshotPaths; раньше Execute Javascript.Target был BrowserToolbar.
- Пользователь сообщил, что заменил этот Target на BrowserSession и сохранил.
  Нового скрина замены и проверки PNG от нативной кнопки пока нет.
- Полный Script Text завершения на Zoom-4 не читается; перед ошибкой приёмки
  проверить крупным планом реальный вызов setScreenshot/loadScreenshot и captureId.

## 1. Событие камеры в toolbar

Если ещё не собрано: WBP_Toolbar.Designer → кнопка камеры → имя Button_Screenshot,
IsVariable=true. В WBP_Toolbar создать dispatcher OnScreenshotRequested без
параметров, Compile. Выбрать кнопку → Events → On Clicked → +.
On Clicked(Button_Screenshot).Exec → Call OnScreenshotRequested.Exec, Target=self.
Compile → Save. Создание этой цепи пользователем пока не подтверждено.

## 2. Запрос через BrowserSession

В wbp-idelpreview.Designer выбрать экземпляр WBP_Toolbar → Events →
+ On Screenshot Requested. В EventGraph: событие.Exec → Execute Javascript.Exec,
Get BrowserSession.output → Execute Javascript.Target.
Script Text целиком:

```js
(() => {
  const api = window.IdelApartments;
  if (!api || typeof api.beginCapture !== 'function') {
    console.error('IDEL_NATIVE_SCREENSHOT_ERROR: API not ready');
    return;
  }
  const captureId = 'native-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10);
  if (!api.beginCapture({ captureId })) return;
  console.log('IDEL_NATIVE_SCREENSHOT:' + JSON.stringify({
    method: 'scene.screenshot',
    params: { captureId }
  }));
})();
```

Схема: ../output/session-start-four-panels/screenshot-01-request.png.
Вызов beginCapture происходит до console.log, ID совпадает с передаваемым в UE.
Если API не готов или регистрация отвергнута, команда не отправляется.
Это служебное сообщение консоли IDEL_NATIVE_SCREENSHOT:, не обычная команда
bridge.js с IDEL:. Оно не отправляет window idel-command и не требует relay.
Владелец результата и pending capture — один BrowserSession, не BrowserToolbar.

## 3. Приём перед прежней цепочкой BrowserSession

Использовать существующее On Console Message(BrowserSession); не создавать
дублирующее событие. Отсоединить только его белый Exec от прежней первой ноды,
вставить Branch: событие.Exec → Branch.Exec. Все старые data-соединения оставить.
String Starts With: Source String=Message этого события,
In Prefix=IDEL_NATIVE_SCREENSHOT:, Search Case=Case Sensitive.
Return Value → Branch.Condition.
True → HandleScreenshotCommand(Target=self).Exec.
Message → String Right Chop.Source String; Count=23;
Right Chop.Return Value → HandleScreenshotCommand.Json String.
False → вход Exec той прежней первой ноды, которая раньше получала белый
провод непосредственно от On Console Message. Старые session/data цепи сохранить.
Source и Line не использовать вместо Message. Если они уже нужны старому
обработчику — существующие соединения не удалять.
Схема: ../output/session-start-four-panels/screenshot-02-route.png.
Пунктирный блок на схеме — пояснение старой точки подключения, не Blueprint-нода.

## 4. Сохранение и проверка

Compile → Save. В Play войти в сессию, один раз нажать камеру; ожидается новый
PNG в Saved/Screenshots/WindowsEditor (точную папку текущей платформы сверить).
Результат должен поступать в BrowserSession с тем же captureId. В имеющемся
callback при сохранённом diagnostic console.log ожидается IDEL_SCREENSHOT_RESULT
true (его точный код пока не читается на скрине). Сохранённое/сердце и передача
материалов BrowserSaved проверяются отдельно; появления списка эта цепь сама
по себе не подтверждает. Зелёное постоянное выделение камеры не включать:
это разовое действие. Серия одновременных снимков существующей цепью с одним
ScreenshotCaptureId не проверялась; первый тест — одиночное нажатие.

## Фактическая верификация этой инструкции

Диаграммы отрисованы программно и просмотрены; длина префикса проверена:23.
JavaScript проверен в Node VM с подставным API: beginCapture перед командой,
совпадение captureId, отсутствие команды без API и при beginCapture=false.
Это не проверка Unreal/CEF. Сборка нового графа, PNG, попадание в материалы
и packaged build после переноса ещё не подтверждены.

## Исправление по скрину18:15:51 UTC

ExecuteJavascript с BrowserSession был ошибочно добавлен в WBP_Toolbar, где
этого экземпляра нет; компилятор сообщает missing variable BrowserSession.
В toolbar оставить только OnClicked(Button_Screenshot) → CallOnScreenshotRequested.
Удалить ошибочный getter; ExecuteJavascript со Script Text вырезать и вставить
в wbp-idelpreview.EventGraph. В родительском Designer выбрать WBP_Toolbar →
Events → + OnScreenshotRequested и подключить Exec к перенесённому JS.
Get BrowserSession взять из Variables именно родителя → JS.Target.
Не создавать пустую BrowserSession в toolbar. Compile/Save сначала toolbar,
затем родитель. Исправление ещё не подтверждено.

## Уточнение по скрину18:20:32 UTC

Пользователь подтвердил перенос JS в wbp-idelpreview, сохранение и исчезновение
ошибки. На показанном OnConsoleMessage(BrowserSession) старый белый Exec ведёт
в Print String. При вставке новой Branch её False подключить именно к этому
существующему Print String; сохранить прежние Message-провода и всю последующую
обработку. True направить в HandleScreenshotCommand с RightChop(Message,23).
Приём служебного сообщения и новый PNG пока не подтверждены.

## Вариант с Replace — текущая сборка пользователя

По согласованию вместо RightChop допускается Replace после StartsWith:
SourceString=Message, From=IDEL_NATIVE_SCREENSHOT: (с двоеточием), To=пусто,
SearchCase=CaseSensitive. ReturnValue→HandleScreenshotCommand.JsonString.
StartsWith.ReturnValue→Condition новой Branch. Скрин18:29:39 UTC показывает
пропущенное двоеточие в Replace.From и не показывает провод StartsWith→Condition.
Эти исправления ещё не подтверждены. False новой Branch направлен прямо
в прежнюю Branch session.started; диагностический PrintString можно пропустить.

## 2026-10-27 user confirmation

User reports screenshot flow works after instructions for two different captures visible in Saved. User-reported Play confirmation; no independent file inspection or packaged-build confirmation.
