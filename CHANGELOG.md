# Decision log — Weather Dashboard (Task 1)

## 2026-12-14 — State tool for saved locations

- **Did:** Recorded the state-management choice for the saved-locations collection; implementation not started yet.
- **Options considered:** `useState` versus `useReducer` for the collection and each item's `idle → loading → success/error` lifecycle. Reading pointed to `docs/hooks.md` → _Basic Hooks_ (`useState`) and _Advanced Hooks_ (`useReducer`).
- **Decision & justification:** `useReducer` — at each `SavedLocation` in the collection has its own loading lifecycle (`idle`, `loading`, `success/error`), all list-update logic is kept in one place, and the reducer is straightforward to test as an ordinary function.
- **Concepts explained:** A reducer models collection and lifecycle transitions through a pure state-update function; a `SavedLocation` keeps its own fetch status and error alongside cached weather data.
- **TODO:** Use the logged decision to design the reducer actions and begin the saved-locations slice.

## 2026-12-14 — Saved-locations reducer actions

- **Did:** Defined the reducer action set for the saved-locations collection; no implementation code was written.
- **Options considered:** Separate lifecycle and collection actions versus a minimal action set; options for hydration and refetch dispatch were considered. Reading referenced the reducer approach in `docs/hooks.md` → _Advanced Hooks_ (`useReducer`).
- **Decision & justification:** Kept five actions: `add` (new location with status `idle`), `remove` (location `id`), `fetchStarted` (location `id`; status `loading`, clear the previous error), `fetchSucceeded` (location `id` plus new `weather` data; status `success`, clear the error), and `fetchFailed` (location `id` plus human-readable error string; status `error`). The separate `replaceAll` action was omitted because persisted state can be used through reducer initialization (`initialArg` plus `init`) or hydration kept outside the collection action set. `refetchRequested` was omitted because a refetch uses `fetchStarted` again.
- **Concepts explained:** Reducer actions should model state transitions; fetch side effects belong outside the pure reducer, while success and failure payloads update the corresponding location through its `id`.
- **TODO:** Design the reducer state type and action union, then verify add/remove/status transitions with a pure reducer test.

## 2026-12-14 — Weather types and action union

- **Did:** Created `src/types/weather.ts` with `Units`, `Status`, `WeatherData`, `SavedLocation`, and `LocationsAction`; no feature component logic was implemented.
- **Options considered:** Keeping the action union inline versus centralizing it in a shared type module, while preserving the fixed `SavedLocation` shape from `docs/TASK.md`.
- **Decision & justification:** Centralized the data and action types in `src/types/weather.ts`, so components and the future reducer use the same TypeScript contract.
- **Concepts explained:** A discriminated union gives each reducer action an explicit `type` and typed payload, with `weather` modeled separately so cached results can include temperature, weather code, and fetch timestamp.
- **TODO:** Implement the pure reducer and tests for add, remove, and fetch lifecycle transitions.

## 2026-12-14 — Pure saved-locations reducer

- **Did:** Created `src/state/locationsReducer.ts` with `initialLocationsState` and `locationsReducer`, implementing `add`, `remove`, `fetchStarted`, `fetchSucceeded`, and `fetchFailed`.
- **Options considered:** State as `SavedLocation[]` versus an object wrapper; direct mutation versus immutable copies; handling unknown actions and unknown IDs.
- **Decision & justification:** The state is `SavedLocation[]` because status and errors already belong to each `SavedLocation`. Unknown actions return the existing state. Collection updates are implemented immutably, and operations for unknown IDs are intended to leave the collection unchanged.
- **Concepts explained:** A reducer must remain pure: it returns new state for actual changes and does not perform fetches or other side effects. Existing objects remain untouched unless the corresponding location changes; `default` is a safe fallback for an unknown action.
- **TODO:** Refine unknown-ID handlers if needed so they return the original array, and add isolated reducer tests for every action and lifecycle transition.

## 2026-12-14 — Unknown-ID reducer behavior

