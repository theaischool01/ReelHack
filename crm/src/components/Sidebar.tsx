import React from 'react';

export type NavItem = 'dashboard' | 'participants' | 'submissions' | 'emails' | 'settings';

interface SidebarProps {
  currentTab: NavItem;
  onSelectTab: (tab: NavItem) => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const items: { id: NavItem; label: string; icon: string }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'participants', label: 'Participants', icon: '👥' },
    { id: 'submissions', label: 'Submissions', icon: '📁' },
    { id: 'emails', label: 'Emails', icon: '✉️' },
    { id: 'settings', label: 'Settings', icon: '⚙️' },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r-2 border-black flex flex-col justify-between shrink-0 transition-transform duration-200 ease-in-out md:static md:translate-x-0 md:min-h-screen ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Brand */}
          <div className="h-20 flex items-center justify-between gap-2 px-5 md:px-6 border-b-2 border-black bg-gray-50">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-red-600 border-2 border-black text-white font-extrabold flex items-center justify-center text-sm shadow-[2px_2px_0_#111] shrink-0">
                TAS
              </div>
              <div className="min-w-0">
                <span className="font-black text-base text-gray-900 block leading-tight font-display truncate">
                  THE AI SCHOOL
                </span>
                <span className="text-xs text-gray-500 font-mono block">Hackathon CRM</span>
              </div>
            </div>
            {onCloseMobile && (
              <button
                onClick={onCloseMobile}
                className="md:hidden w-8 h-8 rounded-lg border-2 border-black bg-white flex items-center justify-center text-sm font-bold shrink-0 hover:bg-gray-100"
                aria-label="Close navigation menu"
              >
                ✕
              </button>
            )}
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-2">
            {items.map((item) => {
              const active = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectTab(item.id);
                    onCloseMobile?.();
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-sm font-bold transition-all ${
                    active
                      ? 'bg-red-600 text-white border-black shadow-[3px_3px_0_#111]'
                      : 'bg-white text-gray-700 border-transparent hover:border-black hover:bg-gray-50'
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t-2 border-black bg-gray-50">
          <p className="text-xs font-bold text-gray-800">AI Video Hackathon 2026</p>
          <p className="text-xs text-gray-500 font-mono">Back-Office v1.0 · Admin Only</p>
        </div>
      </aside>
    </>
  );
};
