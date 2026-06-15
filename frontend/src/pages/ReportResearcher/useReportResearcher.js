import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { projectAPI, reportAPI } from '../../lib/api';
import { toast } from 'sonner';

export default function useReportResearcher() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState(null);
  const [editingReport, setEditingReport] = useState(null);
  const [expandedReport, setExpandedReport] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const fetchProject = async () => {
    try {
      const response = await projectAPI.getById(id);
      if (response.success) {
        setProject(response.data);
      }
    } catch (error) {
      console.error('Error fetching project:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProject();
  }, [id]);

  const handleOpenSubmitModal = (period) => {
    setSelectedPeriod(period);
    setShowSubmitModal(true);
  };

  const handleReportSubmitted = () => {
    fetchProject();
    setShowSubmitModal(false);
    setEditingReport(null);
  };

  const handleEditReport = (report, step) => {
    setEditingReport(report);
    setSelectedPeriod(step);
    setShowSubmitModal(true);
  };

  const handleCancelReport = async (report) => {
    if (!window.confirm('คุณต้องการยกเลิกการส่งรายงานนี้ใช่หรือไม่?')) return;
    setCancellingId(report.report_id);
    try {
      const response = await reportAPI.cancel(report.report_id);
      if (response.success) {
        toast.success('ยกเลิกการส่งรายงานเรียบร้อยแล้ว');
        fetchProject();
      }
    } catch (error) {
      console.error('Cancel report error:', error);
      toast.error(error.response?.data?.message || 'เกิดข้อผิดพลาดในการยกเลิก');
    } finally {
      setCancellingId(null);
    }
  };

  return {
    id,
    navigate,
    project,
    loading,
    showSubmitModal,
    setShowSubmitModal,
    selectedPeriod,
    setSelectedPeriod,
    editingReport,
    setEditingReport,
    expandedReport,
    setExpandedReport,
    cancellingId,
    handleOpenSubmitModal,
    handleReportSubmitted,
    handleEditReport,
    handleCancelReport,
  };
}