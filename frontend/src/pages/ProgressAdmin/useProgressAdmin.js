import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { notificationAPI, projectAPI } from '../../lib/api';
import { toast } from 'sonner';

export default function useProgressAdmin() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isNotifModalOpen, setIsNotifModalOpen] = useState(false);
  const [notifMessage, setNotifMessage] = useState('');

  useEffect(() => {
    fetchProjectDetails();
  }, [id]);

  const fetchProjectDetails = async () => {
    setLoading(true);
    try {
      const response = await projectAPI.getById(id);
      if (response && response.success) {
        setProject(response.data);
      } else {
        toast.error('ไม่พบข้อมูลโครงการ');
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Error fetching project:', error);
      toast.error('เกิดข้อผิดพลาดในการดึงข้อมูลโครงการ');
    } finally {
      setLoading(false);
    }
  };

  const handleSendNotification = async () => {
    if (!notifMessage.trim()) {
      toast.error('กรุณาระบุข้อความแจ้งเตือน');
      return;
    }

    try {
      if (project && project.researcher_id) {
        await notificationAPI.create({
          user_id: project.researcher_id,
          type: 'ADMIN_MESSAGE',
          message: notifMessage,
          related_id: project.project_id,
          related_type: 'Project',
        });

        toast.success('ส่งแจ้งเตือนเรียบร้อยแล้ว');
        setIsNotifModalOpen(false);
        setNotifMessage('');
      } else {
        toast.error('ไม่พบข้อมูลนักวิจัยสำหรับส่งแจ้งเตือน');
      }
    } catch (error) {
      console.error('Error sending notification:', error);
      toast.error('ไม่สามารถส่งแจ้งเตือนได้');
    }
  };

  return {
    id,
    navigate,
    user,
    project,
    loading,
    isNotifModalOpen,
    setIsNotifModalOpen,
    notifMessage,
    setNotifMessage,
    handleSendNotification,
  };
}