import React from 'react';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  Building2,
  BookOpen,
  CalendarDays,
  CalendarRange,
  Layers,
  UserCheck,
  CheckSquare,
  FileSpreadsheet,
  Award,
  Clock,
  FileText,
  Bell,
  BarChart3,
  ShieldAlert,
  Settings,
  LogOut,
  FolderOpen,
  User,
  HelpCircle,
  ClipboardList,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { Logo } from './Logo';
import { useAuth } from '../../context/AuthContext';

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  group?: string;
}

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const { user, logout } = useAuth();

  const getAdminItems = (): SidebarNavItem[] => [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Overview' },
    { id: 'students', label: 'Students', icon: Users, group: 'Directory' },
    { id: 'faculty', label: 'Faculty', icon: GraduationCap, group: 'Directory' },
    { id: 'departments', label: 'Departments', icon: Building2, group: 'Academics' },
    { id: 'subjects', label: 'Subjects', icon: BookOpen, group: 'Academics' },
    { id: 'sessions', label: 'Academic Sessions', icon: CalendarDays, group: 'Academics' },
    { id: 'semesters', label: 'Semesters', icon: CalendarRange, group: 'Academics' },
    { id: 'classes', label: 'Classes & Sections', icon: Layers, group: 'Academics' },
    { id: 'faculty_assignments', label: 'Faculty Assignments', icon: UserCheck, group: 'Academics' },
    { id: 'attendance_reports', label: 'Attendance', icon: CheckSquare, group: 'Operations' },
    { id: 'examinations', label: 'Examinations', icon: FileSpreadsheet, group: 'Operations' },
    { id: 'results', label: 'Results', icon: Award, group: 'Operations' },
    { id: 'timetable', label: 'Timetable', icon: Clock, group: 'Operations' },
    { id: 'assignments', label: 'Assignments', icon: FileText, group: 'Operations' },
    { id: 'notices', label: 'Notices', icon: Bell, group: 'Operations' },
    { id: 'reports', label: 'Reports', icon: BarChart3, group: 'System' },
    { id: 'audit_logs', label: 'Audit Logs', icon: ShieldAlert, group: 'System' },
    { id: 'settings', label: 'Settings', icon: Settings, group: 'System' },
  ];

  const getFacultyItems = (): SidebarNavItem[] => [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Overview' },
    { id: 'my_classes', label: 'My Classes', icon: Layers, group: 'Teaching' },
    { id: 'mark_attendance', label: 'Mark Attendance', icon: CheckSquare, group: 'Teaching' },
    { id: 'attendance_history', label: 'Attendance History', icon: ClipboardList, group: 'Teaching' },
    { id: 'assignments', label: 'Assignments', icon: FileText, group: 'Coursework' },
    { id: 'submissions', label: 'Student Submissions', icon: UserCheck, group: 'Coursework' },
    { id: 'enter_marks', label: 'Enter Marks', icon: Award, group: 'Coursework' },
    { id: 'study_materials', label: 'Study Materials', icon: FolderOpen, group: 'Resources' },
    { id: 'timetable', label: 'Timetable', icon: Clock, group: 'Resources' },
    { id: 'notices', label: 'Notices', icon: Bell, group: 'Resources' },
    { id: 'profile', label: 'My Profile', icon: User, group: 'Account' },
  ];

  const getStudentItems = (): SidebarNavItem[] => [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Overview' },
    { id: 'attendance', label: 'My Attendance', icon: CheckSquare, group: 'Academics' },
    { id: 'results', label: 'Results', icon: Award, group: 'Academics' },
    { id: 'assignments', label: 'Assignments', icon: FileText, group: 'Academics' },
    { id: 'materials', label: 'Study Materials', icon: FolderOpen, group: 'Resources' },
    { id: 'timetable', label: 'Timetable', icon: Clock, group: 'Resources' },
    { id: 'notices', label: 'Notices', icon: Bell, group: 'Resources' },
    { id: 'profile', label: 'My Profile', icon: User, group: 'Account' },
    { id: 'support', label: 'Help & Support', icon: HelpCircle, group: 'Account' },
  ];

  const items =
    user?.role === 'ADMIN'
      ? getAdminItems()
      : user?.role === 'FACULTY'
      ? getFacultyItems()
      : getStudentItems();

  const handleSelect = (id: string) => {
    setActiveTab(id);
    onCloseMobile?.();
  };

  const displayName =
    user?.studentProfile?.fullName ||
    user?.facultyProfile?.fullName ||
    user?.username ||
    'User';

  // Group items while preserving order
  const groups = items.reduce<Array<{ name: string; items: SidebarNavItem[] }>>((acc, item) => {
    const groupName = item.group || 'Menu';
    const existing = acc.find((g) => g.name === groupName);
    if (existing) {
      existing.items.push(item);
    } else {
      acc.push({ name: groupName, items: [item] });
    }
    return acc;
  }, []);

  const renderContent = (isMobile: boolean) => {
    const isCollapsed = !isMobile && collapsed;
    return (
      <div className="flex flex-col h-full bg-bcet-forest text-white">
        {/* Top gold hairline */}
        <div className="h-[3px] w-full bg-bcet-gold flex-shrink-0" />

        {/* Brand header */}
        <div className="h-[72px] flex items-center justify-between px-4 border-b border-white/10 flex-shrink-0">
          <Logo light compact showText={!isCollapsed} size="sm" />
          {isMobile && onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close sidebar"
              className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation links */}
        <nav className="flex-1 overflow-y-auto sidebar-scroll py-4 px-2.5 space-y-4">
          {groups.map((group) => (
            <div key={group.name} className="space-y-1">
              {!isCollapsed && (
                <div className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-bcet-gold/75">
                  {group.name}
                </div>
              )}
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    title={isCollapsed ? item.label : undefined}
                    className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-150 ${
                      isActive
                        ? 'bg-white/15 text-white font-semibold'
                        : 'text-white/75 hover:bg-white/10 hover:text-white'
                    } ${isCollapsed ? 'justify-center' : ''}`}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-bcet-gold" />
                    )}
                    <Icon
                      className={`w-[18px] h-[18px] flex-shrink-0 ${
                        isActive ? 'text-bcet-gold' : 'text-white/60'
                      }`}
                    />
                    {!isCollapsed && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Collapse Toggle (desktop only) */}
        {!isMobile && onToggleCollapse && (
          <div className="px-3 py-2 border-t border-white/10">
            <button
              type="button"
              onClick={onToggleCollapse}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs text-white/70 hover:text-white hover:bg-white/10 transition-colors"
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCollapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <>
                  <PanelLeftClose className="w-4 h-4" />
                  <span>Collapse Sidebar</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* User profile & Logout */}
        <div className="p-3.5 border-t border-white/10 bg-bcet-forestDark/50 flex-shrink-0">
          <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between gap-2'}`}>
            {!isCollapsed && (
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-bcet-gold/20 border border-bcet-gold/40 text-bcet-gold font-editorial font-bold text-sm flex items-center justify-center flex-shrink-0">
                  {displayName.charAt(0).toUpperCase()}
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-semibold text-white truncate">{displayName}</span>
                  <span className="text-[10px] text-bcet-gold uppercase font-semibold tracking-wider">
                    {user?.role}
                  </span>
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={logout}
              title="Logout"
              aria-label="Logout"
              className="p-2 rounded-lg text-white/70 hover:text-rose-300 hover:bg-rose-500/15 transition-colors flex-shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop fixed collapsible sidebar */}
      <aside
        className={`hidden lg:block fixed left-0 top-0 h-screen z-30 border-r border-bcet-forestDark/40 transition-all duration-300 ${
          collapsed ? 'w-20' : 'w-[264px]'
        }`}
      >
        {renderContent(false)}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-bcet-forestDark/60 backdrop-blur-sm animate-fade-in"
            onClick={onCloseMobile}
          />
          <aside className="relative w-[272px] max-w-[85vw] h-full shadow-2xl z-10 animate-fade-in">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