- **Did:** Updated `src/state/locationsReducer.ts` so `remove`, `fetchStarted`, `fetchSucceeded`, and `fetchFailed` check for the target ID and return the existing state when it is missing.
- **Options considered:** Always creating a filtered/mapped array versus returning the original array for an absent ID.
- **Decision & justification:** Returning the original `state` for missing IDs avoids an unnecessary new array and makes unchanged-action behavior explicit while keeping the reducer pure and immutable for real changes.
- **Concepts explained:** `state.some(...)` checks whether the target exists; `filter` removes an item, and `map` creates changed copies only after the ID is known to exist.
- **TODO:** Write isolated reducer tests covering duplicate `add`, missing IDs, and all lifecycle transitions.

## 2026-12-14 — Reducer testing strategy

- **Did:** Selected the test scope for `src/state/locationsReducer.ts`; no test file was created yet.
- **Options considered:** Testing only output state transitions versus also checking immutability and reference behavior. Reading referenced `docs/README.md` → Vitest / React Testing Library and `docs/hooks.md` → `useReducer` guidance.
- **Decision & justification:** Test each known action's expected `newState` and payload, verify immutability and that nested/location objects are not mutated in place, verify that `default` returns the exact original state reference, and cover missing-ID removal, empty-list behavior, and clearing stale errors. This is part of the public reducer contract because React state updates rely on purity and reference identity.
- **Concepts explained:** Pure reducer tests compare returned state to the expected result and also protect caller state and changed-item immutability; reference equality is a useful check for no-op/default behavior, not an implementation-detail test.
- **TODO:** Create an isolated reducer test file and run it with Vitest, keeping network and React components out of these tests.

## 2026-12-14 — Reducer tests passed

- **Did:** Added isolated Vitest coverage in `src/state/locationsReducer.test.ts` for add/remove, fetch lifecycle transitions, duplicate and missing IDs, and state immutability. Ran `pnpm test`: 2 test files passed and 7 tests passed.
- **Options considered:** Individual lifecycle assertions versus a combined transition test, and explicit reference checks for no-op paths versus output-only checks.
- **Decision & justification:** Kept behavior-focused assertions on the returned state, while retaining reference checks for duplicate/missing-ID and no-op paths. The test suite validated the reducer independently of React and network code.
- **Concepts explained:** Vitest verifies the reducer contract: actual state output, payload application, unchanged previous state, and stable references for no-op operations.
- **TODO:** Add a direct default/unknown-action test through a type-safe test cast if required by the strategy, and proceed to the custom-hook or UI decision point.

## 2026-12-14 — useLocalStorage custom-hook boundary

- **Did:** Chose the architecture for persistence; no implementation code was written yet.
- **Options considered:** A generic reusable `useLocalStorage<T>` versus a locations-specific hook that owns `SavedLocation` normalization. Reading referenced `docs/hooks.md` → _Custom Hooks_.
- **Decision & justification:** Selected the generic `useLocalStorage<T>` hook. It remains reusable and independent of the `SavedLocation` structure, while loading-status normalization can stay as a separate pure function near the reducer and be tested directly.
- **Concepts explained:** A custom hook extracts storage read/write and effect behavior; domain-specific recovery of stale statuses is better kept separate when that recovery belongs to saved-location initialization rather than generic storage.
- **TODO:** Implement `useLocalStorage<T>(key, initialValue)` with safe read/write behavior, then add a pure normalization function for resetting `loading` locations to `idle`.

## 2026-12-14 — useLocalStorage contract

- **Did:** Chose the API shape for the reusable local-storage hook; no implementation code was written yet.
- **Options considered:** A `useState`-like `[value, setValue]` tuple versus an additional `removeValue` method.
- **Decision & justification:** Selected the minimal `[value, setValue]` contract. It mirrors `useState`, does not add functionality outside the task requirements, and keeps the hook signature and tests simpler.
- **Concepts explained:** The setter can retain standard React state behavior while a persistence effect synchronizes the current value to `localStorage`.
- **TODO:** Implement `useLocalStorage<T>(key, initialValue)` and tests for initial read, writes, malformed storage, and missing keys.

