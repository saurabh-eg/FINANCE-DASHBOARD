/*
  💡 MOCK DATA — mockData.js
  ───────────────────────────
  This file simulates what you'd normally get from a backend API.
  In a real app, you'd fetch this from `/api/transactions`.
  
  Why mock data matters:
  - It lets you build and test the entire frontend independently
  - You can control edge cases (zero income months, high expenses)
  - Makes your demo look realistic to evaluators
  
  We have ~50 transactions across 3 months (Jan-Mar 2026)
  with varied categories and realistic amounts.
*/

// All possible transaction categories
export const CATEGORIES = [
  { name: 'Food & Dining', icon: '🍔', color: '#f59e0b' },
  { name: 'Transportation', icon: '🚗', color: '#3b82f6' },
  { name: 'Shopping', icon: '🛍️', color: '#ec4899' },
  { name: 'Entertainment', icon: '🎬', color: '#8b5cf6' },
  { name: 'Bills & Utilities', icon: '💡', color: '#ef4444' },
  { name: 'Healthcare', icon: '🏥', color: '#10b981' },
  { name: 'Education', icon: '📚', color: '#06b6d4' },
  { name: 'Salary', icon: '💰', color: '#22c55e' },
  { name: 'Freelance', icon: '💻', color: '#6366f1' },
  { name: 'Investments', icon: '📈', color: '#14b8a6' },
  { name: 'Other', icon: '📦', color: '#64748b' },
];

/*
  💡 HELPER: getCategoryInfo
  ──────────────────────────
  Lookup function to get icon and color for a category name.
  Uses Array.find() — returns the first match or a fallback.
*/
export const getCategoryInfo = (categoryName) => {
  return CATEGORIES.find(c => c.name === categoryName) || CATEGORIES[CATEGORIES.length - 1];
};

