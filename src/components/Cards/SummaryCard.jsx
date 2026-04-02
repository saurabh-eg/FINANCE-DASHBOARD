/*
  💡 SUMMARY CARD — Reusable stat display component
  ──────────────────────────────────────────────────
  Displays one financial metric with:
  - Icon with gradient background
  - Title (label)
  - Value (formatted number)
  - Trend indicator (↑ or ↓ percentage)
  
  Concept: Component Props
  ────────────────────────
  Props are the "inputs" to a component — like function parameters.
  This card is reusable: you pass different props for Balance, Income, etc.
  
  Concept: Destructuring
  ──────────────────────
  { title, value, icon: Icon, ... } = props
  This unpacks the props object into individual variables.
  The `icon: Icon` renames it to uppercase (React components must be uppercase).
*/

import { TrendingUp, TrendingDown } from 'lucide-react';

const SummaryCard = ({ title, value, icon: Icon, trend, trendLabel, gradient, delay = 0 }) => {
  return (
    <div
      className="group bg-card border border-card-border rounded-2xl p-5 sm:p-6 
                 shadow-card hover:shadow-card-hover
                 transition-all duration-300 ease-out hover:-translate-y-1
                 animate-slide-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg 
                      transition-transform duration-300 group-hover:scale-110 ${gradient}`}
        >
          <Icon className="w-6 h-6 text-white" />
        </div>

        {/* Trend indicator */}
        {trend !== undefined && (
          <div
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold ${
              trend >= 0
                ? 'bg-success/10 text-success'
                : 'bg-danger/10 text-danger'
            }`}
          >
            {trend >= 0 ? (
              <TrendingUp className="w-3 h-3" />
            ) : (
              <TrendingDown className="w-3 h-3" />
            )}
            {Math.abs(trend)}%
          </div>
        )}
      </div>

      <p className="text-sm text-muted font-medium mb-1">{title}</p>
      <p className="text-2xl sm:text-3xl font-bold text-heading tracking-tight animate-counter">
        {value}
      </p>
      {trendLabel && (
        <p className="text-xs text-muted mt-2">{trendLabel}</p>
      )}
    </div>
  );
};

export default SummaryCard;
