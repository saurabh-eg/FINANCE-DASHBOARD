# FinTrack — Finance Dashboard UI 💰

A modern, interactive finance dashboard built with **React 18 + Vite**, featuring real-time data visualization, role-based access control, dark mode, and responsive design.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

The app will be available at `http://localhost:5173/`

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| **React 18** | UI framework with hooks (useState, useReducer, useContext, useEffect) |
| **Vite** | Lightning-fast build tool and dev server |
| **Tailwind CSS v4** | Utility-first CSS framework with custom design system |
| **Recharts** | React-native charting library (AreaChart, PieChart, BarChart) |
| **React Router v6** | Client-side routing with nested layouts |
| **Lucide React** | Clean, consistent icon library |

### Why These Choices?

- **Vite over CRA**: 10x faster cold starts, native ES module support, on-demand compilation
- **Tailwind v4**: CSS-first configuration via `@theme`, no config files needed, smaller bundle
- **React Context + useReducer**: Right-sized state management — simpler than Redux for this scope, but follows the same pattern (actions → reducer → new state)
- **Recharts**: SVG-based charts that are React components — composable, interactive, accessible

---

## 📊 Features

### Core Requirements

| Feature | Status | Page |
|---|---|---|
| Summary Cards (Balance, Income, Expenses, Count) | ✅ | Dashboard |
| Time-based Visualization (Balance Trend) | ✅ | Dashboard |
| Categorical Visualization (Spending Breakdown) | ✅ | Dashboard |
| Transaction List with Details | ✅ | Transactions |
| Search (live, debounced) | ✅ | Transactions |
| Category & Type Filtering | ✅ | Transactions |
| Sortable Columns (Date, Amount, Category) | ✅ | Transactions |
| Role-Based UI (Admin/Viewer) | ✅ | All Pages |
| Highest Spending Category | ✅ | Insights |
| Monthly Comparison | ✅ | Insights |
| Smart Observations | ✅ | Insights |
| State Management (Context + useReducer) | ✅ | Global |
| Responsive Design | ✅ | All Pages |
| Empty State Handling | ✅ | Transactions |

### Optional Enhancements

| Enhancement | Status |
|---|---|
| 🌙 Dark Mode | ✅ |
| 💾 Data Persistence (localStorage) | ✅ |
| ✨ Animations & Transitions | ✅ |
| 📥 CSV Export | ✅ |
| 🔍 Advanced Filtering (multi-filter with reset) | ✅ |

---

## 📁 Project Structure

```
src/
├── components/                 # Reusable UI components
│   ├── Cards/
│   │   └── SummaryCard.jsx    # Dashboard stat cards
│   ├── EmptyState/
│   │   └── EmptyState.jsx     # No-data fallback UI
│   ├── Layout/
│   │   ├── Header.jsx         # Top bar with page title & role badge
│   │   ├── Layout.jsx         # Main shell (sidebar + content area)
│   │   └── Sidebar.jsx        # Navigation + role switcher + theme toggle
│   └── TransactionModal/
│       └── TransactionModal.jsx # Add/Edit form modal
├── context/
│   └── AppContext.jsx          # Global state (Context + useReducer)
├── data/
│   └── mockData.js             # 50+ realistic mock transactions
├── pages/
│   ├── Dashboard/
│   │   └── Dashboard.jsx       # Overview with charts & stats
│   ├── Insights/
│   │   └── Insights.jsx        # Smart insights & analysis
│   └── Transactions/
│       └── Transactions.jsx    # Full CRUD table with filters
├── utils/
│   └── helpers.js              # Pure utility functions
├── App.jsx                     # Root component with routing
├── index.css                   # Tailwind + design system tokens
└── main.jsx                    # Entry point
```

---

## 🎨 Design Decisions

### Color Palette
- **Primary**: Indigo (#6366f1) — Conveys trust and professionalism
- **Success**: Emerald (#10b981) — Income indicators
- **Danger**: Red (#ef4444) — Expense indicators
- **Secondary**: Violet (#8b5cf6) — Accent elements

### Typography
- **Inter** from Google Fonts — Industry standard for dashboards, excellent number rendering

### Dark Mode
Implemented via CSS custom properties that swap values when `[data-theme="dark"]` is set on `<html>`. This approach provides zero flicker on load, no React re-render needed, and smooth CSS transitions between themes.

### State Architecture
```
AppContext (useReducer)
├── transactions[]    — All transaction data
├── role              — "admin" | "viewer"
├── theme             — "light" | "dark"
├── filters           — { search, category, type, month }
└── sortConfig        — { key, direction }
```

Filtered transactions are **derived state** — computed from base state in the provider, not stored separately. This prevents data synchronization bugs.

### Role-Based UI (RBAC)
- **Viewer**: Can view dashboard, transactions, insights. Cannot add/edit/delete.
- **Admin**: Full access including transaction CRUD.
- Switched via dropdown in sidebar (simulated, no auth backend).

---

## 🧪 How to Test

1. **Dashboard**: View summary cards, balance trend chart, spending breakdown donut
2. **Transactions**: Try search, category filter, type filter, month filter, and sorting
3. **Add Transaction**: Switch to Admin → click "Add Transaction" → fill form
4. **Edit/Delete**: Click edit (pencil) or delete (trash) icons on any row
5. **Role Switching**: Change from Admin → Viewer — notice add/edit/delete disappear
6. **Dark Mode**: Toggle the theme switch at the sidebar bottom
7. **Export**: Click "Export CSV" on Transactions page
8. **Persistence**: Refresh the page — your changes and theme persist
9. **Responsive**: Resize the browser or use DevTools device mode

---

## 📜 License

This project was built as a Frontend Developer Intern assessment assignment.
