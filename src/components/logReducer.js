export const initialState = {
  sortedTree: {},
  fileMap: {},
  logs: [],
  loadedHours: new Set(),
  selectedDate: null,
  searchQuery: "",
  categoryFilter: "all",//all, info, warn, error,
  isLoading: false,
  error: null,
};

export function logReducer(state, action) {
  switch (action.type) {
    case "PICK_FOLDER":
      return { ...state, folderTree: action.payload.sortedTree, fileMap: action.payload.fileMap, logs: [], selectedDate: null };

    case "SELECT_DATE":
      return { ...state, selectedDate: action.payload, visibleRows: 100, loadedHours: new Set() };

    case "APPEND_LOGS":
      return { ...state, logs: [...state.logs, ...action.payload] };

    case "SET_SEARCH":
      return { ...state, searchQuery: action.payload};

    case "SET_CATEGORY":
      return { ...state, categoryFilter: action.payload };

    case "SET_LOADING":
      return { ...state, isLoading: action.payload };

    case "INCREMENT_VISIBLE":
      return { ...state, visibleRows: state.visibleRows + 100 };

    case "SET_ERROR":
      return { ...state, error: action.payload };

    default:
      return state;
  }
}

