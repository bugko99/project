import { useEffect, useMemo, useState } from 'react';
import { reportAPI } from '../../lib/api';
import { toast } from 'sonner';
import { isReportActionable } from './helpers';

export default function useReportAdmin() {
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewComment, setReviewComment] = useState('');
  const [presentationDate, setPresentationDate] = useState('');
  const [reviewAction, setReviewAction] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [stats, setStats] = useState({ totalReports: 0, researcherReports: 0, expertReviews: 0 });
  const [activity, setActivity] = useState({ reports: [], reviews: [] });
  const [filters, setFilters] = useState({
    year: '',
    researcher_name: '',
    project_name: '',
    status: '',
    period: '',
    funding_type: '',
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [syncing, setSyncing] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [reportsRes, statsRes, activityRes] = await Promise.all([
        reportAPI.getAll(filters),
        reportAPI.getStats(),
        reportAPI.getActivity(),
      ]);
      if (reportsRes.success) setReports(reportsRes.data);
      if (statsRes.success) setStats(statsRes.data);
      if (activityRes.success) setActivity(activityRes.data);
    } catch (error) {
      console.error('Error fetching report data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [filters]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setFilters({ year: '', researcher_name: '', project_name: '', status: '', period: '', funding_type: '' });
    setCurrentPage(1);
  };

  const handleViewDetails = (report) => {
    setSelectedReport(report);
    setReviewComment('');
    setPresentationDate(report.presentation_date ? new Date(report.presentation_date).toISOString().slice(0, 16) : '');
    setReviewAction(null);
    setIsReviewModalOpen(true);
  };

  const handleReviewSubmit = async () => {
    if (!selectedReport || !reviewAction) return;
    if (reviewAction === 'reject' && !reviewComment.trim()) {
      toast.error('กรุณาระบุเหตุผลที่ไม่อนุมัติ');
      return;
    }
    if (reviewAction === 'approve' && selectedReport.status === 'submitted' && !presentationDate) {
      toast.error('กรุณาระบุวันและเวลานำเสนอ');
      return;
    }

    try {
      setSubmitting(true);
      let status;
      const additionalData = {};

      if (reviewAction === 'approve') {
        if (selectedReport.status === 'submitted') {
          status = 'scheduled';
          additionalData.presentation_date = presentationDate;
        } else if (selectedReport.status === 'scheduled') {
          status = 'reviewing';
        } else {
          status = 'approved';
        }
      } else {
        status = 'rejected';
      }

      const response = await reportAPI.adminReview(selectedReport.report_id, status, reviewComment, additionalData);
      if (response.success) {
        toast.success('บันทึกผลการตรวจสอบเรียบร้อยแล้ว');
        if (response.projectCompleted) {
          toast.success('โครงการถูกเปลี่ยนสถานะเป็น "เสร็จสิ้น" โดยอัตโนมัติ (รายงาน 12 เดือนผ่านการอนุมัติ)', { duration: 6000 });
        }
        setIsReviewModalOpen(false);
        fetchData();
      }
    } catch (error) {
      console.error('Error reviewing report:', error);
      toast.error(error?.response?.data?.message || 'เกิดข้อผิดพลาดในการบันทึก');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSyncCompletedProjects = async () => {
    try {
      setSyncing(true);
      const response = await reportAPI.syncCompletedProjects();
      if (response.success) {
        if (response.updatedCount > 0) {
          toast.success(`ซิงค์สำเร็จ: อัปเดต ${response.updatedCount} โครงการเป็นสถานะ "เสร็จสิ้น"`, { duration: 5000 });
        } else {
          toast.info('ไม่มีโครงการที่ต้องอัปเดต (ข้อมูลเป็นปัจจุบันแล้ว)');
        }
        fetchData();
      }
    } catch (error) {
      console.error('Sync error:', error);
      toast.error('เกิดข้อผิดพลาดในการซิงค์สถานะโครงการ');
    } finally {
      setSyncing(false);
    }
  };

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      if (filters.status) return true;
      return report.status !== 'approved';
    });
  }, [reports, filters.status]);

  const totalPages = Math.ceil(filteredReports.length / 8);
  const currentReports = useMemo(
    () => filteredReports.slice((currentPage - 1) * 8, currentPage * 8),
    [filteredReports, currentPage]
  );
  const hasActiveFilters = Object.values(filters).some((value) => value !== '');
  const displayedHistory = activity.reports.slice(0, 5);

  return {
    loading,
    selectedReport,
    isReviewModalOpen,
    setIsReviewModalOpen,
    reviewComment,
    setReviewComment,
    presentationDate,
    setPresentationDate,
    reviewAction,
    setReviewAction,
    submitting,
    stats,
    activity,
    filters,
    currentPage,
    setCurrentPage,
    syncing,
    handleFilterChange,
    handleResetFilters,
    handleViewDetails,
    handleReviewSubmit,
    handleSyncCompletedProjects,
    totalPages,
    currentReports,
    hasActiveFilters,
    displayedHistory,
    isActionable: isReportActionable,
  };
}