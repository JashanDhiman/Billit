import { clsx } from 'clsx';
import { ReactNode } from 'react';
interface StatCardProps {
  label: string;
  value: string;
  sub?: string;
  icon: ReactNode;
  iconBg: string;
  trend?: 'up' | 'down' | 'neutral';
  trendLabel?: string;
  onClick?: () => void;
}
export function StatCard({
  label,
  value,
  sub,
  icon,
  iconBg,
  trend,
  trendLabel,
  onClick,
}: StatCardProps) {
  return (
    <div
      onClick={onClick}
      className={clsx(
        'bg-white rounded-2xl border border-gray-100 p-4 sm:p-5',
        onClick &&
          'cursor-pointer hover:border-brand-200 hover:shadow-sm transition-all active:scale-[0.99]'
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1.5">
            {label}
          </p>
          <p className="text-2xl font-bold text-gray-900 leading-none truncate">
            {value}
          </p>
          {sub && <p className="text-xs text-gray-400 mt-1.5">{sub}</p>}
          {trendLabel && (
            <div
              className={clsx(
                'inline-flex items-center gap-1 mt-2 text-xs font-medium',
                trend === 'up' && 'text-green-600',
                trend === 'down' && 'text-amber-500',
                trend === 'neutral' && 'text-gray-400'
              )}
            >
              {trend === 'up' && (
                <svg
                  className="w-3 h-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M5 10l7-7m0 0l7 7m-7-7v18"
                  />
                </svg>
              )}
              {trend === 'down' && (
                <svg
                  className="w-3 h-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M19 14l-7 7m0 0l-7-7m7 7V3"
                  />
                </svg>
              )}
              {trendLabel}
            </div>
          )}
        </div>
        <div
          className={clsx(
            'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0',
            iconBg
          )}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
