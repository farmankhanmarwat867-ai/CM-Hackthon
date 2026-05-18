import React from 'react';
import { Loader2 } from 'lucide-react';

const Loading = ({ message = 'Loading dynamic resources...' }) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 space-y-3">
      <Loader2 className="w-9 h-9 text-teal-600 animate-spin" />
      <span className="text-sm font-semibold text-slate-500 tracking-wide">{message}</span>
    </div>
  );
};

export default Loading;
