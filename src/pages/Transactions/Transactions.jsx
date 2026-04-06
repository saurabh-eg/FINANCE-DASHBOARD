/*
  💡 TRANSACTIONS PAGE — Full CRUD with filtering & sorting
  ─────────────────────────────────────────────────────────
  This page demonstrates:
  1. Filter Bar — search, category, type, month filters
  2. Sortable Table — click column headers to sort
  3. Pagination — showing N items per page
  4. RBAC — Admin sees add/edit/delete, Viewer sees read-only
  5. CSV Export — download all visible transactions
  
  Concept: Lifting State Up
  ─────────────────────────
  The modal state (isOpen, which transaction to edit) lives HERE
  in the parent, not inside the modal component. This is because
  the parent needs to control WHEN to show the modal and WHAT data
  to pass. This pattern is called "lifting state up" — state lives
  in the nearest common ancestor that needs it.
  
  Concept: Pagination
  ───────────────────
  Instead of showing 50 transactions at once (slow, cluttered),
  we show `ITEMS_PER_PAGE` and let users navigate pages.
  
  How it works:
  1. currentPage state (1-indexed)
  2. startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  3. paginatedData = allData.slice(startIndex, startIndex + ITEMS_PER_PAGE)
  4. totalPages = Math.ceil(allData.length / ITEMS_PER_PAGE)
*/

import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDate, exportToCSV } from '../../utils/helpers';
import { CATEGORIES, getCategoryInfo } from '../../data/mockData';
import TransactionModal from '../../components/TransactionModal/TransactionModal';
import { TransactionsSkeleton } from '../../components/Skeletons/Skeletons';
import PageTransition from '../../components/Layout/PageTransition';
import { motion } from 'framer-motion';
import EmptyState from '../../components/EmptyState/EmptyState';
import {
  Search,
  SlidersHorizontal,
  Plus,
  Download,
  Edit3,
  Trash2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  X,
  RefreshCw,
} from 'lucide-react';

const ITEMS_PER_PAGE = 10;

