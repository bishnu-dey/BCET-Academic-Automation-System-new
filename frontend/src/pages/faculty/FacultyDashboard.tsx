import React, { useState, useEffect, useCallback } from 'react';
import {
  Layers,
  CheckSquare,
  FileText,
  Award,
  Clock,
  Plus,
  Check,
  AlertCircle,
  CheckCircle2,
  BookOpen,
  Download,
  Users,
  FolderOpen,
  UserCheck,
} from 'lucide-react';
import { Sidebar } from '../../components/common/Sidebar';
import { Navbar } from '../../components/common/Navbar';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { StatCardSkeleton } from '../../components/common/Skeleton';
import { CAMPUS_IMAGES } from '../../config/images';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Notice } from '../../types';

export const FacultyDashboard: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [stats, setStats] = useState<any>(null);
  const [assignedClasses, setAssignedClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Mark Attendance State
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [sessionDate, setSessionDate] = useState(new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('09:30');
  const [endTime, setEndTime] = useState('10:30');
  const [topic, setTopic] = useState('');
  const [classStudents, setClassStudents] = useState<any[]>([]);
  const [attendanceMap, setAttendanceMap] = useState<Record<string, 'PRESENT' | 'ABSENT'>>({});
  const [submittingAttendance, setSubmittingAttendance] = useState(false);
  const [attendanceSuccessMsg, setAttendanceSuccessMsg] = useState<string | null>(null);
  const [attendanceErrorMsg, setAttendanceErrorMsg] = useState<string | null>(null);

  // Attendance History
  const [attendanceSessions, setAttendanceSessions] = useState<any[]>([]);

  // Assignments & Submissions
  const [assignments, setAssignments] = useState<any[]>([]);
  const [showAddAssignmentModal, setShowAddAssignmentModal] = useState(false);
  const [newAssignment, setNewAssignment] = useState({
    title: '',
    description: '',
    subjectId: '',
    classSectionId: '',
    maxMarks: 50,
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  });
  const [selectedAssignmentForReview, setSelectedAssignmentForReview] = useState<any | null>(null);
  const [gradingMarks, setGradingMarks] = useState<Record<string, number>>({});
  const [gradingFeedback, setGradingFeedback] = useState<Record<string, string>>({});

  // Enter Marks State
  const [examinations, setExaminations] = useState<any[]>([]);
  const [selectedExamId, setSelectedExamId] = useState('');
  const [selectedAssessmentId, setSelectedAssessmentId] = useState('');
  const [marksEntryMap, setMarksEntryMap] = useState<Record<string, number>>({});
  const [marksRemarksMap, setMarksRemarksMap] = useState<Record<string, string>>({});
  const [marksSuccessMsg, setMarksSuccessMsg] = useState<string | null>(null);

  // Study Materials
  const [materials, setMaterials] = useState<any[]>([]);
  const [showAddMaterialModal, setShowAddMaterialModal] = useState(false);
  const [newMaterial, setNewMaterial] = useState({
    title: '',
    description: '',
    subjectId: '',
    fileUrl: '',
    fileType: 'PDF',
  });

  // Timetable & Notices
  const [timetable, setTimetable] = useState<any[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<{ success: boolean; stats: any; classes: any[] }>(
        '/reports/faculty/stats'
      );
      if (res.success) {
        setStats(res.stats);
        setAssignedClasses(res.classes);
        if (res.classes.length > 0) {
          setSelectedClassId((prev) => prev || res.classes[0].classSectionId);
          setSelectedSubjectId((prev) => prev || res.classes[0].subjectId);
        }
      }
    } catch (err: any) {
      showToast(err.message || 'Could not load faculty dashboard.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  useEffect(() => {
    if (selectedClassId) {
      api
        .get<{ success: boolean; data: any }>(`/classes/${selectedClassId}`)
        .then((res) => {
          if (res.success && res.data?.students) {
            setClassStudents(res.data.students);
            const initialMap: Record<string, 'PRESENT' | 'ABSENT'> = {};
            res.data.students.forEach((s: any) => {
              initialMap[s.id] = 'PRESENT';
            });
            setAttendanceMap(initialMap);
          }
        })
        .catch(() => {});
    }
  }, [selectedClassId]);

  useEffect(() => {
    if (activeTab === 'attendance_history') {
      api
        .get<{ success: boolean; data: any[] }>('/attendance/sessions')
        .then((res) => res.success && setAttendanceSessions(res.data))
        .catch(() => {});
    } else if (activeTab === 'assignments' || activeTab === 'submissions') {
      api
        .get<{ success: boolean; data: any[] }>('/assignments')
        .then((res) => res.success && setAssignments(res.data))
        .catch(() => {});
    } else if (activeTab === 'enter_marks') {
      api
        .get<{ success: boolean; data: any[] }>('/examinations?publishedOnly=false')
        .then((res) => res.success && setExaminations(res.data))
        .catch(() => {});
    } else if (activeTab === 'study_materials') {
      api
        .get<{ success: boolean; data: any[] }>('/materials')
        .then((res) => res.success && setMaterials(res.data))
        .catch(() => {});
    } else if (activeTab === 'timetable') {
      api
        .get<{ success: boolean; data: any[] }>('/timetable')
        .then((res) => res.success && setTimetable(res.data))
        .catch(() => {});
    } else if (activeTab === 'notices') {
      api
        .get<{ success: boolean; data: Notice[] }>('/notices?publishedOnly=true')
        .then((res) => res.success && setNotices(res.data))
        .catch(() => {});
    }
  }, [activeTab]);

  const handleAttendanceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAttendanceSuccessMsg(null);
    setAttendanceErrorMsg(null);
    setSubmittingAttendance(true);

    try {
      const records = Object.entries(attendanceMap).map(([studentId, status]) => ({
        studentId,
        status,
      }));

      const res = await api.post<{
        success: boolean;
        message: string;
        presentCount: number;
        absentCount: number;
      }>('/attendance/sessions', {
        classSectionId: selectedClassId,
        subjectId: selectedSubjectId,
        sessionDate,
        startTime,
        endTime,
        topic: topic || 'Regular Class Session Lecture',
        records,
      });

      if (res.success) {
        const msg = `Recorded attendance for ${records.length} students (${res.presentCount} Present, ${res.absentCount} Absent).`;
        setAttendanceSuccessMsg(msg);
        showToast(msg, 'success');
        fetchDashboardData();
      }
    } catch (err: any) {
      const msg = err.message || 'Failed to submit attendance.';
      setAttendanceErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setSubmittingAttendance(false);
    }
  };

  const setAllAttendance = (status: 'PRESENT' | 'ABSENT') => {
    const updated: Record<string, 'PRESENT' | 'ABSENT'> = {};
    classStudents.forEach((s) => {
      updated[s.id] = status;
    });
    setAttendanceMap(updated);
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/assignments', newAssignment);
      setShowAddAssignmentModal(false);
      showToast('Assignment published to students.', 'success');
      const res = await api.get<{ success: boolean; data: any[] }>('/assignments');
      if (res.success) setAssignments(res.data);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleViewSubmissions = async (assignmentId: string) => {
    try {
      const res = await api.get<{ success: boolean; data: any }>(
        `/assignments/${assignmentId}/submissions`
      );
      if (res.success) {
        setSelectedAssignmentForReview(res.data);
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveGrade = async (submissionId: string) => {
    try {
      const marks = gradingMarks[submissionId];
      const feedback = gradingFeedback[submissionId] || '';

      await api.post(`/assignments/submissions/${submissionId}/grade`, {
        marksAwarded: marks,
        feedback,
      });

      showToast('Grade saved and student notified.', 'success');
      if (selectedAssignmentForReview) {
        handleViewSubmissions(selectedAssignmentForReview.id);
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleSubmitMarks = async () => {
    if (!selectedAssessmentId) {
      showToast('Please select an examination and subject assessment first.', 'error');
      return;
    }
    setMarksSuccessMsg(null);
    try {
      const marksList = Object.entries(marksEntryMap).map(([studentId, marksObtained]) => ({
        studentId,
        marksObtained,
        remarks: marksRemarksMap[studentId] || '',
      }));

      await api.post('/examinations/marks', {
        assessmentId: selectedAssessmentId,
        marks: marksList,
        status: 'SUBMITTED',
      });

      const msg = 'Marks recorded and submitted for publication review.';
      setMarksSuccessMsg(msg);
      showToast(msg, 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/materials', newMaterial);
      setShowAddMaterialModal(false);
      setNewMaterial({ title: '', description: '', subjectId: '', fileUrl: '', fileType: 'PDF' });
      showToast('Study material uploaded successfully.', 'success');
      const res = await api.get<{ success: boolean; data: any[] }>('/materials');
      if (res.success) setMaterials(res.data);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const selectedExam = examinations.find((x) => x.id === selectedExamId);
  const selectedAssessment = selectedExam?.assessments?.find(
    (a: any) => a.id === selectedAssessmentId
  );
  const activeMaxMarks = selectedAssessment?.maxMarks ?? 30;

  const presentCount = Object.values(attendanceMap).filter((s) => s === 'PRESENT').length;
  const absentCount = classStudents.length - presentCount;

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
          onNavigateProfile={() => setActiveTab('profile')}
        />

        <main className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-7 flex-1">
          {/* ==================== DASHBOARD OVERVIEW ==================== */}
          {activeTab === 'dashboard' && (
            <div className="space-y-7 animate-fade-in">
              <div className="relative rounded-2xl overflow-hidden border border-bcet-forest/30 bg-bcet-forest text-white">
                <img
                  src={CAMPUS_IMAGES.cstBlock.src}
                  alt={CAMPUS_IMAGES.cstBlock.alt}
                  className="absolute inset-0 w-full h-full object-cover object-center opacity-25"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-bcet-forestDark/95 via-bcet-forest/90 to-bcet-forest/70" />
                <div className="h-[3px] w-full bg-bcet-gold relative z-10" />
                <div className="relative z-10 p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-5">
                  <div className="space-y-2 max-w-2xl">
                    <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-bcet-gold">
                      <span className="gold-rule w-7" />
                      Faculty Teaching Workspace
                    </span>
                    <h2 className="font-editorial text-2xl sm:text-3xl font-bold tracking-tight">
                      {user?.facultyProfile?.fullName || 'Faculty Member'}
                    </h2>
                    <p className="text-sm text-white/80">
                      {user?.facultyProfile?.designation} &middot;{' '}
                      {user?.facultyProfile?.department?.name || 'Academic Department'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('mark_attendance')}
                    className="btn-gold text-xs py-2.5 px-5 self-start md:self-auto"
                  >
                    <CheckSquare className="w-4 h-4" />
                    Take Attendance
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <StatCardSkeleton key={i} />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                  <StatCard
                    title="Assigned Subjects"
                    value={stats?.assignedSubjects ?? 0}
                    subtitle="Active Courses"
                    icon={<BookOpen className="w-5 h-5" />}
                    color="forest"
                  />
                  <StatCard
                    title="Assigned Classes"
                    value={stats?.assignedClasses ?? 0}
                    subtitle="Sections Allotted"
                    icon={<Layers className="w-5 h-5" />}
                    color="emerald"
                  />
                  <StatCard
                    title="Total Students"
                    value={stats?.totalStudents ?? 0}
                    subtitle="In Assigned Classes"
                    icon={<Users className="w-5 h-5" />}
                    color="gold"
                  />
                  <StatCard
                    title="Today's Classes"
                    value={stats?.classesToday ?? 0}
                    subtitle="Scheduled Sessions"
                    icon={<Clock className="w-5 h-5" />}
                    color="forest"
                  />
                  <StatCard
                    title="Pending Reviews"
                    value={stats?.pendingReviews ?? 0}
                    subtitle="Submissions to Grade"
                    icon={<FileText className="w-5 h-5" />}
                    color="amber"
                  />
                  <StatCard
                    title="Upcoming Exams"
                    value={stats?.upcomingExams ?? 0}
                    subtitle="Assessment Rounds"
                    icon={<Award className="w-5 h-5" />}
                    color="rose"
                  />
                </div>
              )}

              {/* Quick Workspace Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="editorial-card p-6 flex flex-col justify-between gap-5">
                  <div className="space-y-2.5">
                    <div className="w-11 h-11 rounded-xl bg-bcet-emeraldSoft text-bcet-emerald flex items-center justify-center">
                      <CheckSquare className="w-5 h-5" />
                    </div>
                    <h3 className="font-editorial text-lg font-bold text-bcet-forest">
                      Mark Attendance
                    </h3>
                    <p className="text-xs text-bcet-muted leading-relaxed">
                      Log present and absent students per lecture slot with automatic percentage recalculation.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('mark_attendance')}
                    className="btn-primary w-full text-xs py-2.5"
                  >
                    Open Attendance Register &rarr;
                  </button>
                </div>

                <div className="editorial-card p-6 flex flex-col justify-between gap-5">
                  <div className="space-y-2.5">
                    <div className="w-11 h-11 rounded-xl bg-bcet-goldLight text-bcet-goldDark flex items-center justify-center">
                      <Award className="w-5 h-5" />
                    </div>
                    <h3 className="font-editorial text-lg font-bold text-bcet-forest">
                      Enter Marks
                    </h3>
                    <p className="text-xs text-bcet-muted leading-relaxed">
                      Submit mid-term and internal assessment marks with strict maximum-score validation.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('enter_marks')}
                    className="btn-gold w-full text-xs py-2.5"
                  >
                    Open Marks Entry &rarr;
                  </button>
                </div>

                <div className="editorial-card p-6 flex flex-col justify-between gap-5">
                  <div className="space-y-2.5">
                    <div className="w-11 h-11 rounded-xl bg-bcet-forest/10 text-bcet-forest flex items-center justify-center">
                      <FolderOpen className="w-5 h-5" />
                    </div>
                    <h3 className="font-editorial text-lg font-bold text-bcet-forest">
                      Study Materials
                    </h3>
                    <p className="text-xs text-bcet-muted leading-relaxed">
                      Share lecture notes, presentations, and reference links directly with your assigned sections.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('study_materials')}
                    className="btn-outline w-full text-xs py-2.5"
                  >
                    Manage Materials &rarr;
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ==================== MY CLASSES ==================== */}
          {activeTab === 'my_classes' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                  My Assigned Classes
                </h2>
                <p className="text-xs text-bcet-muted mt-0.5">
                  Official sections and subjects assigned by department administration.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {assignedClasses.map((c) => (
                  <div key={c.assignmentId} className="editorial-card overflow-hidden">
                    <div className="h-[3px] bg-bcet-emerald" />
                    <div className="p-6 space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-xs bg-bcet-emeraldSoft text-bcet-forest px-3 py-1 rounded-lg">
                          {c.className}
                        </span>
                        <Badge variant="gold">{c.role.replace(/_/g, ' ')}</Badge>
                      </div>
                      <div>
                        <h3 className="font-editorial text-lg font-bold text-bcet-forest">
                          {c.subjectName}
                        </h3>
                        <p className="text-xs text-bcet-muted font-mono mt-0.5">{c.subjectCode}</p>
                      </div>
                      <div className="pt-3 border-t border-bcet-border flex items-center justify-between text-xs">
                        <span className="text-bcet-muted">
                          Students: <strong className="text-bcet-forest">{c.studentCount}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedClassId(c.classSectionId);
                            setSelectedSubjectId(c.subjectId);
                            setActiveTab('mark_attendance');
                          }}
                          className="font-semibold text-bcet-emerald hover:text-bcet-forest"
                        >
                          Mark Attendance &rarr;
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== MARK ATTENDANCE ==================== */}
          {activeTab === 'mark_attendance' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                  Mark Class Attendance
                </h2>
                <p className="text-xs text-bcet-muted mt-0.5">
                  Record daily lecture attendance. Percentages update instantly across student portals.
                </p>
              </div>

              {attendanceSuccessMsg && (
                <div className="p-4 rounded-xl bg-bcet-emeraldSoft border border-bcet-emerald/30 flex items-center gap-3 text-xs text-bcet-forest">
                  <CheckCircle2 className="w-5 h-5 text-bcet-emerald flex-shrink-0" />
                  <span>{attendanceSuccessMsg}</span>
                </div>
              )}

              {attendanceErrorMsg && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-xs text-rose-800">
                  <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
                  <span>{attendanceErrorMsg}</span>
                </div>
              )}

              <div className="editorial-card p-5 sm:p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                  <div>
                    <label className="font-semibold text-bcet-charcoal block mb-1.5">
                      1. Assigned Class
                    </label>
                    <select
                      value={selectedClassId}
                      onChange={(e) => setSelectedClassId(e.target.value)}
                      className="editorial-input text-xs"
                    >
                      {assignedClasses.map((c) => (
                        <option key={c.assignmentId} value={c.classSectionId}>
                          {c.className} ({c.subjectCode})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-bcet-charcoal block mb-1.5">
                      2. Subject
                    </label>
                    <select
                      value={selectedSubjectId}
                      onChange={(e) => setSelectedSubjectId(e.target.value)}
                      className="editorial-input text-xs"
                    >
                      {assignedClasses.map((c) => (
                        <option key={c.assignmentId} value={c.subjectId}>
                          {c.subjectCode} - {c.subjectName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-bcet-charcoal block mb-1.5">
                      3. Session Date
                    </label>
                    <input
                      type="date"
                      value={sessionDate}
                      onChange={(e) => setSessionDate(e.target.value)}
                      className="editorial-input text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-bcet-charcoal block mb-1.5">
                      4. Time Slot
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="editorial-input text-xs text-center"
                        placeholder="09:30"
                      />
                      <input
                        type="text"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        className="editorial-input text-xs text-center"
                        placeholder="10:30"
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="font-semibold text-bcet-charcoal block mb-1.5 text-xs">
                    Lecture Topic (Optional)
                  </label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g. Unit 3: Normal Forms and Multi-valued Dependencies"
                    className="editorial-input text-xs"
                  />
                </div>
              </div>

              <div className="editorial-card overflow-hidden">
                <div className="p-5 border-b border-bcet-border bg-bcet-ivory/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-editorial text-base font-bold text-bcet-forest">
                      Student Roll Register
                    </h3>
                    <p className="text-xs text-bcet-muted">
                      Total Enrolled: {classStudents.length} Students
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="success">{presentCount} Present</Badge>
                    <Badge variant="danger">{absentCount} Absent</Badge>
                    <button
                      type="button"
                      onClick={() => setAllAttendance('PRESENT')}
                      className="px-3 py-1.5 bg-bcet-emeraldSoft text-bcet-emeraldDark border border-bcet-emerald/25 hover:bg-bcet-emerald hover:text-white rounded-lg text-xs font-semibold transition-colors"
                    >
                      Mark All Present
                    </button>
                    <button
                      type="button"
                      onClick={() => setAllAttendance('ABSENT')}
                      className="px-3 py-1.5 bg-bcet-ivory text-bcet-muted border border-bcet-border hover:bg-bcet-ivoryDark rounded-lg text-xs font-semibold transition-colors"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[600px]">
                    <thead className="bg-bcet-ivory/80 text-bcet-muted uppercase tracking-wider font-semibold">
                      <tr>
                        <th className="py-3.5 px-6">Roll No</th>
                        <th className="py-3.5 px-6">Student ID</th>
                        <th className="py-3.5 px-6">Full Name</th>
                        <th className="py-3.5 px-6 text-center">Status</th>
                        <th className="py-3.5 px-6 text-right">Mark</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-bcet-border/70">
                      {classStudents.map((st) => {
                        const status = attendanceMap[st.id] || 'PRESENT';
                        const isPresent = status === 'PRESENT';
                        return (
                          <tr key={st.id} className="hover:bg-bcet-ivory/40">
                            <td className="py-3.5 px-6 font-mono font-bold text-bcet-forest">
                              {st.rollNumber}
                            </td>
                            <td className="py-3.5 px-6 font-mono text-bcet-muted">{st.studentId}</td>
                            <td className="py-3.5 px-6 font-semibold text-bcet-charcoal">
                              {st.fullName}
                            </td>
                            <td className="py-3.5 px-6 text-center">
                              <Badge variant={isPresent ? 'success' : 'danger'}>{status}</Badge>
                            </td>
                            <td className="py-3.5 px-6 text-right">
                              <div className="inline-flex rounded-xl border border-bcet-border p-0.5 bg-bcet-ivory">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setAttendanceMap({ ...attendanceMap, [st.id]: 'PRESENT' })
                                  }
                                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                                    isPresent
                                      ? 'bg-bcet-emerald text-white'
                                      : 'text-bcet-muted hover:text-bcet-forest'
                                  }`}
                                >
                                  Present
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setAttendanceMap({ ...attendanceMap, [st.id]: 'ABSENT' })
                                  }
                                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                                    !isPresent
                                      ? 'bg-rose-600 text-white'
                                      : 'text-bcet-muted hover:text-bcet-charcoal'
                                  }`}
                                >
                                  Absent
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="p-5 bg-bcet-ivory/60 border-t border-bcet-border flex flex-col sm:flex-row items-center justify-between gap-4">
                  <p className="text-xs text-bcet-muted">
                    Summary: <strong className="text-bcet-emerald">{presentCount} Present</strong>,{' '}
                    <strong className="text-rose-700">{absentCount} Absent</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={handleAttendanceSubmit}
                    disabled={submittingAttendance || classStudents.length === 0}
                    className="btn-primary text-xs py-2.5 px-6 w-full sm:w-auto"
                  >
                    <Check className="w-4 h-4 text-bcet-gold" />
                    {submittingAttendance ? 'Saving Attendance...' : 'Confirm & Submit Attendance'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ==================== ATTENDANCE HISTORY ==================== */}
          {activeTab === 'attendance_history' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                  Attendance History
                </h2>
                <p className="text-xs text-bcet-muted mt-0.5">
                  Log of previously conducted lecture sessions.
                </p>
              </div>
              <div className="editorial-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[640px]">
                    <thead className="bg-bcet-ivory/80 text-bcet-muted uppercase tracking-wider font-semibold">
                      <tr>
                        <th className="py-3.5 px-6">Date</th>
                        <th className="py-3.5 px-6">Time Slot</th>
                        <th className="py-3.5 px-6">Section</th>
                        <th className="py-3.5 px-6">Subject</th>
                        <th className="py-3.5 px-6">Topic</th>
                        <th className="py-3.5 px-6 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-bcet-border/70">
                      {attendanceSessions.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-bcet-muted">
                            No sessions recorded yet.
                          </td>
                        </tr>
                      ) : (
                        attendanceSessions.map((sess) => (
                          <tr key={sess.id} className="hover:bg-bcet-ivory/40">
                            <td className="py-3.5 px-6 font-semibold text-bcet-forest whitespace-nowrap">
                              {new Date(sess.sessionDate).toLocaleDateString()}
                            </td>
                            <td className="py-3.5 px-6 font-mono text-bcet-muted whitespace-nowrap">
                              {sess.startTime} &ndash; {sess.endTime}
                            </td>
                            <td className="py-3.5 px-6 font-semibold text-bcet-charcoal">
                              {sess.classSection.name}
                            </td>
                            <td className="py-3.5 px-6 font-medium text-bcet-emerald">
                              {sess.subject.code}: {sess.subject.name}
                            </td>
                            <td className="py-3.5 px-6 text-bcet-muted max-w-xs truncate">
                              {sess.topic}
                            </td>
                            <td className="py-3.5 px-6 text-center">
                              <Badge variant="success">CONDUCTED</Badge>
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

          {/* ==================== ASSIGNMENTS & SUBMISSIONS ==================== */}
          {(activeTab === 'assignments' || activeTab === 'submissions') && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                    {activeTab === 'submissions' ? 'Student Submissions' : 'Assignments'}
                  </h2>
                  <p className="text-xs text-bcet-muted mt-0.5">
                    {activeTab === 'submissions'
                      ? 'Evaluate submitted solutions and provide grades with constructive feedback.'
                      : 'Publish coursework tasks, define deadlines, and review student submissions.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddAssignmentModal(true)}
                  className="btn-primary text-xs py-2.5 px-4"
                >
                  <Plus className="w-4 h-4 text-bcet-gold" />
                  Create Assignment
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {assignments.length === 0 ? (
                  <div className="md:col-span-2 editorial-card p-10 text-center text-sm text-bcet-muted">
                    No assignments available yet.
                  </div>
                ) : (
                  assignments.map((a) => (
                    <div key={a.id} className="editorial-card overflow-hidden flex flex-col justify-between">
                      <div className="h-[3px] bg-bcet-emerald" />
                      <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-bold bg-bcet-emeraldSoft text-bcet-forest px-2.5 py-1 rounded-lg">
                              {a.subject.code} &middot; {a.classSection.name}
                            </span>
                            <Badge variant={a.status === 'PUBLISHED' ? 'success' : 'neutral'}>
                              {a.status}
                            </Badge>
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
                        </div>
                        <button
                          type="button"
                          onClick={() => handleViewSubmissions(a.id)}
                          className="btn-outline w-full text-xs py-2.5"
                        >
                          <UserCheck className="w-4 h-4 text-bcet-emerald" />
                          Review Submissions ({a._count?.submissions ?? 0})
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ==================== ENTER MARKS ==================== */}
          {activeTab === 'enter_marks' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                  Enter Assessment Marks
                </h2>
                <p className="text-xs text-bcet-muted mt-0.5">
                  Record internal and examination scores with automated upper-bound validation.
                </p>
              </div>

              {marksSuccessMsg && (
                <div className="p-4 rounded-xl bg-bcet-emeraldSoft border border-bcet-emerald/30 flex items-center gap-3 text-xs text-bcet-forest">
                  <CheckCircle2 className="w-5 h-5 text-bcet-emerald flex-shrink-0" />
                  <span>{marksSuccessMsg}</span>
                </div>
              )}

              <div className="editorial-card p-5 sm:p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="font-semibold text-bcet-charcoal block mb-1.5">
                      Select Examination
                    </label>
                    <select
                      value={selectedExamId}
                      onChange={(e) => {
                        setSelectedExamId(e.target.value);
                        const exam = examinations.find((x) => x.id === e.target.value);
                        setSelectedAssessmentId(exam?.assessments?.[0]?.id || '');
                      }}
                      className="editorial-input text-xs"
                    >
                      <option value="">Choose Examination</option>
                      {examinations.map((ex) => (
                        <option key={ex.id} value={ex.id}>
                          {ex.name} ({ex.examType})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-bcet-charcoal block mb-1.5">
                      Select Subject Assessment
                    </label>
                    <select
                      value={selectedAssessmentId}
                      onChange={(e) => setSelectedAssessmentId(e.target.value)}
                      className="editorial-input text-xs"
                    >
                      <option value="">Choose Assessment</option>
                      {selectedExam?.assessments?.map((ass: any) => (
                        <option key={ass.id} value={ass.id}>
                          {ass.subject.code} - {ass.subject.name} (Max: {ass.maxMarks} marks)
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="editorial-card overflow-hidden">
                <div className="px-6 py-4 border-b border-bcet-border bg-bcet-ivory/60 flex items-center justify-between">
                  <h3 className="font-editorial text-base font-bold text-bcet-forest">
                    Marks Entry Sheet
                  </h3>
                  <Badge variant="gold">Max {activeMaxMarks} Marks</Badge>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[580px]">
                    <thead className="bg-bcet-ivory/80 text-bcet-muted uppercase tracking-wider font-semibold">
                      <tr>
                        <th className="py-3.5 px-6">Roll</th>
                        <th className="py-3.5 px-6">Student Name</th>
                        <th className="py-3.5 px-6">Marks (0&ndash;{activeMaxMarks})</th>
                        <th className="py-3.5 px-6">Remarks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-bcet-border/70">
                      {classStudents.map((st) => (
                        <tr key={st.id} className="hover:bg-bcet-ivory/40">
                          <td className="py-3.5 px-6 font-mono font-bold text-bcet-forest">
                            {st.rollNumber}
                          </td>
                          <td className="py-3.5 px-6 font-semibold text-bcet-charcoal">
                            {st.fullName}
                          </td>
                          <td className="py-3.5 px-6">
                            <input
                              type="number"
                              min="0"
                              max={activeMaxMarks}
                              step="0.5"
                              placeholder={`0-${activeMaxMarks}`}
                              value={marksEntryMap[st.id] ?? ''}
                              onChange={(e) =>
                                setMarksEntryMap({
                                  ...marksEntryMap,
                                  [st.id]: parseFloat(e.target.value) || 0,
                                })
                              }
                              className="editorial-input w-28 py-2 text-xs font-mono font-bold"
                            />
                          </td>
                          <td className="py-3.5 px-6">
                            <input
                              type="text"
                              placeholder="Optional evaluation remark"
                              value={marksRemarksMap[st.id] ?? ''}
                              onChange={(e) =>
                                setMarksRemarksMap({
                                  ...marksRemarksMap,
                                  [st.id]: e.target.value,
                                })
                              }
                              className="editorial-input py-2 text-xs"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="p-5 border-t border-bcet-border flex justify-end bg-bcet-ivory/50">
                  <button
                    type="button"
                    onClick={handleSubmitMarks}
                    className="btn-primary text-xs py-2.5 px-6"
                  >
                    Submit Assessment Marks
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ==================== STUDY MATERIALS ==================== */}
          {activeTab === 'study_materials' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                    Study Materials
                  </h2>
                  <p className="text-xs text-bcet-muted mt-0.5">
                    Upload and share lecture notes, slides, and reference documents.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddMaterialModal(true)}
                  className="btn-primary text-xs py-2.5 px-4"
                >
                  <Plus className="w-4 h-4 text-bcet-gold" />
                  Upload Material
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {materials.map((m) => (
                  <div key={m.id} className="editorial-card p-6 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge variant="gold">{m.fileType}</Badge>
                        <span className="font-mono text-xs text-bcet-muted">{m.subject.code}</span>
                      </div>
                      <h4 className="font-editorial text-base font-bold text-bcet-forest">
                        {m.title}
                      </h4>
                      <p className="text-xs text-bcet-muted leading-relaxed line-clamp-2">
                        {m.description}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-bcet-border flex items-center justify-between">
                      <span className="text-[11px] text-bcet-muted">
                        {new Date(m.uploadDate).toLocaleDateString()}
                      </span>
                      <a
                        href={m.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-semibold text-bcet-emerald hover:text-bcet-forest inline-flex items-center gap-1"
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
                  My Teaching Timetable
                </h2>
                <p className="text-xs text-bcet-muted mt-0.5">
                  Weekly lecture and laboratory routine allocated to you.
                </p>
              </div>
              <div className="editorial-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[600px]">
                    <thead className="bg-bcet-ivory/80 text-bcet-muted uppercase tracking-wider font-semibold">
                      <tr>
                        <th className="py-3.5 px-6">Day</th>
                        <th className="py-3.5 px-6">Time</th>
                        <th className="py-3.5 px-6">Class Section</th>
                        <th className="py-3.5 px-6">Subject</th>
                        <th className="py-3.5 px-6">Room / Lab</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-bcet-border/70">
                      {timetable.map((t) => (
                        <tr key={t.id} className="hover:bg-bcet-ivory/40">
                          <td className="py-3.5 px-6 font-bold text-bcet-forest">{t.dayOfWeek}</td>
                          <td className="py-3.5 px-6 font-mono text-bcet-muted whitespace-nowrap">
                            {t.startTime} &ndash; {t.endTime}
                          </td>
                          <td className="py-3.5 px-6 font-semibold text-bcet-charcoal">
                            {t.classSection.name}
                          </td>
                          <td className="py-3.5 px-6 font-medium text-bcet-emerald">
                            {t.subject.code}: {t.subject.name}
                          </td>
                          <td className="py-3.5 px-6 text-bcet-muted">{t.classroom || 'Academic Block'}</td>
                        </tr>
                      ))}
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
                  Notices &amp; Circulars
                </h2>
                <p className="text-xs text-bcet-muted mt-0.5">
                  Official institutional announcements from BCET administration.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {notices.length === 0 ? (
                  <div className="md:col-span-2 editorial-card p-10 text-center text-sm text-bcet-muted">
                    No notices published right now.
                  </div>
                ) : (
                  notices.map((n) => (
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
                  ))
                )}
              </div>
            </div>
          )}

          {/* ==================== PROFILE ==================== */}
          {activeTab === 'profile' && (
            <div className="max-w-2xl space-y-5 animate-fade-in">
              <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
                Faculty Profile
              </h2>
              <div className="editorial-card overflow-hidden">
                <div className="h-[3px] bg-bcet-gold" />
                <div className="p-6 space-y-3 text-xs">
                  <div className="p-3.5 bg-bcet-ivory rounded-xl border border-bcet-border">
                    <span className="text-bcet-muted block uppercase text-[10px] font-semibold">Full Name</span>
                    <span className="font-editorial font-bold text-base text-bcet-forest">
                      {user?.facultyProfile?.fullName}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 bg-bcet-ivory rounded-xl border border-bcet-border">
                      <span className="text-bcet-muted block uppercase text-[10px] font-semibold">Faculty ID</span>
                      <span className="font-mono font-bold text-bcet-charcoal">{user?.facultyProfile?.facultyId}</span>
                    </div>
                    <div className="p-3.5 bg-bcet-ivory rounded-xl border border-bcet-border">
                      <span className="text-bcet-muted block uppercase text-[10px] font-semibold">Designation</span>
                      <span className="font-semibold text-bcet-charcoal">{user?.facultyProfile?.designation}</span>
                    </div>
                  </div>
                  <div className="p-3.5 bg-bcet-ivory rounded-xl border border-bcet-border">
                    <span className="text-bcet-muted block uppercase text-[10px] font-semibold">Institutional Email</span>
                    <span className="font-semibold text-bcet-charcoal">{user?.email}</span>
                  </div>
                  <div className="p-3.5 bg-bcet-ivory rounded-xl border border-bcet-border">
                    <span className="text-bcet-muted block uppercase text-[10px] font-semibold">Department</span>
                    <span className="font-semibold text-bcet-charcoal">{user?.facultyProfile?.department?.name}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ==================== MODALS ==================== */}
      <Modal
        isOpen={showAddAssignmentModal}
        onClose={() => setShowAddAssignmentModal(false)}
        title="Post New Assignment"
        maxWidth="md"
      >
        <form onSubmit={handleCreateAssignment} className="space-y-4 text-xs">
          <div>
            <label className="font-semibold text-bcet-charcoal block mb-1">Assignment Title</label>
            <input
              type="text"
              required
              value={newAssignment.title}
              onChange={(e) => setNewAssignment({ ...newAssignment, title: e.target.value })}
              className="editorial-input text-xs"
              placeholder="e.g. B-Tree & Hash Index Benchmarking"
            />
          </div>
          <div>
            <label className="font-semibold text-bcet-charcoal block mb-1">Description &amp; Requirements</label>
            <textarea
              required
              rows={4}
              value={newAssignment.description}
              onChange={(e) => setNewAssignment({ ...newAssignment, description: e.target.value })}
              className="editorial-input text-xs"
              placeholder="Provide exact task requirements..."
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-bcet-charcoal block mb-1">Class Section</label>
              <select
                required
                value={newAssignment.classSectionId}
                onChange={(e) => setNewAssignment({ ...newAssignment, classSectionId: e.target.value })}
                className="editorial-input text-xs"
              >
                <option value="">Select Section</option>
                {assignedClasses.map((c) => (
                  <option key={c.assignmentId} value={c.classSectionId}>
                    {c.className}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-semibold text-bcet-charcoal block mb-1">Subject</label>
              <select
                required
                value={newAssignment.subjectId}
                onChange={(e) => setNewAssignment({ ...newAssignment, subjectId: e.target.value })}
                className="editorial-input text-xs"
              >
                <option value="">Select Subject</option>
                {assignedClasses.map((c) => (
                  <option key={c.assignmentId} value={c.subjectId}>
                    {c.subjectCode} - {c.subjectName}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-bcet-charcoal block mb-1">Maximum Marks</label>
              <input
                type="number"
                required
                value={newAssignment.maxMarks}
                onChange={(e) =>
                  setNewAssignment({
                    ...newAssignment,
                    maxMarks: parseInt(e.target.value, 10) || 50,
                  })
                }
                className="editorial-input text-xs"
              />
            </div>
            <div>
              <label className="font-semibold text-bcet-charcoal block mb-1">Submission Deadline</label>
              <input
                type="date"
                required
                value={newAssignment.dueDate}
                onChange={(e) => setNewAssignment({ ...newAssignment, dueDate: e.target.value })}
                className="editorial-input text-xs"
              />
            </div>
          </div>
          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddAssignmentModal(false)}
              className="btn-outline text-xs py-2"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary text-xs py-2">
              Publish Assignment
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={!!selectedAssignmentForReview}
        onClose={() => setSelectedAssignmentForReview(null)}
        title={
          selectedAssignmentForReview
            ? `Submissions: ${selectedAssignmentForReview.title}`
            : 'Submissions'
        }
        maxWidth="xl"
      >
        <div className="space-y-4 text-xs">
          {selectedAssignmentForReview?.submissions?.length === 0 ? (
            <div className="p-8 text-center text-bcet-muted">
              No submissions uploaded by students yet.
            </div>
          ) : (
            selectedAssignmentForReview?.submissions?.map((sub: any) => (
              <div
                key={sub.id}
                className="p-4 bg-bcet-ivory rounded-xl border border-bcet-border space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="font-editorial font-bold text-sm text-bcet-forest">
                      {sub.student.fullName}
                    </span>
                    <span className="text-[11px] text-bcet-muted ml-2 font-mono">
                      Roll: {sub.student.rollNumber}
                    </span>
                  </div>
                  <Badge variant={sub.status === 'REVIEWED' ? 'success' : 'warning'}>
                    {sub.status}
                  </Badge>
                </div>
                {sub.submissionText && (
                  <p className="p-3 bg-white rounded-xl border border-bcet-border text-bcet-charcoal whitespace-pre-wrap font-mono text-[11px]">
                    {sub.submissionText}
                  </p>
                )}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
                  <input
                    type="number"
                    placeholder={`Marks / ${selectedAssignmentForReview.maxMarks}`}
                    max={selectedAssignmentForReview.maxMarks}
                    defaultValue={sub.marksAwarded ?? ''}
                    onChange={(e) =>
                      setGradingMarks({ ...gradingMarks, [sub.id]: parseFloat(e.target.value) || 0 })
                    }
                    className="editorial-input sm:w-28 py-2 text-xs font-mono font-bold"
                  />
                  <input
                    type="text"
                    placeholder="Instructor feedback..."
                    defaultValue={sub.feedback ?? ''}
                    onChange={(e) =>
                      setGradingFeedback({ ...gradingFeedback, [sub.id]: e.target.value })
                    }
                    className="editorial-input flex-1 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveGrade(sub.id)}
                    className="btn-primary text-xs py-2 px-4"
                  >
                    Save Grade
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </Modal>

      <Modal
        isOpen={showAddMaterialModal}
        onClose={() => setShowAddMaterialModal(false)}
        title="Upload Study Material"
        maxWidth="md"
      >
        <form onSubmit={handleCreateMaterial} className="space-y-4 text-xs">
          <div>
            <label className="font-semibold text-bcet-charcoal block mb-1">Title</label>
            <input
              type="text"
              required
              value={newMaterial.title}
              onChange={(e) => setNewMaterial({ ...newMaterial, title: e.target.value })}
              className="editorial-input text-xs"
              placeholder="e.g. Unit 4: Memory Hierarchy Handout"
            />
          </div>
          <div>
            <label className="font-semibold text-bcet-charcoal block mb-1">Description</label>
            <textarea
              rows={2}
              value={newMaterial.description}
              onChange={(e) => setNewMaterial({ ...newMaterial, description: e.target.value })}
              className="editorial-input text-xs"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-bcet-charcoal block mb-1">Subject</label>
              <select
                required
                value={newMaterial.subjectId}
                onChange={(e) => setNewMaterial({ ...newMaterial, subjectId: e.target.value })}
                className="editorial-input text-xs"
              >
                <option value="">Select Subject</option>
                {assignedClasses.map((c) => (
                  <option key={c.assignmentId} value={c.subjectId}>
                    {c.subjectCode} - {c.subjectName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-semibold text-bcet-charcoal block mb-1">Format</label>
              <select
                value={newMaterial.fileType}
                onChange={(e) => setNewMaterial({ ...newMaterial, fileType: e.target.value })}
                className="editorial-input text-xs"
              >
                <option value="PDF">PDF Document</option>
                <option value="PPT">Presentation (PPT)</option>
                <option value="DOC">Word Document (DOC)</option>
                <option value="LINK">External Link</option>
              </select>
            </div>
          </div>
          <div>
            <label className="font-semibold text-bcet-charcoal block mb-1">
              File Path or Document Link
            </label>
            <input
              type="text"
              required
              value={newMaterial.fileUrl}
              onChange={(e) => setNewMaterial({ ...newMaterial, fileUrl: e.target.value })}
              className="editorial-input text-xs"
              placeholder="/materials/unit-4-memory.pdf"
            />
          </div>
          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddMaterialModal(false)}
              className="btn-outline text-xs py-2"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary text-xs py-2">
              Upload Material
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
