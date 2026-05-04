import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const data = [
  { time: '10:00', info: 400, error: 24, warn: 120 },
  { time: '10:05', info: 300, error: 13, warn: 80 },
  { time: '10:10', info: 550, error: 98, warn: 140 },
  { time: '10:15', info: 200, error: 39, warn: 40 },
  { time: '10:20', info: 278, error: 48, warn: 110 },
  { time: '10:25', info: 189, error: 38, warn: 70 },
  { time: '10:30', info: 239, error: 43, warn: 90 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 border border-slate-200 shadow-lg rounded-lg text-sm">
        <p className="font-semibold mb-2 text-slate-700">{`Time: ${label}`}</p>
        {payload.map((entry, index) => (
          <p key={index} style={{ color: entry.color }} className="font-medium">
            {`${entry.name.toUpperCase()}: ${entry.value}`}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const Charts = () => {
  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-semibold text-slate-800">Log Volume (Last 30 Mins)</h3>
      </div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorInfo" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorError" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dx={-10} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="error" stackId="1" stroke="#ef4444" fill="url(#colorError)" strokeWidth={2} />
            <Area type="monotone" dataKey="info" stackId="2" stroke="#3b82f6" fill="url(#colorInfo)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Charts;
