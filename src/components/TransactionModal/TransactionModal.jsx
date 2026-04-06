/*
  💡 TRANSACTION MODAL — Add/Edit form
  ─────────────────────────────────────
  A modal (popup) form that lets admins add or edit transactions.
  
  Concept: Controlled vs Uncontrolled Components
  ───────────────────────────────────────────────
  "Controlled" = React controls the input's value via state.
  Every keystroke updates state → React re-renders → input shows new value.
  
  This gives you full control: validation, formatting, preventing certain inputs.
  The alternative ("uncontrolled") uses refs to read values on submit — simpler
  but less flexible.
  
  Concept: Portal-free Modal
  ──────────────────────────
  A modal is just a fixed-position overlay. The backdrop catches clicks
  to close, while the modal content sits on top. We use z-index to ensure
  it's above everything else.
*/

import { useState, useEffect } from 'react';
import { CATEGORIES } from '../../data/mockData';
import { generateId } from '../../utils/helpers';
import { X } from 'lucide-react';

const TransactionModal = ({ isOpen, onClose, onSave, transaction, isPending }) => {
  // Form state — each field is one piece of state
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    category: 'Food & Dining',
    type: 'expense',
    date: new Date().toISOString().split('T')[0], // Today's date
  });

  const [errors, setErrors] = useState({});

  /*
    💡 useEffect to prefill form when editing
    ──────────────────────────────────────────
    When `transaction` prop changes (user clicks edit on a row),
    we populate the form with that transaction's data.
    When `transaction` is null (adding new), we reset to defaults.
  */
  useEffect(() => {
    if (transaction) {
      setFormData({
        description: transaction.description,
        amount: transaction.amount.toString(),
        category: transaction.category,
        type: transaction.type,
        date: transaction.date,
      });
    } else {
      setFormData({
        description: '',
        amount: '',
        category: 'Food & Dining',
        type: 'expense',
        date: new Date().toISOString().split('T')[0],
      });
    }
    setErrors({});
  }, [transaction, isOpen]);

  /*
    💡 Form Validation
    ──────────────────
    Before saving, we check all required fields.
    If any fail, we set error messages that show below the inputs.
    Only if all pass do we call onSave.
  */
  const validate = () => {
    const newErrors = {};
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    }
    if (!formData.date) {
      newErrors.date = 'Date is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault(); // Prevent page reload
    if (!validate() || isPending) return;

    const data = {
      id: transaction?.id || generateId(),
      description: formData.description.trim(),
      amount: parseFloat(formData.amount),
      category: formData.category,
      type: formData.type,
      date: formData.date,
    };

    onSave(data);
    onClose();
  };

  /*
    💡 handleChange — Generic input handler
    ────────────────────────────────────────
    Instead of writing a handler for EACH input, we use one handler
    that reads the input's `name` attribute and updates the matching
    state property. This is the "computed property name" pattern:
    
    { [name]: value }  ← the brackets make `name` dynamic
    
    So if name="description", it becomes { description: value }
  */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error for this field when user types
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-modal-overlay backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-md bg-card border border-card-border rounded-2xl shadow-modal animate-scale-in overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-card-border">
          <h3 className="text-lg font-bold text-heading">
            {transaction ? 'Edit Transaction' : 'Add Transaction'}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-surface-hover text-muted transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Type Toggle */}
          <div>
            <label className="block text-sm font-medium text-heading mb-2">Type</label>
            <div className="flex rounded-xl overflow-hidden border border-card-border">
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, type: 'expense' }))}
                className={`flex-1 py-2.5 text-sm font-semibold transition-all duration-200 ${
                  formData.type === 'expense'
                    ? 'bg-danger text-white'
                    : 'bg-transparent text-muted hover:text-body'
                }`}
              >
                Expense
              </button>
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, type: 'income' }))}
                className={`flex-1 py-2.5 text-sm font-semibold transition-all duration-200 ${
                  formData.type === 'income'
                    ? 'bg-success text-white'
                    : 'bg-transparent text-muted hover:text-body'
                }`}
              >
                Income
              </button>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-heading mb-1.5">Description</label>
            <input
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="e.g., Grocery Shopping"
              className={`w-full px-4 py-2.5 rounded-xl border text-sm ${
                errors.description ? 'border-danger' : 'border-card-border'
              }`}
            />
            {errors.description && (
              <p className="text-xs text-danger mt-1">{errors.description}</p>
            )}
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-heading mb-1.5">Amount ($)</label>
            <input
              name="amount"
              type="number"
              step="0.01"
              min="0"
              value={formData.amount}
              onChange={handleChange}
              placeholder="0.00"
              className={`w-full px-4 py-2.5 rounded-xl border text-sm ${
                errors.amount ? 'border-danger' : 'border-card-border'
              }`}
            />
            {errors.amount && (
              <p className="text-xs text-danger mt-1">{errors.amount}</p>
            )}
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-heading mb-1.5">Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full px-4 py-2.5 rounded-xl border border-card-border text-sm cursor-pointer"
            >
              {CATEGORIES.filter(c =>
                formData.type === 'income'
                  ? ['Salary', 'Freelance', 'Investments', 'Other'].includes(c.name)
                  : !['Salary', 'Freelance'].includes(c.name)
              ).map(cat => (
                <option key={cat.name} value={cat.name}>
                  {cat.icon} {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-heading mb-1.5">Date</label>
            <input
              name="date"
              type="date"
              value={formData.date}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 rounded-xl border text-sm ${
                errors.date ? 'border-danger' : 'border-card-border'
              }`}
            />
            {errors.date && (
              <p className="text-xs text-danger mt-1">{errors.date}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="flex-1 py-2.5 rounded-xl border border-card-border text-sm font-medium
                         text-body hover:bg-surface-hover transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="flex-1 flex justify-center items-center py-2.5 rounded-xl bg-primary text-white text-sm font-semibold
                         hover:bg-primary-dark transition-colors shadow-lg shadow-primary/25 disabled:opacity-75 disabled:cursor-wait"
            >
              {isPending ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </span>
              ) : (
                transaction ? 'Save Changes' : 'Add Transaction'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransactionModal;
