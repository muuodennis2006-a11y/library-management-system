import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
} from 'react';
import { useAuth } from './AuthContext.jsx';

const ReadingListContext = createContext(null);

const GUEST_STORAGE_KEY = 'reading_list_guest';

function getStorageKey(userId) {
  return userId ? `reading_list_user_${userId}` : GUEST_STORAGE_KEY;
}

function readListFromStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      if (!action.payload || state.some((item) => item.id === action.payload.id)) {
        return state;
      }
      return [...state, action.payload];
    }
    case 'REMOVE_BOOK':
      return state.filter((item) => item.id !== action.payload);
    case 'CLEAR_LIST':
      return [];
    case 'SET_LIST':
      return Array.isArray(action.payload) ? action.payload : [];
    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const { user } = useAuth();
  const activeKey = getStorageKey(user?.id);

  const [items, dispatch] = useReducer(readingListReducer, undefined, () =>
    readListFromStorage(activeKey),
  );

  useEffect(() => {
    try {
      localStorage.setItem(activeKey, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [activeKey, items]);

  const addBook = useCallback((book) => {
    dispatch({ type: 'ADD_BOOK', payload: book });
  }, []);

  const removeBook = useCallback((bookId) => {
    dispatch({ type: 'REMOVE_BOOK', payload: bookId });
  }, []);

  const clearList = useCallback(() => {
    dispatch({ type: 'CLEAR_LIST' });
  }, []);

  const mergeGuestListOnLogin = useCallback((userId) => {
    const guestItems = readListFromStorage(GUEST_STORAGE_KEY);
    const userKey = getStorageKey(userId);
    const accountItems = readListFromStorage(userKey);

    const seen = new Set(accountItems.map((b) => b.id));
    const merged = [
      ...accountItems,
      ...guestItems.filter((b) => b && !seen.has(b.id)),
    ];

    try {
      localStorage.setItem(userKey, JSON.stringify(merged));
      localStorage.removeItem(GUEST_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }

    dispatch({ type: 'SET_LIST', payload: merged });
  }, []);

  const restoreGuestListOnLogout = useCallback(() => {
    const guestItems = readListFromStorage(GUEST_STORAGE_KEY);
    dispatch({ type: 'SET_LIST', payload: guestItems });
  }, []);

  return (
    <ReadingListContext.Provider
      value={{
        items,
        count: items.length,
        addBook,
        removeBook,
        clearList,
        mergeGuestListOnLogin,
        restoreGuestListOnLogout,
      }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const ctx = useContext(ReadingListContext);
  if (!ctx) {
    throw new Error('useReadingList must be used within a ReadingListProvider');
  }
  return ctx;
}
