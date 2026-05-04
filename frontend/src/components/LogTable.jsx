import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Info, AlertTriangle, AlertCircle, Bug, XCircle } from 'lucide-react';

const levelIcons = {
  info: <Info className="h-4 w-4 text-blue-500" />,
  warn: <AlertTriangle className="h-4 w-4 text-yellow-500" />,
  error: <AlertCircle className="h-4 w-4 text-red-500" />,
  debug: <Bug className="h-4 w-4 text-purple-500" />,
  fatal: <XCircle className="h-4 w-4 text-red-700" />,
};

const levelColors = {
  info: 'bg-blue-50 text-blue-700 border-blue-200',
  warn: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  error: 'bg-red-50 text-red-700 border-red-200',
  debug: 'bg-purple-50 text-purple-700 border-purple-200',
  fatal: 'bg-red-100 text-red-800 border-red-300 font-bold',
};

const LogRow = ({ log }) => {
  const [expanded, setExpanded] = useState(false);
  const hasMeta = log.meta && Object.keys(log.meta).length > 0;

  return (
    <>
      <tr 
        className={`border-b border-slate-100 hover:bg-slate-50 transition-colors ${hasMeta ? 'cursor-pointer' : ''}`}
        onClick={() => hasMeta && setExpanded(!expanded)}
      >
        <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500 w-48">
          {new Date(log.timestamp).toLocaleString()}
        </td>
        <td className="px-4 py-3 whitespace-nowrap w-32">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs uppercase font-bold border ${levelColors[log.level] || levelColors.info}`}>
            {levelIcons[log.level] || levelIcons.info}
            {log.level}
          </span>
        </td>
        <td className="px-4 py-3 text-sm text-slate-800 break-words flex items-center gap-2">
          {hasMeta && (
            <span className="text-slate-400">
              {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </span>
          )}
          <span className={!hasMeta ? 'ml-6' : ''}>{log.message}</span>
        </td>
      </tr>
      {expanded && hasMeta && (
        <tr>
          <td colSpan="3" className="px-4 py-3 bg-slate-50 border-b border-slate-100">
            <pre className="bg-slate-800 text-slate-200 p-4 rounded-lg text-xs overflow-x-auto font-mono">
              {JSON.stringify(log.meta, null, 2)}
            </pre>
          </td>
        </tr>
      )}
    </>
  );
};

const LogTable = ({ logs, isLoading, page, totalPages, setPage }) => {
  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 flex justify-center items-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!logs || logs.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
        <p className="text-slate-500">No logs found matching your criteria.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Timestamp
              </th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Level
              </th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Message
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {logs.map((log) => (
              <LogRow key={log._id} log={log} />
            ))}
          </tbody>
        </table>
      </div>
      
      {/* Pagination */}
      {totalPages > 1 && (
        <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-slate-200 sm:px-6">
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-slate-700">
                Page <span className="font-medium">{page}</span> of <span className="font-medium">{totalPages}</span>
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-slate-300 bg-white text-sm font-medium text-slate-500 hover:bg-slate-50 disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage(Math.min(totalPages, page + 1))}
                  disabled={page === totalPages}
                  className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-slate-300 bg-white text-sm font-medium text-slate-500 hover:bg-slate-50 disabled:opacity-50"
                >
                  Next
                </button>
              </nav>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LogTable;
