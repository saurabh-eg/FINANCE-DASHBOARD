/*
  💡 UTILITY FUNCTIONS — helpers.js
  ──────────────────────────────────
  Pure utility functions for data transformation.
  
  Key concept: "Pure functions" — they always return the same output
  for the same input, and have no side effects (no API calls, no
  modifying external variables). This makes them predictable and testable.
*/

/*
  💡 formatCurrency(amount)
  ─────────────────────────
  Intl.NumberFormat is the modern way to format numbers for display.
  It handles locale-specific formatting (commas, decimals, currency symbol).
  Much better than manual string concatenation like "$" + amount.toFixed(2)
*/
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

/*
  💡 formatDate(dateStr)
  ──────────────────────
  Converts "2026-01-15" → "Jan 15, 2026" for display.
  Again using Intl.DateTimeFormat — locale-aware, no external libraries needed.
*/
export const formatDate = (dateStr) => {
  const date = new Date(dateStr + 'T00:00:00'); // Ensure consistent timezone
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
};

/*
  formatDateShort — for compact spaces like charts
  "2026-01-15" → "Jan 15"
*/
export const formatDateShort = (dateStr) => {
  const date = new Date(dateStr + 'T00:00:00');
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(date);
};

/*
  💡 getMonthName(dateStr)
  ────────────────────────
  "2026-01-15" → "January"
  "2026-02" → "February"  (also handles year-month strings)
*/
export const getMonthName = (dateStr) => {
  const date = new Date(dateStr.length > 7 ? dateStr + 'T00:00:00' : dateStr + '-01T00:00:00');
  return new Intl.DateTimeFormat('en-US', { month: 'long' }).format(date);
};

/*
  getMonthShort — "Jan", "Feb", etc.
*/
export const getMonthShort = (dateStr) => {
  const date = new Date(dateStr.length > 7 ? dateStr + 'T00:00:00' : dateStr + '-01T00:00:00');
  return new Intl.DateTimeFormat('en-US', { month: 'short' }).format(date);
};

/*
  💡 AGGREGATION FUNCTIONS
  ────────────────────────
  These transform raw transaction arrays into chart-ready data.
  
  Concept: "Data aggregation" — taking many records and computing
  summaries (totals, averages, groups). This is the same as SQL's 
  GROUP BY in frontend code.
*/

/*
  getSummary — computes the 4 main dashboard numbers
  Returns: { totalBalance, totalIncome, totalExpenses, transactionCount }
*/
export const getSummary = (transactions) => {
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  return {
    totalBalance: totalIncome - totalExpenses,
    totalIncome,
    totalExpenses,
    transactionCount: transactions.length,
  };
};

/*
  💡 getMonthlyData — groups transactions by month
  ─────────────────────────────────────────────────
  Used for the Balance Trend chart and Monthly Comparison.
  
  How it works:
  1. Extract "YYYY-MM" from each transaction's date
  2. Group transactions by that key using reduce()
  3. For each month, compute income, expense, and net balance
  4. Sort by date (chronological order)
  
  reduce() is the most powerful array method — it transforms
  an array into ANY shape (object, number, another array).
*/
export const getMonthlyData = (transactions) => {
  const monthMap = transactions.reduce((acc, t) => {
    const monthKey = t.date.substring(0, 7); // "2026-01"
    if (!acc[monthKey]) {
      acc[monthKey] = { month: monthKey, income: 0, expense: 0 };
    }
    if (t.type === 'income') {
      acc[monthKey].income += t.amount;
    } else {
      acc[monthKey].expense += t.amount;
    }
    return acc;
  }, {});

  return Object.values(monthMap)
    .map(m => ({
      ...m,
      name: getMonthShort(m.month),
      balance: m.income - m.expense,
    }))
    .sort((a, b) => a.month.localeCompare(b.month));
};

/*
  💡 getCategoryBreakdown — groups expenses by category
  ─────────────────────────────────────────────────────
  Used for the Donut chart ("Where is my money going?").
  Only counts expenses — income categories aren't useful for this view.
*/
export const getCategoryBreakdown = (transactions) => {
  const catMap = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      if (!acc[t.category]) {
        acc[t.category] = 0;
      }
      acc[t.category] += t.amount;
      return acc;
    }, {});

  const total = Object.values(catMap).reduce((sum, v) => sum + v, 0);

  return Object.entries(catMap)
    .map(([name, value]) => ({
      name,
      value: Math.round(value * 100) / 100,
      percentage: Math.round((value / total) * 1000) / 10, // one decimal
    }))
    .sort((a, b) => b.value - a.value); // highest first
};

