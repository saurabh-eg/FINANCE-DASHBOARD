/*
  💡 EMPTY STATE COMPONENT
  ────────────────────────
  Shown when there are no transactions matching the current filters.
  
  Concept: Handling Edge Cases
  ────────────────────────────
  A common mistake in junior dev work: only handling the "happy path"
  (when data exists). A polished app gracefully shows a message when
  there's nothing to display. This is a key evaluation criterion 
  in the assignment: "Handles empty or no data cases gracefully."
*/

import { SearchX } from 'lucide-react';

const EmptyState = ({ 
  icon: Icon = SearchX, 
  title = 'No results found', 
  description = 'Try adjusting your search or filters.',
  action,
  actionLabel = 'Clear Filters'
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 animate-fade-in">
      <div className="w-16 h-16 rounded-2xl bg-muted/10 flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-muted" />
      </div>
      <h3 className="text-lg font-semibold text-heading mb-1">{title}</h3>
      <p className="text-sm text-muted text-center max-w-sm mb-4">{description}</p>
      {action && (
        <button
          onClick={action}
          className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-medium
                     hover:bg-primary-dark transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
