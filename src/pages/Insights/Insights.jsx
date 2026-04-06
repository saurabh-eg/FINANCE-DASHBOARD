/*
  💡 INSIGHTS PAGE — Data-driven financial insights
  ──────────────────────────────────────────────────
  This page shows "smart" observations computed from transaction data.
  
  In a real fintech app, these might come from an ML model.
  Here, we compute them in our getInsights() utility function.
  
  Layout:
  1. Top insight cards (savings rate, daily avg, spending change)
  2. Monthly Income vs Expenses bar chart
  3. Category ranking (horizontal bars)
  4. AI-style insight observations
*/

import { useRef } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import toast from 'react-hot-toast';
import { useApp } from '../../context/AppContext';
import {
  getInsights,
  formatCurrency,
  getMonthlyData,
} from '../../utils/helpers';
import { getCategoryInfo } from '../../data/mockData';
import PageTransition from '../../components/Layout/PageTransition';
import {
  TrendingUp,
  TrendingDown,
  PiggyBank,
  CalendarDays,
  ShoppingBag,
  AlertCircle,
  Zap,
  Target,
  ArrowUpRight,
  ArrowDownRight,
  Download,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

const Insights = () => {
  const { state } = useApp();
  const insights = getInsights(state.transactions);
  const monthlyData = getMonthlyData(state.transactions);
  
  const printRef = useRef(null);

  const handleDownloadPDF = async () => {
    const element = printRef.current;
    if (!element) return;
    
    const toastId = toast.loading('Generating high-res visual statement...');
    
    try {
      // html2canvas takes a screenshot of the DOM element
      const canvas = await html2canvas(element, { 
        scale: 2, 
        useCORS: true, 
        backgroundColor: document.documentElement.getAttribute('data-theme') === 'dark' ? '#0a0a0f' : '#f8fafc'
      });
      const imgData = canvas.toDataURL('image/png');
      
      // Initialize pdf: portrait, millimeters, A4 size
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      // Calculate height based on aspect ratio
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('Financial_Statement.pdf');
      
      toast.success('Statement downloaded!', { id: toastId });
    } catch (error) {
      console.error(error);
      toast.error('Failed to generate PDF', { id: toastId });
    }
  };

  /* Custom tooltip for bar chart */
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-card-border rounded-xl p-3 shadow-dropdown">
          <p className="text-xs font-semibold text-heading mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-xs" style={{ color: entry.color }}>
              {entry.name}: {formatCurrency(entry.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <PageTransition className="space-y-6">
      {/* ─── Header & Actions ─── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-card border border-card-border p-4 sm:p-5 rounded-2xl shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-heading">Monthly Statement</h2>
          <p className="text-sm text-muted">Generate and review your financial posture.</p>
        </div>
        <button 
          onClick={handleDownloadPDF}
          className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-lg shadow-primary/20 hover:bg-primary-dark transition-colors"
        >
          <Download className="w-4 h-4"/> 
          Download PDF
        </button>
      </div>

      {/* ─── Printable Document Area ─── */}
      <div ref={printRef} className="space-y-6 p-1 bg-surface">
        {/* ─── Top Insight Cards ─── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Savings Rate */}
        <div className="bg-card border border-card-border rounded-2xl p-5 shadow-card animate-slide-up">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-linear-to-br from-success to-success-light flex items-center justify-center">
              <PiggyBank className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs text-muted font-medium">Savings Rate</p>
              <p className="text-2xl font-bold text-heading">{insights.savingsRate}%</p>
            </div>
          </div>
          <p className="text-xs text-muted leading-relaxed">
            {insights.savingsRate >= 20
              ? '🎉 Great job! You\'re saving above the recommended 20%.'
              : insights.savingsRate >= 10
              ? '👍 Decent savings. Try to push towards 20%.'
              : '⚠️ Your savings rate is low. Consider reducing discretionary spending.'}
          </p>
        </div>

        {/* Daily Average Spend */}
        <div className="bg-card border border-card-border rounded-2xl p-5 shadow-card animate-slide-up" style={{ animationDelay: '100ms' }}>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-linear-to-br from-primary to-[#60a5fa] flex items-center justify-center">
              <CalendarDays className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs text-muted font-medium">Avg Daily Spend</p>
              <p className="text-2xl font-bold text-heading">{formatCurrency(insights.avgDailySpend)}</p>
            </div>
          </div>
          <p className="text-xs text-muted leading-relaxed">
            Average amount spent per day across all expense categories.
          </p>
        </div>

        {/* Monthly Change */}
        <div className="bg-card border border-card-border rounded-2xl p-5 shadow-card animate-slide-up" style={{ animationDelay: '200ms' }}>
          <div className="flex items-center gap-3 mb-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              insights.spendingChange <= 0
                ? 'bg-linear-to-br from-success to-success-light'
                : 'bg-linear-to-br from-danger to-[#fb923c]'
            }`}>
              {insights.spendingChange <= 0 
                ? <ArrowDownRight className="w-5 h-5 text-white" />
                : <ArrowUpRight className="w-5 h-5 text-white" />
              }
            </div>
            <div>
              <p className="text-xs text-muted font-medium">Monthly Change</p>
              <p className="text-2xl font-bold text-heading">
                {insights.spendingChange > 0 ? '+' : ''}{insights.spendingChange}%
              </p>
            </div>
          </div>
          <p className="text-xs text-muted leading-relaxed">
            {insights.spendingChange > 0
              ? `Spending increased from ${insights.previousMonth.name} to ${insights.currentMonth.name}.`
              : `Spending decreased from ${insights.previousMonth.name} to ${insights.currentMonth.name}. 🎉`}
          </p>
        </div>

        {/* Top Category */}
        <div className="bg-card border border-card-border rounded-2xl p-5 shadow-card animate-slide-up" style={{ animationDelay: '300ms' }}>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-linear-to-br from-warning to-[#fbbf24] flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs text-muted font-medium">Top Category</p>
              <p className="text-lg font-bold text-heading truncate">{insights.topCategory.name}</p>
            </div>
          </div>
          <p className="text-xs text-muted leading-relaxed">
            {getCategoryInfo(insights.topCategory.name).icon} {insights.topCategory.percentage}% of total expenses ({formatCurrency(insights.topCategory.value)})
          </p>
        </div>
      </div>

      {/* ─── Monthly Comparison Chart ─── */}
      <div className="bg-card border border-card-border rounded-2xl p-5 sm:p-6 shadow-card animate-slide-up" style={{ animationDelay: '100ms' }}>
        <div className="mb-6">
          <h3 className="text-lg font-bold text-heading">Monthly Income vs Expenses</h3>
          <p className="text-sm text-muted">Compare your earnings and spending month by month</p>
        </div>
        <div className="h-[300px] sm:h-[350px]">
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={1}>
            <BarChart data={monthlyData} margin={{ top: 5, right: 10, bottom: 5, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `$${(v / 1000).toFixed(1)}k`}
                width={55}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: '13px', paddingTop: '15px' }}
              />
              <Bar
                dataKey="income"
                name="Income"
                fill="#10b981"
                radius={[6, 6, 0, 0]}
                maxBarSize={50}
              />
              <Bar
                dataKey="expense"
                name="Expenses"
                fill="#ef4444"
                radius={[6, 6, 0, 0]}
                maxBarSize={50}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ─── Category Ranking + Observations ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Category Ranking */}
        <div className="bg-card border border-card-border rounded-2xl p-5 sm:p-6 shadow-card animate-slide-up" style={{ animationDelay: '200ms' }}>
          <div className="mb-5">
            <h3 className="text-lg font-bold text-heading">Spending by Category</h3>
            <p className="text-sm text-muted">Ranked highest to lowest</p>
          </div>
          <div className="space-y-4">
            {insights.categories.map((cat, index) => {
              const catInfo = getCategoryInfo(cat.name);
              return (
                <div key={cat.name} className="animate-slide-in-right" style={{ animationDelay: `${index * 50}ms` }}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-base">{catInfo.icon}</span>
                      <span className="text-sm font-medium text-heading">{cat.name}</span>
                    </div>
                    <span className="text-sm font-bold text-heading">{formatCurrency(cat.value)}</span>
                  </div>
                  {/* 
                    💡 Progress Bar
                    ───────────────
                    A horizontal bar showing this category's % of total spending.
                    width is set dynamically via inline style.
                    The transition makes it animate from 0 to final width.
                  */}
                  <div className="h-2 bg-surface-hover rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700 ease-out"
                      style={{
                        width: `${cat.percentage}%`,
                        backgroundColor: catInfo.color,
                      }}
                    />
                  </div>
                  <p className="text-xs text-muted mt-0.5">{cat.percentage}% of total</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Smart Observations */}
        <div className="bg-card border border-card-border rounded-2xl p-5 sm:p-6 shadow-card animate-slide-up" style={{ animationDelay: '300ms' }}>
          <div className="mb-5">
            <h3 className="text-lg font-bold text-heading flex items-center gap-2">
              <Zap className="w-5 h-5 text-warning" />
              Smart Insights
            </h3>
            <p className="text-sm text-muted">AI-powered observations from your data</p>
          </div>
          <div className="space-y-4">
            {/* Insight 1 */}
            <div className="flex gap-3 p-3 rounded-xl bg-surface-hover">
              <div className="w-8 h-8 rounded-lg bg-[#6366f115] flex items-center justify-center shrink-0">
                <Target className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-heading mb-0.5">Top Spending Area</p>
                <p className="text-xs text-muted leading-relaxed">
                  Your highest spending category is <span className="font-semibold text-heading">{insights.topCategory.name}</span> at {formatCurrency(insights.topCategory.value)}, 
                  accounting for {insights.topCategory.percentage}% of all expenses.
                </p>
              </div>
            </div>

            {/* Insight 2 */}
            <div className="flex gap-3 p-3 rounded-xl bg-surface-hover">
              <div className="w-8 h-8 rounded-lg bg-[#10b98115] flex items-center justify-center shrink-0">
                <PiggyBank className="w-4 h-4 text-success" />
              </div>
              <div>
                <p className="text-sm font-medium text-heading mb-0.5">Savings Analysis</p>
                <p className="text-xs text-muted leading-relaxed">
                  {insights.savingsRate >= 20
                    ? `With a ${insights.savingsRate}% savings rate, you're doing excellent! The recommended rate is 20%.`
                    : `Your savings rate of ${insights.savingsRate}% is below the recommended 20%. Consider auditing your ${insights.topCategory.name} spending.`}
                </p>
              </div>
            </div>

            {/* Insight 3 */}
            <div className="flex gap-3 p-3 rounded-xl bg-surface-hover">
              <div className="w-8 h-8 rounded-lg bg-[#f59e0b15] flex items-center justify-center shrink-0">
                <AlertCircle className="w-4 h-4 text-warning" />
              </div>
              <div>
                <p className="text-sm font-medium text-heading mb-0.5">Most Frequent Expense</p>
                <p className="text-xs text-muted leading-relaxed">
                  You make the most transactions in <span className="font-semibold text-heading">{insights.mostFrequentCategory}</span> ({insights.mostFrequentCount} transactions). 
                  Consider batch purchases to reduce impulse spending.
                </p>
              </div>
            </div>

            {/* Insight 4 */}
            {insights.largestExpense && (
              <div className="flex gap-3 p-3 rounded-xl bg-surface-hover">
                <div className="w-8 h-8 rounded-lg bg-[#ef444415] flex items-center justify-center shrink-0">
                  {insights.spendingChange > 0 
                    ? <TrendingUp className="w-4 h-4 text-danger" />
                    : <TrendingDown className="w-4 h-4 text-success" />
                  }
                </div>
                <div>
                  <p className="text-sm font-medium text-heading mb-0.5">Largest Single Expense</p>
                  <p className="text-xs text-muted leading-relaxed">
                    Your biggest single expense was <span className="font-semibold text-heading">{insights.largestExpense.description}</span> at {formatCurrency(insights.largestExpense.amount)} in the {insights.largestExpense.category} category.
                  </p>
                </div>
              </div>
            )}

            {/* Insight 5 */}
            <div className="flex gap-3 p-3 rounded-xl bg-surface-hover">
              <div className="w-8 h-8 rounded-lg bg-[#8b5cf615] flex items-center justify-center shrink-0">
                <CalendarDays className="w-4 h-4 text-secondary" />
              </div>
              <div>
                <p className="text-sm font-medium text-heading mb-0.5">Spending Trend</p>
                <p className="text-xs text-muted leading-relaxed">
                  {insights.spendingChange > 0
                    ? `Your spending has increased by ${insights.spendingChange}% this month. Review your ${insights.topCategory.name} expenses for potential savings.`
                    : `Great news! Your spending decreased by ${Math.abs(insights.spendingChange)}% compared to last month. Keep up the good financial habits!`}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </PageTransition>
  );
};

export default Insights;
