import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { Play, Pause, AlertCircle, Info, AlertTriangle, Bug, XCircle } from 'lucide-react';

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

const LogStream = ({ projectId }) => {
  const [logs, setLogs] = useState([]);
  const [isPaused, setIsPaused] = useState(false);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!projectId) return;

    const token = localStorage.getItem('token');
    const newSocket = io('http://localhost:5000', {
      auth: { token }
    });

    newSocket.on('connect', () => {
      newSocket.emit('join-project', projectId);
    });

    setSocket(newSocket);

    return () => {
      newSocket.emit('leave-project', projectId);
      newSocket.disconnect();
    };
  }, [projectId]);

  useEffect(() => {
    if (!socket || isPaused) return;

    const handleNewLog = (log) => {
      setLogs((prev) => [log, ...prev].slice(0, 100)); // Keep last 100 logs
    };

    socket.on('new-log', handleNewLog);

    return () => {
      socket.off('new-log', handleNewLog);
    };
  }, [socket, isPaused]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full">
      <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 flex justify-between items-center">
        <h3 className="font-semibold text-slate-800 flex items-center gap-2">
          <span className="relative flex h-3 w-3">
            {!isPaused && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>}
            <span className={`relative inline-flex rounded-full h-3 w-3 ${isPaused ? 'bg-slate-400' : 'bg-green-500'}`}></span>
          </span>
          Live Stream
        </h3>
        <div className="flex gap-2">
          <button
            onClick={() => setIsPaused(!isPaused)}
            className={`p-1.5 rounded-md flex items-center justify-center transition-colors ${
              isPaused ? 'bg-slate-200 text-slate-700 hover:bg-slate-300' : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
            }`}
            title={isPaused ? "Resume stream" : "Pause stream"}
          >
            {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>
          <button
            onClick={() => setLogs([])}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-medium rounded-md transition-colors"
          >
            Clear
          </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 bg-slate-900 font-mono text-sm">
        {logs.length === 0 ? (
          <div className="h-full flex items-center justify-center text-slate-500 italic">
            Waiting for logs...
          </div>
        ) : (
          <div className="space-y-2">
            {logs.map((log, index) => (
              <div key={log._id || index} className="flex flex-col border border-slate-700 bg-slate-800 rounded p-2">
                <div className="flex items-center gap-3 mb-1 text-slate-400 text-xs">
                  <span className="text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold border ${levelColors[log.level]}`}>
                    {log.level}
                  </span>
                </div>
                <div className="text-slate-200 break-words pl-1">{log.message}</div>
                {Object.keys(log.meta || {}).length > 0 && (
                  <pre className="mt-2 p-2 bg-slate-900/50 rounded text-slate-400 text-[11px] overflow-x-auto">
                    {JSON.stringify(log.meta, null, 2)}
                  </pre>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LogStream;
