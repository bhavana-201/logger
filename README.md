# EDS Log Viewer — Technical Specification
**Version 1.0 · April 2026**

---

## 1. Overview

A local, React-based log viewer built with the Earth Design System (EDS). Reads a deeply nested local directory structure (`Date > Hour > App.log`) using `<input type="file" webkitdirectory />`, parses and categorises logs (INFO, WARN, ERROR), and displays them in a searchable, filterable table.

| Constraint | Detail |
|---|---|
| Browser support | Broad support (Chrome, Edge, Firefox, Safari) — `<input webkitdirectory />` |
| Persistence | Zero — no IndexedDB or LocalStorage. Refresh requires re-picking the folder. |
| Scale | < 1 week of logs, approx 30–50 MB total |
| State management | React Context + `useMemo` — no Redux or RTK |
| Threading | Main thread only — no Web Workers for v1 |

---

## 2. Folder Structure

The user picks a root folder. The scanner builds a metadata tree without reading file contents upfront.

```
root/
├── 09-Apr-2026/
│   └── 05-00/
│       ├── main.log
│       └── renderer.log
├── 08-Apr-2026/
│   ├── 17-00/
│   │   ├── main.log
│   │   └── go.setmore.com-webview.log
│   ├── 14-00/
│   └── 12-00/
└── 07-Apr-2026/
    └── 23-00/
```

| Level | Maps to |
|---|---|
| root | Folder picked by user via `<input type="file" webkitdirectory />` |
| Day folder | e.g. `08-Apr-2026` — parsed from `file.webkitRelativePath` |
| Hour folder | e.g. `17-00` — parsed from `file.webkitRelativePath` |
| Log file | e.g. `main.log` — read on demand via `file.text()` |

`folderTree` object built by `openDirectory()`:

```js
const folderTree = {
  "09-Apr-2026": ["05-00"],
  "08-Apr-2026": ["17-00", "14-00", "13-00", "12-00"],
  "07-Apr-2026": ["23-00", "22-00"]
}
// Both levels sorted descending — latest first
```

---

## 3. Architecture

### 3.1 Ingestion Layer

**`fileScanner.js`**
- `scanFiles(fileList)` — iterates over the flat `FileList` from the browser, builds `folderTree` using `webkitRelativePath`
- `readHourFolder(day, hour)` — reads all `.log` files in one hour folder using `file.text()`
- Skips files where `file.size === 0`
- API: HTML Input API — `webkitdirectory`, `file.webkitRelativePath`, `file.text()`

**`logParser.js`**
- Splits log chunks on blank lines (`\n\n`) to capture multi-line stack traces and JSON payloads
- Regex: `^(\d{2}/\d{2}/\d{2}, \d{2}:\d{2}:\d{2}\.\d{3})::(info|warn|error)::(.*)`
- Fallback: chunks that fail regex are appended to the `message` of the previous valid log object
- No external dependencies — pure string parsing

---

### 3.2 State Layer — `LogContext.jsx`

React Context is the data bus. Components read state and call actions — no component owns data independently.

**Core state (`useState`)**

| Variable | Type | Purpose |
|---|---|---|
| `folderTree` | `object` | Day → hours[] map, built on folder pick |
| `logs[]` | `array` | Flat array of all parsed log objects loaded so far |
| `loadedHours` | `Set` | Day/Hour combos already parsed — prevents duplicate reads |
| `selectedDate` | `string` | Drives which day's data is loaded — replaces all rows on change |
| `searchQuery` | `string` | Debounced string from Searchbar — filters filename + message |
| `categoryFilter` | `string` | `"all" \| "info" \| "warn" \| "error"` — single toggle |
| `visibleRows` | `number` | Grows on scroll — controls table slice |
| `isLoading` | `boolean` | True while `readHourFolder` is running — blocks scroll trigger |
| `error` | `object \| null` | `{ hour, message }` — drives EDS inline error banner |

**Derived state (`useMemo`) — one memo per concern**

| Variable | Type | Purpose |
|---|---|---|
| `filteredLogs` | `array` | `logs[]` filtered by `selectedDate` + `searchQuery` + `categoryFilter` |
| `stats` | `object` | `{ error, warn, info }` counts from `filteredLogs` only |
| `visibleLogs` | `array` | `filteredLogs.slice(0, visibleRows)` — what the table renders |

