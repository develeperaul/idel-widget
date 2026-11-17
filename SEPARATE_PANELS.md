> Исторический выпуск отдельных панелей. Для новой согласованной схемы4Browser см. FOUR_BROWSERS.md.

# Приложение с отдельными панелями — 26.10.2026

Актуальный выпуск: `idel-widget-2026-10-26-separate-panels-full.zip`.
Это заново собранное приложение, а не переименованный исторический архив.
По запросу пользователя возвращена схема «одна панель — один Web Browser».
Режимы hudLeft/hudToolbar/hudNavigation/hudRight/hudOverlay отключены в точке входа,
их CSS не подключается и не входит в выпуск. BrowserSession снова единственный
владелец кэша. UMG-тулбар не входит в приложение и не требуется для этого выпуска.
Копия отвергнутого текущего варианта специально не создавалась по просьбе пользователя.
Существовавшие ранее файлы/архивы не удалялись.

## Установка в Unreal

1. Остановить Play/Standalone.
2. Распаковать содержимое нового ZIP непосредственно в
   `D:\UE_PROJECTS\IDEL\Content\idel-widget\`: index.html должен оказаться
   прямо в этой папке, рядом с build/, assets/ и CSS. Не создавать лишний
   вложенный уровень idel-widget/idel-widget.
3. В каждом соответствующем UMG Web Browser вернуть индивидуальный Initial URL
   из таблицы. Не оставлять panel=hud*. Старые hud URL не являются псевдонимами
   новых страниц; неизвестный panel в приложении имеет обычный fallback full.
4. Не ставить всем компактным Browser размер экрана. Render Scale=(1,1),
   Size to Content=false. Прозрачность не заменяет правильную область hit test.
5. Compile/Save WBP и полностью перезапустить Play/Standalone: уже открытый
   браузер может держать прежнюю страницу. Копирование файлов не меняет Blueprint.

Общая база URL (к ней добавить значение panel из таблицы):

```text
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=
```

## Каждая основная панель отдельно

| Содержимое | UMG Browser | panel | Базовый размер при1920×1080 |
|---|---|---|---|
| Стартовый экран и вход в сессию | BrowserSession | session | viewport |
| Погода, время, сезоны и шапка Идель | BrowserEnvironment | environment |297×312|
| Нижний левый тулбар | BrowserToolbar | toolbar |294×106|
| Категории и навигация | BrowserNavigation | navigation |910×180|
| Описание выбранной точки | BrowserDescription | description |297×280|
| Сохранённое | BrowserSaved | saved | viewport, активен только при открытии |
| Галерея | BrowserGallery | gallery | viewport, активен только при открытии |
| Кнопка выхода | BrowserExit | exit |96×100|
| Компас | BrowserCompass | compass |56×64|

Погода не содержит описания, квартирных фильтров и этажей. Сохранённое,
галерея и вход не объединены в BrowserSession: это отдельные страницы.
BrowserSession после session.started переходит в завершённый экран, его
UMG-слой скрывается Collapsed; не пересоздавать/перезагружать его ради показа
Saved, так как он обслуживает кэш. Saved обслуживается BrowserSaved.

Расположение компактных панелей: environment Anchors/Alignment(0,0),
Position(40,40); toolbar Anchors/Alignment(0,1),Position(40,-40);
navigation Anchors/Alignment(0.5,1),Position(0,-40);
description Anchors/Alignment(0,0),Position(40,355);
exit Anchors/Alignment(1,1),Position(-40,-40).
Это базовые значения, не подтверждение текущих настроек проекта. Старый
UpdateIdelLayout и DPI необходимо сверить перед проверкой размера в Unreal.

### Примеры полных URL

```text
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=session
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=environment
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=toolbar
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=navigation
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=description
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=saved
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=gallery
file:///D:/UE_PROJECTS/IDEL/Content/idel-widget/index.html?mode=unreal&panel=exit
```

## Квартирные части также доступны отдельно

| panel | Содержимое | Базовый размер/примечание |
|---|---|---|
| apartmentFilters | Фильтры квартир |297×546|
| apartmentFloors | Выбор этажей |297×546|
| apartmentSections | Секции квартир |910×122|
| apartmentStatus | Статусы квартир |190×100|
| apartmentCard | Компактная карточка |227×764, фактическая видимость зависит от выбранной квартиры|
| apartmentList | Список квартир |1223×1000|
| apartmentDetails | Подробная карточка |viewport|

Для отложенной загрузки списка/подробностей использовать &defer=1 и реальное
состояние квартиры из Blueprint, не фиксированный тестовый propertyId.
API состояния, resize, request/response сохранены. Исторические apartmentLeft
и apartmentRight оставлены совместимыми, но не нужны для схемы отдельных частей.
Не путать их со снятыми с эксплуатации hudLeft/hudRight.

## Blueprint, что важно вернуть после эксперимента с5Browser

ZIP содержит только приложение и документацию, не .uasset. Он НЕ откатывает
уже изменённые Target/Visibility/Exec-провода wbp-idelpreview.

- Показ/скрытие Saved снова адресует BrowserSaved, не BrowserSession.
- JS описания адресует BrowserDescription, не BrowserEnvironment.
- Выход показывается BrowserExit, а не BrowserApartmentRight.
- Показ/скрытие BrowserSession соответствует входу/окончанию сессии.
- data.request от потребителей адресуется BrowserSession.IdelData.handleRequest;
  data.response раздаётся реальным потребителям через IdelData.receive.
- Квартирные состояния применяются к соответствующим отдельным Browser.
- Вновь созданные WBP_Toolbar/WBP_ToolbarButton не удалять автоматически;
  они не подключаются этим ZIP. Не накладывать нативный и Browser-тулбар друг на друга.

Точный обратный граф сверять по текущим скриншотам, не считать все прежние
исторические инструкции из PANELS.md одновременно активными. Этот выпуск
отменяет схему5Browser; готовность восстановления Unreal ещё не подтверждена.

## Что проверять после переноса

Вход → отдельные погода/тулбар/навигация; выбор нескольких секций;
описание; многократное открытие/закрытие Saved и галереи; выход.
Затем повторить в Standalone, проверить клики по маркерам и вращение камеры
в свободной области. Полноэкранные неактивные окна должны быть Collapsed.
Не максимизировать активный Play: ранее был D3D12 ResizeBuffers crash.

Пользователь ранее сообщал о сбое при большом количестве WebBrowser. Возврат
отдельных панелей не является исправлением этой ошибки и не подтверждает
работоспособность большого количества экземпляров в Standalone.
Тесты Chrome проверяют веб-приложение; Unreal/Standalone/packaged/touch — отдельно.

## Фактическая локальная проверка выпуска

26.10.2026: npm run build; npm test; node panels.test.cjs; node layout.test.cjs;
node apartment-views.test.cjs; node apartment-panels.test.cjs;
node presentation-panels.test.cjs — все PASS. Использовались тестовые данные
и mock host. Архив проверяется отдельно по CRC и совпадению с runtime.
Play, Standalone и Windows WBP этим не проверялись.
