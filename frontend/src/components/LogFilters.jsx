import React from 'react';
import { Filter } from 'lucide-react';

const LogFilters = ({ filters, setFilters }) => {
  return (
    <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap gap-4 items-center mb-6 shadow-sm">
      <div className="flex items-center gap-2 text-slate-700 font-medium mr-2">
        <Filter className="h-4 w-4" />
        Filters
      </div>
      
      <div className="flex items-center gap-2">
        <label className="text-sm text-slate-500">Level:</label>
        <select 
          value={filters.level || 'all'}
          onChange={(e) => setFilters({ ...filters, level: e.target.value })}
          className="bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2 outline-none"
        >
          <option value="all">All Levels</option>
          <option value="info">Info</option>
          <option value="warn">Warning</option>
          <option value="error">Error</option>
          <option value="debug">Debug</option>
          <option value="fatal">Fatal</option>
        </select>
      </div>

      {/* Future additions: Date Range, Search Query, etc. */}
      
      <div className="ml-auto">
        <button 
          onClick={() => setFilters({ level: 'all' })}
          className="text-sm text-indigo-600 hover:text-indigo-800 font-medium transition-colors"
        >
          Reset Filters
        </button>
      </div>
    </div>
  );
};

export default LogFilters;