## 2026-12-14 — useLocalStorage implementation

- **Did:** Added generic `src/hooks/useLocalStorage.ts` with a safe JSON read in `useState`, writes through `useEffect`, and `try/catch` handling; added isolated hook tests in `src/hooks/useLocalStorage.test.ts`.
- **Options considered:** A generic read/write hook with the `[value, setValue]` contract versus domain-specific storage behavior.
- **Decision & justification:** Implemented the generic hook as planned, keeping storage mechanics reusable and SavedLocation normalization outside it.
- **Concepts explained:** Lazy `useState` initialization performs localStorage reads once on initial render, while `useEffect` persists state after the value or key changes.
- **TODO:** Run the hook tests, add normalization for stale `loading` locations, and integrate persistence with reducer initialization.

## 2026-12-14 — useLocalStorage tests passed

- **Did:** Ran `pnpm test`; all 3 test files and 12 tests passed, including the `useLocalStorage` tests.
- **Options considered:** No implementation options at this validation step; the test scope remained reading missing/invalid/valid storage and updating persisted state.
- **Decision & justification:** The generic hook implementation passed the isolated hook tests without requiring component or network dependencies.
- **Concepts explained:** Lazy state initialization reads storage before the first render, and effect-based persistence writes after state changes.
- **TODO:** Integrate stale-status normalization and reducer initialization, then test that integration.

## 2026-12-14 — Stale-status normalization location

- **Did:** Chose where saved-location status normalization belongs; no normalization or feature code was implemented yet.
- **Options considered:** Normalizing `loading` statuses inside the generic persistence hook versus using a separate pure `initLocationsState` function next to the reducer.
- **Decision & justification:** Keep `initLocationsState` beside `locationsReducer` in `src/state/locationsReducer.ts`. This preserves the generic `useLocalStorage<T>` contract and keeps all saved-location status logic together for unit testing.
- **Concepts explained:** Domain initialization belongs in the state module, while generic storage should only read and persist typed values.
- **TODO:** Before implementation, define the search/fetch behavior and test strategy, then implement normalization and reducer integration in small steps.

## 2026-12-14 — Fetch cancellation strategy

- **Did:** Selected the fetch-cleanup approach and prepared `src/api/weatherApi.ts`; no API implementation was written before this entry.
- **Options considered:** `AbortController` cancellation, stale-response ignore flags, or fetches without cleanup. Reading referenced `docs/hooks.md` → `useEffect` cleanup guidance.
- **Decision & justification:** Use `AbortController`: pass `signal` to `fetch` and call `controller.abort()` from the effect cleanup. This cancels superseded requests and requests after unmount, protects stale responses, and allows testing through `signal.aborted`.
- **Concepts explained:** Cleanup runs when dependencies change or the component unmounts; aborting the same request prevents an unnecessary network response and keeps state updates from running for stale requests.
- **TODO:** Implement a typed Open-Meteo API module, then design the search effect and loading/error UI around it.

## 2026-12-14 — Search form state and trigger

- **Did:** Chose the search form state model and prepared `src/components/SearchBar.tsx`; no component implementation was written before this entry.
- **Options considered:** Keeping city and units in `App`, using a single search form state, or separate controlled input state in `SearchBar` plus a request object in `App`.
- **Decision & justification:** `SearchBar` owns controlled `cityInput` and `units` state and submits both values. `App` owns `searchRequest` with `city`, `units`, and `requestId`, plus `searchResult`, `isSearching`, and `searchError`, so repeated submissions can retrigger the effect and stale requests can be aborted.
- **Concepts explained:** Controlled inputs keep form values in React state; `requestId` distinguishes identical repeated submissions, allowing `useEffect` dependencies to rerun the fetch.
- **TODO:** Implement `SearchBar`, then integrate its submit callback with the search effect and add tests for input, units, and submit behavior.

## 2026-12-14 — WeatherCard component

