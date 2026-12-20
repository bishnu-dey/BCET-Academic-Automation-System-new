import React, { useState, useRef, useEffect } from 'react';
import { Bell, Search, Menu, ChevronRight, LogOut, User, ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';

interface NavbarProps {
  currentTabName: string;
  onOpenMobileSidebar?: () => void;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  searchPlaceholder?: string;
  onNavigateProfile?: () => void;
}

const TAB_LABELS: Record<string, string> = {
  dashboard: 'Dashboard',
  students: 'Students',
  faculty: 'Faculty',
  departments: 'Departments',
  subjects: 'Subjects',
  sessions: 'Academic Sessions',
  semesters: 'Semesters',
  classes: 'Classes & Sections',
  faculty_assignments: 'Faculty Assignments',
  attendance_reports: 'Attendance',
  examinations: 'Examinations',
  results: 'Results',
  timetable: 'Timetable',
  assignments: 'Assignments',
  notices: 'Notices',
  reports: 'Reports',
  audit_logs: 'Audit Logs',
  settings: 'Settings',
  my_classes: 'My Classes',
  mark_attendance: 'Mark Attendance',
  attendance_history: 'Attendance History',
  submissions: 'Student Submissions',
  enter_marks: 'Enter Marks',
  study_materials: 'Study Materials',
  attendance: 'My Attendance',
  materials: 'Study Materials',
  profile: 'My Profile',
  support: 'Help & Support',
};

export const Navbar: React.FC<NavbarProps> = ({
  currentTabName,
  onOpenMobileSidebar,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search records...',
  onNavigateProfile,
}) => {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const displayName =
    user?.studentProfile?.fullName ||
    user?.facultyProfile?.fullName ||
    user?.username ||
    'Authenticated User';

  const portalLabel =
    user?.role === 'ADMIN'
      ? 'Admin Portal'
      : user?.role === 'FACULTY'
      ? 'Faculty Portal'
      : 'Student Portal';

  const tabTitle = TAB_LABELS[currentTabName] || currentTabName.replace(/_/g, ' ');

  return (
    <header className="h-[75px] bg-white/95 backdrop-blur-md border-b border-bcet-border px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-20">
      {/* Left: Mobile trigger & Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        {onOpenMobileSidebar && (
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Open navigation menu"
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-bcet-border text-bcet-forest hover:bg-bcet-ivory transition-colors flex-shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <div className="min-w-0">
          <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-medium text-bcet-muted">
            <span>BCET</span>
            <ChevronRight className="w-3 h-3 text-bcet-goldDark" />
            <span>{portalLabel}</span>
            <ChevronRight className="w-3 h-3 text-bcet-goldDark" />
            <span className="text-bcet-emerald font-semibold truncate">{tabTitle}</span>
          </div>
          <h1 className="font-editorial text-lg sm:text-xl font-bold text-bcet-forest truncate">
            {tabTitle}
          </h1>
        </div>
      </div>

      {/* Right: Optional search + Notification bell + Profile dropdown */}
      <div className="flex items-center gap-2.5 sm:gap-4 flex-shrink-0">
        {onSearchChange && (
          <div className="hidden md:flex relative w-56 lg:w-72">
            <Search className="w-4 h-4 text-bcet-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchValue || ''}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full pl-9 pr-3 py-2 bg-bcet-ivory border border-bcet-border rounded-xl text-xs text-bcet-charcoal placeholder:text-bcet-muted focus:outline-none focus:ring-2 focus:ring-bcet-emerald/25 focus:border-bcet-emerald focus:bg-white transition-all"
            />
          </div>
        )}

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setShowNotifications((v) => !v);
              setShowProfileMenu(false);
            }}
            aria-label="Toggle notifications"
            className="relative w-10 h-10 rounded-xl border border-bcet-border bg-white hover:bg-bcet-ivory text-bcet-forest flex items-center justify-center transition-colors"
          >
            <Bell className="w-[18px] h-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-bcet-gold text-bcet-forestDark rounded-full text-[10px] font-bold flex items-center justify-center border border-white">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2.5 w-80 sm:w-96 bg-white rounded-2xl shadow-editorial-lg border border-bcet-border overflow-hidden z-50 animate-slide-down">
              <div className="h-[3px] bg-bcet-gold" />
              <div className="px-4 py-3 border-b border-bcet-border flex items-center justify-between bg-bcet-ivory/70">
                <div className="flex items-center gap-2">
                  <span className="font-editorial font-bold text-sm text-bcet-forest">
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <span className="bg-bcet-emeraldSoft text-bcet-emeraldDark text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllAsRead}
                    className="text-xs font-semibold text-bcet-emerald hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-bcet-border/70">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-xs text-bcet-muted">
                    No academic notifications right now.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <button
                      type="button"
                      key={n.id}
                      onClick={() => markAsRead(n.id)}
                      className={`w-full text-left p-4 hover:bg-bcet-ivory/60 transition-colors ${
                        !n.isRead ? 'bg-bcet-emeraldSoft/40' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-semibold text-bcet-forest">{n.title}</span>
                        {!n.isRead && (
                          <span className="w-2 h-2 rounded-full bg-bcet-gold flex-shrink-0 mt-1" />
                        )}
                      </div>
                      <p className="text-xs text-bcet-muted mt-1 leading-relaxed">{n.message}</p>
                      <span className="text-[10px] text-bcet-muted/80 mt-1.5 block">
                        {new Date(n.createdAt).toLocaleDateString()}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="relative pl-2.5 sm:pl-4 border-l border-bcet-border" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setShowProfileMenu((v) => !v);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2.5 rounded-xl p-1 pr-2 hover:bg-bcet-ivory transition-colors"
          >
            <div className="w-9 h-9 rounded-xl bg-bcet-forest text-bcet-gold font-editorial font-bold text-sm flex items-center justify-center border border-bcet-gold/30 flex-shrink-0">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div className="hidden sm:flex flex-col text-left leading-tight">
              <span className="text-xs font-semibold text-bcet-charcoal max-w-[140px] truncate">
                {displayName}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-bcet-emerald font-semibold">
                {user?.role}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-bcet-muted hidden sm:block" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2.5 w-56 bg-white rounded-2xl shadow-editorial-lg border border-bcet-border overflow-hidden z-50 animate-slide-down">
              <div className="px-4 py-3 bg-bcet-ivory/70 border-b border-bcet-border">
                <p className="text-xs font-semibold text-bcet-forest truncate">{displayName}</p>
                <p className="text-[11px] text-bcet-muted truncate">{user?.email}</p>
              </div>
              <div className="p-1.5">
                {onNavigateProfile && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileMenu(false);
                      onNavigateProfile();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-bcet-charcoal hover:bg-bcet-ivory transition-colors"
                  >
                    <User className="w-4 h-4 text-bcet-emerald" />
                    View Profile
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShowProfileMenu(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-700 hover:bg-rose-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
