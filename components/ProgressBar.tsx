import React from 'react';

interface ProgressBarProps {
  percentage: number;
  warning?: boolean;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ percentage, warning = false }) => {
  const safePercentage = Math.min(100, Math.max(0, percentage));
  const barColor = warning
    ? 'bg-gradient-to-r from-yellow-500 to-red-600'
    : 'bg-gradient-to-r from-cyan-500 to-blue-500';

  return (
    <div className="w-full bg-slate-700 rounded-full h-2.5">
      <div
        className={`${barColor} h-2.5 rounded-full transition-all duration-500 ease-out`}
        style={{ width: `${safePercentage}%` }}
      ></div>
    </div>
  );
};

export default ProgressBar;
