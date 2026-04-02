/*
  💡 LAYOUT — The app shell that wraps everything
  ────────────────────────────────────────────────
  This component sets up:
  1. Sidebar (fixed on desktop, overlay on mobile)
  2. Main content area (Header + page content via Outlet)
  
  Concept: <Outlet />
  ──────────────────
  In React Router v6, <Outlet /> is a placeholder that renders
  the current child route's component. It's like a "slot" where
  different pages (Dashboard, Transactions, Insights) get rendered
  based on the URL.
  
  If URL is "/" → Outlet renders <Dashboard />
  If URL is "/transactions" → Outlet renders <Transactions />
  
  This is the beauty of nested routing — the layout stays, content swaps.
*/

import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const Layout = () => {
  // Mobile sidebar open/close state
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-surface">
      {/* Sidebar — always visible on lg+, toggleable on mobile */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <Header onMenuClick={() => setSidebarOpen(true)} />
        
        {/* 
          Scrollable content area
          overflow-y-auto = scroll vertically when content overflows
          The page component rendered by <Outlet /> goes here
        */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-4 sm:p-6 max-w-[1400px] mx-auto">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Layout;
