# Four-browser UI modes: conflict policy

Date: 2026-10-28. Status: user reports the preceding preparation wiring saved in the Unreal editor; exact current graph and Play behavior have not been independently checked. The four connections below are instructions for the next edit, not confirmed as assembled. Latest screenshots show live apartment filter data populated and simultaneous Navigation/Filters/Saved, confirming need for mode coordination. Windows installed archive/version remains unknown. No Vue source/build/package changes made in this step.

## Contract

Weather and native toolbar stay visible after login. Main modes: Navigation, Apartments, Saved, None. Navigation may have an Environment description child. Apartments may have a BrowserSaved apartment-list child. BrowserSaved is a host, not proof that Favorites is active. Opening a child must not run main-mode preparation.

Create member Name variables MainUiMode=None and CenterUiMode=None. Values Main: None/Navigation/Apartments/Saved. Values Center: None/Saved/ApartmentList. These are proposed new variables in wbp-idelpreview, not existing Vue fields.

## Helpers and opening chains

CloseEnvironmentContent(): Entry -> ExecuteJavascript(Target=BrowserEnvironment) -> ResetApartmentsButton(self). Script:
```js
window.IdelWidget.setState({view:"home",hidden:false,visible:false});
```
It resets left view/description while keeping weather values. Programmatic apartment close uses notify=false, hence explicit native reset. Never collapse the Environment or parent self here.

Extend existing CloseSavedPanel with SET CenterUiMode=None after its collapse/reset actions. Existing CloseNavigationPanel retains collapse+navigation SetActive(false). Neither helper changes MainUiMode, since they are also called while preparing another mode. Do not reset materials.

PrepareNavigationOpen(): SET MainUiMode=Navigation -> CloseSavedPanel -> CloseEnvironmentContent.
PrepareSavedOpen(): SET MainUiMode=Saved -> CloseNavigationPanel -> CloseSavedPanel -> CloseEnvironmentContent. Center is explicitly closed first because it might contain the apartment list.
PrepareApartmentsOpen(): SET MainUiMode=Apartments -> CloseNavigationPanel -> CloseSavedPanel.
All functions have no inputs and Target=self. Each is called ONLY on the corresponding toolbar OPEN branch, before its existing JS/Visible/SetActive(true) actions. The call's white Then continues old opening chain. Repeated-close branches do not call Prepare functions.

OnNavigationRequested open: PrepareNavigationOpen -> existing Navigation.Visible/SetActive(true). Native repeated close: SET MainUiMode=None -> CloseNavigationPanel -> CloseEnvironmentContent (also clear linked description).
OnApartmentsRequested open: PrepareApartmentsOpen -> existing Environment.setState(view apartments,mode facade,hidden false) -> existing Visible/SetActive(true). Repeat close: SET MainUiMode=None -> existing Environment.setState(home,hidden false) -> ResetApartmentsButton; close Center if CenterUiMode==ApartmentList.

OnFavoritesRequested condition must be AND(CenterUiMode==Saved, IsVisible(BrowserSaved)). True: SET MainUiMode=None -> CloseSavedPanel. False: PrepareSavedOpen -> existing BrowserSession getMaterials request. Do NOT use only IsVisible(BrowserSaved), which mistakes the apartment list for Saved.
OpenSavedWithMaterials entry: Branch(MainUiMode==Saved). False: no opening. True: existing BrowserSaved setMaterials/setState(saved,hidden false) -> SET CenterUiMode=Saved -> opacity1/Visible -> heart.SetActive(true). Gate prevents delayed response reopening Saved after user switched away. Preserve owner BrowserSession/materials.

## Apartment list exception

Local useApartments.setMode emits scene.apartments.mode({mode}) and post-watch ui.apartments.state snapshot. Do not assume a new ui.apartments event on every mode click. Use existing Environment ui.apartments.state or scene.apartments.mode handler after MainUiMode==Apartments check. Snapshot supplies filters/selection/materials.

On mode list: preserve MainUiMode=Apartments and left filters/active text button. Source is `OnConsoleMessage(BrowserEnvironment)` with `"method":"ui.apartments.state"`, `"panel":"fourLeft"`, and `"mode":"list"` in Message; require `MainUiMode==Apartments`. The `scene.apartments.mode` message has only `{mode}` and lacks the current filter snapshot. Remove any competing generic relay of this apartment snapshot to BrowserSaved so ordering is controlled here. Strip the `IDEL:` prefix from the full Message, e.g. Replace(Source String=Message, From=`IDEL:`, To=empty). Execute Javascript Target=BrowserSaved with the following Script Text; in Blueprint Append use A as the exact prefix through `handleMessage(`, B as cleaned full JSON, C as `));`:

