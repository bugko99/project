import { useEffect, useState } from 'react';
import { dashboardAPI, notificationAPI, projectAPI } from '../../lib/api';
import { toast } from 'sonner';
import {
  calculateStats,
  filterProjects,
  getFilterYears,
  getInitialDate,
  getInitialTime,
} from './helpers';

export default function useAdminHome() {
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [selectedYear, setSelectedYear] = useState('all');
  const [filterYears, setFilterYears] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedProjectIds, setSelectedProjectIds] = useState([]);
  const [isNotifModalOpen, setIsNotifModalOpen] = useState(false);
  const [notifMessage, setNotifMessage] = useState('');
  const [isReceiveModalOpen, setIsReceiveModalOpen] = useState(false);
  const [receiveDate, setReceiveDate] = useState(getInitialDate());
  const [receiveTime, setReceiveTime] = useState(getInitialTime());
  const [deadlineDate, setDeadlineDate] = useState(getInitialDate());
  const [deadlineTime, setDeadlineTime] = useState(getInitialTime());
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewStatus, setReviewStatus] = useState('completed');
  const [reviewReason, setReviewReason] = useState('');
  const [correctionDate, setCorrectionDate] = useState(getInitialDate());
  const [correctionTime, setCorrectionTime] = useState(getInitialTime());
  const [isCollectedModalOpen, setIsCollectedModalOpen] = useState(false);

  useEffect(() => {
    setFilterYears(getFilterYears());
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [selectedYear]);

  useEffect(() => {
    setFilteredProjects(filterProjects(projects, searchQuery, statusFilter));
  }, [projects, searchQuery, statusFilter]);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const params = { limit: 1000 };
      if (selectedYear !== 'all') {
        params.year = parseInt(selectedYear, 10) - 543;
      }

      const response = await dashboardAPI.getProjects(params);
      if (response.success && response.data && response.data.projects) {
        setProjects(response.data.projects || response.data);
      } else if (Array.isArray(response.data)) {
        setProjects(response.data);
      }
    } catch (error) {
      console.error('Error fetching projects:', error);
      toast.error('ไม่สามารถดึงข้อมูลโครงการได้');
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectProject = (id, checked) => {
    if (checked) {
      setSelectedProjectIds((prev) => [...prev, id]);
    } else {
      setSelectedProjectIds((prev) => prev.filter((projectId) => projectId !== id));
    }
  };

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedProjectIds(filteredProjects.map((project) => project.project_id));
    } else {
      setSelectedProjectIds([]);
    }
  };

  const handleSendNotification = async () => {
    if (!notifMessage.trim()) {
      toast.error('กรุณาระบุข้อความแจ้งเตือน');
      return;
    }

    if (selectedProjectIds.length === 0) {
      toast.error('กรุณาเลือกโครงการ');
      return;
    }

    try {
      const promises = selectedProjectIds.map((projectId) => {
        const project = projects.find((item) => item.project_id === projectId);
        if (project && project.researcher_id) {
          return notificationAPI.create({
            user_id: project.researcher_id,
            type: 'ADMIN_MESSAGE',
            message: notifMessage,
            related_id: projectId,
            related_type: 'Project',
          });
        }
        return Promise.resolve();
      });

      await Promise.all(promises);
      toast.success(`ส่งแจ้งเตือนไปยัง ${selectedProjectIds.length} โครงการเรียบร้อยแล้ว`);
      setIsNotifModalOpen(false);
      setNotifMessage('');
      setSelectedProjectIds([]);
    } catch (error) {
      console.error('Error sending notification:', error);
      toast.error('เกิดข้อผิดพลาดในการส่งแจ้งเตือน');
    }
  };

  const handleReceiveReport = async () => {
    if (!receiveDate) {
      toast.error('กรุณาระบุวันนัดรับเล่ม');
      return;
    }
    if (!deadlineDate) {
      toast.error('กรุณาระบุวันส่งเล่มรายงาน');
      return;
    }

    try {
      const fullReceiveDate = new Date(`${receiveDate}T${receiveTime || '09:00'}`);
      const fullDeadlineDate = new Date(`${deadlineDate}T${deadlineTime || '16:30'}`);

      await projectAPI.receiveProjects({
        projectIds: selectedProjectIds,
        receive_date: fullReceiveDate,
        deadline_date: fullDeadlineDate,
      });

      toast.success(`บันทึกนัดรับเล่ม ${selectedProjectIds.length} รายการเรียบร้อยแล้ว`);
      setIsReceiveModalOpen(false);
      setSelectedProjectIds([]);
      const now = new Date();
      setReceiveDate(now.toISOString().split('T')[0]);
      setReceiveTime(now.toTimeString().split(' ')[0].substring(0, 5));
      setDeadlineDate(now.toISOString().split('T')[0]);
      setDeadlineTime(now.toTimeString().split(' ')[0].substring(0, 5));
      fetchProjects();
    } catch (error) {
      console.error('Error receiving report:', error);
      toast.error('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
    }
  };

  const handleReviewReport = async () => {
    if (reviewStatus === 'rejected') {
      if (!reviewReason.trim()) {
        toast.error('กรุณาระบุเหตุผลที่ไม่ผ่าน');
        return;
      }
      if (!correctionDate) {
        toast.error('กรุณาระบุกำหนดส่งแก้ไข');
        return;
      }
    }

    try {
      let fullCorrectionDate = null;
      if (correctionDate) {
        fullCorrectionDate = new Date(`${correctionDate}T${correctionTime || '16:30'}`);
      }

      await projectAPI.reviewProjects({
        projectIds: selectedProjectIds,
        status: reviewStatus,
        reason: reviewStatus === 'rejected' ? reviewReason : null,
        deadline_date: reviewStatus === 'rejected' ? fullCorrectionDate : null,
      });

      toast.success(`บันทึกผลการตรวจสอบ ${selectedProjectIds.length} รายการเรียบร้อยแล้ว`);
      setIsReviewModalOpen(false);
      setSelectedProjectIds([]);
      setReviewReason('');
      setCorrectionDate('');
      fetchProjects();
    } catch (error) {
      console.error('Error reviewing projects:', error);
      toast.error('เกิดข้อผิดพลาดในการบันทึกผลการตรวจสอบ');
    }
  };

  const handleSubmitCollected = async () => {
    if (selectedProjectIds.length === 0) return;

    try {
      await projectAPI.collectedProjects({ projectIds: selectedProjectIds });
      toast.success('บันทึกรับเล่มเรียบร้อยแล้ว');
      setIsCollectedModalOpen(false);
      setSelectedProjectIds([]);
      fetchProjects();
    } catch (error) {
      console.error('Error marking collected:', error);
      toast.error('เกิดข้อผิดพลาดในการบันทึกสถานะ');
    }
  };

  return {
    loading,
    projects,
    filteredProjects,
    selectedYear,
    setSelectedYear,
    filterYears,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    selectedProjectIds,
    isNotifModalOpen,
    setIsNotifModalOpen,
    notifMessage,
    setNotifMessage,
    isReceiveModalOpen,
    setIsReceiveModalOpen,
    receiveDate,
    setReceiveDate,
    receiveTime,
    setReceiveTime,
    deadlineDate,
    setDeadlineDate,
    deadlineTime,
    setDeadlineTime,
    isReviewModalOpen,
    setIsReviewModalOpen,
    reviewStatus,
    setReviewStatus,
    reviewReason,
    setReviewReason,
    correctionDate,
    setCorrectionDate,
    correctionTime,
    setCorrectionTime,
    isCollectedModalOpen,
    setIsCollectedModalOpen,
    stats6Month: calculateStats(projects, true),
    stats12Month: calculateStats(projects, false),
    handleSelectProject,
    handleSelectAll,
    handleSendNotification,
    handleReceiveReport,
    handleReviewReport,
    handleSubmitCollected,
  };
}
