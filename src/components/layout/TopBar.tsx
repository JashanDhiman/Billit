'use client';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
interface TopBarProps {
  title: string;
  action?: React.ReactNode;
}
export function TopBar({ title, action }: TopBarProps) {
  const { user } = useAuth();
  return (
    <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-gray-100 px-4 sm:px-6 py-3.5">
      <div className="flex items-center justify-between max-w-5xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="lg:hidden w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-xs">B</span>
          </div>
          <h1 className="font-semibold text-gray-900 text-base">{title}</h1>
        </div>
        <div className="flex items-center gap-2">
          {action}
          <Link
            href="/settings"
            className="flex items-center gap-2 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-xl transition-colors"
            title="Profile Settings"
          >
            <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-semibold text-sm">
              {user?.ownerName?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <span className="hidden sm:block text-sm font-medium text-gray-700">
              {user?.ownerName?.split(' ')[0] || 'User'}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
