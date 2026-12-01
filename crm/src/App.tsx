import React, { useEffect, useState } from 'react';
import { supabase } from './supabase';
import { AdminNotification } from './types';
import { Login } from './components/Login';
import { Sidebar, NavItem } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { Dashboard } from './components/Dashboard';
import { ParticipantsView } from './components/ParticipantsView';
import { SubmissionsView } from './components/SubmissionsView';
import { EmailsView } from './components/EmailsView';
import { SettingsView } from './components/SettingsView';

export const App: React.FC = () => {
  const [session, setSession] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [currentTab, setCurrentTab] = useState<NavItem>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [participantFilter, setParticipantFilter] = useState<string | undefined>(undefined);
  const [selectedParticipantId, setSelectedParticipantId] = useState<string | null>(null);

  // Notifications & Realtime Toast
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Check initial session & verify is_admin
  const checkSession = async () => {
    try {
      const { data: { session: currentSession }, error: sessionErr } = await supabase.auth.getSession();
      if (sessionErr || !currentSession?.user) {
        setSession(null);
        setIsAdmin(false);
        setCheckingAuth(false);
        return;
      }

      // Check admin status in DB via RPC
      const { data: isAdminRpc, error: rpcErr } = await supabase.rpc('check_is_admin');
      let authorized = !!isAdminRpc;

      if (rpcErr || isAdminRpc === null) {
        const { data: adminRow } = await supabase
          .from('admins')
          .select('user_id')
          .eq('user_id', currentSession.user.id)
          .maybeSingle();
        authorized = !!adminRow;
      }

      if (authorized) {
        setSession(currentSession);
        setIsAdmin(true);
      } else {
        console.warn('User not in admins table');
        await supabase.auth.signOut();
        setSession(null);
        setIsAdmin(false);
      }
    } catch (err) {
      console.error('Session check error:', err);
      setSession(null);
      setIsAdmin(false);
    } finally {
      setCheckingAuth(false);
    }
  };

  useEffect(() => {
    checkSession();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (newSession) {
        checkSession();
      } else {
        setSession(null);
        setIsAdmin(false);
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  // Fetch notifications & subscribe to Realtime
  useEffect(() => {
    if (!isAdmin) return;

    const fetchNotifications = async () => {
      const { data } = await supabase
        .from('admin_notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(30);

      if (data) setNotifications(data);
    };

    fetchNotifications();

    // Subscribe with Supabase Realtime to admin_notifications INSERT
    const channel = supabase
      .channel('realtime_admin_notifications')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'admin_notifications' },
        (payload) => {
          const newNotif = payload.new as AdminNotification;
          setNotifications((prev) => [newNotif, ...prev]);

          // Trigger immediate toast
          setToastMessage(newNotif.message);
          setTimeout(() => {
            setToastMessage((msg) => (msg === newNotif.message ? null : msg));
          }, 6000);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isAdmin]);

  const handleNotificationClick = async (n: AdminNotification) => {
    if (!n.is_read) {
      await supabase.from('admin_notifications').update({ is_read: true }).eq('id', n.id);
      setNotifications((prev) =>
        prev.map((item) => (item.id === n.id ? { ...item, is_read: true } : item))
      );
    }
    if (n.participant_id) {
      setSelectedParticipantId(n.participant_id);
      setCurrentTab('participants');
    }
  };

  const handleMarkAllRead = async () => {
    await supabase.from('admin_notifications').update({ is_read: true }).eq('is_read', false);
    setNotifications((prev) => prev.map((item) => ({ ...item, is_read: true })));
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setIsAdmin(false);
  };

  const navigateToParticipantsWithFilter = (filter?: string) => {
    setParticipantFilter(filter);
    setCurrentTab('participants');
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-mono font-bold text-gray-500">Checking authorization…</p>
        </div>
      </div>
    );
  }

  if (!session || !isAdmin) {
    return <Login onLoginSuccess={checkSession} />;
  }

  return (
    <div className="min-h-screen flex bg-gray-50 text-gray-900 overflow-x-hidden">
      {/* Sidebar */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        mobileOpen={sidebarOpen}
        onCloseMobile={() => setSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TopBar with Notification Bell */}
        <TopBar
          notifications={notifications}
          onNotificationClick={handleNotificationClick}
          onMarkAllRead={handleMarkAllRead}
          onSignOut={handleSignOut}
          onOpenMobileMenu={() => setSidebarOpen(true)}
        />

        {/* Realtime Toast Notification */}
        {toastMessage && (
          <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-6 sm:right-6 sm:max-w-sm z-50 bg-white border-2 border-black rounded-2xl p-3.5 sm:p-4 shadow-[6px_6px_0_#111] flex items-center gap-3 animate-bounce">
            <span className="w-8 h-8 rounded-full bg-red-600 text-white font-bold flex items-center justify-center text-sm shrink-0">
              🔔
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-black uppercase text-red-600">Realtime Alert</p>
              <p className="text-sm font-bold text-gray-900 break-words">{toastMessage}</p>
            </div>
            <button
              onClick={() => setToastMessage(null)}
              className="text-xs font-bold text-gray-400 hover:text-black ml-2 shrink-0"
            >
              ✕
            </button>
          </div>
        )}

        {/* View Switcher */}
        <main className="p-4 sm:p-6 md:p-8 flex-1 overflow-y-auto">
          {currentTab === 'dashboard' && (
            <Dashboard onNavigateToParticipants={navigateToParticipantsWithFilter} />
          )}
          {currentTab === 'participants' && (
            <ParticipantsView
              initialFilter={participantFilter}
              onSelectParticipantId={selectedParticipantId}
            />
          )}
          {currentTab === 'submissions' && <SubmissionsView />}
          {currentTab === 'emails' && <EmailsView />}
          {currentTab === 'settings' && <SettingsView />}
        </main>
      </div>
    </div>
  );
};