- **Did:** Created `src/components/WeatherCard.tsx` for search results, with city name, temperature, weather-code description, and save-button state.
- **Options considered:** Rendering the API temperature directly versus converting cached Celsius into imperial Fahrenheit in the component.
- **Decision & justification:** WeatherCard converts Celsius to Fahrenheit for `imperial` units and labels the result with `°C` or `°F`; the save button is disabled and relabeled when `isSaved` is true.
- **Concepts explained:** Props keep the presentation component independent of state management, and a disabled button prevents duplicate saves.
- **TODO:** Test weather-code descriptions and save-button behavior, then integrate WeatherCard into `App`.

## 2026-12-14 — Weather formatting and saved-locations UI

- **Did:** Prepared to extract weather formatting helpers and create `src/components/SavedLocations.tsx` for the saved-location list.
- **Options considered:** Formatting temperature separately from labels versus returning one formatted temperature string; displaying status inline in each card versus separate status components.
- **Decision & justification:** Export `getWeatherDescription(code)` and `formatTemperature(tempC, units)` from `src/utils/weatherFormat.ts`. Keep status rendering in each `SavedLocation` item in `SavedLocations`, with `onRefetch(id)` and `onRemove(id)` callbacks passed by props.
- **Concepts explained:** Shared pure formatting helpers avoid duplicated Celsius/Fahrenheit and weather-code logic; presentational components receive data and callbacks rather than owning fetch or persistence state.
- **TODO:** Replace duplicate formatting in `WeatherCard`, implement saved cards for loading/error/weather states, and add focused component tests.

## 2026-12-14 — Persistence integration with reducer

- **Did:** Selected the first integration step for `App.tsx`: initialize reducer state from `useLocalStorage` and synchronize changed locations back to storage with `useEffect`.
- **Options considered:** Persistence effect and normalized reducer initialization, direct writes from action handlers, or reducer initialization without synchronization.
- **Decision & justification:** Use `useLocalStorage<SavedLocation[]>('saved-locations', [])`, initialize `useReducer(locationsReducer, persistedLocations, initLocationsState)`, and use a `locations` effect to call `setPersistedLocations(locations)`. The reducer stays pure and browser persistence happens automatically after state changes.
- **Concepts explained:** Lazy reducer initialization accepts persisted domain data and normalizes stale statuses once; a persistence effect observes the resulting collection and writes it without mixing storage side effects into reducer transitions.
- **TODO:** Implement only persistence integration in `App.tsx`, validate, then add search fetching in a separate step.

## 2026-12-14 — Persistence integration complete

- **Did:** Integrated `useLocalStorage<SavedLocation[]>` and `useReducer` in `src/App.tsx`; locations now initialize through `initLocationsState` and persist through a `useEffect` on changes.
- **Options considered:** Persistence writes inside reducer/action handlers versus a collection synchronization effect in `App`.
- **Decision & justification:** Kept writes in `App`'s effect because it preserves a pure reducer and makes storage synchronization follow the resulting collection state automatically.
- **Concepts explained:** `useReducer` owns collection transitions, `useLocalStorage` owns browser persistence mechanics, and `initLocationsState` owns stale-status recovery.
- **TODO:** Integrate the search form and search `useEffect` with `AbortController`, then add saved-location refetch effects and UI callbacks.

## 2026-12-14 — Search request state

- **Did:** Chose the search trigger state shape and prepared the search integration in `App.tsx`; no search effect was implemented before this entry.
- **Options considered:** Separate `city`/`units`/counter states versus one `searchRequest` object containing `city`, `units`, and `requestId`.
- **Decision & justification:** Store a single `{ city, units, requestId }` object in `useState`. It updates all search parameters atomically and makes even a repeated identical submission trigger the effect through a new `requestId`.
- **Concepts explained:** The effect depends on the whole request object, while `AbortController` cleanup cancels a superseded or unmounted search.
- **TODO:** Integrate `SearchBar`, search loading/result/error state, and the aborted-fetch effect in `App.tsx`.

## 2026-12-14 — Search effect integration