**Actions exposed via context**

- `pickFolder(files)` — handles the `<input>` change event, builds `folderTree`
- `selectDate(date)` — clears `logs[]`, resets `visibleRows`, triggers first hour load
- `loadNextHour()` — reads next unparsed hour, called by Intersection Observer
- `setSearchQuery(q)` — updates `searchQuery` (debounce lives in `Searchbar.jsx`)
- `setCategoryFilter(f)` — single toggle update

**What does NOT live in context**
- Debounce logic — stays in `Searchbar.jsx`
- Row expand / click state — local to `LogTable.jsx`
- File reading and parsing — `fileScanner.js` and `logParser.js` are plain utility functions

---

### 3.3 UI Layer

**`Header.jsx`**
- App title only — no controls

**Main section**
- `Searchbar` — 300ms debounce, filters filename + message simultaneously
- `SummaryBar.jsx` — EDS Stat Cards showing Error / Warn / Info counts from derived `stats`
- Category filter — single toggle: ALL | INFO | WARN | ERROR

**`LogTable.jsx`**
- Columns: Date (EDS DatePicker) | Filename | Timestamp | Category (EDS badge) | Message
- Date column picker drives `selectedDate` — replaces all rows on change
- Badge colours: `red` = ERROR, `orange` = WARN, `blue` = INFO
- Renders `visibleLogs` only (`filteredLogs.slice(0, visibleRows)`)
- Sentinel `<div>` at bottom triggers Intersection Observer
- EDS Empty State shown when `filteredLogs.length === 0`

---

## 4. Data Structures

**Normalised log object**

```js
{
  id:         "08-Apr-2026/10-00/main.log:1",  // deterministic: day/hour/file:lineNum
  timestamp:  "2026-04-08T10:04:40.594",       // ISO parsed
  category:   "info",                          // lowercased
  source:     "::Action Dispatched::",
  fileName:   "main.log",
  message:    "'USER_AWAY'",
  folderDay:  "08-Apr-2026",
  folderHour: "10-00"
}
```

---

## 5. Scroll Pagination Flow

Intersection Observer fires once when the sentinel div enters the viewport — no scroll event math required.

```
1. User picks date → selectDate() clears logs[], resets visibleRows
2. Load latest 2 hours → parse → push to logs[] → render first 100 rows
3. Sentinel div enters viewport → IntersectionObserver fires
4. Guard: if (entry.isIntersecting && !isLoading) loadNextHour()
5a. If filteredLogs.length > visibleRows → increment visibleRows only (no fetch)
5b. If all parsed rows shown AND unparsed hours remain → readHourFolder(next hour)
6. Append new logs to logs[] → add hour to loadedHours Set → UI auto-extends
```

---

## 6. Browser APIs

| API | Usage |
|---|---|
| HTML Input API | `webkitdirectory`, `file.webkitRelativePath`, `file.text()`, `file.size` |
| Intersection Observer API | Sentinel div at table bottom — fires once on viewport entry to trigger `loadNextHour()` |

Both APIs are native — zero external dependencies for data acquisition.

**Browser compatibility**

- Broad Support — Chrome, Edge, Firefox, and Safari support `webkitdirectory`
- No specialized "restricted folder" errors — user-approved upload bypasses system sandbox restrictions

---

## 7. Performance & Edge Cases

| Concern | Mitigation |
|---|---|
| Large single files (1.7 MB+) | 300ms debounce on search + `useDeferredValue` prevents keystroke jank |
| Duplicate hour parsing | `loadedHours` Set — navigating away and back does not re-read files |
| Empty files | `fileScanner` skips `file.size === 0` |
| Failed file read | Caught per-hour — EDS inline error banner, no full app crash |
| Concurrent scroll triggers | `isLoading` boolean blocks Observer from firing `loadNextHour()` twice |
| Selector performance | One `useMemo` per derived concern — not one giant memo for all derived state |

---

## 8. Out of Scope — v1

- Web Workers — add if main-thread jank is observed in production
- IndexedDB — zero-persistence is intentional for a local log tool
- Redux / RTK — no mutations, no CRUD; Context is sufficient
- Firefox / Safari support — internal Chromium tooling
- Log deletion or editing — read-only viewer