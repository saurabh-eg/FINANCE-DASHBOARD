/*
  💡 APP CONTEXT — The "Brain" of the Application
  ─────────────────────────────────────────────────
  This file contains ALL the application state management.
  
  Architecture Pattern: "Provider Pattern"
  ────────────────────────────────────────
  1. Create a Context (a container for shared state)
  2. Create a Provider component (wraps the app, provides state)
  3. Create a custom hook (useApp) for easy access
  
  Any component in the app can access state like:
    const { state, dispatch } = useApp();
  
  This avoids "prop drilling" — imagine passing transactions
  from App → Layout → Page → FilterBar → each filter input.
  With Context, FilterBar just calls useApp() directly.

  💡 useReducer vs useState
  ─────────────────────────
  useState is fine for simple state: const [count, setCount] = useState(0)
  
  But when state is complex (multiple related values that need
  to update together), useReducer is better because:
  - All state updates are centralized in ONE function (the reducer)
  - Each update has a name (action type) → easier to debug
  - You can't accidentally make inconsistent updates
  - It's the same pattern as Redux (good to know for interviews!)
*/

import { createContext, useContext, useReducer, useEffect } from 'react';
import toast from 'react-hot-toast';
import { initialTransactions } from '../data/mockData';

// ─── Initial State ───
// This is what the app starts with before any user interaction.
const getInitialState = () => {
  // Try to load from localStorage (data persistence)
  const saved = localStorage.getItem('fintrack_state');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      return {
        ...parsed,
        // Always reset filters on page load (better UX)
        filters: { search: '', category: 'all', type: 'all', month: 'all' },
        // Ensure sortConfig exists (may be missing from older saved state)
        sortConfig: parsed.sortConfig || { key: 'date', direction: 'desc' },
      };
    } catch (e) {
      console.warn('Failed to parse saved state, using defaults');
    }
  }

  return {
    transactions: initialTransactions,
    role: 'admin',  // Default to admin so they can see all features on first load
    theme: window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
    filters: {
      search: '',
      category: 'all',
      type: 'all',
      month: 'all',
    },
    sortConfig: {
      key: 'date',
      direction: 'desc', // newest first
    },
    isInitialLoading: true, // true on first load
    isActionPending: false, // true during CRUD
  };
};

/*
  💡 THE REDUCER — Controls ALL state transitions
  ────────────────────────────────────────────────
  A reducer is a pure function: (currentState, action) → newState
  
  It takes the current state and an "action" (an object with a `type`
  and optional `payload`), and returns a NEW state object.
  
  CRITICAL RULE: Never mutate state directly! Always return a new object.
  That's why we use the spread operator (...state) — it copies the existing
  state and we only override what changed.
  
  Example:
    dispatch({ type: 'SET_ROLE', payload: 'viewer' })
    → reducer sees type 'SET_ROLE', returns { ...state, role: 'viewer' }
*/
const appReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_TRANSACTION':
      return {
        ...state,
        transactions: [action.payload, ...state.transactions],
      };

    case 'EDIT_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.map(t =>
          t.id === action.payload.id ? action.payload : t
        ),
      };

    case 'DELETE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.filter(t => t.id !== action.payload),
      };

    case 'SET_ROLE':
      return { ...state, role: action.payload };

    case 'SET_THEME':
      return { ...state, theme: action.payload };

    case 'SET_FILTERS':
      return {
        ...state,
        filters: { ...state.filters, ...action.payload },
      };

    case 'RESET_FILTERS':
      return {
        ...state,
        filters: { search: '', category: 'all', type: 'all', month: 'all' },
      };

    case 'SET_SORT':
      return { ...state, sortConfig: action.payload };

    case 'SET_INITIAL_LOADING':
      return { ...state, isInitialLoading: action.payload };

    case 'SET_ACTION_PENDING':
      return { ...state, isActionPending: action.payload };

    default:
      // If an unknown action type is dispatched, log a warning
      console.warn(`Unknown action type: ${action.type}`);
      return state;
  }
};

// Create the Context — this is the "container"
const AppContext = createContext(null);

