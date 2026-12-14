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
