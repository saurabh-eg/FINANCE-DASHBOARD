/*
  💡 HEADER — Top bar with search and mobile menu toggle
  ───────────────────────────────────────────────────────
  The header shows:
  - Hamburger menu (mobile only — opens sidebar)
  - Page title (changes based on route)
  - Search bar
  - Role badge (shows current role)
*/

import { useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Menu, Search, Shield, Eye } from 'lucide-react';

const Header = ({ onMenuClick }) => {
  const { state } = useApp();
  const location = useLocation();

  /*
    💡 useLocation() — React Router hook
    ─────────────────────────────────────
    Returns the current URL location object.
    location.pathname gives us the current route path.
    We use this to show the right page title.
  */
  const getPageTitle = () => {
    switch (location.pathname) {
      case '/': return 'Dashboard';
      case '/transactions': return 'Transactions';
      case '/insights': return 'Insights';
      default: return 'Dashboard';
    }
  };

  const getPageDescription = () => {
    switch (location.pathname) {
      case '/': return 'Overview of your financial activity';
      case '/transactions': return 'Manage and track all transactions';
      case '/insights': return 'Discover spending patterns and trends';
      default: return '';
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-surface/80 backdrop-blur-lg border-b border-card-border">
      <div className="flex items-center justify-between px-4 sm:px-6 py-4">
        {/* Left: Menu + Title */}
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-xl hover:bg-surface-hover text-muted transition-colors"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-heading">
              {getPageTitle()}
            </h2>
            <p className="text-xs sm:text-sm text-muted hidden sm:block">
              {getPageDescription()}
            </p>
          </div>
        </div>

        {/* Right: Role Badge */}
        <div className="flex items-center gap-3">
          <div
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              state.role === 'admin'
                ? 'bg-primary/10 text-primary'
                : 'bg-warning/10 text-warning'
            }`}
          >
            {state.role === 'admin' ? (
              <Shield className="w-3.5 h-3.5" />
            ) : (
              <Eye className="w-3.5 h-3.5" />
            )}
            {state.role === 'admin' ? 'Admin' : 'Viewer'}
          </div>

          {/* User Avatar */}
          <div className="w-9 h-9 rounded-full bg-linear-to-br from-primary to-secondary flex items-center justify-center text-white text-sm font-bold shadow-md">
            U
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
