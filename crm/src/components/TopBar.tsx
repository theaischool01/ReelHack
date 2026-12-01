import React, { useState } from 'react';
import { AdminNotification } from '../types';
import { formatIST } from '../supabase';

interface TopBarProps {
  notifications: AdminNotification[];
  onNotificationClick: (n: AdminNotification) => void;
  onMarkAllRead: () => void;
  onSignOut: () => void;
  onOpenMobileMenu?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  notifications,
  onNotificationClick,
  onMarkAllRead,
  onSignOut,
  onOpenMobileMenu,
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <header className="h-18 py-3 bg-white border-b-2 border-black flex items-center justify-between gap-2 px-4 sm:px-6 sticky top-0 z-30">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        {onOpenMobileMenu && (
          <button
            onClick={onOpenMobileMenu}
            className="md:hidden w-10 h-10 rounded-xl border-2 border-black flex items-center justify-center bg-white shadow-[2px_2px_0_#111] hover:bg-gray-50 shrink-0 text-lg font-bold"
            aria-label="Open navigation menu"
          >
            ☰
          </button>
        )}
        <span className="font-bold text-sm tracking-wide text-gray-900 sm:hidden font-display truncate">
          TAS CRM
        </span>
        <span className="font-bold text-base tracking-wide text-gray-900 hidden sm:inline font-display">
          AI Video Hackathon 2026 · Admin CRM
        </span>
        <span className="text-[11px] sm:text-xs font-mono px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold whitespace-nowrap">
          <span className="sm:hidden">IST</span>
          <span className="hidden sm:inline">IST (Asia/Kolkata)</span>
        </span>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl border-2 border-black flex items-center justify-center bg-white shadow-[2px_2px_0_#111] hover:bg-gray-50 relative"
            aria-label="Admin Notifications"
          >
            <span className="text-base sm:text-lg">🔔</span>
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white font-black text-xs w-5 h-5 rounded-full flex items-center justify-center border-2 border-black animate-pulse">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {dropdownOpen && (
            <div className="fixed left-4 right-4 top-20 sm:absolute sm:left-auto sm:top-auto sm:right-0 sm:mt-2 sm:w-96 bg-white rounded-2xl border-2 border-black shadow-[5px_5px_0_#111] p-3 space-y-2 z-50">
              <div className="flex items-center justify-between border-b pb-2">
                <span className="text-xs sm:text-sm font-black uppercase text-gray-700">
                  Notifications ({unreadCount} unread)
                </span>
                {unreadCount > 0 && (
                  <button
                    onClick={onMarkAllRead}
                    className="text-xs font-bold text-red-600 hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-72 overflow-y-auto space-y-2">
                {notifications.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-4">No notifications yet.</p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        onNotificationClick(n);
                        setDropdownOpen(false);
                      }}
                      className={`p-3 rounded-xl border text-sm cursor-pointer transition-colors ${
                        n.is_read
                          ? 'bg-gray-50 border-gray-200 text-gray-600'
                          : 'bg-red-50 border-red-200 text-gray-900 font-medium'
                      }`}
                    >
                      <p className="leading-snug">{n.message}</p>
                      <p className="text-xs text-gray-400 font-mono mt-1">
                        {formatIST(n.created_at)}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sign Out Button */}
        <button
          onClick={onSignOut}
          className="text-xs sm:text-sm font-bold px-3 sm:px-4 py-2 bg-gray-100 hover:bg-red-50 hover:text-red-600 text-gray-800 rounded-xl border-2 border-black shadow-[2px_2px_0_#111] transition-colors whitespace-nowrap"
        >
          Sign Out
        </button>
      </div>
    </header>
  );
};
