/*
  💡 SIDEBAR — Navigation Hub
  ────────────────────────────
  The sidebar contains:
  1. App branding (logo + name)
  2. Navigation links (Dashboard, Transactions, Insights)
  3. Role switcher (Viewer/Admin dropdown)
  4. Theme toggle (Light/Dark)
  
  Concept: NavLink from React Router
  ───────────────────────────────────
  Unlike a regular <Link>, NavLink knows if it's the "active" route.
  It gives the active link a special class so we can style it differently.
  The `className` prop is a function that receives { isActive } — 
  this is how React Router tells you which route you're on.
*/

import { NavLink } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  ArrowLeftRight,
  Lightbulb,
  Sun,
  Moon,
  Shield,
  Eye,
  ChevronLeft,
  X,
  TrendingUp,
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const { state, dispatch, isAdmin } = useApp();

  const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
    { path: '/insights', label: 'Insights', icon: Lightbulb },
  ];

  const toggleTheme = () => {
    dispatch({
      type: 'SET_THEME',
      payload: state.theme === 'light' ? 'dark' : 'light',
    });
  };

  const handleRoleChange = (e) => {
    dispatch({ type: 'SET_ROLE', payload: e.target.value });
  };

  return (
    <>
      {/* Mobile overlay — clicks outside sidebar close it */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-full z-50
          w-[280px] bg-sidebar border-r border-card-border
          flex flex-col
          transition-transform duration-300 ease-in-out
          lg:translate-x-0 lg:static lg:z-auto
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* ─── Logo / Brand ─── */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-card-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-linear-to-br from-primary to-secondary flex items-center justify-center shadow-lg">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-heading tracking-tight">FinTrack</h1>
              <p className="text-xs text-muted">Finance Dashboard</p>
            </div>
          </div>
          {/* Mobile close button */}
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg hover:bg-surface-hover text-muted transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ─── Navigation Links ─── */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <p className="px-3 mb-2 text-xs font-semibold text-muted uppercase tracking-wider">
            Menu
          </p>
          {navItems.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              onClick={onClose}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                transition-all duration-200
                ${isActive
                  ? 'bg-primary/10 text-primary shadow-sm'
                  : 'text-body hover:bg-surface-hover hover:text-heading'
                }
              `}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* ─── Bottom Section: Role & Theme ─── */}
        <div className="px-4 py-4 border-t border-card-border space-y-4">
          {/* 
            💡 Role Switcher
            ────────────────
            This simulates RBAC (Role-Based Access Control) on the frontend.
            In a real app, the role would come from your auth system (JWT token, etc).
            Here we use a simple dropdown to toggle between roles for demo.
          */}
          <div>
            <label className="flex items-center gap-2 text-xs font-semibold text-muted uppercase tracking-wider mb-2">
              {isAdmin ? <Shield className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              Role
            </label>
            <select
              value={state.role}
              onChange={handleRoleChange}
              className="w-full px-3 py-2 rounded-lg border border-card-border text-sm
                         bg-(--input-bg) text-body
                         focus:ring-2 focus:ring-primary/20 focus:border-primary
                         transition-all duration-200 cursor-pointer"
            >
              <option value="admin">👑 Admin</option>
              <option value="viewer">👁️ Viewer</option>
            </select>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl
                       text-sm font-medium text-body
                       hover:bg-surface-hover transition-all duration-200"
          >
            <span className="flex items-center gap-2">
              {state.theme === 'light' ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
              {state.theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            </span>
            <div
              className={`w-10 h-5 rounded-full p-0.5 transition-colors duration-300 ${
                state.theme === 'dark' ? 'bg-primary' : 'bg-muted/40'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-300 ${
                  state.theme === 'dark' ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </div>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
