/*
  💡 App.jsx — The root component
  ────────────────────────────────
  This is where we wire together:
  1. AppProvider (state management wrapping everything)
  2. BrowserRouter (enables URL-based navigation)
  3. Routes (maps URLs to page components)
  
  Concept: React Router v6
  ────────────────────────
  <BrowserRouter> enables client-side routing — when the URL changes,
  React swaps the rendered component WITHOUT a full page reload.
  This is what makes SPAs (Single Page Applications) feel fast.
  
  <Routes> is the switch statement — it checks the URL and renders
  the matching <Route>'s element.
  
  The <Layout /> component is the "parent route" — it renders for ALL
  child routes and shows its content (sidebar + header) permanently.
  Individual pages render inside Layout's <Outlet />.
*/

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout/Layout';
import Dashboard from './pages/Dashboard/Dashboard';
import Transactions from './pages/Transactions/Transactions';
import Insights from './pages/Insights/Insights';

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* 
            Layout is the parent route — it renders the sidebar + header.
            Child routes render inside Layout's <Outlet />.
          */}
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="transactions" element={<Transactions />} />
            <Route path="insights" element={<Insights />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