- **Did:** Integrated `SearchBar`, `searchRequest`, loading/result/error state, `AbortController` cancellation, save dispatch, and `WeatherCard` in `src/App.tsx`.
- **Options considered:** Starting fetch synchronously in submit versus triggering fetch from a request-object effect; deriving loading state from submission versus storing it separately.
- **Decision & justification:** Kept a request-object effect with `AbortController` cleanup and set loading/result/error in the submit handler plus effect completion, so each submitted request starts once and superseded requests are aborted.
- **Concepts explained:** Search state separates form input from submitted requests, and the effect cleanup aborts the prior request when `searchRequest` changes or the component unmounts.
- **TODO:** Extract search/refetch logic if needed to address the remaining App size lint warning, then integrate SavedLocations and test UI behavior.

## 2026-12-14 — Saved-location refetch integration

- **Did:** Prepared integration of `SavedLocations` and a dedicated `useLocationsRefetch` hook for loading-state fetches.
- **Options considered:** Keeping refetch effects in `App` versus extracting them into a custom hook; using one controller per location versus a shared controller.
- **Decision & justification:** Extract the loading-location effect into `src/hooks/useLocationsRefetch.ts` and keep `Map<string, AbortController>` there. Each location gets an independent controller, avoiding duplicate fetches and allowing remove/unmount cancellation.
- **Concepts explained:** The hook starts requests for locations whose status changes to `loading`, dispatches success/failure, and removes or aborts controllers when locations disappear or the hook unmounts.
- **TODO:** Implement the hook and App callbacks, then validate formatting, lint, and tests.

## 2026-12-14 — Weather search hook extraction

- **Did:** Extracted search-state and request-effect responsibilities to the custom-hook boundary; no hook file existed before this entry.
- **Options considered:** Keeping search effects in `App`, extracting search into `useWeatherSearch`, or adding a generic abortable-request hook.
- **Decision & justification:** Implement `useWeatherSearch` in `src/hooks/useWeatherSearch.ts`. It owns the request object, loading/result/error state, `AbortController`, and repeated-submit counter, keeping network behavior isolated and `App` focused on composition.
- **Concepts explained:** A custom hook is appropriate because search fetch lifecycle and cleanup are reusable stateful behavior; `App` should consume its result and trigger method without owning controller details.
- **TODO:** Implement `useWeatherSearch`, simplify `useLocationsRefetch`, and reduce `App.tsx` to persistence, composition, and callbacks.

## 2026-12-14 — Search/refetch hooks integrated

- **Did:** Added `useWeatherSearch`, integrated `useLocationsRefetch`, extracted dashboard actions, and reduced `App.tsx` to orchestration plus persistence synchronization.
- **Options considered:** Keeping search/refetch logic in `App`, extracting only search, or extracting both effects and callbacks.
- **Decision & justification:** Extracted search and saved-location refetch behavior into custom hooks, extracted presentation into `WeatherDashboard`, and kept reducer dispatch callbacks in a small action hook. This removes lint size warnings and separates network, state, and presentation concerns.
- **Concepts explained:** Custom hooks own effect lifecycles and controllers; `App` composes hooks and components; controller maps cancel individual location requests on removal/unmount and prevent duplicate in-flight fetches.
- **TODO:** Add hook/component tests for search aborts and saved-location refetch behavior, then proceed to the Error Boundary and final UI coverage.

## 2026-12-14 — Error Boundary design

- **Did:** Selected the Error Boundary placement, fallback behavior, logging, and test-trigger design for Feature 7; no boundary code was written before this entry.
- **Options considered:** Wrapping `WeatherDashboard` from `App`, placing the boundary in `main.tsx` around the entire app, or keeping boundaries near a single feature subtree.
- **Decision & justification:** Wrap `WeatherDashboard` inside `App` so render failures show a clear dashboard fallback without crashing the rest of the application shell. The fallback displays a message and `Try again` button that resets `hasError`; `componentDidCatch` logs through `console.error`.
- **Concepts explained:** Error Boundaries catch descendant render/lifecycle errors, while event/network errors remain handled by normal UI state. The test trigger is a child component that throws during render to demonstrate the boundary.
- **TODO:** Create `src/components/ErrorBoundary.tsx`, add the render-error trigger, wrap `WeatherDashboard`, and test fallback/retry behavior.

