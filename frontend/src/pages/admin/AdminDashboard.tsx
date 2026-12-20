import React, { useState, useEffect, useCallback } from 'react';
import {
  Users,
  GraduationCap,
  Building2,
  BookOpen,
  Clock,
  CheckSquare,
  Plus,
  Search,
  Download,
  CheckCircle2,
  AlertTriangle,
  ClipboardList,
  CalendarDays,
  CalendarRange,
  Layers,
  Award,
  FileSpreadsheet,
  FileText,
  UserCheck,
  Bell,
  Send,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { Sidebar } from '../../components/common/Sidebar';
import { Navbar } from '../../components/common/Navbar';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { StatCardSkeleton, TableSkeleton } from '../../components/common/Skeleton';
import { CAMPUS_IMAGES } from '../../config/images';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { Department, Subject, AcademicSession, Semester, ClassSection } from '../../types';

export const AdminDashboard: React.FC = () => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [stats, setStats] = useState<any>(null);
  const [charts, setCharts] = useState<any>(null);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Management State
  const [students, setStudents] = useState<any[]>([]);
  const [faculty, setFaculty] = useState<any[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [sessions, setSessions] = useState<AcademicSession[]>([]);
  const [classes, setClasses] = useState<ClassSection[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [notices, setNotices] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [examinations, setExaminations] = useState<any[]>([]);
  const [timetable, setTimetable] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [semFilter, setSemFilter] = useState('');

  // Modals
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [showAddFacultyModal, setShowAddFacultyModal] = useState(false);
  const [showAddSubjectModal, setShowAddSubjectModal] = useState(false);
  const [showAddNoticeModal, setShowAddNoticeModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);

  // Form states
  const [newStudent, setNewStudent] = useState({
    fullName: '',
    email: '',
    studentId: '',
    rollNumber: '',
    departmentId: '',
    semesterId: '',
    classSectionId: '',
    academicSessionId: '',
    phone: '',
  });

  const [newFaculty, setNewFaculty] = useState({
    fullName: '',
    email: '',
    facultyId: '',
    departmentId: '',
    designation: 'Assistant Professor',
    phone: '',
  });

  const [newSubject, setNewSubject] = useState({
    code: '',
    name: '',
    departmentId: '',
    semesterId: '',
    credits: 4,
    type: 'THEORY',
  });

  const [newNotice, setNewNotice] = useState({
    title: '',
    category: 'ACADEMIC',
    priority: 'NORMAL',
    content: '',
  });

  const [assignData, setAssignData] = useState({
    facultyId: '',
    subjectId: '',
    classSectionId: '',
    academicSessionId: '',
    role: 'PRIMARY_INSTRUCTOR',
  });

  const fetchOverviewStats = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<{
        success: boolean;
        stats: any;
        charts: any;
        recentActivities: any[];
      }>('/reports/admin/stats');
      if (res.success) {
        setStats(res.stats);
        setCharts(res.charts);
        setRecentActivities(res.recentActivities);
      }
    } catch (err: any) {
      showToast(err.message || 'Could not load dashboard metrics.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const fetchDropdownData = useCallback(async () => {
    try {
      const [deptRes, subRes, sessRes, classRes, semRes] = await Promise.all([
        api.get<{ success: boolean; data: Department[] }>('/departments'),
        api.get<{ success: boolean; data: Subject[] }>('/subjects'),
        api.get<{ success: boolean; data: AcademicSession[] }>('/sessions'),
        api.get<{ success: boolean; data: ClassSection[] }>('/classes'),
        api.get<{ success: boolean; data: Semester[] }>('/classes/semesters'),
      ]);

      if (deptRes.success) setDepartments(deptRes.data);
      if (subRes.success) setSubjects(subRes.data);
      if (sessRes.success) setSessions(sessRes.data);
      if (classRes.success) setClasses(classRes.data);
      if (semRes.success) setSemesters(semRes.data);
    } catch {
      // Errors handled gracefully
    }
  }, []);

  const fetchTabRecords = useCallback(async () => {
    try {
      if (activeTab === 'students') {
        const queryParams = new URLSearchParams();
        if (searchQuery) queryParams.append('search', searchQuery);
        if (deptFilter) queryParams.append('departmentId', deptFilter);
        if (semFilter) queryParams.append('semesterId', semFilter);

        const res = await api.get<{ success: boolean; data: any[] }>(
          `/students?${queryParams.toString()}`
        );
        if (res.success) setStudents(res.data);
      } else if (activeTab === 'faculty' || activeTab === 'faculty_assignments') {
        const res = await api.get<{ success: boolean; data: any[] }>('/faculty');
        if (res.success) setFaculty(res.data);
      } else if (activeTab === 'notices') {
        const res = await api.get<{ success: boolean; data: any[] }>('/notices?publishedOnly=false');
        if (res.success) setNotices(res.data);
      } else if (activeTab === 'examinations' || activeTab === 'results') {
        const res = await api.get<{ success: boolean; data: any[] }>('/examinations?publishedOnly=false');
        if (res.success) setExaminations(res.data);
      } else if (activeTab === 'audit_logs') {
        const res = await api.get<{ success: boolean; data: any[] }>('/audit');
        if (res.success) setAuditLogs(res.data);
      } else if (activeTab === 'timetable') {
        const res = await api.get<{ success: boolean; data: any[] }>('/timetable');
        if (res.success) setTimetable(res.data);
      } else if (activeTab === 'assignments') {
        const res = await api.get<{ success: boolean; data: any[] }>('/assignments');
        if (res.success) setAssignments(res.data);
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to load section records.', 'error');
    }
  }, [activeTab, searchQuery, deptFilter, semFilter, showToast]);

  useEffect(() => {
    fetchOverviewStats();
    fetchDropdownData();
  }, [fetchOverviewStats, fetchDropdownData]);

  useEffect(() => {
    fetchTabRecords();
  }, [fetchTabRecords]);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/students', newStudent);
      setShowAddStudentModal(false);
      setNewStudent({
        fullName: '',
        email: '',
        studentId: '',
        rollNumber: '',
        departmentId: '',
        semesterId: '',
        classSectionId: '',
        academicSessionId: '',
        phone: '',
      });
      showToast('Student account created successfully.', 'success');
      fetchTabRecords();
      fetchOverviewStats();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleAddFaculty = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/faculty', newFaculty);
      setShowAddFacultyModal(false);
      setNewFaculty({
        fullName: '',
        email: '',
        facultyId: '',
        departmentId: '',
        designation: 'Assistant Professor',
        phone: '',
      });
      showToast('Faculty member added successfully.', 'success');
      fetchTabRecords();
      fetchOverviewStats();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/subjects', newSubject);
      setShowAddSubjectModal(false);
      setNewSubject({
        code: '',
        name: '',
        departmentId: '',
        semesterId: '',
        credits: 4,
        type: 'THEORY',
      });
      showToast('Course subject added to curriculum.', 'success');
      fetchDropdownData();
      fetchOverviewStats();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleAddNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/notices', newNotice);
      setShowAddNoticeModal(false);
      setNewNotice({ title: '', category: 'ACADEMIC', priority: 'NORMAL', content: '' });
      showToast('Official notice published.', 'success');
      fetchTabRecords();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleAssignFaculty = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/faculty/assign', assignData);
      setShowAssignModal(false);
      setAssignData({
        facultyId: '',
        subjectId: '',
        classSectionId: '',
        academicSessionId: '',
        role: 'PRIMARY_INSTRUCTOR',
      });
      showToast('Course assigned to faculty successfully.', 'success');
      fetchTabRecords();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleActivateSession = async (sessionId: string) => {
    try {
      await api.patch(`/sessions/${sessionId}/activate`);
      showToast('Academic session activated.', 'success');
      fetchDropdownData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handlePublishExam = async (examId: string) => {
    try {
      await api.patch(`/examinations/${examId}/publish`);
      showToast('Examination results published to student portals.', 'success');
      fetchTabRecords();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const downloadCsv = async (type: 'students' | 'attendance') => {
    try {
      const endpoint = type === 'students' ? '/students/export/csv' : '/reports/attendance/csv';
      const csvData = await api.get<string>(endpoint);
      const blob = new Blob([csvData], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bcet-${type}-report.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      showToast(`Exported ${type} CSV report.`, 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleGlobalSearch = (val: string) => {
    setSearchQuery(val);
    if (activeTab !== 'students' && val.trim().length > 0) {
      setActiveTab('students');
    }
  };

  // Remap backend attendance breakdown colors to match Forest Green & Terracotta palette
  const styledAttendanceBreakdown = (charts?.attendanceBreakdown || []).map((entry: any) => ({
    ...entry,
    fill: entry.name === 'Present' ? '#18745B' : '#B84A39',
  }));

  const facultyAssignmentsList = faculty.flatMap((f) =>
    (f.assignments || []).map((a: any) => ({
      ...a,
      facultyName: f.fullName,
      facultyCode: f.facultyId,
      departmentName: f.department?.code,
    }))
  );

  return (
    <div className="min-h-screen bg-bcet-ivory flex">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div
        className={`flex-1 flex flex-col min-h-screen min-w-0 transition-all duration-300 ${
          sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-[264px]'
        }`}
      >
        <Navbar
          currentTabName={activeTab}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          searchValue={searchQuery}
          onSearchChange={handleGlobalSearch}
          searchPlaceholder="Search students by name, roll, or ID..."
          onNavigateProfile={() => setActiveTab('settings')}
        />

        <main className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-7 flex-1">
          {/* ==================== DASHBOARD OVERVIEW ==================== */}
          {activeTab === 'dashboard' && (
            <div className="space-y-7 animate-fade-in">
              {/* Editorial Banner with real BCET Aerial photo backdrop */}
              <div className="relative rounded-2xl overflow-hidden border border-bcet-forest/30 bg-bcet-forest text-white">
                <img
                  src={CAMPUS_IMAGES.campusAerial.src}
                  alt={CAMPUS_IMAGES.campusAerial.alt}
                  className="absolute inset-0 w-full h-full object-cover opacity-25"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-bcet-forestDark/95 via-bcet-forest/85 to-bcet-forest/70" />
                <div className="h-[3px] w-full bg-bcet-gold relative z-10" />
                <div className="relative z-10 p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
                  <div className="max-w-2xl space-y-2.5">
                    <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-bcet-gold">
                      <span className="gold-rule w-7" />
                      Administration Command Center
                    </span>
                    <h2 className="font-editorial text-2xl sm:text-3xl font-bold tracking-tight">
                      BCET Academic Control &amp; Oversight
                    </h2>
                    <p className="text-sm text-white/80 leading-relaxed">
                      Monitor student enrollments, faculty workloads, attendance compliance,
                      examinations, and campus notices across all departments.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2.5 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => setShowAddStudentModal(true)}
                      className="btn-gold text-xs py-2.5 px-4"
                    >
                      <Plus className="w-4 h-4" />
                      Add Student
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddNoticeModal(true)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/30 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors"
                    >
                      <Bell className="w-4 h-4 text-bcet-gold" />
                      Post Notice
                    </button>
                  </div>
                </div>
              </div>

              {/* 6 KPI Stat Cards */}
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <StatCardSkeleton key={i} />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                  <StatCard
                    title="Total Students"
                    value={stats?.totalStudents ?? 0}
                    subtitle="Active Enrollments"
                    icon={<Users className="w-5 h-5" />}
                    color="forest"
                  />
                  <StatCard
                    title="Total Faculty"
                    value={stats?.totalFaculty ?? 0}
                    subtitle="Teaching Staff"
                    icon={<GraduationCap className="w-5 h-5" />}
                    color="emerald"
                  />
                  <StatCard
                    title="Departments"
                    value={stats?.totalDepartments ?? 0}
                    subtitle="Academic Units"
                    icon={<Building2 className="w-5 h-5" />}
                    color="gold"
                  />
                  <StatCard
                    title="Active Subjects"
                    value={stats?.activeSubjects ?? 0}
                    subtitle="Curriculum Courses"
                    icon={<BookOpen className="w-5 h-5" />}
                    color="emerald"
                  />
                  <StatCard
                    title="Classes Today"
                    value={stats?.classesToday ?? 0}
                    subtitle="Logged Sessions"
                    icon={<Clock className="w-5 h-5" />}
                    color="forest"
                  />
                  <StatCard
                    title="Pending Tasks"
                    value={stats?.pendingTasks ?? 0}
                    subtitle="Awaiting Review"
                    icon={<ClipboardList className="w-5 h-5" />}
                    color="amber"
                  />
                </div>
              )}

              {/* Recharts Visualizations */}
              {charts && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 editorial-card p-6">
                    <div className="flex items-start justify-between gap-4 mb-5">
                      <div>
                        <h3 className="font-editorial text-lg font-bold text-bcet-forest">
                          Enrollment by Department
                        </h3>
                        <p className="text-xs text-bcet-muted mt-0.5">
                          Student and faculty headcount across active engineering departments
                        </p>
                      </div>
                      <Badge variant="gold">{stats?.averageAttendanceRate ?? 0}% Avg Attendance</Badge>
                    </div>
                    <div className="h-72 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={charts.enrollmentByDept}
                          margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E0D6" />
                          <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#737B75' }} axisLine={{ stroke: '#E2E0D6' }} />
                          <YAxis tick={{ fontSize: 11, fill: '#737B75' }} axisLine={false} tickLine={false} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#FFFFFF',
                              borderRadius: '12px',
                              border: '1px solid #E2E0D6',
                              fontSize: '12px',
                              color: '#202923',
                            }}
                          />
                          <Legend wrapperStyle={{ fontSize: '12px' }} />
                          <Bar dataKey="students" name="Students" fill="#123D32" radius={[5, 5, 0, 0]} />
                          <Bar dataKey="faculty" name="Faculty" fill="#D6AE62" radius={[5, 5, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="lg:col-span-5 editorial-card p-6 flex flex-col justify-between">
                    <div>
                      <h3 className="font-editorial text-lg font-bold text-bcet-forest">
                        Aggregate Attendance Ratio
                      </h3>
                      <p className="text-xs text-bcet-muted mt-0.5 mb-4">
                        Recorded attendance across all conducted class sessions
                      </p>
                    </div>
                    <div className="h-60 w-full flex items-center justify-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={styledAttendanceBreakdown}
                            cx="50%"
                            cy="50%"
                            innerRadius={58}
                            outerRadius={84}
                            paddingAngle={4}
                            dataKey="value"
                          >
                            {styledAttendanceBreakdown.map((entry: any, index: number) => (
                              <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#FFFFFF',
                              borderRadius: '12px',
                              border: '1px solid #E2E0D6',
                              fontSize: '12px',
                            }}
                          />
                          <Legend wrapperStyle={{ fontSize: '12px' }} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="pt-3 text-center text-xs text-bcet-muted border-t border-bcet-border">
                      Minimum 75% attendance required for university examination eligibility.
                    </div>
                  </div>
                </div>
              )}

              {/* Recent Institutional Activity */}
              <div className="editorial-card overflow-hidden">
                <div className="px-6 py-4 border-b border-bcet-border bg-bcet-ivory/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="font-editorial text-lg font-bold text-bcet-forest">
                      Recent Institutional Activity
                    </h3>
                    <p className="text-xs text-bcet-muted">
                      Live audit trail of actions performed across the platform
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('audit_logs')}
                    className="text-xs font-semibold text-bcet-emerald hover:text-bcet-forest transition-colors self-start sm:self-auto"
                  >
                    View Full Audit Log &rarr;
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[640px]">
                    <thead className="bg-bcet-ivory/80 text-bcet-muted uppercase tracking-wider font-semibold">
                      <tr>
                        <th className="py-3.5 px-6">Action</th>
                        <th className="py-3.5 px-6">Entity</th>
                        <th className="py-3.5 px-6">Details</th>
                        <th className="py-3.5 px-6">Performed By</th>
                        <th className="py-3.5 px-6">Date &amp; Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-bcet-border/70">
                      {recentActivities.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-bcet-muted">
                            No recent audit activity recorded yet.
                          </td>
                        </tr>
                      ) : (
                        recentActivities.map((act) => (
                          <tr key={act.id} className="hover:bg-bcet-ivory/40 transition-colors">
                            <td className="py-3.5 px-6">
                              <span className="font-mono text-[11px] font-semibold bg-bcet-emeraldSoft text-bcet-forest px-2.5 py-0.5 rounded-md">
                                {act.action}
                              </span>
                            </td>
                            <td className="py-3.5 px-6 text-bcet-muted font-medium">{act.entity}</td>
                            <td className="py-3.5 px-6 text-bcet-charcoal max-w-xs truncate">{act.details}</td>
                            <td className="py-3.5 px-6">
                              <span className="font-semibold text-bcet-forest block">{act.performedBy}</span>
                              <span className="text-[10px] text-bcet-muted uppercase">{act.role}</span>
                            </td>
                            <td className="py-3.5 px-6 text-bcet-muted whitespace-nowrap">
                              {new Date(act.createdAt).toLocaleString()}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==================== STUDENTS ==================== */}
          {activeTab === 'students' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                    Student Directory
                  </h2>
                  <p className="text-xs text-bcet-muted mt-0.5">
                    Manage student enrollments, section allotments, and institutional accounts.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => downloadCsv('students')}
                    className="btn-outline text-xs py-2.5 px-4"
                  >
                    <Download className="w-4 h-4 text-bcet-emerald" />
                    Export CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddStudentModal(true)}
                    className="btn-primary text-xs py-2.5 px-4"
                  >
                    <Plus className="w-4 h-4 text-bcet-gold" />
                    Add Student
                  </button>
                </div>
              </div>

              <div className="editorial-card p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
                <div className="relative w-full md:w-80">
                  <Search className="w-4 h-4 text-bcet-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by name, roll, or ID..."
                    className="editorial-input pl-10 py-2 text-xs"
                  />
                </div>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <select
                    value={deptFilter}
                    onChange={(e) => setDeptFilter(e.target.value)}
                    className="editorial-input py-2 text-xs sm:w-48"
                  >
                    <option value="">All Departments</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.code} &mdash; {d.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={semFilter}
                    onChange={(e) => setSemFilter(e.target.value)}
                    className="editorial-input py-2 text-xs sm:w-40"
                  >
                    <option value="">All Semesters</option>
                    {semesters.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {loading && students.length === 0 ? (
                <TableSkeleton rows={5} cols={7} />
              ) : (
                <div className="editorial-card overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs min-w-[700px]">
                      <thead className="bg-bcet-ivory/80 text-bcet-muted uppercase tracking-wider font-semibold">
                        <tr>
                          <th className="py-3.5 px-6">Roll No</th>
                          <th className="py-3.5 px-6">Student Name</th>
                          <th className="py-3.5 px-6">Student ID</th>
                          <th className="py-3.5 px-6">Department</th>
                          <th className="py-3.5 px-6">Semester</th>
                          <th className="py-3.5 px-6">Section</th>
                          <th className="py-3.5 px-6">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-bcet-border/70">
                        {students.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="py-10 text-center text-bcet-muted">
                              No student records match the current filter.
                            </td>
                          </tr>
                        ) : (
                          students.map((s) => (
                            <tr key={s.id} className="hover:bg-bcet-ivory/40 transition-colors">
                              <td className="py-3.5 px-6 font-mono font-bold text-bcet-forest">
                                {s.rollNumber}
                              </td>
                              <td className="py-3.5 px-6">
                                <span className="font-semibold text-bcet-charcoal text-sm block">
                                  {s.fullName}
                                </span>
                                <span className="text-[11px] text-bcet-muted">{s.user.email}</span>
                              </td>
                              <td className="py-3.5 px-6 font-mono text-bcet-muted">{s.studentId}</td>
                              <td className="py-3.5 px-6 font-semibold text-bcet-forest">
                                {s.department.code}
                              </td>
                              <td className="py-3.5 px-6 text-bcet-muted">{s.semester.name}</td>
                              <td className="py-3.5 px-6 font-semibold text-bcet-emerald">
                                {s.classSection.name}
                              </td>
                              <td className="py-3.5 px-6">
                                <Badge variant={s.accountStatus === 'ACTIVE' ? 'success' : 'danger'}>
                                  {s.accountStatus}
                                </Badge>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==================== FACULTY ==================== */}
          {activeTab === 'faculty' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                    Faculty Directory
                  </h2>
                  <p className="text-xs text-bcet-muted mt-0.5">
                    Manage instructor profiles, designations, and assigned subjects.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowAssignModal(true)}
                    className="btn-outline text-xs py-2.5 px-4"
                  >
                    <BookOpen className="w-4 h-4 text-bcet-emerald" />
                    Assign Subject
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddFacultyModal(true)}
                    className="btn-primary text-xs py-2.5 px-4"
                  >
                    <Plus className="w-4 h-4 text-bcet-gold" />
                    Add Faculty
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {faculty.map((f) => (
                  <div key={f.id} className="editorial-card overflow-hidden flex flex-col">
                    <div className="h-[3px] bg-bcet-emerald" />
                    <div className="p-6 space-y-4 flex-1">
                      <div className="flex items-start justify-between">
                        <div className="w-11 h-11 rounded-xl bg-bcet-forest text-bcet-gold font-editorial font-bold flex items-center justify-center text-base border border-bcet-gold/30">
                          {f.fullName.charAt(0)}
                        </div>
                        <Badge variant="success">ACTIVE</Badge>
                      </div>
                      <div>
                        <h4 className="font-editorial text-lg font-bold text-bcet-forest">
                          {f.fullName}
                        </h4>
                        <p className="text-xs text-bcet-emerald font-semibold">{f.designation}</p>
                        <p className="text-xs text-bcet-muted mt-0.5">{f.department.name}</p>
                      </div>
                      <div className="pt-3 border-t border-bcet-border text-xs text-bcet-muted space-y-1">
                        <div>
                          Faculty ID:{' '}
                          <span className="font-mono text-bcet-charcoal font-medium">{f.facultyId}</span>
                        </div>
                        <div className="truncate">
                          Email: <span className="text-bcet-charcoal">{f.user.email}</span>
                        </div>
                      </div>
                      {f.assignments && f.assignments.length > 0 && (
                        <div className="pt-3 border-t border-bcet-border space-y-1.5">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-bcet-muted block">
                            Assigned Courses
                          </span>
                          {f.assignments.map((a: any) => (
                            <div
                              key={a.id}
                              className="p-2 rounded-lg bg-bcet-ivory border border-bcet-border text-xs flex items-center justify-between gap-2"
                            >
                              <div className="truncate">
                                <span className="font-mono font-bold text-bcet-forest">
                                  {a.subject.code}
                                </span>
                                <span className="text-[11px] text-bcet-muted ml-1.5">
                                  {a.subject.name}
                                </span>
                              </div>
                              <Badge variant="neutral">{a.classSection.name}</Badge>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== DEPARTMENTS ==================== */}
          {activeTab === 'departments' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                    Academic Departments
                  </h2>
                  <p className="text-xs text-bcet-muted mt-0.5">
                    Engineering and technology departments operating under BCET.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('subjects')}
                  className="btn-outline text-xs py-2.5 px-4"
                >
                  View Curriculum Subjects &rarr;
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {departments.map((d) => (
                  <div key={d.id} className="editorial-card overflow-hidden">
                    <div className="h-[3px] bg-bcet-forest" />
                    <div className="p-6 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-bcet-forest bg-bcet-goldLight border border-bcet-gold/40 px-3 py-1 rounded-lg">
                          {d.code}
                        </span>
                        <span className="text-xs text-bcet-emerald font-semibold inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Active
                        </span>
                      </div>
                      <h3 className="font-editorial text-lg font-bold text-bcet-forest">{d.name}</h3>
                      <p className="text-xs text-bcet-muted leading-relaxed">
                        {d.description || 'Undergraduate engineering and technology program.'}
                      </p>
                      <div className="pt-3 border-t border-bcet-border grid grid-cols-3 gap-2 text-center">
                        <div>
                          <span className="font-editorial text-lg font-bold text-bcet-forest block">
                            {d._count?.students ?? 0}
                          </span>
                          <span className="text-[10px] uppercase text-bcet-muted">Students</span>
                        </div>
                        <div>
                          <span className="font-editorial text-lg font-bold text-bcet-emerald block">
                            {d._count?.faculty ?? 0}
                          </span>
                          <span className="text-[10px] uppercase text-bcet-muted">Faculty</span>
                        </div>
                        <div>
                          <span className="font-editorial text-lg font-bold text-bcet-goldDark block">
                            {d._count?.subjects ?? 0}
                          </span>
                          <span className="text-[10px] uppercase text-bcet-muted">Subjects</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== SUBJECTS ==================== */}
          {activeTab === 'subjects' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                    Curriculum &amp; Subjects
                  </h2>
                  <p className="text-xs text-bcet-muted mt-0.5">
                    Configure subject codes, credit weights, departments, and semester mapping.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddSubjectModal(true)}
                  className="btn-primary text-xs py-2.5 px-4"
                >
                  <Plus className="w-4 h-4 text-bcet-gold" />
                  Add Subject
                </button>
              </div>

              <div className="editorial-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[640px]">
                    <thead className="bg-bcet-ivory/80 text-bcet-muted uppercase tracking-wider font-semibold">
                      <tr>
                        <th className="py-3.5 px-6">Code</th>
                        <th className="py-3.5 px-6">Subject Title</th>
                        <th className="py-3.5 px-6">Department</th>
                        <th className="py-3.5 px-6">Semester</th>
                        <th className="py-3.5 px-6">Credits</th>
                        <th className="py-3.5 px-6">Type</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-bcet-border/70">
                      {subjects.map((sub) => (
                        <tr key={sub.id} className="hover:bg-bcet-ivory/40">
                          <td className="py-3.5 px-6 font-mono font-bold text-bcet-forest">
                            {sub.code}
                          </td>
                          <td className="py-3.5 px-6 font-medium text-bcet-charcoal">{sub.name}</td>
                          <td className="py-3.5 px-6 font-semibold text-bcet-emerald">
                            {sub.department?.code}
                          </td>
                          <td className="py-3.5 px-6 text-bcet-muted">{sub.semester?.name}</td>
                          <td className="py-3.5 px-6 text-bcet-charcoal">{sub.credits} Credits</td>
                          <td className="py-3.5 px-6">
                            <Badge variant={sub.type === 'THEORY' ? 'primary' : 'gold'}>
                              {sub.type}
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

          {/* ==================== ACADEMIC SESSIONS ==================== */}
          {activeTab === 'sessions' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                  Academic Sessions
                </h2>
                <p className="text-xs text-bcet-muted mt-0.5">
                  Multi-year academic session calendar and active session designation.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {sessions.map((sess) => (
                  <div key={sess.id} className="editorial-card overflow-hidden">
                    <div className={`h-[3px] ${sess.isActive ? 'bg-bcet-gold' : 'bg-bcet-border'}`} />
                    <div className="p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="w-10 h-10 rounded-xl bg-bcet-emeraldSoft text-bcet-emerald flex items-center justify-center">
                          <CalendarDays className="w-5 h-5" />
                        </div>
                        <Badge variant={sess.isActive ? 'success' : 'neutral'}>
                          {sess.isActive ? 'ACTIVE SESSION' : 'ARCHIVED'}
                        </Badge>
                      </div>
                      <div>
                        <h3 className="font-editorial text-xl font-bold text-bcet-forest">
                          {sess.name}
                        </h3>
                        <p className="text-xs text-bcet-muted mt-1">
                          {new Date(sess.startDate).toLocaleDateString()} &mdash;{' '}
                          {new Date(sess.endDate).toLocaleDateString()}
                        </p>
                      </div>
                      {!sess.isActive && (
                        <button
                          type="button"
                          onClick={() => handleActivateSession(sess.id)}
                          className="btn-outline w-full text-xs py-2"
                        >
                          Set as Active Session
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== SEMESTERS ==================== */}
          {activeTab === 'semesters' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-bcet-forest">Semesters</h2>
                <p className="text-xs text-bcet-muted mt-0.5">
                  Registered undergraduate semesters and student enrollment counts.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {semesters.map((sem) => {
                  const chartMatch = charts?.semesterDistribution?.find(
                    (x: any) => x.name === `Sem ${sem.number}`
                  );
                  const subjCount = subjects.filter((s) => s.semesterId === sem.id).length;
                  return (
                    <div key={sem.id} className="editorial-card p-6 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="w-10 h-10 rounded-xl bg-bcet-goldLight text-bcet-forestDark flex items-center justify-center font-editorial font-bold">
                          <CalendarRange className="w-5 h-5 text-bcet-goldDark" />
                        </div>
                        <span className="font-mono text-xs font-bold text-bcet-muted">
                          #{sem.number}
                        </span>
                      </div>
                      <h3 className="font-editorial text-lg font-bold text-bcet-forest">
                        {sem.name}
                      </h3>
                      <div className="pt-2 border-t border-bcet-border flex justify-between text-xs text-bcet-muted">
                        <span>{chartMatch?.students ?? 0} Students</span>
                        <span>{subjCount} Subjects</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==================== CLASSES & SECTIONS ==================== */}
          {activeTab === 'classes' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                  Classes &amp; Sections
                </h2>
                <p className="text-xs text-bcet-muted mt-0.5">
                  Section allocations, assigned rooms, and student cohorts.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {classes.map((cls) => (
                  <div key={cls.id} className="editorial-card overflow-hidden">
                    <div className="h-[3px] bg-bcet-emerald" />
                    <div className="p-6 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="w-10 h-10 rounded-xl bg-bcet-emeraldSoft text-bcet-emerald flex items-center justify-center">
                          <Layers className="w-5 h-5" />
                        </div>
                        <Badge variant="gold">{cls.department?.code}</Badge>
                      </div>
                      <h3 className="font-editorial text-xl font-bold text-bcet-forest">
                        {cls.name}
                      </h3>
                      <p className="text-xs text-bcet-muted">
                        {cls.semester?.name} &middot; {cls.academicSession?.name}
                      </p>
                      <div className="pt-3 border-t border-bcet-border flex items-center justify-between text-xs text-bcet-muted">
                        <span>Room: <strong className="text-bcet-charcoal">{cls.roomNumber || 'TBA'}</strong></span>
                        <span><strong className="text-bcet-forest">{cls._count?.students ?? 0}</strong> Students</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== FACULTY ASSIGNMENTS ==================== */}
          {activeTab === 'faculty_assignments' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                    Faculty Assignments
                  </h2>
                  <p className="text-xs text-bcet-muted mt-0.5">
                    Subject-to-section instructor allocations across the current session.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAssignModal(true)}
                  className="btn-primary text-xs py-2.5 px-4"
                >
                  <UserCheck className="w-4 h-4 text-bcet-gold" />
                  New Assignment
                </button>
              </div>
              <div className="editorial-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[640px]">
                    <thead className="bg-bcet-ivory/80 text-bcet-muted uppercase tracking-wider font-semibold">
                      <tr>
                        <th className="py-3.5 px-6">Faculty Instructor</th>
                        <th className="py-3.5 px-6">Department</th>
                        <th className="py-3.5 px-6">Subject</th>
                        <th className="py-3.5 px-6">Class Section</th>
                        <th className="py-3.5 px-6">Role</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-bcet-border/70">
                      {facultyAssignmentsList.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-bcet-muted">
                            No faculty course assignments recorded.
                          </td>
                        </tr>
                      ) : (
                        facultyAssignmentsList.map((a: any) => (
                          <tr key={a.id} className="hover:bg-bcet-ivory/40">
                            <td className="py-3.5 px-6">
                              <span className="font-semibold text-bcet-forest block">{a.facultyName}</span>
                              <span className="font-mono text-[10px] text-bcet-muted">{a.facultyCode}</span>
                            </td>
                            <td className="py-3.5 px-6 text-bcet-muted">{a.departmentName}</td>
                            <td className="py-3.5 px-6">
                              <span className="font-mono font-bold text-bcet-emerald">{a.subject.code}</span>{' '}
                              <span className="text-bcet-charcoal">{a.subject.name}</span>
                            </td>
                            <td className="py-3.5 px-6 font-semibold text-bcet-forest">
                              {a.classSection.name}
                            </td>
                            <td className="py-3.5 px-6">
                              <Badge variant="gold">{a.role.replace(/_/g, ' ')}</Badge>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==================== ATTENDANCE REPORTS ==================== */}
          {activeTab === 'attendance_reports' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                    Attendance &amp; Compliance
                  </h2>
                  <p className="text-xs text-bcet-muted mt-0.5">
                    Institutional attendance monitoring and downloadable audit records.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => downloadCsv('attendance')}
                  className="btn-primary text-xs py-2.5 px-4"
                >
                  <Download className="w-4 h-4 text-bcet-gold" />
                  Export Attendance CSV
                </button>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-bcet-goldLight border border-bcet-gold/40 text-xs text-bcet-forestDark flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-bcet-goldDark flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Official BCET Attendance Regulation:</span>
                  <p className="mt-0.5 leading-relaxed text-bcet-charcoal/85">
                    Attendance Percentage = (Classes Attended / Total Applicable Classes Conducted) &times; 100.
                    A minimum of <strong>75.0%</strong> aggregate attendance is required for End-Semester
                    Examinations. 65.0% &ndash; 74.9% requires administrative condonation. Below 65.0% is debarred.
                  </p>
                </div>
              </div>

              <div className="editorial-card overflow-hidden">
                <div className="px-6 py-4 border-b border-bcet-border bg-bcet-ivory/60 flex items-center justify-between">
                  <h3 className="font-editorial text-base font-bold text-bcet-forest">
                    Attendance Compliance Reference
                  </h3>
                  <Badge variant="success">Live CSV Available</Badge>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[600px]">
                    <thead className="bg-bcet-ivory/80 text-bcet-muted uppercase tracking-wider font-semibold">
                      <tr>
                        <th className="py-3.5 px-6">Standing Tier</th>
                        <th className="py-3.5 px-6">Threshold Range</th>
                        <th className="py-3.5 px-6">Examination Eligibility</th>
                        <th className="py-3.5 px-6">Required Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-bcet-border/70">
                      <tr>
                        <td className="py-3.5 px-6"><Badge variant="success">ELIGIBLE</Badge></td>
                        <td className="py-3.5 px-6 font-mono font-bold text-bcet-emerald">75.0% &ndash; 100%</td>
                        <td className="py-3.5 px-6 text-bcet-charcoal">Permitted to appear</td>
                        <td className="py-3.5 px-6 text-bcet-muted">Maintain regular attendance</td>
                      </tr>
                      <tr>
                        <td className="py-3.5 px-6"><Badge variant="warning">CONDONATION</Badge></td>
                        <td className="py-3.5 px-6 font-mono font-bold text-amber-700">65.0% &ndash; 74.9%</td>
                        <td className="py-3.5 px-6 text-bcet-charcoal">Subject to approval</td>
                        <td className="py-3.5 px-6 text-bcet-muted">Submit medical / administrative request</td>
                      </tr>
                      <tr>
                        <td className="py-3.5 px-6"><Badge variant="danger">DEBARRED</Badge></td>
                        <td className="py-3.5 px-6 font-mono font-bold text-rose-700">Below 65.0%</td>
                        <td className="py-3.5 px-6 text-bcet-charcoal">Not eligible</td>
                        <td className="py-3.5 px-6 text-bcet-muted">Mandatory academic review</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==================== EXAMINATIONS & RESULTS ==================== */}
          {(activeTab === 'examinations' || activeTab === 'results') && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                  {activeTab === 'results' ? 'Examination Results Publication' : 'Examinations Schedule'}
                </h2>
                <p className="text-xs text-bcet-muted mt-0.5">
                  Review assessment rounds and publish verified grades to student scorecards.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {examinations.length === 0 ? (
                  <div className="md:col-span-2 editorial-card p-10 text-center text-sm text-bcet-muted">
                    No examinations scheduled yet.
                  </div>
                ) : (
                  examinations.map((ex) => (
                    <div key={ex.id} className="editorial-card overflow-hidden">
                      <div className={`h-[3px] ${ex.isPublished ? 'bg-bcet-emerald' : 'bg-bcet-gold'}`} />
                      <div className="p-6 space-y-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="w-10 h-10 rounded-xl bg-bcet-emeraldSoft text-bcet-emerald flex items-center justify-center flex-shrink-0">
                            {activeTab === 'results' ? (
                              <Award className="w-5 h-5" />
                            ) : (
                              <FileSpreadsheet className="w-5 h-5" />
                            )}
                          </div>
                          <Badge variant={ex.isPublished ? 'success' : 'warning'}>
                            {ex.isPublished ? 'PUBLISHED' : 'DRAFT / REVIEW'}
                          </Badge>
                        </div>
                        <div>
                          <h3 className="font-editorial text-lg font-bold text-bcet-forest">
                            {ex.name}
                          </h3>
                          <p className="text-xs text-bcet-muted mt-0.5">
                            {ex.examType} &middot; {ex.assessments?.length ?? 0} Subject Assessment(s)
                          </p>
                        </div>
                        {ex.assessments && ex.assessments.length > 0 && (
                          <div className="space-y-1.5 pt-2 border-t border-bcet-border">
                            {ex.assessments.map((ass: any) => (
                              <div
                                key={ass.id}
                                className="flex items-center justify-between text-xs bg-bcet-ivory px-3 py-2 rounded-lg"
                              >
                                <span className="font-medium text-bcet-charcoal truncate">
                                  <strong className="font-mono text-bcet-forest">
                                    {ass.subject?.code}
                                  </strong>{' '}
                                  {ass.subject?.name}
                                </span>
                                <span className="text-bcet-muted font-mono flex-shrink-0 ml-2">
                                  Max {ass.maxMarks}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                        {!ex.isPublished && (
                          <button
                            type="button"
                            onClick={() => handlePublishExam(ex.id)}
                            className="btn-primary w-full text-xs py-2.5"
                          >
                            <Send className="w-3.5 h-3.5 text-bcet-gold" />
                            Publish Results
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ==================== TIMETABLE ==================== */}
          {activeTab === 'timetable' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                  Academic Timetable
                </h2>
                <p className="text-xs text-bcet-muted mt-0.5">
                  Weekly lecture and laboratory schedule across all sections.
                </p>
              </div>
              <div className="editorial-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[640px]">
                    <thead className="bg-bcet-ivory/80 text-bcet-muted uppercase tracking-wider font-semibold">
                      <tr>
                        <th className="py-3.5 px-6">Day</th>
                        <th className="py-3.5 px-6">Time Slot</th>
                        <th className="py-3.5 px-6">Section</th>
                        <th className="py-3.5 px-6">Subject</th>
                        <th className="py-3.5 px-6">Instructor</th>
                        <th className="py-3.5 px-6">Room / Lab</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-bcet-border/70">
                      {timetable.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-bcet-muted">
                            No timetable entries found.
                          </td>
                        </tr>
                      ) : (
                        timetable.map((t) => (
                          <tr key={t.id} className="hover:bg-bcet-ivory/40">
                            <td className="py-3.5 px-6 font-bold text-bcet-forest">{t.dayOfWeek}</td>
                            <td className="py-3.5 px-6 font-mono text-bcet-muted">
                              {t.startTime} &ndash; {t.endTime}
                            </td>
                            <td className="py-3.5 px-6 font-semibold text-bcet-charcoal">
                              {t.classSection?.name}
                            </td>
                            <td className="py-3.5 px-6 text-bcet-emerald font-medium">
                              {t.subject?.code}: {t.subject?.name}
                            </td>
                            <td className="py-3.5 px-6 text-bcet-charcoal">{t.faculty?.fullName}</td>
                            <td className="py-3.5 px-6 text-bcet-muted">{t.classroom || 'Academic Block'}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==================== ASSIGNMENTS ==================== */}
          {activeTab === 'assignments' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                  Coursework &amp; Assignments
                </h2>
                <p className="text-xs text-bcet-muted mt-0.5">
                  Overview of all faculty-issued assignments across departments.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {assignments.length === 0 ? (
                  <div className="md:col-span-2 editorial-card p-10 text-center text-sm text-bcet-muted">
                    No assignments posted yet.
                  </div>
                ) : (
                  assignments.map((a) => (
                    <div key={a.id} className="editorial-card p-6 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold bg-bcet-emeraldSoft text-bcet-forest px-2.5 py-1 rounded-lg">
                          {a.subject?.code} &middot; {a.classSection?.name}
                        </span>
                        <Badge variant={a.status === 'PUBLISHED' ? 'success' : 'neutral'}>
                          {a.status}
                        </Badge>
                      </div>
                      <h3 className="font-editorial text-lg font-bold text-bcet-forest">{a.title}</h3>
                      <p className="text-xs text-bcet-muted line-clamp-2 leading-relaxed">
                        {a.description}
                      </p>
                      <div className="pt-3 border-t border-bcet-border flex items-center justify-between text-xs text-bcet-muted">
                        <span>Max Marks: <strong className="text-bcet-charcoal">{a.maxMarks}</strong></span>
                        <span>Due: <strong className="text-bcet-charcoal">{new Date(a.dueDate).toLocaleDateString()}</strong></span>
                        <span>Submissions: <strong className="text-bcet-emerald">{a._count?.submissions ?? 0}</strong></span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ==================== NOTICES ==================== */}
          {activeTab === 'notices' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                    Notices &amp; Announcements
                  </h2>
                  <p className="text-xs text-bcet-muted mt-0.5">
                    Publish official academic, examination, and administrative circulars.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddNoticeModal(true)}
                  className="btn-primary text-xs py-2.5 px-4"
                >
                  <Plus className="w-4 h-4 text-bcet-gold" />
                  Post Notice
                </button>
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
                      Published on {new Date(n.publishDate).toLocaleDateString()}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* ==================== REPORTS ==================== */}
          {activeTab === 'reports' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                  Institutional Reports
                </h2>
                <p className="text-xs text-bcet-muted mt-0.5">
                  Export structured CSV datasets and review semester enrollment distributions.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="editorial-card p-6 space-y-4">
                  <div className="w-11 h-11 rounded-xl bg-bcet-emeraldSoft text-bcet-emerald flex items-center justify-center">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-editorial text-lg font-bold text-bcet-forest">
                      Student Enrollment Registry
                    </h3>
                    <p className="text-xs text-bcet-muted mt-1 leading-relaxed">
                      Complete CSV export of active students including roll numbers, IDs, departments, and sections.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadCsv('students')}
                    className="btn-primary text-xs"
                  >
                    <Download className="w-4 h-4 text-bcet-gold" />
                    Download Student CSV
                  </button>
                </div>

                <div className="editorial-card p-6 space-y-4">
                  <div className="w-11 h-11 rounded-xl bg-bcet-goldLight text-bcet-goldDark flex items-center justify-center">
                    <CheckSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-editorial text-lg font-bold text-bcet-forest">
                      Attendance Audit Report
                    </h3>
                    <p className="text-xs text-bcet-muted mt-1 leading-relaxed">
                      Export conducted lecture sessions and computed student attendance percentages for compliance review.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadCsv('attendance')}
                    className="btn-gold text-xs"
                  >
                    <Download className="w-4 h-4" />
                    Download Attendance CSV
                  </button>
                </div>
              </div>

              {charts?.semesterDistribution && (
                <div className="editorial-card p-6">
                  <h3 className="font-editorial text-lg font-bold text-bcet-forest mb-1">
                    Semester-wise Distribution
                  </h3>
                  <p className="text-xs text-bcet-muted mb-5">
                    Active student distribution across registered semesters
                  </p>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={charts.semesterDistribution} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E0D6" />
                        <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#737B75' }} />
                        <YAxis tick={{ fontSize: 11, fill: '#737B75' }} axisLine={false} tickLine={false} />
                        <Tooltip
                          contentStyle={{
                            borderRadius: '12px',
                            border: '1px solid #E2E0D6',
                            fontSize: '12px',
                          }}
                        />
                        <Bar dataKey="students" name="Students" fill="#18745B" radius={[5, 5, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==================== AUDIT LOGS ==================== */}
          {activeTab === 'audit_logs' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                  Security &amp; Audit Logs
                </h2>
                <p className="text-xs text-bcet-muted mt-0.5">
                  Immutable registry of logins, attendance submissions, results publication, and record edits.
                </p>
              </div>
              <div className="editorial-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[680px]">
                    <thead className="bg-bcet-ivory/80 text-bcet-muted uppercase tracking-wider font-semibold">
                      <tr>
                        <th className="py-3.5 px-6">Timestamp</th>
                        <th className="py-3.5 px-6">Action</th>
                        <th className="py-3.5 px-6">Entity</th>
                        <th className="py-3.5 px-6">Details</th>
                        <th className="py-3.5 px-6">User Account</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-bcet-border/70">
                      {auditLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-bcet-ivory/40">
                          <td className="py-3.5 px-6 text-bcet-muted font-mono text-[11px] whitespace-nowrap">
                            {new Date(log.createdAt).toLocaleString()}
                          </td>
                          <td className="py-3.5 px-6 font-mono font-bold text-bcet-forest">
                            {log.action}
                          </td>
                          <td className="py-3.5 px-6 text-bcet-muted font-medium">{log.entity}</td>
                          <td className="py-3.5 px-6 text-bcet-charcoal">{log.details}</td>
                          <td className="py-3.5 px-6 font-medium text-bcet-forest">
                            {log.user ? `${log.user.username} (${log.user.role})` : 'System'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==================== SETTINGS ==================== */}
          {activeTab === 'settings' && (
            <div className="max-w-2xl space-y-5 animate-fade-in">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                  Institutional Settings
                </h2>
                <p className="text-xs text-bcet-muted mt-0.5">
                  Core institutional parameters and attendance policy thresholds.
                </p>
              </div>
              <div className="editorial-card overflow-hidden">
                <div className="h-[3px] bg-bcet-gold" />
                <div className="p-6 space-y-5 text-sm">
                  <div className="p-4 rounded-xl bg-bcet-ivory border border-bcet-border space-y-1.5">
                    <span className="font-editorial font-bold text-bcet-forest block text-base">
                      College Information
                    </span>
                    <p className="text-xs text-bcet-charcoal">
                      <strong>Institution:</strong> Bengal College of Engineering and Technology
                    </p>
                    <p className="text-xs text-bcet-charcoal">
                      <strong>Address:</strong> Shahid Sukumar Banerjee Sarani, Bidhan Nagar,
                      Durgapur 713 212, West Bengal, India
                    </p>
                    <p className="text-xs text-bcet-charcoal">
                      <strong>Active Session:</strong>{' '}
                      {sessions.find((s) => s.isActive)?.name || '2026-2027'}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-bcet-ivory border border-bcet-border space-y-2">
                    <span className="font-editorial font-bold text-bcet-forest block text-base">
                      Attendance Policy Configuration
                    </span>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-bcet-muted">Mandatory Eligibility Threshold</span>
                      <Badge variant="success">75.0%</Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-bcet-muted">Condonation Review Range</span>
                      <Badge variant="warning">65.0% &ndash; 74.9%</Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-bcet-muted">Debarred Threshold</span>
                      <Badge variant="danger">Below 65.0%</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ==================== MODALS ==================== */}
      <Modal
        isOpen={showAddStudentModal}
        onClose={() => setShowAddStudentModal(false)}
        title="Add New Student Record"
        subtitle="Creates an institutional login and student profile."
        maxWidth="lg"
      >
        <form onSubmit={handleAddStudent} className="space-y-4 text-xs">
          <div>
            <label className="font-semibold text-bcet-charcoal block mb-1">Full Student Name</label>
            <input
              type="text"
              required
              value={newStudent.fullName}
              onChange={(e) => setNewStudent({ ...newStudent, fullName: e.target.value })}
              className="editorial-input text-xs"
              placeholder="e.g. Sourav Ganguly"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-bcet-charcoal block mb-1">Institutional Email</label>
              <input
                type="email"
                required
                value={newStudent.email}
                onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                className="editorial-input text-xs"
                placeholder="name@bcet.edu.in"
              />
            </div>
            <div>
              <label className="font-semibold text-bcet-charcoal block mb-1">Student ID</label>
              <input
                type="text"
                required
                value={newStudent.studentId}
                onChange={(e) => setNewStudent({ ...newStudent, studentId: e.target.value })}
                className="editorial-input text-xs"
                placeholder="BCET2026CS199"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-bcet-charcoal block mb-1">Roll Number</label>
              <input
                type="text"
                required
                value={newStudent.rollNumber}
                onChange={(e) => setNewStudent({ ...newStudent, rollNumber: e.target.value })}
                className="editorial-input text-xs"
                placeholder="10199"
              />
            </div>
            <div>
              <label className="font-semibold text-bcet-charcoal block mb-1">Department</label>
              <select
                required
                value={newStudent.departmentId}
                onChange={(e) => setNewStudent({ ...newStudent, departmentId: e.target.value })}
                className="editorial-input text-xs"
              >
                <option value="">Select Department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.code} - {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="font-semibold text-bcet-charcoal block mb-1">Semester</label>
              <select
                required
                value={newStudent.semesterId}
                onChange={(e) => setNewStudent({ ...newStudent, semesterId: e.target.value })}
                className="editorial-input text-xs"
              >
                <option value="">Select</option>
                {semesters.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-semibold text-bcet-charcoal block mb-1">Class Section</label>
              <select
                required
                value={newStudent.classSectionId}
                onChange={(e) => setNewStudent({ ...newStudent, classSectionId: e.target.value })}
                className="editorial-input text-xs"
              >
                <option value="">Select</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-semibold text-bcet-charcoal block mb-1">Session</label>
              <select
                required
                value={newStudent.academicSessionId}
                onChange={(e) => setNewStudent({ ...newStudent, academicSessionId: e.target.value })}
                className="editorial-input text-xs"
              >
                <option value="">Select</option>
                {sessions.map((sess) => (
                  <option key={sess.id} value={sess.id}>
                    {sess.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddStudentModal(false)}
              className="btn-outline text-xs py-2"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary text-xs py-2">
              Create Account
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={showAddFacultyModal}
        onClose={() => setShowAddFacultyModal(false)}
        title="Add Faculty Member"
        maxWidth="md"
      >
        <form onSubmit={handleAddFaculty} className="space-y-4 text-xs">
          <div>
            <label className="font-semibold text-bcet-charcoal block mb-1">Full Name &amp; Title</label>
            <input
              type="text"
              required
              value={newFaculty.fullName}
              onChange={(e) => setNewFaculty({ ...newFaculty, fullName: e.target.value })}
              className="editorial-input text-xs"
              placeholder="e.g. Dr. Alok Kumar Roy"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-bcet-charcoal block mb-1">Email</label>
              <input
                type="email"
                required
                value={newFaculty.email}
                onChange={(e) => setNewFaculty({ ...newFaculty, email: e.target.value })}
                className="editorial-input text-xs"
                placeholder="alok.roy@bcet.edu.in"
              />
            </div>
            <div>
              <label className="font-semibold text-bcet-charcoal block mb-1">Faculty ID</label>
              <input
                type="text"
                required
                value={newFaculty.facultyId}
                onChange={(e) => setNewFaculty({ ...newFaculty, facultyId: e.target.value })}
                className="editorial-input text-xs"
                placeholder="BCET-FAC-CSE-09"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-bcet-charcoal block mb-1">Department</label>
              <select
                required
                value={newFaculty.departmentId}
                onChange={(e) => setNewFaculty({ ...newFaculty, departmentId: e.target.value })}
                className="editorial-input text-xs"
              >
                <option value="">Select Department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.code} - {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-semibold text-bcet-charcoal block mb-1">Designation</label>
              <select
                value={newFaculty.designation}
                onChange={(e) => setNewFaculty({ ...newFaculty, designation: e.target.value })}
                className="editorial-input text-xs"
              >
                <option value="Assistant Professor">Assistant Professor</option>
                <option value="Associate Professor">Associate Professor</option>
                <option value="Professor">Professor</option>
                <option value="HOD & Professor">HOD &amp; Professor</option>
              </select>
            </div>
          </div>
          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddFacultyModal(false)}
              className="btn-outline text-xs py-2"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary text-xs py-2">
              Create Account
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={showAddSubjectModal}
        onClose={() => setShowAddSubjectModal(false)}
        title="Add Curriculum Subject"
        maxWidth="md"
      >
        <form onSubmit={handleAddSubject} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-bcet-charcoal block mb-1">Subject Code</label>
              <input
                type="text"
                required
                value={newSubject.code}
                onChange={(e) => setNewSubject({ ...newSubject, code: e.target.value })}
                className="editorial-input text-xs font-mono"
                placeholder="CS505"
              />
            </div>
            <div>
              <label className="font-semibold text-bcet-charcoal block mb-1">Type</label>
              <select
                value={newSubject.type}
                onChange={(e) => setNewSubject({ ...newSubject, type: e.target.value })}
                className="editorial-input text-xs"
              >
                <option value="THEORY">THEORY</option>
                <option value="PRACTICAL">PRACTICAL</option>
                <option value="SEMINAR">SEMINAR</option>
              </select>
            </div>
          </div>
          <div>
            <label className="font-semibold text-bcet-charcoal block mb-1">Subject Name</label>
            <input
              type="text"
              required
              value={newSubject.name}
              onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
              className="editorial-input text-xs"
              placeholder="e.g. Compiler Design"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="font-semibold text-bcet-charcoal block mb-1">Department</label>
              <select
                required
                value={newSubject.departmentId}
                onChange={(e) => setNewSubject({ ...newSubject, departmentId: e.target.value })}
                className="editorial-input text-xs"
              >
                <option value="">Select</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.code}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-semibold text-bcet-charcoal block mb-1">Semester</label>
              <select
                required
                value={newSubject.semesterId}
                onChange={(e) => setNewSubject({ ...newSubject, semesterId: e.target.value })}
                className="editorial-input text-xs"
              >
                <option value="">Select</option>
                {semesters.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-semibold text-bcet-charcoal block mb-1">Credits</label>
              <input
                type="number"
                min={1}
                max={6}
                required
                value={newSubject.credits}
                onChange={(e) =>
                  setNewSubject({ ...newSubject, credits: parseInt(e.target.value, 10) || 3 })
                }
                className="editorial-input text-xs"
              />
            </div>
          </div>
          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddSubjectModal(false)}
              className="btn-outline text-xs py-2"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary text-xs py-2">
              Save Subject
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={showAssignModal}
        onClose={() => setShowAssignModal(false)}
        title="Assign Course to Faculty"
        maxWidth="md"
      >
        <form onSubmit={handleAssignFaculty} className="space-y-4 text-xs">
          <div>
            <label className="font-semibold text-bcet-charcoal block mb-1">Select Faculty</label>
            <select
              required
              value={assignData.facultyId}
              onChange={(e) => setAssignData({ ...assignData, facultyId: e.target.value })}
              className="editorial-input text-xs"
            >
              <option value="">Choose Instructor</option>
              {faculty.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.fullName} ({f.department?.code})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="font-semibold text-bcet-charcoal block mb-1">Select Subject</label>
            <select
              required
              value={assignData.subjectId}
              onChange={(e) => setAssignData({ ...assignData, subjectId: e.target.value })}
              className="editorial-input text-xs"
            >
              <option value="">Choose Course</option>
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.code} - {sub.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-bcet-charcoal block mb-1">Class Section</label>
              <select
                required
                value={assignData.classSectionId}
                onChange={(e) => setAssignData({ ...assignData, classSectionId: e.target.value })}
                className="editorial-input text-xs"
              >
                <option value="">Choose Section</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-semibold text-bcet-charcoal block mb-1">Academic Session</label>
              <select
                required
                value={assignData.academicSessionId}
                onChange={(e) => setAssignData({ ...assignData, academicSessionId: e.target.value })}
                className="editorial-input text-xs"
              >
                <option value="">Choose Session</option>
                {sessions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAssignModal(false)}
              className="btn-outline text-xs py-2"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary text-xs py-2">
              Confirm Assignment
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={showAddNoticeModal}
        onClose={() => setShowAddNoticeModal(false)}
        title="Publish Official College Notice"
        maxWidth="md"
      >
        <form onSubmit={handleAddNotice} className="space-y-4 text-xs">
          <div>
            <label className="font-semibold text-bcet-charcoal block mb-1">Notice Title</label>
            <input
              type="text"
              required
              value={newNotice.title}
              onChange={(e) => setNewNotice({ ...newNotice, title: e.target.value })}
              className="editorial-input text-xs"
              placeholder="e.g. Autumn Semester Examination Routine"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-bcet-charcoal block mb-1">Category</label>
              <select
                value={newNotice.category}
                onChange={(e) => setNewNotice({ ...newNotice, category: e.target.value })}
                className="editorial-input text-xs"
              >
                <option value="ACADEMIC">ACADEMIC</option>
                <option value="EXAM">EXAMINATION</option>
                <option value="EVENT">EVENT</option>
                <option value="GENERAL">GENERAL</option>
              </select>
            </div>
            <div>
              <label className="font-semibold text-bcet-charcoal block mb-1">Priority</label>
              <select
                value={newNotice.priority}
                onChange={(e) => setNewNotice({ ...newNotice, priority: e.target.value })}
                className="editorial-input text-xs"
              >
                <option value="NORMAL">Normal</option>
                <option value="HIGH">High (Immediate Alert)</option>
                <option value="LOW">Low</option>
              </select>
            </div>
          </div>
          <div>
            <label className="font-semibold text-bcet-charcoal block mb-1">Notice Content</label>
            <textarea
              required
              rows={4}
              value={newNotice.content}
              onChange={(e) => setNewNotice({ ...newNotice, content: e.target.value })}
              className="editorial-input text-xs"
              placeholder="Provide complete notice details..."
            />
          </div>
          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddNoticeModal(false)}
              className="btn-outline text-xs py-2"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary text-xs py-2">
              Publish Notice
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
