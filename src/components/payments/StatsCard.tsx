import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  gradient: string;
}

export const StatsCard: React.FC<StatsCardProps> = ({ title, value, subtitle, icon: Icon, gradient }) => {
  return (
    <div className={`${gradient} text-white rounded-xl p-6 shadow-lg`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="text-sm font-medium opacity-90 mb-2">{title}</div>
          <div className="text-3xl font-bold mb-1">{value}</div>
          {subtitle && <div className="text-sm opacity-75">{subtitle}</div>}
        </div>
        <div className="bg-white bg-opacity-20 p-3 rounded-lg">
          <Icon size={24} />
        </div>
      </div>
    </div>
  );
};
