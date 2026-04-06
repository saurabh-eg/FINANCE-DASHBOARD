/*
  💡 DASHBOARD PAGE — The main overview page
  ───────────────────────────────────────────
  This is what users see first. It shows:
  1. Summary cards (Balance, Income, Expenses, Count)
  2. Balance Trend chart (time-based visualization)
  3. Spending Breakdown donut (categorical visualization)
  4. Recent Transactions list
  
  Concept: Recharts
  ─────────────────
  Recharts is a React charting library built on top of D3.js.
  Unlike Chart.js (which uses <canvas>), Recharts uses SVG.
  This means every chart element is a real DOM node you can 
  style, animate, and interact with.
  
  Key Recharts components:
  - <ResponsiveContainer> — auto-resizes chart to fill parent
  - <AreaChart> / <LineChart> / <PieChart> — chart types
  - <XAxis>, <YAxis> — the axes
  - <Tooltip> — shows data on hover
  - <Area> / <Line> / <Pie> — the actual data shapes
*/

import { useApp } from '../../context/AppContext';
import {
  getSummary,
  getDailyBalanceTrend,
  getCategoryBreakdown,
  getMonthlyData,
  formatCurrency,
  formatDate,
} from '../../utils/helpers';
import { getCategoryInfo } from '../../data/mockData';
import { DashboardSkeleton } from '../../components/Skeletons/Skeletons';
import PageTransition from '../../components/Layout/PageTransition';
import SummaryCard from '../../components/Cards/SummaryCard';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Receipt,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const Dashboard = () => {
  const { state } = useApp();
  const { transactions, isInitialLoading } = state;

  if (isInitialLoading) {
    return <DashboardSkeleton />;
  }

  // Compute all derived data
  const summary = getSummary(transactions);
  const balanceTrend = getDailyBalanceTrend(transactions);
  const categoryBreakdown = getCategoryBreakdown(transactions);
  const monthlyData = getMonthlyData(transactions);

  // Calculate month-over-month trends
  const currentMonth = monthlyData[monthlyData.length - 1];
  const prevMonth = monthlyData[monthlyData.length - 2];
  const incomeTrend = prevMonth ? Math.round(((currentMonth.income - prevMonth.income) / prevMonth.income) * 100) : 0;
  const expenseTrend = prevMonth ? Math.round(((currentMonth.expense - prevMonth.expense) / prevMonth.expense) * 100) : 0;

  // Recent transactions (last 5)
  const recentTransactions = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  // Colors for pie chart
  const CHART_COLORS = categoryBreakdown.map(c => getCategoryInfo(c.name).color);

  /*
    💡 Custom Tooltip
    ─────────────────
    Recharts lets you create custom tooltips by passing a component.
    The tooltip receives `active` (is it visible?), `payload` (data),
    and `label` (x-axis value). We render a styled card instead of
    the default browser tooltip.
  */
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-card-border rounded-xl p-3 shadow-dropdown">
          <p className="text-xs text-muted mb-1">{label}</p>
          <p className="text-sm font-bold text-heading">
            {formatCurrency(payload[0].value)}
          </p>
        </div>
      );
    }
    return null;
  };

  /* Custom label for pie chart */
  const renderCustomLabel = ({ name, percentage }) => {
    if (percentage < 5) return null;
    return `${percentage}%`;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ─── Summary Cards Grid ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        <SummaryCard
          title="Total Balance"
          value={formatCurrency(summary.totalBalance)}
          icon={Wallet}
          gradient="bg-linear-to-br from-primary to-secondary"
          trend={incomeTrend - expenseTrend}
          trendLabel="vs last month"
          delay={0}
        />
        <SummaryCard
          title="Total Income"
          value={formatCurrency(summary.totalIncome)}
          icon={TrendingUp}
          gradient="bg-linear-to-br from-success to-emerald-400"
          trend={incomeTrend}
          trendLabel="vs last month"
          delay={100}
        />
        <SummaryCard
          title="Total Expenses"
          value={formatCurrency(summary.totalExpenses)}
          icon={TrendingDown}
          gradient="bg-linear-to-br from-danger to-orange-400"
          trend={expenseTrend}
          trendLabel="vs last month"
          delay={200}
        />
        <SummaryCard
          title="Transactions"
          value={summary.transactionCount}
          icon={Receipt}
          gradient="bg-linear-to-br from-violet-500 to-purple-400"
          trendLabel="All time"
          delay={300}
        />
      </div>

      {/* ─── Charts Row ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
        {/* 
          💡 Balance Trend Chart (Time-based visualization)
          ──────────────────────────────────────────────────
          An AreaChart with gradient fill creates a beautiful
          "mountain" visualization of balance over time.
          
          <defs> + <linearGradient> creates the transparent-to-color
          fill under the line — pure SVG, very performant.
        */}
        <div className="lg:col-span-2 bg-card border border-card-border rounded-2xl p-5 sm:p-6 shadow-card animate-slide-up">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-heading">Balance Trend</h3>
              <p className="text-sm text-muted">Daily running balance</p>
            </div>
          </div>
          <div className="h-[300px] sm:h-[320px]">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={1}>
              <AreaChart data={balanceTrend} margin={{ top: 5, right: 10, bottom: 5, left: 10 }}>
                <defs>
                  <linearGradient id="balanceGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="balanceStroke" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#4f46e5" />
                    <stop offset="50%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#a855f7" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `$${(v / 1000).toFixed(1)}k`}
                  width={55}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="balance"
                  stroke="url(#balanceStroke)"
                  strokeWidth={3}
                  fill="url(#balanceGradient)"
                  dot={false}
                  activeDot={{ r: 6, fill: '#8b5cf6', stroke: '#fff', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 
          💡 Spending Breakdown (Categorical visualization)
          ─────────────────────────────────────────────────
          A donut chart (PieChart with innerRadius) showing
          where money goes by category.
          
          Each <Cell> gets a unique color from our category config.
        */}
        <div className="bg-card border border-card-border rounded-2xl p-5 sm:p-6 shadow-card animate-slide-up" style={{ animationDelay: '100ms' }}>
          <div className="mb-4">
            <h3 className="text-lg font-bold text-heading">Spending Breakdown</h3>
            <p className="text-sm text-muted">By category</p>
          </div>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={1}>
              <PieChart>
                <Pie
                  data={categoryBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="value"
                  label={renderCustomLabel}
                  labelLine={false}
                >
                  {categoryBreakdown.map((entry, index) => (
                    <Cell key={entry.name} fill={CHART_COLORS[index]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{
                    backgroundColor: 'var(--card-bg)',
                    border: '1px solid var(--card-border)',
                    borderRadius: '12px',
                    fontSize: '13px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* Category Legend */}
          <div className="mt-2 space-y-2 max-h-[120px] overflow-y-auto pr-1">
            {categoryBreakdown.slice(0, 5).map((cat) => {
              const info = getCategoryInfo(cat.name);
              return (
                <div key={cat.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: info.color }}
                    />
                    <span className="text-body truncate max-w-[120px]">{cat.name}</span>
                  </div>
                  <span className="font-semibold text-heading">{cat.percentage}%</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ─── Recent Transactions ─── */}
      <div className="bg-card border border-card-border rounded-2xl p-5 sm:p-6 shadow-card animate-slide-up" style={{ animationDelay: '200ms' }}>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-lg font-bold text-heading">Recent Transactions</h3>
            <p className="text-sm text-muted">Latest 5 transactions</p>
          </div>
          <Link
            to="/transactions"
            className="flex items-center gap-1 text-sm font-medium text-primary hover:text-primary-dark transition-colors"
          >
            View All
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="space-y-3">
          {recentTransactions.map((txn) => {
            const catInfo = getCategoryInfo(txn.category);
            return (
              <div
                key={txn.id}
                className="flex items-center justify-between py-3 px-3 rounded-xl
                           hover:bg-surface-hover transition-colors duration-200"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
                       style={{ backgroundColor: catInfo.color + '20' }}>
                    {catInfo.icon}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-heading truncate">
                      {txn.description}
                    </p>
                    <p className="text-xs text-muted">
                      {formatDate(txn.date)} · {txn.category}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-sm font-bold whitespace-nowrap ml-3 ${
                    txn.type === 'income' ? 'text-success' : 'text-danger'
                  }`}
                >
                  {txn.type === 'income' ? '+' : '-'}{formatCurrency(txn.amount)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