const Transactions = () => {
  const { state, dispatch, asyncActions, filteredTransactions, isAdmin } = useApp();
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  if (state.isInitialLoading) {
    return <TransactionsSkeleton />;
  }

  // Pagination calculations
  const totalPages = Math.ceil(filteredTransactions.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedData = filteredTransactions.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Reset to page 1 when filters change
  const handleFilterChange = (filterUpdate) => {
    dispatch({ type: 'SET_FILTERS', payload: filterUpdate });
    setCurrentPage(1);
  };

  // Sort handler
  const handleSort = (key) => {
    const { key: currentKey, direction } = state.sortConfig;
    let newDirection = 'asc';
    if (currentKey === key && direction === 'asc') {
      newDirection = 'desc';
    }
    dispatch({ type: 'SET_SORT', payload: { key, direction: newDirection } });
  };

  // Get sort icon for column header
  const getSortIcon = (key) => {
    if (state.sortConfig.key !== key) return <ArrowUpDown className="w-3.5 h-3.5 text-muted" />;
    return state.sortConfig.direction === 'asc'
      ? <ArrowUp className="w-3.5 h-3.5 text-primary" />
      : <ArrowDown className="w-3.5 h-3.5 text-primary" />;
  };

  // CRUD handlers
  const handleSave = (transaction) => {
    if (editingTransaction) {
      asyncActions.editTransaction(transaction);
    } else {
      asyncActions.addTransaction(transaction);
    }
    // Note: We close the modal immediately. The pending state handles the rest.
  };

  const handleEdit = (txn) => {
    setEditingTransaction(txn);
    setModalOpen(true);
  };

  const handleDelete = (id) => {
    asyncActions.deleteTransaction(id);
    setDeleteConfirm(null);
  };

  const handleAddNew = () => {
    setEditingTransaction(null);
    setModalOpen(true);
  };

  // Get unique months from transactions for month filter
  const availableMonths = [...new Set(state.transactions.map(t => t.date.substring(0, 7)))].sort();

  // Check if any filters are active
  const hasActiveFilters = state.filters.search || state.filters.category !== 'all' || state.filters.type !== 'all' || state.filters.month !== 'all';

  return (
    <PageTransition className="space-y-5">
      {/* ─── Filter Bar ─── */}
      <div className="bg-card border border-card-border rounded-2xl p-4 sm:p-5 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              type="text"
              placeholder="Search transactions..."
              value={state.filters.search}
              onChange={(e) => handleFilterChange({ search: e.target.value })}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-card-border text-sm"
            />
            {state.filters.search && (
              <button
                onClick={() => handleFilterChange({ search: '' })}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-body"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Category Filter */}
          <select
            value={state.filters.category}
            onChange={(e) => handleFilterChange({ category: e.target.value })}
            className="px-3 py-2.5 rounded-xl border border-card-border text-sm cursor-pointer min-w-[150px]"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map(cat => (
              <option key={cat.name} value={cat.name}>
                {cat.icon} {cat.name}
              </option>
            ))}
          </select>

          {/* Type Filter */}
          <select
            value={state.filters.type}
            onChange={(e) => handleFilterChange({ type: e.target.value })}
            className="px-3 py-2.5 rounded-xl border border-card-border text-sm cursor-pointer min-w-[120px]"
          >
            <option value="all">All Types</option>
            <option value="income">💰 Income</option>
            <option value="expense">💸 Expense</option>
          </select>

          {/* Month Filter */}
          <select
            value={state.filters.month}
            onChange={(e) => handleFilterChange({ month: e.target.value })}
            className="px-3 py-2.5 rounded-xl border border-card-border text-sm cursor-pointer min-w-[130px]"
          >
            <option value="all">All Months</option>
            {availableMonths.map(m => (
              <option key={m} value={m}>
                {new Date(m + '-01T00:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'short' })}
              </option>
            ))}
          </select>

          {/* Reset Filters */}
          {hasActiveFilters && (
            <button
              onClick={() => dispatch({ type: 'RESET_FILTERS' })}
              className="flex items-center gap-1 px-3 py-2.5 rounded-xl text-sm font-medium
                         text-danger hover:bg-danger/10 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Reset
            </button>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-card-border">
          <p className="text-sm text-muted">
            Showing <span className="font-semibold text-heading">{filteredTransactions.length}</span> transactions
          </p>
          <div className="flex items-center gap-2">
            {/* CSV Export */}
            <button
              onClick={() => exportToCSV(filteredTransactions)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-card-border
                         text-sm font-medium text-body hover:bg-surface-hover transition-colors"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>

            {/* Add Transaction (Admin only) */}
            {isAdmin && (
              <button
                onClick={handleAddNew}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl
                           bg-primary text-white text-sm font-semibold
                           hover:bg-primary-dark transition-colors shadow-lg shadow-primary/25"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Add Transaction</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ─── Transaction Table ─── */}
      {filteredTransactions.length === 0 ? (
        <EmptyState
          title="No transactions found"
          description={hasActiveFilters
            ? "No transactions match your current filters. Try adjusting or clearing them."
            : "No transactions yet. Add your first transaction to get started!"
          }
          action={hasActiveFilters ? () => dispatch({ type: 'RESET_FILTERS' }) : undefined}
          actionLabel="Clear Filters"
        />
      ) : (
        <div className="bg-card border border-card-border rounded-2xl shadow-card overflow-hidden">
          {/* Desktop Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-card-border">
                  <th
                    className="text-left px-5 py-3.5 text-xs font-semibold text-muted uppercase tracking-wider cursor-pointer hover:text-heading transition-colors"
                    onClick={() => handleSort('date')}
                  >
                    <span className="flex items-center gap-1">Date {getSortIcon('date')}</span>
                  </th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted uppercase tracking-wider">
                    Description
                  </th>
                  <th
                    className="text-left px-5 py-3.5 text-xs font-semibold text-muted uppercase tracking-wider cursor-pointer hover:text-heading transition-colors"
                    onClick={() => handleSort('category')}
                  >
                    <span className="flex items-center gap-1">Category {getSortIcon('category')}</span>
                  </th>
                  <th
                    className="text-right px-5 py-3.5 text-xs font-semibold text-muted uppercase tracking-wider cursor-pointer hover:text-heading transition-colors"
                    onClick={() => handleSort('amount')}
                  >
                    <span className="flex items-center justify-end gap-1">Amount {getSortIcon('amount')}</span>
                  </th>
                  {isAdmin && (
                    <th className="text-right px-5 py-3.5 text-xs font-semibold text-muted uppercase tracking-wider">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-card-border">
                {paginatedData.map((txn, idx) => {
                  const catInfo = getCategoryInfo(txn.category);
                  return (
                    <motion.tr
                      key={txn.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="hover:bg-surface-hover transition-colors duration-150"
                    >
                      <td className="px-5 py-3.5 text-sm text-muted whitespace-nowrap">
                        {formatDate(txn.date)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0"
                            style={{ backgroundColor: catInfo.color + '20' }}
                          >
                            {catInfo.icon}
                          </div>
                          <span className="text-sm font-medium text-heading truncate max-w-[200px]">
                            {txn.description}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium"
                          style={{
                            backgroundColor: catInfo.color + '15',
                            color: catInfo.color,
                          }}
                        >
                          {txn.category}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <span
                          className={`text-sm font-bold ${
                            txn.type === 'income' ? 'text-success' : 'text-danger'
                          }`}
                        >
                          {txn.type === 'income' ? '+' : '-'}{formatCurrency(txn.amount)}
                        </span>
                      </td>
                      {isAdmin && (
                        <td className="px-5 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handleEdit(txn)}
                              className="p-1.5 rounded-lg text-muted hover:text-primary hover:bg-primary/10 transition-colors"
                              title="Edit"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            {deleteConfirm === txn.id ? (
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => handleDelete(txn.id)}
                                  className="px-2 py-1 rounded text-xs font-medium bg-danger text-white hover:bg-red-600 transition-colors"
                                >
                                  Confirm
                                </button>
                                <button
                                  onClick={() => setDeleteConfirm(null)}
                                  className="px-2 py-1 rounded text-xs font-medium text-muted hover:text-body transition-colors"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setDeleteConfirm(txn.id)}
                                className="p-1.5 rounded-lg text-muted hover:text-danger hover:bg-danger/10 transition-colors"
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-3.5 border-t border-card-border">
              <p className="text-sm text-muted">
                Page {currentPage} of {totalPages}
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg hover:bg-surface-hover disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4 text-body" />
                </button>
                {/* Page numbers */}
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                        currentPage === pageNum
                          ? 'bg-primary text-white'
                          : 'text-body hover:bg-surface-hover'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg hover:bg-surface-hover disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-4 h-4 text-body" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Transaction Modal */}
      <TransactionModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTransaction(null);
        }}
        onSave={handleSave}
        transaction={editingTransaction}
        isPending={state.isActionPending}
      />
    </PageTransition>
  );
};

export default Transactions;
