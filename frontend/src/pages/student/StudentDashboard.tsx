import React, { useState, useEffect, useCallback } from 'react';
import {
  CheckSquare,
  Award,
  FileText,
  Download,
  Printer,
  AlertTriangle,
  Calendar,
  BookOpen,
  Upload,
  Bell,
  Clock,
  Mail,
  Phone,
  MapPin,
} from 'lucide-react';
import { Sidebar } from '../../components/common/Sidebar';
import { Navbar } from '../../components/common/Navbar';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { StatCardSkeleton } from '../../components/common/Skeleton';
import { CAMPUS_IMAGES } from '../../config/images';
import { useToast } from '../../context/ToastContext';
import { useNotifications } from '../../context/NotificationContext';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  StudentAttendanceSummary,
  StudentResultsSummary,
  AssignmentItem,
  Notice,
} from '../../types';

export const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Academic Data State
  const [attendanceData, setAttendanceData] = useState<StudentAttendanceSummary | null>(null);
  const [resultsData, setResultsData] = useState<StudentResultsSummary | null>(null);
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [materials, setMaterials] = useState<any[]>([]);
  const [timetable, setTimetable] = useState<any[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [examsCount, setExamsCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  // Submit Assignment State
  const [selectedAssignmentForSubmit, setSelectedAssignmentForSubmit] =
    useState<AssignmentItem | null>(null);
  const [submissionText, setSubmissionText] = useState('');
  const [submittingAssignment, setSubmittingAssignment] = useState(false);

  const fetchStudentData = useCallback(async () => {
    setLoading(true);
    try {
      const [attRes, resRes, assignRes, matRes, ttRes, notRes, examRes] = await Promise.all([
        api.get<{ success: boolean; data: StudentAttendanceSummary }>('/attendance/student'),
        api.get<{ success: boolean; data: StudentResultsSummary }>('/examinations/results'),
        api.get<{ success: boolean; data: AssignmentItem[] }>('/assignments'),
        api.get<{ success: boolean; data: any[] }>('/materials'),
        api.get<{ success: boolean; data: any[] }>('/timetable'),
        api.get<{ success: boolean; data: Notice[] }>('/notices?publishedOnly=true'),
        api.get<{ success: boolean; data: any[] }>('/examinations?publishedOnly=true').catch(() => ({
          success: false,
          data: [],
        })),
      ]);

      if (attRes.success) setAttendanceData(attRes.data);
      if (resRes.success) setResultsData(resRes.data);
      if (assignRes.success) setAssignments(assignRes.data);
      if (matRes.success) setMaterials(matRes.data);
      if (ttRes.success) setTimetable(ttRes.data);
      if (notRes.success) setNotices(notRes.data);
      if (examRes.success) setExamsCount(examRes.data.length);
    } catch (err: any) {
      showToast(err.message || 'Could not load student academic records.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchStudentData();
  }, [fetchStudentData]);

  const handleSubmitAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignmentForSubmit) return;
    setSubmittingAssignment(true);

    try {
      await api.post(`/assignments/${selectedAssignmentForSubmit.id}/submit`, {
        submissionText,
      });
      showToast('Assignment submitted successfully.', 'success');
      setSelectedAssignmentForSubmit(null);
      setSubmissionText('');
      const res = await api.get<{ success: boolean; data: AssignmentItem[] }>('/assignments');
      if (res.success) setAssignments(res.data);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setSubmittingAssignment(false);
    }
  };

  const handlePrintResult = () => {
    window.print();
  };

  const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const currentDayCode = dayNames[new Date().getDay()];

  const overallAtt = attendanceData?.summary?.overallPercentage ?? 0;
  const attStatus = attendanceData?.summary?.overallStatus ?? 'NORMAL';
  const activeSubjectsCount = attendanceData?.subjects?.length ?? 0;
  const pendingAssignmentsCount = assignments.filter((a) => !a.submission).length;
  const upcomingExamsCount = examsCount || (resultsData?.results?.length ? 1 : 0);

  return (
    <div className="min-h-screen bg-bcet-ivory flex">
      <div className="no-print">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />
      </div>

      <div
        className={`flex-1 flex flex-col min-h-screen min-w-0 transition-all duration-300 ${
          sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-[264px]'
        }`}
      >
        <div className="no-print">
          <Navbar
            currentTabName={activeTab}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
            onNavigateProfile={() => setActiveTab('profile')}
          />
        </div>

        <main className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-7 flex-1">
          {/* ==================== STUDENT OVERVIEW ==================== */}
          {activeTab === 'dashboard' && (
            <div className="space-y-7 animate-fade-in">
              {/* Top Welcome Card */}
              <div className="relative rounded-2xl overflow-hidden border border-bcet-forest/30 bg-bcet-forest text-white">
                <img
                  src={CAMPUS_IMAGES.centralLibrary.src}
                  alt={CAMPUS_IMAGES.centralLibrary.alt}
                  className="absolute inset-0 w-full h-full object-cover object-center opacity-20"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-bcet-forestDark/95 via-bcet-forest/90 to-bcet-forest/70" />
                <div className="h-[3px] w-full bg-bcet-gold relative z-10" />
                <div className="relative z-10 p-6 sm:p-8 space-y-4">
                  <div className="space-y-2 max-w-2xl">
                    <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-bcet-gold">
                      <span className="gold-rule w-7" />
                      Student Academic Portal
                    </span>
                    <h2 className="font-editorial text-2xl sm:text-3xl font-bold tracking-tight">
                      Welcome back, {user?.studentProfile?.fullName || 'Student'}
                    </h2>
                  </div>

                  {/* Key Student Identifiers */}
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {[
                      { label: 'Student ID', value: user?.studentProfile?.studentId },
                      { label: 'Department', value: user?.studentProfile?.department?.code || user?.studentProfile?.department?.name },
                      { label: 'Semester', value: user?.studentProfile?.semester?.name },
                      { label: 'Section', value: user?.studentProfile?.classSection?.name },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 backdrop-blur-sm text-xs"
                      >
                        <span className="text-bcet-gold/90 uppercase text-[10px] tracking-wider font-semibold block">
                          {item.label}
                        </span>
                        <span className="font-semibold text-white">
                          {item.value || '—'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Attendance Advisory if below 75% */}
              {!loading && attendanceData && attStatus !== 'NORMAL' && (
                <div
                  className={`p-4 rounded-2xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    attStatus === 'CRITICAL'
                      ? 'bg-rose-50 border-rose-200 text-rose-900'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-2.5">
                    <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5 sm:mt-0" />
                    <span>
                      <strong>Attendance Advisory:</strong> Your current overall attendance is{' '}
                      <strong>{overallAtt}%</strong> (minimum required: 75%). Please attend upcoming
                      sessions to maintain examination eligibility.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('attendance')}
                    className="font-bold underline text-xs flex-shrink-0 self-start sm:self-auto"
                  >
                    View Attendance
                  </button>
                </div>
              )}

              {/* 4 Core KPI Cards */}
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <StatCardSkeleton key={i} />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatCard
                    title="Overall Attendance"
                    value={`${overallAtt}%`}
                    subtitle={
                      attStatus === 'NORMAL'
                        ? 'Eligible (≥75%)'
                        : attStatus === 'WARNING'
                        ? 'Condonation Review'
                        : 'Below Threshold'
                    }
                    icon={<CheckSquare className="w-5 h-5" />}
                    color={
                      attStatus === 'NORMAL'
                        ? 'emerald'
                        : attStatus === 'WARNING'
                        ? 'amber'
                        : 'rose'
                    }
                  />
                  <StatCard
                    title="Active Subjects"
                    value={activeSubjectsCount}
                    subtitle="Enrolled Courses"
                    icon={<BookOpen className="w-5 h-5" />}
                    color="forest"
                  />
                  <StatCard
                    title="Pending Assignments"
                    value={pendingAssignmentsCount}
                    subtitle="Due Coursework"
                    icon={<FileText className="w-5 h-5" />}
                    color="gold"
                  />
                  <StatCard
                    title="Upcoming Examinations"
                    value={upcomingExamsCount}
                    subtitle="Published & Active"
                    icon={<Award className="w-5 h-5" />}
                    color="emerald"
                  />
                </div>
              )}

              {/* Subject-wise Attendance + Recent Examination Results */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Subject-wise Attendance with Progress Bars */}
                <div className="lg:col-span-7 editorial-card p-6 space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="font-editorial text-lg font-bold text-bcet-forest">
                        Subject-wise Attendance
                      </h3>
                      <p className="text-xs text-bcet-muted">Minimum 75% required per regulation</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('attendance')}
                      className="text-xs font-semibold text-bcet-emerald hover:text-bcet-forest whitespace-nowrap"
                    >
                      Full Log &rarr;
                    </button>
                  </div>

                  <div className="space-y-4">
                    {(attendanceData?.subjects || []).slice(0, 5).map((subj) => {
                      const pct = subj.percentage;
                      const isGreen = pct >= 75;
                      const isAmber = pct >= 65 && pct < 75;
                      return (
                        <div key={subj.subjectId} className="space-y-1.5">
                          <div className="flex items-center justify-between gap-3 text-xs">
                            <div className="min-w-0 truncate">
                              <span className="font-mono font-bold text-bcet-forest mr-2">
                                {subj.subjectCode}
                              </span>
                              <span className="text-bcet-charcoal font-medium">
                                {subj.subjectName}
                              </span>
                            </div>
                            <span
                              className={`font-mono font-bold flex-shrink-0 ${
                                isGreen
                                  ? 'text-bcet-emerald'
                                  : isAmber
                                  ? 'text-amber-700'
                                  : 'text-rose-700'
                              }`}
                            >
                              {pct}%
                            </span>
                          </div>
                          <div className="w-full h-2.5 bg-bcet-ivoryDark rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-700 ${
                                isGreen
                                  ? 'bg-bcet-emerald'
                                  : isAmber
                                  ? 'bg-amber-500'
                                  : 'bg-rose-600'
                              }`}
                              style={{ width: `${Math.min(100, pct)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                    {(!attendanceData?.subjects || attendanceData.subjects.length === 0) && (
                      <p className="text-xs text-bcet-muted py-4 text-center">
                        No attendance records posted yet.
                      </p>
                    )}
                  </div>
                </div>

                {/* Recent Examination Results */}
                <div className="lg:col-span-5 editorial-card p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="font-editorial text-lg font-bold text-bcet-forest">
                        Recent Results
                      </h3>
                      <p className="text-xs text-bcet-muted">Published examination grades</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('results')}
                      className="text-xs font-semibold text-bcet-emerald hover:text-bcet-forest whitespace-nowrap"
                    >
                      Scorecard &rarr;
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {(resultsData?.results || []).slice(0, 4).map((r) => (
                      <div
                        key={r.id}
                        className="p-3.5 rounded-xl bg-bcet-ivory border border-bcet-border flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <span className="font-mono text-[10px] font-bold text-bcet-emerald block">
                            {r.subjectCode}
                          </span>
                          <span className="text-xs font-semibold text-bcet-charcoal truncate block">
                            {r.subjectName}
                          </span>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <span className="font-editorial font-bold text-base text-bcet-forest block leading-none">
                            {r.grade}
                          </span>
                          <span className="text-[10px] text-bcet-muted font-mono">
                            {r.marksObtained}/{r.maxMarks}
                          </span>
                        </div>
                      </div>
                    ))}
                    {(!resultsData?.results || resultsData.results.length === 0) && (
                      <p className="text-xs text-bcet-muted py-6 text-center">
                        No examination results published yet.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Upcoming Assignments + Weekly Timetable Preview */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-6 editorial-card p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-editorial text-lg font-bold text-bcet-forest">
                      Upcoming Assignments
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('assignments')}
                      className="text-xs font-semibold text-bcet-emerald hover:text-bcet-forest"
                    >
                      View All ({assignments.length}) &rarr;
                    </button>
                  </div>
                  <div className="space-y-3">
                    {assignments.slice(0, 3).map((a) => (
                      <div
                        key={a.id}
                        className="p-4 rounded-xl bg-bcet-ivory border border-bcet-border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-bcet-emeraldSoft text-bcet-forest">
                              {a.subjectCode}
                            </span>
                            <span className="text-xs font-semibold text-bcet-charcoal truncate">
                              {a.title}
                            </span>
                          </div>
                          <span className="text-[11px] text-bcet-muted inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            Due {new Date(a.dueDate).toLocaleDateString()}
                          </span>
                        </div>
                        {a.submission ? (
                          <Badge variant="success">Submitted</Badge>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setSelectedAssignmentForSubmit(a)}
                            className="btn-primary text-xs py-1.5 px-3.5 self-start sm:self-auto"
                          >
                            Submit
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-6 editorial-card p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-editorial text-lg font-bold text-bcet-forest">
                      Weekly Timetable
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('timetable')}
                      className="text-xs font-semibold text-bcet-emerald hover:text-bcet-forest"
                    >
                      Full Routine &rarr;
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {timetable.slice(0, 4).map((t) => {
                      const isToday = t.dayOfWeek === currentDayCode;
                      return (
                        <div
                          key={t.id}
                          className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                            isToday
                              ? 'bg-bcet-goldLight border-bcet-gold/50'
                              : 'bg-bcet-ivory border-bcet-border'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-bold uppercase text-bcet-forest">
                                {t.dayOfWeek}
                              </span>
                              {isToday && <Badge variant="gold">TODAY</Badge>}
                            </div>
                            <p className="text-xs font-semibold text-bcet-charcoal truncate mt-0.5">
                              {t.subject?.code}: {t.subject?.name}
                            </p>
                          </div>
                          <span className="font-mono text-[11px] text-bcet-muted flex-shrink-0 inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {t.startTime}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Latest College Notices + Notifications */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 editorial-card p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-editorial text-lg font-bold text-bcet-forest">
                      Latest College Notices
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('notices')}
                      className="text-xs font-semibold text-bcet-emerald hover:text-bcet-forest"
                    >
                      Notice Board &rarr;
                    </button>
                  </div>
                  <div className="space-y-3">
                    {notices.slice(0, 3).map((n) => (
                      <div
                        key={n.id}
                        className="p-4 rounded-xl bg-bcet-ivory border border-bcet-border border-l-[3px] border-l-bcet-gold space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold text-bcet-emerald uppercase tracking-wider">
                            {n.category}
                          </span>
                          <span className="text-[10px] text-bcet-muted">
                            {new Date(n.publishDate).toLocaleDateString()}
                          </span>
                        </div>
                        <h4 className="font-editorial text-sm font-bold text-bcet-forest">
                          {n.title}
                        </h4>
                        <p className="text-xs text-bcet-muted line-clamp-1">{n.content}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 editorial-card p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-bcet-goldDark" />
                      <h3 className="font-editorial text-lg font-bold text-bcet-forest">
                        Notifications
                      </h3>
                      {unreadCount > 0 && <Badge variant="gold">{unreadCount}</Badge>}
                    </div>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllAsRead}
                        className="text-xs font-semibold text-bcet-emerald hover:underline"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                  <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-bcet-muted py-6 text-center">
                        You are all caught up.
                      </p>
                    ) : (
                      notifications.slice(0, 5).map((n) => (
                        <button
                          type="button"
                          key={n.id}
                          onClick={() => markAsRead(n.id)}
                          className={`w-full text-left p-3 rounded-xl border transition-colors ${
                            !n.isRead
                              ? 'bg-bcet-emeraldSoft/50 border-bcet-emerald/25'
                              : 'bg-bcet-ivory border-bcet-border'
                          }`}
                        >
                          <p className="text-xs font-semibold text-bcet-forest">{n.title}</p>
                          <p className="text-[11px] text-bcet-muted mt-0.5 line-clamp-2">
                            {n.message}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== MY ATTENDANCE ==================== */}
          {activeTab === 'attendance' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                    Subject-wise Attendance
                  </h2>
                  <p className="text-xs text-bcet-muted mt-0.5">
                    Calculated as (Classes Attended / Classes Conducted) &times; 100.
                  </p>
                </div>
                <Badge variant={overallAtt >= 75 ? 'success' : overallAtt >= 65 ? 'warning' : 'danger'} size="md">
                  Aggregate: {overallAtt}% (Min 75%)
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {attendanceData?.subjects?.map((subj) => {
                  const pct = subj.percentage;
                  const isGreen = pct >= 75.0;
                  const isAmber = pct >= 65.0 && pct < 75.0;
                  return (
                    <div key={subj.subjectId} className="editorial-card overflow-hidden">
                      <div
                        className={`h-[3px] ${
                          isGreen ? 'bg-bcet-emerald' : isAmber ? 'bg-amber-500' : 'bg-rose-600'
                        }`}
                      />
                      <div className="p-6 space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold bg-bcet-ivory border border-bcet-border text-bcet-forest px-2.5 py-1 rounded-lg">
                            {subj.subjectCode}
                          </span>
                          <Badge variant={isGreen ? 'success' : isAmber ? 'warning' : 'danger'}>
                            {subj.status}
                          </Badge>
                        </div>
                        <div>
                          <h3 className="font-editorial text-base font-bold text-bcet-forest">
                            {subj.subjectName}
                          </h3>
                          <p className="text-[11px] text-bcet-muted mt-0.5">
                            {subj.credits} Credits &middot; {subj.type}
                          </p>
                        </div>
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs font-bold">
                            <span className="text-bcet-muted">Attendance</span>
                            <span
                              className={`font-mono ${
                                isGreen
                                  ? 'text-bcet-emerald'
                                  : isAmber
                                  ? 'text-amber-700'
                                  : 'text-rose-700'
                              }`}
                            >
                              {pct}%
                            </span>
                          </div>
                          <div className="w-full bg-bcet-ivoryDark h-2.5 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-700 ${
                                isGreen
                                  ? 'bg-bcet-emerald'
                                  : isAmber
                                  ? 'bg-amber-500'
                                  : 'bg-rose-600'
                              }`}
                              style={{ width: `${Math.min(100, pct)}%` }}
                            />
                          </div>
                        </div>
                        <div className="pt-3 border-t border-bcet-border grid grid-cols-3 text-center text-xs">
                          <div>
                            <span className="block text-bcet-muted text-[10px]">Conducted</span>
                            <strong className="text-bcet-charcoal font-mono">{subj.classesConducted}</strong>
                          </div>
                          <div>
                            <span className="block text-bcet-muted text-[10px]">Attended</span>
                            <strong className="text-bcet-emerald font-mono">{subj.classesAttended}</strong>
                          </div>
                          <div>
                            <span className="block text-bcet-muted text-[10px]">Missed</span>
                            <strong className="text-rose-700 font-mono">{subj.classesMissed}</strong>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="editorial-card overflow-hidden">
                <div className="px-6 py-4 border-b border-bcet-border bg-bcet-ivory/60">
                  <h3 className="font-editorial text-base font-bold text-bcet-forest">
                    Recent Lecture Attendance Log
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[640px]">
                    <thead className="bg-bcet-ivory/80 text-bcet-muted uppercase tracking-wider font-semibold">
                      <tr>
                        <th className="py-3.5 px-6">Date &amp; Time</th>
                        <th className="py-3.5 px-6">Course</th>
                        <th className="py-3.5 px-6">Instructor</th>
                        <th className="py-3.5 px-6">Lecture Topic</th>
                        <th className="py-3.5 px-6 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-bcet-border/70">
                      {attendanceData?.recentHistory?.map((h) => (
                        <tr key={h.id} className="hover:bg-bcet-ivory/40">
                          <td className="py-3.5 px-6 font-mono text-bcet-muted whitespace-nowrap">
                            {new Date(h.date).toLocaleDateString()} ({h.time})
                          </td>
                          <td className="py-3.5 px-6 font-semibold text-bcet-forest">
                            {h.subjectCode} - {h.subject}
                          </td>
                          <td className="py-3.5 px-6 text-bcet-charcoal">{h.faculty}</td>
                          <td className="py-3.5 px-6 text-bcet-muted max-w-xs truncate">
                            {h.topic || 'Regular Lecture'}
                          </td>
                          <td className="py-3.5 px-6 text-center">
                            <Badge variant={h.status === 'PRESENT' ? 'success' : 'danger'}>
                              {h.status}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==================== RESULTS (PRINTABLE SCORECARD) ==================== */}
          {activeTab === 'results' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
                <div>
                  <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                    Examination Results
                  </h2>
                  <p className="text-xs text-bcet-muted mt-0.5">
                    Official published semester grade statement.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handlePrintResult}
                  className="btn-primary text-xs py-2.5 px-5 self-start sm:self-auto"
                >
                  <Printer className="w-4 h-4 text-bcet-gold" />
                  Print Scorecard
                </button>
              </div>

              <div id="printable-result" className="editorial-card overflow-hidden">
                <div className="h-1.5 bg-bcet-gold" />
                <div className="p-6 sm:p-8 space-y-6">
                  <div className="text-center pb-6 border-b-2 border-bcet-forest space-y-1">
                    <span className="text-[10px] font-bold tracking-[0.2em] text-bcet-muted uppercase">
                      Digital Academic Record
                    </span>
                    <h2 className="font-editorial text-xl sm:text-2xl font-bold text-bcet-forest uppercase tracking-wide">
                      Bengal College of Engineering and Technology
                    </h2>
                    <p className="text-xs text-bcet-muted">
                      Shahid Sukumar Banerjee Sarani, Bidhan Nagar, Durgapur 713 212, West Bengal, India
                    </p>
                    <h3 className="text-xs font-bold text-bcet-emerald pt-2 uppercase tracking-[0.16em]">
                      Statement of Examination Grades
                    </h3>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-bcet-ivory border border-bcet-border text-xs">
                    <div>
                      <span className="text-bcet-muted block text-[10px] uppercase font-semibold">
                        Student Name
                      </span>
                      <strong className="text-bcet-forest">{resultsData?.student?.fullName}</strong>
                    </div>
                    <div>
                      <span className="text-bcet-muted block text-[10px] uppercase font-semibold">
                        Roll Number
                      </span>
                      <strong className="font-mono text-bcet-forest">{resultsData?.student?.rollNumber}</strong>
                    </div>
                    <div>
                      <span className="text-bcet-muted block text-[10px] uppercase font-semibold">
                        Student ID
                      </span>
                      <strong className="font-mono text-bcet-forest">{resultsData?.student?.studentId}</strong>
                    </div>
                    <div>
                      <span className="text-bcet-muted block text-[10px] uppercase font-semibold">
                        Department
                      </span>
                      <strong className="text-bcet-charcoal">{resultsData?.student?.department}</strong>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border border-bcet-border min-w-[680px]">
                      <thead className="bg-bcet-forest text-white uppercase tracking-wider font-semibold">
                        <tr>
                          <th className="py-3 px-4">Code</th>
                          <th className="py-3 px-4">Subject Title</th>
                          <th className="py-3 px-4">Examination</th>
                          <th className="py-3 px-4 text-center">Marks</th>
                          <th className="py-3 px-4 text-center">Max</th>
                          <th className="py-3 px-4 text-center">%</th>
                          <th className="py-3 px-4 text-center">Grade</th>
                          <th className="py-3 px-4 text-center">Standing</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-bcet-border">
                        {resultsData?.results?.map((res) => (
                          <tr key={res.id}>
                            <td className="py-3 px-4 font-mono font-bold text-bcet-forest">
                              {res.subjectCode}
                            </td>
                            <td className="py-3 px-4 font-medium text-bcet-charcoal">
                              {res.subjectName}
                            </td>
                            <td className="py-3 px-4 text-bcet-muted">{res.examinationName}</td>
                            <td className="py-3 px-4 text-center font-mono font-bold text-bcet-charcoal">
                              {res.marksObtained}
                            </td>
                            <td className="py-3 px-4 text-center font-mono text-bcet-muted">
                              {res.maxMarks}
                            </td>
                            <td className="py-3 px-4 text-center font-mono font-semibold">
                              {res.percentage}%
                            </td>
                            <td className="py-3 px-4 text-center font-editorial font-bold text-bcet-forest text-sm">
                              {res.grade}
                            </td>
                            <td className="py-3 px-4 text-center">
                              <Badge variant={res.resultStatus === 'PASS' ? 'success' : 'danger'}>
                                {res.resultStatus}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-bcet-border text-xs">
                    <div className="text-bcet-muted">
                      Aggregate Percentage:{' '}
                      <strong className="font-editorial text-bcet-forest text-base font-bold ml-1">
                        {resultsData?.summary?.aggregatePercentage ?? 0}%
                      </strong>
                    </div>
                    <div className="text-bcet-muted">
                      Overall Academic Standing:{' '}
                      <strong className="text-bcet-emerald text-sm font-bold ml-1">
                        {resultsData?.summary?.academicStanding || '—'} ({resultsData?.summary?.overallGrade || '—'})
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== ASSIGNMENTS ==================== */}
          {activeTab === 'assignments' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-bcet-forest">Assignments</h2>
                <p className="text-xs text-bcet-muted mt-0.5">
                  Submit coursework solutions, track evaluations, and review instructor feedback.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {assignments.map((a) => (
                  <div key={a.id} className="editorial-card overflow-hidden flex flex-col justify-between">
                    <div className="h-[3px] bg-bcet-emerald" />
                    <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold bg-bcet-emeraldSoft text-bcet-forest px-2.5 py-1 rounded-lg">
                            {a.subjectCode}
                          </span>
                          {a.submission ? (
                            <Badge variant={a.submission.status === 'REVIEWED' ? 'success' : 'gold'}>
                              {a.submission.status}
                            </Badge>
                          ) : (
                            <Badge variant={a.urgency === 'OVERDUE' ? 'danger' : 'warning'}>
                              {a.urgency}
                            </Badge>
                          )}
                        </div>
                        <h3 className="font-editorial text-lg font-bold text-bcet-forest leading-snug">
                          {a.title}
                        </h3>
                        <p className="text-xs text-bcet-muted line-clamp-3 leading-relaxed">
                          {a.description}
                        </p>
                        <div className="pt-2 border-t border-bcet-border flex items-center justify-between text-xs text-bcet-muted">
                          <span>Max Marks: <strong className="text-bcet-charcoal">{a.maxMarks}</strong></span>
                          <span>Due: <strong className="text-bcet-charcoal">{new Date(a.dueDate).toLocaleDateString()}</strong></span>
                        </div>

                        {a.submission && a.submission.marksAwarded !== undefined && (
                          <div className="p-3.5 rounded-xl bg-bcet-emeraldSoft border border-bcet-emerald/25 text-xs text-bcet-forest space-y-1">
                            <div className="flex justify-between font-bold">
                              <span>Awarded Score:</span>
                              <span className="font-mono">
                                {a.submission.marksAwarded} / {a.maxMarks}
                              </span>
                            </div>
                            {a.submission.feedback && (
                              <p className="text-[11px] italic text-bcet-forestDark">
                                &ldquo;{a.submission.feedback}&rdquo;
                              </p>
                            )}
                          </div>
                        )}
                      </div>

                      {a.submission ? (
                        <div className="text-center py-2.5 text-xs font-semibold text-bcet-muted bg-bcet-ivory rounded-xl border border-bcet-border">
                          Submitted on {new Date(a.submission.submittedAt).toLocaleDateString()}
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSelectedAssignmentForSubmit(a)}
                          className="btn-primary w-full text-xs py-2.5"
                        >
                          <Upload className="w-3.5 h-3.5 text-bcet-gold" /> Submit Assignment
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== STUDY MATERIALS ==================== */}
          {activeTab === 'materials' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                  Study Materials
                </h2>
                <p className="text-xs text-bcet-muted mt-0.5">
                  Download lecture notes, PDFs, and references shared by faculty.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {materials.map((m) => (
                  <div key={m.id} className="editorial-card p-6 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge variant="gold">{m.fileType}</Badge>
                        <span className="font-mono text-xs text-bcet-muted">{m.subject?.code}</span>
                      </div>
                      <h4 className="font-editorial text-base font-bold text-bcet-forest">
                        {m.title}
                      </h4>
                      <p className="text-xs text-bcet-muted leading-relaxed line-clamp-2">
                        {m.description}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-bcet-border flex items-center justify-between">
                      <span className="text-[11px] text-bcet-muted truncate">
                        {m.faculty?.fullName}
                      </span>
                      <a
                        href={m.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-semibold text-bcet-emerald hover:text-bcet-forest inline-flex items-center gap-1 flex-shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" /> Download
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== TIMETABLE ==================== */}
          {activeTab === 'timetable' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                  Weekly Class Timetable
                </h2>
                <p className="text-xs text-bcet-muted mt-0.5">
                  Your section schedule highlighting today&rsquo;s classes.
                </p>
              </div>
              <div className="editorial-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[600px]">
                    <thead className="bg-bcet-ivory/80 text-bcet-muted uppercase tracking-wider font-semibold">
                      <tr>
                        <th className="py-3.5 px-6">Day</th>
                        <th className="py-3.5 px-6">Time Slot</th>
                        <th className="py-3.5 px-6">Subject</th>
                        <th className="py-3.5 px-6">Faculty Instructor</th>
                        <th className="py-3.5 px-6">Room / Lab</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-bcet-border/70">
                      {timetable.map((t) => {
                        const isToday = t.dayOfWeek === currentDayCode;
                        return (
                          <tr
                            key={t.id}
                            className={isToday ? 'bg-bcet-goldLight/60' : 'hover:bg-bcet-ivory/40'}
                          >
                            <td className="py-3.5 px-6 font-bold text-bcet-forest whitespace-nowrap">
                              {t.dayOfWeek}{' '}
                              {isToday && <Badge variant="gold" className="ml-1.5">TODAY</Badge>}
                            </td>
                            <td className="py-3.5 px-6 font-mono text-bcet-muted whitespace-nowrap">
                              {t.startTime} &ndash; {t.endTime}
                            </td>
                            <td className="py-3.5 px-6 font-semibold text-bcet-emerald">
                              {t.subject.code}: {t.subject.name}
                            </td>
                            <td className="py-3.5 px-6 text-bcet-charcoal">{t.faculty.fullName}</td>
                            <td className="py-3.5 px-6 text-bcet-muted">{t.classroom || 'Room 301'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==================== NOTICES ==================== */}
          {activeTab === 'notices' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                  College Notice Board
                </h2>
                <p className="text-xs text-bcet-muted mt-0.5">
                  Official circulars issued by Bengal College of Engineering and Technology.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {notices.map((n) => (
                  <article
                    key={n.id}
                    className="editorial-card p-6 space-y-3 border-l-[3px] border-l-bcet-gold"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="primary">{n.category}</Badge>
                      <Badge variant={n.priority === 'HIGH' ? 'danger' : 'neutral'}>
                        {n.priority} PRIORITY
                      </Badge>
                    </div>
                    <h3 className="font-editorial text-lg font-bold text-bcet-forest leading-snug">
                      {n.title}
                    </h3>
                    <p className="text-xs text-bcet-muted leading-relaxed">{n.content}</p>
                    <p className="text-[11px] text-bcet-muted pt-2 border-t border-bcet-border/70">
                      Posted on {new Date(n.publishDate).toLocaleDateString()}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* ==================== PROFILE ==================== */}
          {activeTab === 'profile' && (
            <div className="max-w-2xl space-y-5 animate-fade-in">
              <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                My Academic Profile
              </h2>
              <div className="editorial-card overflow-hidden">
                <div className="h-[3px] bg-bcet-gold" />
                <div className="p-6 space-y-3 text-xs">
                  <div className="p-3.5 bg-bcet-ivory rounded-xl border border-bcet-border">
                    <span className="text-bcet-muted block uppercase text-[10px] font-semibold">Full Name</span>
                    <span className="font-editorial font-bold text-base text-bcet-forest">
                      {user?.studentProfile?.fullName}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 bg-bcet-ivory rounded-xl border border-bcet-border">
                      <span className="text-bcet-muted block uppercase text-[10px] font-semibold">Roll Number</span>
                      <span className="font-mono font-bold text-bcet-charcoal">{user?.studentProfile?.rollNumber}</span>
                    </div>
                    <div className="p-3.5 bg-bcet-ivory rounded-xl border border-bcet-border">
                      <span className="text-bcet-muted block uppercase text-[10px] font-semibold">Student ID</span>
                      <span className="font-mono font-bold text-bcet-charcoal">{user?.studentProfile?.studentId}</span>
                    </div>
                  </div>
                  <div className="p-3.5 bg-bcet-ivory rounded-xl border border-bcet-border">
                    <span className="text-bcet-muted block uppercase text-[10px] font-semibold">Institutional Email</span>
                    <span className="font-semibold text-bcet-charcoal">{user?.email}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 bg-bcet-ivory rounded-xl border border-bcet-border">
                      <span className="text-bcet-muted block uppercase text-[10px] font-semibold">Department</span>
                      <span className="font-semibold text-bcet-charcoal">{user?.studentProfile?.department?.name}</span>
                    </div>
                    <div className="p-3.5 bg-bcet-ivory rounded-xl border border-bcet-border">
                      <span className="text-bcet-muted block uppercase text-[10px] font-semibold">Semester &amp; Section</span>
                      <span className="font-semibold text-bcet-charcoal">
                        {user?.studentProfile?.semester?.name} &middot; {user?.studentProfile?.classSection?.name}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== HELP & SUPPORT ==================== */}
          {activeTab === 'support' && (
            <div className="max-w-2xl space-y-5 animate-fade-in">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                  Help &amp; Support
                </h2>
                <p className="text-xs text-bcet-muted mt-0.5">
                  Reach the BCET Academic Automation Help Desk for account or record assistance.
                </p>
              </div>
              <div className="editorial-card overflow-hidden">
                <div className="h-[3px] bg-bcet-gold" />
                <div className="p-6 space-y-4 text-xs text-bcet-charcoal">
                  <div className="flex items-start gap-3 p-4 rounded-xl bg-bcet-ivory border border-bcet-border">
                    <MapPin className="w-4 h-4 text-bcet-emerald flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-bcet-forest">Campus Office</p>
                      <p className="text-bcet-muted mt-0.5 leading-relaxed">
                        Bengal College of Engineering and Technology, Shahid Sukumar Banerjee Sarani,
                        Bidhan Nagar, Durgapur 713 212, West Bengal, India.
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-bcet-ivory border border-bcet-border">
                      <Mail className="w-4 h-4 text-bcet-emerald flex-shrink-0" />
                      <div>
                        <p className="text-[10px] uppercase text-bcet-muted font-semibold">Email Support</p>
                        <p className="font-semibold text-bcet-forest">support@bcet.edu.in</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-bcet-ivory border border-bcet-border">
                      <Phone className="w-4 h-4 text-bcet-emerald flex-shrink-0" />
                      <div>
                        <p className="text-[10px] uppercase text-bcet-muted font-semibold">Office Phone</p>
                        <p className="font-semibold text-bcet-forest">+91 (0343) 2533180 / 81</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ==================== MODAL: SUBMIT ASSIGNMENT ==================== */}
      <Modal
        isOpen={!!selectedAssignmentForSubmit}
        onClose={() => setSelectedAssignmentForSubmit(null)}
        title={
          selectedAssignmentForSubmit
            ? `Submit: ${selectedAssignmentForSubmit.title}`
            : 'Submit Assignment'
        }
        maxWidth="md"
      >
        <form onSubmit={handleSubmitAssignment} className="space-y-4 text-xs">
          <div>
            <label className="font-semibold text-bcet-charcoal block mb-1">
              Assignment Question Summary
            </label>
            <p className="p-3.5 bg-bcet-ivory rounded-xl text-bcet-muted border border-bcet-border leading-relaxed">
              {selectedAssignmentForSubmit?.description}
            </p>
          </div>
          <div>
            <label className="font-semibold text-bcet-charcoal block mb-1">
              Submission Text, Repository, or Solution Link
            </label>
            <textarea
              required
              rows={5}
              value={submissionText}
              onChange={(e) => setSubmissionText(e.target.value)}
              placeholder="Paste your solution explanation, repository links, or answers here..."
              className="editorial-input text-xs"
            />
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setSelectedAssignmentForSubmit(null)}
              className="btn-outline text-xs py-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingAssignment}
              className="btn-primary text-xs py-2 px-5"
            >
              {submittingAssignment ? 'Submitting...' : 'Upload Submission'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
