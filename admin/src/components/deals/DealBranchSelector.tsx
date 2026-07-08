import React from 'react';
import { useBranchesQuery } from '../../hooks/branch';
import { MapPin, Check, Building2 } from 'lucide-react';

interface DealBranchSelectorProps {
  selectedBranchIds: string[];
  onChange: (branchIds: string[]) => void;
}

export const DealBranchSelector: React.FC<DealBranchSelectorProps> = ({
  selectedBranchIds,
  onChange
}) => {
  const { data: branches = [], isLoading } = useBranchesQuery();

  const handleSelectAll = () => {
    if (selectedBranchIds.length === branches.length) {
      onChange([]);
    } else {
      onChange(branches.map(b => b._id));
    }
  };

  const handleToggleBranch = (branchId: string) => {
    if (selectedBranchIds.includes(branchId)) {
      onChange(selectedBranchIds.filter(id => id !== branchId));
    } else {
      onChange([...selectedBranchIds, branchId]);
    }
  };

  if (isLoading) {
    return <div className="text-center py-8 text-zinc-500 text-sm">Loading branches...</div>;
  }

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-6">
        <div>
          <h3 className="text-white font-semibold text-lg">Branch Availability</h3>
          <p className="text-zinc-400 text-sm mt-0.5">Select which branches this deal is active at.</p>
        </div>

        <button
          type="button"
          onClick={handleSelectAll}
          className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg border border-zinc-750 hover:border-zinc-600 transition-colors text-sm font-medium"
        >
          {selectedBranchIds.length === branches.length ? 'Deselect All' : 'Select All Branches'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {branches.map((branch) => {
          const isSelected = selectedBranchIds.includes(branch._id);
          return (
            <button
              key={branch._id}
              type="button"
              onClick={() => handleToggleBranch(branch._id)}
              className={`flex items-start text-left p-4 rounded-xl border transition-all duration-200 outline-none relative overflow-hidden ${
                isSelected
                  ? 'bg-zinc-850 border-primary ring-1 ring-primary/10'
                  : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
              }`}
            >
              <div className={`p-2 rounded-lg border mr-3 inline-flex ${
                isSelected
                  ? 'text-primary bg-primary/10 border-primary/20'
                  : 'text-zinc-500 bg-zinc-900 border-zinc-800'
              }`}>
                <Building2 className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0 pr-4">
                <h4 className="text-white font-semibold text-sm truncate">{branch.name}</h4>
                <div className="flex items-center text-zinc-500 text-xs mt-1.5 gap-1.5">
                  <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="truncate">
                    {branch.location?.address || branch.location?.city || 'No Location'}
                  </span>
                </div>
                <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold mt-2 uppercase tracking-wider ${
                  branch.isActive
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-zinc-500/10 text-zinc-400 border border-zinc-500/20'
                }`}>
                  {branch.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              {isSelected && (
                <div className="absolute top-3 right-3 bg-primary text-zinc-950 p-0.5 rounded-full">
                  <Check className="w-3.5 h-3.5 stroke-[3px]" />
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
export default DealBranchSelector;