```js
Promise.resolve(window.IdelWidget.setState({view:"apartments",hidden:false,apartments:{mode:"list",detailsOpen:false}})).then(()=>window.IdelWidget.handleMessage(FULL_JSON_FROM_MESSAGE));
```

The promise is necessary: when center Vue still has `state.view==='saved'`, `PresentationPanel.applyApartmentState` deliberately applies only materials and does not change to the list. After Execute Javascript: SET CenterUiMode=ApartmentList -> Set Visibility(Target=BrowserSaved, In Visibility=Visible). Heart stays inactive. Do NOT call PrepareSavedOpen. The full packet supplies filters, selection, items, and materials; the short `setState` switches the view first. For list switch-back facade/floors: collapse Center only if CenterUiMode==ApartmentList. Do not hide active Saved from a stale apartment packet.

List close: current source `ApartmentSceneControls @close-list` calls `apartments.setMode('facade')` in BrowserSaved. That emits `scene.apartments.mode` with `"mode":"facade"`, followed by `ui.apartments.state` from `"panel":"fourCenter"`. On `OnConsoleMessage(BrowserSaved)`, require this source/message and `CenterUiMode==ApartmentList` plus `MainUiMode==Apartments`; then `CloseSavedPanel` and `Execute Javascript(Target=BrowserEnvironment)`:

```js
window.IdelWidget.setState({view:"apartments",hidden:false,apartments:{mode:"facade",detailsOpen:false}});
```

When the user switches to facade/floors directly in the left filters, `OnConsoleMessage(BrowserEnvironment)` for `scene.apartments.mode` with `mode=facade|floors` (or its full snapshot), with the same mode guard, calls `CloseSavedPanel` only; left mode already changed. Do not rely on `ui.panel.close` for list close: only `closeSaved` emits it in current source. Closing true Saved mode: MainUiMode=None, CloseSavedPanel.

## Navigation description exception

BrowserNavigation ui.presentation.description -> Branch(MainUiMode==Navigation) -> existing ExecuteJavascript Target=BrowserEnvironment: Append A=window.IdelWidget.handleMessage(, B=raw JSON from correct Navigation Message without IDEL:, C=);. No preparation/close call here. Navigation stays open. Left weather remains. Also gate Navigation ui.presentation.state forwarding to left by MainUiMode==Navigation, so late state cannot reopen left description behind Saved/filter. Existing camera request handling stays separate. Never use SetVisibility(self) for description.

## Snapshot and stale-event safeguards

Do not blindly fan-out old apartment-view snapshots into Environment/Center while MainUiMode is Saved or Navigation, since applyApartmentState can set view=apartments and reopen filters. Gate view-changing application to relevant mode; continue data.request/data.response transport and owner/material synchronization. Main mode must not be changed by ui.ready/ui.panel.resize/data.response/material sync. Preserve weather changes. Child events never invoke Prepare main functions. Center host resize/visible reports alone cannot distinguish Saved from ApartmentList.

On session ended explicitly set both mode Names=None and call existing closures/reset while preserving session screenshot/material cleanup. Do not call cleanup/resetMaterials on ordinary mode switches.

## Checks (not yet confirmed)

1. Filters -> Navigation: filters hidden, Saved hidden, weather retained, only navigation button active; selecting object shows description beside navigation.
2. Navigation -> Saved: navigation and left description hidden, weather retained, heart active.
3. Saved -> Filters: Saved hidden, Navigation hidden, filters green.
4. Filters -> list: filters and text-green remain, center displays apartment list, heart stays white.
5. Apartment list -> heart: center changes to Saved on first click; filters close.
6. Cross/list back returns to filters without losing weather; repeat-click closes primary mode and its children.
7. Heart then immediately filter/navigation: delayed materials response must not reopen Saved.
8. Switch chapter then immediately Saved: delayed description/state cannot reopen description.
9. Data/filter/favorite/screenshot contents persist across ordinary mode switches. Packaged build remains untested.

Diagrams: ../output/session-start-four-panels/ui-mode-01-prepare.png, ui-mode-02-close-left.png, ui-mode-03-heart-saved.png, ui-mode-04-apartment-list.png, ui-mode-05-description.png, and ui-mode-06-list-close.png. They describe manual Blueprint wiring and are not Play evidence.