/*
  💡 AppProvider Component
  ────────────────────────
  This wraps the entire app in <AppProvider>...</AppProvider>
  and provides state + dispatch to all children.
  
  It also handles side effects:
  - Persisting state to localStorage on every change
  - Syncing the <html> data-theme attribute for CSS dark mode
*/
export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, null, getInitialState);

  /*
    💡 useEffect — Side Effects
    ───────────────────────────
    useEffect runs AFTER the component renders.
    The dependency array [state.theme] means this only runs
    when state.theme changes — not on every render.
    
    Side effects = anything outside React's render cycle:
    - DOM manipulation
    - localStorage
    - API calls
    - Timer/intervals
  */
  
  // Sync theme to <html> attribute (for CSS to pick up)
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
  }, [state.theme]);

  // Persist to localStorage whenever transactions, role, or theme change
  useEffect(() => {
    const toSave = {
      transactions: state.transactions,
      role: state.role,
      theme: state.theme,
      // We explicitly DO NOT save loading states
    };
    localStorage.setItem('fintrack_state', JSON.stringify(toSave));
  }, [state.transactions, state.role, state.theme]);

  // Simulate initial API load
  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch({ type: 'SET_INITIAL_LOADING', payload: false });
    }, 600); // 600ms fake delay
    return () => clearTimeout(timer);
  }, []);

  /*
    💡 Async Action Wrappers
    ────────────────────────
    These functions simulate asynchronous API calls.
    They set isActionPending to true, wait 600ms, dispatch
    the real action, show a toast, and then set isActionPending false.
  */
  const asyncActions = {
    addTransaction: (data) => {
      dispatch({ type: 'SET_ACTION_PENDING', payload: true });
      setTimeout(() => {
        dispatch({ type: 'ADD_TRANSACTION', payload: data });
        dispatch({ type: 'SET_ACTION_PENDING', payload: false });
        toast.success('Transaction added successfully!');
      }, 600);
    },
    editTransaction: (data) => {
      dispatch({ type: 'SET_ACTION_PENDING', payload: true });
      setTimeout(() => {
        dispatch({ type: 'EDIT_TRANSACTION', payload: data });
        dispatch({ type: 'SET_ACTION_PENDING', payload: false });
        toast.success('Transaction updated!');
      }, 600);
    },
    deleteTransaction: (id) => {
      dispatch({ type: 'SET_ACTION_PENDING', payload: true });
      setTimeout(() => {
        dispatch({ type: 'DELETE_TRANSACTION', payload: id });
        dispatch({ type: 'SET_ACTION_PENDING', payload: false });
        toast.success('Transaction deleted!');
      }, 600);
    }
  };

  /*
    💡 Filtered & Sorted Transactions (Derived State)
    ──────────────────────────────────────────────────
    Instead of storing filtered results in state (BAD — data duplication),
    we COMPUTE them from the base state on every render.
    
    This is called "derived state" — it's calculated from other state,
    not stored separately. This prevents bugs where filters and data
    get out of sync.
  */
  const getFilteredTransactions = () => {
    let filtered = [...state.transactions];

    // Search filter (case-insensitive on description)
    if (state.filters.search) {
      const query = state.filters.search.toLowerCase();
      filtered = filtered.filter(t =>
        t.description.toLowerCase().includes(query) ||
        t.category.toLowerCase().includes(query)
      );
    }

    // Category filter
    if (state.filters.category !== 'all') {
      filtered = filtered.filter(t => t.category === state.filters.category);
    }

    // Type filter (income/expense)
    if (state.filters.type !== 'all') {
      filtered = filtered.filter(t => t.type === state.filters.type);
    }

    // Month filter (YYYY-MM)
    if (state.filters.month !== 'all') {
      filtered = filtered.filter(t => t.date.startsWith(state.filters.month));
    }

    // Sorting
    const { key, direction } = state.sortConfig;
    filtered.sort((a, b) => {
      let comparison = 0;
      if (key === 'date') {
        comparison = a.date.localeCompare(b.date);
      } else if (key === 'amount') {
        comparison = a.amount - b.amount;
      } else if (key === 'category') {
        comparison = a.category.localeCompare(b.category);
      }
      return direction === 'asc' ? comparison : -comparison;
    });

    return filtered;
  };

  // The value prop is what any child component can access
  const value = {
    state,
    dispatch,
    asyncActions,
    filteredTransactions: getFilteredTransactions(),
    isAdmin: state.role === 'admin',
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

/*
  💡 useApp() — Custom Hook
  ─────────────────────────
  Custom hooks are functions starting with "use" that encapsulate
  React logic. This one provides type-safe access to our context.
  
  Usage in any component:
    const { state, dispatch, isAdmin, filteredTransactions } = useApp();
  
  The error throw ensures you don't accidentally use it outside
  the Provider — a common mistake when learning Context.
*/
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
