import React from 'react';

/**
 * 💡 Skeleton Loaders
 * ───────────────────
 * These components are shown while simulated network requests are pending.
 * They use Tailwind's `animate-pulse` and `bg-card-border` to create
 * a shimmering effect that looks exactly like the content that will load.
 */

// A reusable skeleton block
const SkeletonBlock = ({ className }) => (
  <div className={`animate-pulse bg-card-border/50 rounded-xl ${className}`}></div>
);

export const DashboardSkeleton = () => {
  return (
    <div className="space-y-6">
      {/* Summary Cards Grid Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-card border border-card-border rounded-2xl p-5 shadow-card">
            <div className="flex justify-between items-start mb-4">
              <div className="space-y-2 w-1/2">
                <SkeletonBlock className="h-4 w-3/4" />
                <SkeletonBlock className="h-8 w-full" />
              </div>
              <SkeletonBlock className="w-12 h-12 rounded-xl" />
            </div>
            <SkeletonBlock className="h-3 w-1/2 mt-4" />
          </div>
        ))}
      </div>

      {/* Charts Row Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
        <div className="lg:col-span-2 bg-card border border-card-border rounded-2xl p-5 sm:p-6 shadow-card h-[400px]">
          <div className="space-y-2 mb-6">
            <SkeletonBlock className="h-6 w-1/4" />
            <SkeletonBlock className="h-4 w-1/3" />
          </div>
          <SkeletonBlock className="h-[280px] w-full" />
        </div>
        <div className="bg-card border border-card-border rounded-2xl p-5 sm:p-6 shadow-card h-[400px]">
          <div className="space-y-2 mb-6">
            <SkeletonBlock className="h-6 w-1/2" />
            <SkeletonBlock className="h-4 w-1/3" />
          </div>
          <div className="flex justify-center mb-6">
            <SkeletonBlock className="h-[200px] w-[200px] rounded-full" />
          </div>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <SkeletonBlock key={i} className="h-4 w-full" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const TransactionsSkeleton = () => {
  return (
    <div className="space-y-5">
      {/* Filter Bar Skeleton */}
      <div className="bg-card border border-card-border rounded-2xl p-4 sm:p-5 shadow-card">
        <div className="flex flex-col sm:flex-row gap-3">
          <SkeletonBlock className="h-10 w-full sm:w-1/3" />
          <SkeletonBlock className="h-10 w-full sm:w-[150px]" />
          <SkeletonBlock className="h-10 w-full sm:w-[120px]" />
          <SkeletonBlock className="h-10 w-full sm:w-[130px]" />
        </div>
      </div>

      {/* Table Skeleton */}
      <div className="bg-card border border-card-border rounded-2xl shadow-card p-5">
        <div className="space-y-4">
          {/* Header */}
          <div className="flex justify-between pb-4 border-b border-card-border">
            <SkeletonBlock className="h-4 w-1/4" />
            <SkeletonBlock className="h-4 w-1/4" />
            <SkeletonBlock className="h-4 w-1/4" />
          </div>
          {/* Rows */}
          {[...Array(8)].map((_, i) => (
            <div key={i} className="flex justify-between items-center py-3 border-b border-card-border/50">
              <SkeletonBlock className="h-4 w-[15%]" />
              <div className="flex items-center gap-3 w-[30%]">
                <SkeletonBlock className="w-8 h-8 rounded-lg" />
                <SkeletonBlock className="h-4 w-2/3" />
              </div>
              <SkeletonBlock className="h-6 w-[15%] rounded-lg" />
              <SkeletonBlock className="h-4 w-[10%]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
