# Переносимый Windows build — 19.11.2026

Статус: предложено, Blueprint не изменён. Фото пользователя подтверждает сбой packaged build: ERR_FILE_NOT_FOUND (-6), URL file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=fourFullscreen. Версия установленного runtime неизвестна. Исправленные Compile/Save, Play и packaged build не подтверждены.

Схемы: [путь](../output/portable-widget/01-path.png), [загрузка и упаковка](../output/portable-widget/02-load-package.png). Программный источник: ../output/portable-widget/draw.py.

В /Game/wbp-idelpreview создать Pure-функцию BuildIdelPanelURL, вход Panel:String, выход URL:String. Project Content Dir.Return Value → Append.A; Append.B=idel-widget/index.html (без начального /). Append.Return Value → Convert Relative Path to Full.In Path, In Base Path пустой. Return Value → Replace.Source String, From — один обратный слеш, To=/; Return Value → второй Append.B. Второй Append: A=file:///, C=?mode=unreal&panel=, D=Panel с входа функции; Return Value → Return Node.URL. Это локальный URL для Windows с буквой диска; UNC и другие ОС отдельно не проверены.

В существующем Event Construct вставить Sequence. Then 0…3 → Load URL.Exec четырёх браузеров; Then 4 → прежняя стартовая логика. Для каждого Load URL.New URL — результат BuildIdelPanelURL с указанным Panel; Target — соответствующая переменная Web Browser Object Reference:

| Target | Panel |
| --- | --- |
| BrowserSession | fourFullscreen |
| BrowserEnvironment | fourLeft |
| BrowserNavigation | fourNavigation |
| BrowserSaved | fourCenter |

Designer: Initial URL=about:blank у всех четырёх. Старые вызовы Load URL с абсолютным D:/… заменить; проверить Find in Blueprints по D:/UE_PROJECTS и index.html. Не грузить URL в Tick/ui.ready. Обработчики On Console Message, relay, resize и видимость сохраняются. Если в текущем Construct есть ручной запуск JS, зависящий от загрузки страницы, выполнять его через существующее ui.ready после загрузки, а не сразу после Load URL: Load URL асинхронен.

Перед упаковкой полный согласованный runtime-выпуск должен лежать в Content/idel-widget: index.html, build/, assets/, CSS и остальные файлы архива. Версию архива для следующего прогона нужно зафиксировать. Project Settings → Packaging → Advanced → Additional Non-Asset Directories to Copy → добавить idel-widget относительно Content. Нужны обычные внешние файлы, доступные Chromium; одной упаковки в .pak недостаточно. Не требуется отключать Use Pak File для ассетов сцены.

Compile/Save → упаковка в новую пустую папку → проверить физическое наличие <build>/<Project>/Content/idel-widget/index.html и всех зависимостей. Переносить весь packaged output. Проверка: другой диск и другой ПК без исходной D:/UE_PROJECTS/IDEL; запустить EXE, увидеть вход без ERR_FILE_NOT_FOUND, войти и проверить все четыре панели. Дополнительно проверить папку с пробелами/кириллицей. API требует сети. Результат записать отдельно от Play; схема не подтверждает успешный запуск.

Основание: https://dev.epicgames.com/documentation/unreal-engine/BlueprintAPI/Utilities/Paths/ConvertRelativePathtoFull и https://dev.epicgames.com/documentation/unreal-engine/API/Developer/DeveloperToolSettings/UProjectPackagingSettings?application_version=5.8 . Версию UE текущего Windows-проекта сверить при сборке.


19.11.2026, скриншот пользователя 19:22:22: в WBP_IdelPreview создана BuildIdelPanelURL, Pure включён (галочка и заголовок графа pure). Видны правильные строки file:///, ?mode=unreal&panel=, idel-widget/index.html, Replace From=обратный слеш и To=прямой слеш; цепочка данных соответствует инструкции. Белое соединение Entry → Return внутри Pure-функции допустимо; прежнее утверждение о его обязательном исчезновении ошибочно. Pure убирает Exec у узла вызова функции. Compile/Save, вызовы Load URL, Play и packaged build пока не подтверждены.


19.11.2026, сообщение пользователя: BuildIdelPanelURL скомпилирована и сохранена без ошибок. Это подтверждает Compile/Save функции, но не загрузку URL или packaged build. Следующий предложенный шаг: Event Construct → Sequence Then 0…3 → Load URL четырёх Browser с BuildIdelPanelURL; Then 4 сохраняет прежнюю стартовую цепочку. Отдельная схема: output/portable-widget/03-load-only.png. Подключение и Play пока не подтверждены.


19.11.2026, скриншот 19:28:55: Event Construct уже идёт в Sequence; Then 0 → Get Actor Of Class → SET Sky Ref → SET Time Of Day=1200.0 → Get Actor Of Class → SET Weather Ref; Then 1 → Update Idel Layout (Disabled). Предложение уточнено: сохранить обе ветки, добавить Then 2 → новый Sequence → четыре Load URL по схеме output/portable-widget/04-existing-construct.png. Не включать старый Update Idel Layout. Подключение новых загрузок, Play и packaged пока не подтверждены.


19.11.2026, скриншот пользователя 19:35:55: новый Sequence Then 0…3 подключён к четырём Load URL; Target и Panel соответствуют BrowserSession/fourFullscreen, BrowserEnvironment/fourLeft, BrowserNavigation/fourNavigation, BrowserSaved/fourCenter. URL каждого BuildIdelPanelURL соединён с New URL своего Load URL. Источник Exec нового Sequence за кадром; подключение от прежнего Sequence.Then 2 не подтверждено этим снимком. Initial URL в Designer, Compile/Save после добавления вызовов, Play и packaged build ещё не подтверждены. Следующая проверка: четыре Initial URL=about:blank, Compile/Save, Stop/Play, вход и панели.


19.11.2026, сообщение пользователя после подключения Load URL: «В Play всё работает». Зафиксировано как пользовательское подтверждение Play переносимого URL и загрузки панелей; независимый лог не предоставлен. Новый packaged build и запуск на другом ПК не подтверждены. Следующий шаг: Packaging → Additional Non-Asset Directories to Copy → idel-widget (без дубликата, относительно Content), новая папка упаковки, проверка внешних runtime-файлов и перенос всего пакета. Схема output/portable-widget/05-packaging.png. Версию runtime/архива для этого прогона ещё требуется зафиксировать.
