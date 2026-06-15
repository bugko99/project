import { useEffect, useState } from 'react';
import { expertAPI } from '../../lib/api';
import { defaultExpertFilters, loadSavedExpertFilters, saveExpertFilters } from './helpers';

export default function useExpertHome() {
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewAction, setReviewAction] = useState(null);
  const [currentReport, setCurrentReport] = useState(null);
  const [filters, setFilters] = useState(() => loadSavedExpertFilters());
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [stats, setStats] = useState({ totalReports: 0, pendingReview: 0, reviewed: 0, averageScore: 0 });
  const [projects, setProjects] = useState([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, projectsRes] = await Promise.all([
        expertAPI.getStats(filters),
        expertAPI.getProjects(filters),
      ]);
      if (statsRes.success) setStats(statsRes.data);
      if (projectsRes.success) setProjects(projectsRes.data);
    } catch (error) {
      console.error('Error fetching expert data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [filters]);

  useEffect(() => {
    setPage(0);
  }, [filters]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => {
      const next = { ...prev, [key]: value };
      saveExpertFilters(next);
      return next;
    });
  };

  const handleResetFilters = () => {
    saveExpertFilters(defaultExpertFilters);
    setFilters(defaultExpertFilters);
  };

  const handleAssessClick = (project) => {
    setSelectedProject(project);
    setReviewComment('');
    setReviewAction(null);
    setIsReviewModalOpen(true);
  };

  const handleReviewSubmit = async () => {
    if (!selectedProject?.reportId) return alert('ไม่พบข้อมูลรายงาน');
    if (!reviewAction) return alert('กรุณาเลือกผลการประเมิน');
    if (!reviewComment.trim()) return alert('กรุณาระบุความคิดเห็น');

    try {
      const response = await expertAPI.reviewReport({
        report_id: selectedProject.reportId,
        status: reviewAction,
        comment: reviewComment,
      });

      if (response.success) {
        setIsReviewModalOpen(false);
        fetchData();
        alert('บันทึกผลการประเมินเรียบร้อยแล้ว');
      }
    } catch (error) {
      console.error('Error reviewing report:', error);
      alert('เกิดข้อผิดพลาดในการบันทึกผลการประเมิน');
    }
  };

  return {
    loading,
    selectedProject,
    setSelectedProject,
    isReviewModalOpen,
    setIsReviewModalOpen,
    reviewComment,
    setReviewComment,
    reviewAction,
    setReviewAction,
    currentReport,
    setCurrentReport,
    filters,
    setFilters,
    page,
    setPage,
    rowsPerPage,
    setRowsPerPage,
    stats,
    projects,
    handleFilterChange,
    handleResetFilters,
    handleAssessClick,
    handleReviewSubmit,
  };
}