/*
  💡 getDailyBalanceTrend — Running balance over time
  ───────────────────────────────────────────────────
  This creates a "running total" — at any date, your balance is
  all income up to that point minus all expenses up to that point.
  
  Used for the area chart on the dashboard.
*/
export const getDailyBalanceTrend = (transactions) => {
  const sorted = [...transactions].sort((a, b) => a.date.localeCompare(b.date));
  let balance = 0;
  const trend = [];

  sorted.forEach(t => {
    if (t.type === 'income') {
      balance += t.amount;
    } else {
      balance -= t.amount;
    }
    trend.push({
      date: t.date,
      name: formatDateShort(t.date),
      balance: Math.round(balance * 100) / 100,
    });
  });

  return trend;
};

/*
  💡 getInsights — AI-style observations
  ───────────────────────────────────────
  Computes interesting facts from the transaction data.
  These are displayed on the Insights page with descriptive text.
*/
export const getInsights = (transactions) => {
  const monthly = getMonthlyData(transactions);
  const categories = getCategoryBreakdown(transactions);
  const summary = getSummary(transactions);

  // Highest spending category
  const topCategory = categories[0] || { name: 'N/A', value: 0, percentage: 0 };

  // Savings rate: (income - expenses) / income * 100
  const savingsRate = summary.totalIncome > 0
    ? Math.round(((summary.totalIncome - summary.totalExpenses) / summary.totalIncome) * 100)
    : 0;

  // Average daily spending
  const expenseTransactions = transactions.filter(t => t.type === 'expense');
  const uniqueDays = new Set(expenseTransactions.map(t => t.date)).size;
  const avgDailySpend = uniqueDays > 0
    ? Math.round((summary.totalExpenses / uniqueDays) * 100) / 100
    : 0;

  // Monthly spending comparison (last month vs previous)
  const currentMonth = monthly[monthly.length - 1];
  const previousMonth = monthly[monthly.length - 2];
  let spendingChange = 0;
  if (previousMonth && previousMonth.expense > 0) {
    spendingChange = Math.round(((currentMonth.expense - previousMonth.expense) / previousMonth.expense) * 100);
  }

  // Most frequent transaction category
  const frequencyMap = {};
  expenseTransactions.forEach(t => {
    frequencyMap[t.category] = (frequencyMap[t.category] || 0) + 1;
  });
  const mostFrequent = Object.entries(frequencyMap)
    .sort((a, b) => b[1] - a[1])[0];

  // Largest single transaction
  const largestExpense = [...expenseTransactions]
    .sort((a, b) => b.amount - a.amount)[0];

  return {
    topCategory,
    savingsRate,
    avgDailySpend,
    spendingChange,
    currentMonth: currentMonth || { name: 'N/A', expense: 0, income: 0 },
    previousMonth: previousMonth || { name: 'N/A', expense: 0, income: 0 },
    mostFrequentCategory: mostFrequent ? mostFrequent[0] : 'N/A',
    mostFrequentCount: mostFrequent ? mostFrequent[1] : 0,
    largestExpense: largestExpense || null,
    totalCategories: categories.length,
    categories,
    monthly,
  };
};

/*
  💡 exportToCSV — Downloads transaction data as CSV
  ──────────────────────────────────────────────────
  How it works:
  1. Create CSV header row
  2. Map each transaction to a CSV row
  3. Join with newlines
  4. Create a Blob (binary large object) from the string
  5. Create a temporary <a> tag with download attribute
  6. Programmatically click it → triggers download
  7. Clean up the URL object
  
  This is the standard pattern for client-side file downloads
  in web apps — no server needed!
*/
export const exportToCSV = (transactions) => {
  const headers = ['Date', 'Description', 'Amount', 'Category', 'Type'];
  const rows = transactions.map(t => [
    t.date,
    `"${t.description}"`, // Wrap in quotes in case description has commas
    t.amount.toFixed(2),
    t.category,
    t.type,
  ]);

  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/*
  generateId — creates unique IDs for new transactions
  Uses timestamp + random string to avoid collisions.
*/
export const generateId = () => {
  return `txn_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
};
