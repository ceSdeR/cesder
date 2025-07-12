'use client';

import { ReactNode } from 'react';

interface TerminalWindowProps {
  title: string;
  children: ReactNode;
  className?: string;
}

const TerminalWindow = ({ title, children, className = '' }: TerminalWindowProps) => {
  return (
    <div className={`bg-black border border-red-500/30 rounded-lg overflow-hidden shadow-2xl ${className}`}>
      {/* Terminal Header */}
      <div className="bg-gray-900 border-b border-red-500/30 px-3 md:px-4 py-2 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {/* Terminal Buttons */}
          <div className="flex space-x-1 md:space-x-2">
            <div className="w-2 h-2 md:w-3 md:h-3 bg-red-500 rounded-full"></div>
            <div className="w-2 h-2 md:w-3 md:h-3 bg-yellow-500 rounded-full"></div>
            <div className="w-2 h-2 md:w-3 md:h-3 bg-white rounded-full"></div>
          </div>

          {/* Title */}
          <span className="text-red-400 text-xs md:text-sm font-mono ml-2 md:ml-4 truncate">{title}</span>
        </div>

        {/* Terminal Controls */}
        <div className="flex items-center space-x-1 md:space-x-2 text-red-400/60 text-xs">
          <span>●</span>
          <span className="font-mono hidden sm:inline">SEGURO</span>
        </div>
      </div>

      {/* Terminal Content */}
      <div className="bg-black text-red-400 font-mono text-sm">
        {children}
      </div>
    </div>
  );
};

export default TerminalWindow;