## 2026-12-14 — Error Boundary testing strategy

- **Did:** Chose behavior-focused tests for `ErrorBoundary` in `src/components/ErrorBoundary.test.tsx`; no test file was created before this entry.
- **Options considered:** Testing internal `hasError`/state values versus asserting visible fallback and retry behavior through RTL.
- **Decision & justification:** Test only user-visible behavior: normal child content renders, the trigger or a throwing child shows the fallback and `console.error` is called, and `Try again` restores normal child rendering.
- **Concepts explained:** React class state is an implementation detail; RTL assertions verify that UI behavior changes in the DOM and that logging occurs, while `console.error` is mocked to keep test output clean.
- **TODO:** Implement the test file with stable mocks/restoration and run Vitest plus coverage.

## 2026-12-14 — Error Boundary implemented

- **Did:** Created `src/components/ErrorBoundary.tsx`, added `RenderErrorTrigger`, and wrapped `WeatherDashboard` in `App` with the boundary.
- **Options considered:** A whole-app boundary in `main.tsx` versus a dashboard subtree boundary in `App`.
- **Decision & justification:** Kept the boundary around `WeatherDashboard` as selected, with fallback UI and `Try again`; `componentDidCatch` logs errors, and the trigger throws during render to demonstrate the fallback.
- **Concepts explained:** `getDerivedStateFromError` updates fallback state, `componentDidCatch` logs render failures, and retry state remounts the wrapped children.
- **TODO:** Add Error Boundary tests for fallback, logging, retry, and trigger behavior, then run coverage and address remaining Feature 8 gaps.

## 2026-12-14 — Error Boundary tests passed

- **Did:** Added behavior-focused tests in `src/components/ErrorBoundary.test.tsx` and ran `pnpm format:fix && pnpm lint && pnpm test`.
- **Options considered:** State-focused assertions versus visible fallback/trigger/retry behavior.
- **Decision & justification:** Tests assert normal rendering, visible fallback text, mocked `console.error` calls, trigger-induced failure, and successful retry. They avoid inspecting internal `hasError` state.
- **Concepts explained:** RTL verifies the boundary from the user-visible contract; a mocked `console.error` preserves clean test output while proving logging behavior.
- **TODO:** Run coverage, add remaining component/hook/API tests for Feature 8 thresholds, and prepare final build/deployment checks.

## 2026-12-14 — Final App behavior tests

- **Did:** Replaced the App smoke test scope with behavior tests for search, units, API errors, persistence, refetch, and removal.
- **Options considered:** Mocking fetch with `vi.spyOn(globalThis, 'fetch')` versus network/MSW mocks; asserting implementation state versus visible RTL behavior.
- **Decision & justification:** Mock all fetch calls at the browser API boundary with `vi`, use RTL/userEvent for visible interactions, and assert localStorage plus rendered user outcomes. Tests cover metric/imperial search, loading/error states, save/refetch/remove, refetch failure, and reload restoration.
- **Concepts explained:** Fetch mocking prevents external network access, while behavior assertions verify the UI contract instead of hook internals. localStorage setup/cleanup keeps each test isolated.
- **TODO:** Implement the App test suite, run Vitest coverage, and fix any uncovered requirement gaps or threshold failures.

## 2026-12-14 — App tests and coverage passed

- **Did:** Updated `src/App.test.tsx` with fetch-mocked App behavior tests and ran the full test suite and coverage.
- **Options considered:** Mocking fetch at the browser API boundary versus MSW/network mocks, and asserting UI behavior versus implementation state.
- **Decision & justification:** Used `vi.spyOn(globalThis, 'fetch')` and RTL/userEvent to verify metric/imperial search, loading and API alerts, save/refetch/remove behavior, refetch failure, and localStorage restoration. The full suite passed and coverage met the task thresholds.
- **Concepts explained:** Fetch boundaries keep tests offline and deterministic; remounting or checking persisted data verifies the storage contract without coupling tests to reducer internals.
- **TODO:** Run a final build/deployment check and add the live link to the Pull Request description.