/*
  Each transaction has:
  - id: unique identifier (would come from DB in production)
  - date: ISO date string for easy sorting
  - description: what the transaction was for
  - amount: positive number (type determines income vs expense)
  - category: one of the CATEGORIES above
  - type: "income" or "expense"
*/
export const initialTransactions = [
  // ─── JANUARY 2026 ───
  { id: 'txn_001', date: '2026-01-02', description: 'Monthly Salary', amount: 5200.00, category: 'Salary', type: 'income' },
  { id: 'txn_002', date: '2026-01-03', description: 'Grocery Shopping', amount: 89.50, category: 'Food & Dining', type: 'expense' },
  { id: 'txn_003', date: '2026-01-05', description: 'Electric Bill', amount: 120.00, category: 'Bills & Utilities', type: 'expense' },
  { id: 'txn_004', date: '2026-01-07', description: 'Gas Station', amount: 45.00, category: 'Transportation', type: 'expense' },
  { id: 'txn_005', date: '2026-01-08', description: 'Netflix Subscription', amount: 15.99, category: 'Entertainment', type: 'expense' },
  { id: 'txn_006', date: '2026-01-10', description: 'Freelance Web Design', amount: 850.00, category: 'Freelance', type: 'income' },
  { id: 'txn_007', date: '2026-01-11', description: 'Restaurant Dinner', amount: 62.30, category: 'Food & Dining', type: 'expense' },
  { id: 'txn_008', date: '2026-01-13', description: 'Pharmacy', amount: 34.50, category: 'Healthcare', type: 'expense' },
  { id: 'txn_009', date: '2026-01-15', description: 'Online Course - React', amount: 49.99, category: 'Education', type: 'expense' },
  { id: 'txn_010', date: '2026-01-17', description: 'Internet Bill', amount: 79.99, category: 'Bills & Utilities', type: 'expense' },
  { id: 'txn_011', date: '2026-01-18', description: 'Clothing Store', amount: 135.00, category: 'Shopping', type: 'expense' },
  { id: 'txn_012', date: '2026-01-20', description: 'Uber Rides', amount: 28.50, category: 'Transportation', type: 'expense' },
  { id: 'txn_013', date: '2026-01-22', description: 'Dividend Income', amount: 125.00, category: 'Investments', type: 'income' },
  { id: 'txn_014', date: '2026-01-24', description: 'Coffee Shop', amount: 18.75, category: 'Food & Dining', type: 'expense' },
  { id: 'txn_015', date: '2026-01-26', description: 'Movie Tickets', amount: 32.00, category: 'Entertainment', type: 'expense' },
  { id: 'txn_016', date: '2026-01-28', description: 'Phone Bill', amount: 55.00, category: 'Bills & Utilities', type: 'expense' },
  { id: 'txn_017', date: '2026-01-30', description: 'Gym Membership', amount: 40.00, category: 'Healthcare', type: 'expense' },

  // ─── FEBRUARY 2026 ───
  { id: 'txn_018', date: '2026-02-01', description: 'Monthly Salary', amount: 5200.00, category: 'Salary', type: 'income' },
  { id: 'txn_019', date: '2026-02-02', description: 'Grocery Shopping', amount: 110.25, category: 'Food & Dining', type: 'expense' },
  { id: 'txn_020', date: '2026-02-04', description: 'Electric Bill', amount: 135.00, category: 'Bills & Utilities', type: 'expense' },
  { id: 'txn_021', date: '2026-02-05', description: 'Gas Station', amount: 52.00, category: 'Transportation', type: 'expense' },
  { id: 'txn_022', date: '2026-02-07', description: 'Spotify Premium', amount: 11.99, category: 'Entertainment', type: 'expense' },
  { id: 'txn_023', date: '2026-02-08', description: 'Freelance Logo Design', amount: 600.00, category: 'Freelance', type: 'income' },
  { id: 'txn_024', date: '2026-02-10', description: 'Valentine Dinner', amount: 95.00, category: 'Food & Dining', type: 'expense' },
  { id: 'txn_025', date: '2026-02-12', description: 'Doctor Visit', amount: 150.00, category: 'Healthcare', type: 'expense' },
  { id: 'txn_026', date: '2026-02-14', description: 'Gift Shopping', amount: 85.00, category: 'Shopping', type: 'expense' },
  { id: 'txn_027', date: '2026-02-15', description: 'Internet Bill', amount: 79.99, category: 'Bills & Utilities', type: 'expense' },
  { id: 'txn_028', date: '2026-02-17', description: 'Taxi Ride', amount: 22.50, category: 'Transportation', type: 'expense' },
  { id: 'txn_029', date: '2026-02-19', description: 'Online Course - Node.js', amount: 39.99, category: 'Education', type: 'expense' },
  { id: 'txn_030', date: '2026-02-20', description: 'Investment Returns', amount: 200.00, category: 'Investments', type: 'income' },
  { id: 'txn_031', date: '2026-02-22', description: 'Fast Food', amount: 24.50, category: 'Food & Dining', type: 'expense' },
  { id: 'txn_032', date: '2026-02-24', description: 'Concert Tickets', amount: 75.00, category: 'Entertainment', type: 'expense' },
  { id: 'txn_033', date: '2026-02-26', description: 'Phone Bill', amount: 55.00, category: 'Bills & Utilities', type: 'expense' },
  { id: 'txn_034', date: '2026-02-28', description: 'Electronics Store', amount: 299.99, category: 'Shopping', type: 'expense' },

  // ─── MARCH 2026 ───
  { id: 'txn_035', date: '2026-03-01', description: 'Monthly Salary', amount: 5200.00, category: 'Salary', type: 'income' },
  { id: 'txn_036', date: '2026-03-02', description: 'Grocery Shopping', amount: 95.75, category: 'Food & Dining', type: 'expense' },
  { id: 'txn_037', date: '2026-03-04', description: 'Electric Bill', amount: 115.00, category: 'Bills & Utilities', type: 'expense' },
  { id: 'txn_038', date: '2026-03-05', description: 'Bus Pass', amount: 65.00, category: 'Transportation', type: 'expense' },
  { id: 'txn_039', date: '2026-03-06', description: 'Netflix Subscription', amount: 15.99, category: 'Entertainment', type: 'expense' },
  { id: 'txn_040', date: '2026-03-08', description: 'Freelance App Development', amount: 1200.00, category: 'Freelance', type: 'income' },
  { id: 'txn_041', date: '2026-03-10', description: 'Sushi Restaurant', amount: 48.00, category: 'Food & Dining', type: 'expense' },
  { id: 'txn_042', date: '2026-03-12', description: 'Dental Cleaning', amount: 200.00, category: 'Healthcare', type: 'expense' },
  { id: 'txn_043', date: '2026-03-14', description: 'New Shoes', amount: 120.00, category: 'Shopping', type: 'expense' },
  { id: 'txn_044', date: '2026-03-15', description: 'Internet Bill', amount: 79.99, category: 'Bills & Utilities', type: 'expense' },
  { id: 'txn_045', date: '2026-03-17', description: 'Parking Fee', amount: 15.00, category: 'Transportation', type: 'expense' },
  { id: 'txn_046', date: '2026-03-19', description: 'Udemy Course - Python', amount: 29.99, category: 'Education', type: 'expense' },
  { id: 'txn_047', date: '2026-03-20', description: 'Stock Dividend', amount: 175.00, category: 'Investments', type: 'income' },
  { id: 'txn_048', date: '2026-03-22', description: 'Pizza Delivery', amount: 22.00, category: 'Food & Dining', type: 'expense' },
  { id: 'txn_049', date: '2026-03-24', description: 'Gaming Subscription', amount: 9.99, category: 'Entertainment', type: 'expense' },
  { id: 'txn_050', date: '2026-03-26', description: 'Phone Bill', amount: 55.00, category: 'Bills & Utilities', type: 'expense' },
  { id: 'txn_051', date: '2026-03-28', description: 'Book Store', amount: 35.00, category: 'Education', type: 'expense' },
  { id: 'txn_052', date: '2026-03-30', description: 'Gym Membership', amount: 40.00, category: 'Healthcare', type: 'expense' },
];
