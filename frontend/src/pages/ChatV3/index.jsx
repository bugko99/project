import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { projectAPI, messageAPI } from '../../lib/api';
import { toast } from 'sonner';
import {
  Box,
  Typography,
  Paper,
  Avatar,
  IconButton,
  TextField,
  Stack,
  Chip,
  CircularProgress,
  Badge,
  Tooltip,
  Divider,
  List,
  ListItemButton,
  ListItemAvatar,
  ListItemText,
  Dialog,
  DialogContent,
  alpha,
} from '@mui/material';
import {
  Send as SendIcon,
  Chat as ChatIcon,
  AttachFile as AttachFileIcon,
  InsertDriveFile as FileIcon,
  Close as CloseIcon,
  Download as DownloadIcon,
  PictureAsPdf as PdfIcon,
  Group as GroupIcon,
  Person as PersonIcon,
  AdminPanelSettings as AdminIcon,
  Science as ScienceIcon,
  School as SchoolIcon,
  ArrowBack as ArrowBackIcon,
  FolderOpen as FolderOpenIcon,
} from '@mui/icons-material';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api', '');
const getFileUrl = (url) => (url?.startsWith('/') ? `${API_BASE}${url}` : url);
const isImage = (t) => t && t.startsWith('image/');
const isPdf = (t) => t === 'application/pdf';

const avatarColor = (str = '') => {
  const colors = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
  let h = 0;
  for (let i = 0; i < str.length; i++) h = str.charCodeAt(i) + ((h << 5) - h);
  return colors[Math.abs(h) % colors.length];
};

// Returns a YYYY-MM-DD string used to detect day boundaries
const getDateKey = (dateStr) => new Date(dateStr).toLocaleDateString('sv-SE');

// Human-readable date label for the divider
const formatDividerDate = (dateStr) => {
  const d = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
  if (getDateKey(d) === getDateKey(today)) return 'วันนี้';
  if (getDateKey(d) === getDateKey(yesterday)) return 'เมื่อวาน';
  return d.toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' });
};

// Timestamp shown under each bubble
const formatMsgTime = (dateStr) => {
  const d = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
  const timeStr = d.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
  if (getDateKey(d) === getDateKey(today)) return timeStr;
  if (getDateKey(d) === getDateKey(yesterday)) return `เมื่อวาน ${timeStr}`;
  return `${d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })} ${timeStr}`;
};

export default function ChatV3() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const basePath = location.pathname.startsWith('/admin') ? '/admin/chatv3' : '/chatv3';
  const listPath = location.pathname.startsWith('/admin') ? '/admin/chat-list' : '/chat-list';

  const [project, setProject] = useState(null);
  const [participants, setParticipants] = useState({ researcher: null, experts: [], admin: null });
  const [activeTab, setActiveTab] = useState('group');
  const [messages, setMessages] = useState([]);
  const [unreadMap, setUnreadMap] = useState({});

  const [loading, setLoading] = useState(true);
  const [showMobileChat, setShowMobileChat] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);

  const fileInputRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    setActiveTab('group');
    setMessages([]);
    setShowMobileChat(false);
  }, [projectId]);

  useEffect(() => {
    if (projectId) {
      fetchProjectAndParticipants();
      messageAPI.markProjectAsRead(projectId).catch(() => {});
    }
  }, [projectId]);

  useEffect(() => {
    if (!project || !projectId) return;
    fetchMessages();
    fetchUnreadCounts();
    const interval = setInterval(() => {
      fetchMessages();
      fetchUnreadCounts();
    }, 5000);
    return () => clearInterval(interval);
  }, [project, activeTab, projectId]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchProjectAndParticipants = async () => {
    try {
      setLoading(true);
      const res = await projectAPI.getById(projectId);
      if (res.success) {
        setProject(res.data);
        const reviewers = [...(res.data.reviewers || [])];
        if (res.data.expert && !reviewers.find((r) => r.user_id === res.data.expert.user_id)) {
          reviewers.push(res.data.expert);
        }
        let adminUser = null;
        try {
          const adminRes = await messageAPI.getAdminContact();
          if (adminRes) adminUser = adminRes;
        } catch (e) {
          console.error('getAdminContact error', e);
        }
        setParticipants({ researcher: res.data.researcher, experts: reviewers, admin: adminUser });
      }
    } catch (err) {
      console.error('fetchProjectAndParticipants error', err);
      toast.error('ไม่สามารถโหลดข้อมูลแชทได้');
    } finally {
      setLoading(false);
    }
  };

  const getTargetUserId = (tab) => {
    if (tab === 'researcher') return participants.researcher?.user_id;
    if (tab === 'admin') return participants.admin?.user_id;
    if (tab.startsWith('expert-')) return parseInt(tab.split('-')[1]);
    return null;
  };

  const fetchUnreadCounts = async () => {
    try {
      const res = await messageAPI.getUnreadCount();
      const map = {};
      (res.perUser || []).forEach((item) => {
        map[item.sender_id] = parseInt(item.count);
      });
      setUnreadMap(map);
    } catch (e) {
      // silently ignore
    }
  };

  const fetchMessages = async () => {
    try {
      let msgs = [];
      if (activeTab === 'group') {
        const res = await messageAPI.getProjectMessages(projectId, 'group');
        msgs = res || [];
        const hasUnread = msgs.some(
          (m) => Number(m.sender_id) !== Number(user.user_id) && !m.is_read
        );
        if (hasUnread) {
          await messageAPI.markProjectAsRead(projectId).catch(() => {});
        }
      } else {
        const targetUserId = getTargetUserId(activeTab);
        if (targetUserId) {
          const res = await messageAPI.getProjectMessages(projectId);
          const uid = Number(user.user_id);
          const tid = Number(targetUserId);
          msgs = (res || []).filter(
            (m) =>
              m.type === 'direct' &&
              ((Number(m.sender_id) === uid && Number(m.receiver_id) === tid) ||
                (Number(m.sender_id) === tid && Number(m.receiver_id) === uid))
          );
          const hasUnread = msgs.some((m) => Number(m.sender_id) === tid && !m.is_read);
          if (hasUnread) {
            await messageAPI.markAsRead(targetUserId);
            setUnreadMap((prev) => ({ ...prev, [targetUserId]: 0 }));
          }
        }
      }
      setMessages(msgs);
    } catch (err) {
      console.error('fetchMessages error', err);
    }
  };

  const handleTabChange = async (tab) => {
    setActiveTab(tab);
    setShowMobileChat(true);
    if (tab !== 'group') {
      const targetUserId = getTargetUserId(tab);
      if (targetUserId && unreadMap[targetUserId] > 0) {
        try {
          await messageAPI.markAsRead(targetUserId);
          setUnreadMap((prev) => ({ ...prev, [targetUserId]: 0 }));
        } catch (e) {
          //
        }
      }
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error('ขนาดไฟล์เกิน 10MB');
      return;
    }
    setSelectedFile(file);
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => setFilePreview(reader.result);
      reader.readAsDataURL(file);
    } else {
      setFilePreview(null);
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    setFilePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() && !selectedFile) return;

    if (activeTab !== 'group') {
      const targetUserId = getTargetUserId(activeTab);
      if (!targetUserId) {
        toast.error('ไม่พบผู้รับข้อความ');
        return;
      }
    }

    try {
      setSending(true);
      const payload = {
        content: newMessage,
        projectId: parseInt(projectId),
        type: activeTab === 'group' ? 'group' : 'direct',
      };
      if (activeTab !== 'group') {
        payload.receiverId = getTargetUserId(activeTab);
      }
      if (selectedFile) {
        payload.file = selectedFile;
        await messageAPI.sendWithFile(payload);
      } else {
        await messageAPI.send(payload);
      }
      setNewMessage('');
      clearFile();
      await fetchMessages();
    } catch (err) {
      console.error('handleSendMessage error', err);
      toast.error('ส่งข้อความไม่สำเร็จ');
    } finally {
      setSending(false);
    }
  };

  const statusMap = {
    approved: { label: 'อนุมัติแล้ว', color: 'success' },
    pending: { label: 'รอพิจารณา', color: 'warning' },
    rejected: { label: 'ถูกปฏิเสธ', color: 'error' },
    in_progress: { label: 'กำลังดำเนินการ', color: 'info' },
    completed: { label: 'เสร็จสิ้น', color: 'default' },
    waiting_for_collection: { label: 'รอรับเล่ม', color: 'warning' },
    collected: { label: 'รับเล่มแล้ว', color: 'success' },
  };

  const activeTabName = (() => {
    if (activeTab === 'group') return null;
    if (activeTab === 'researcher') return participants.researcher?.name;
    if (activeTab === 'admin') return participants.admin?.name;
    const expert = participants.experts.find((e) => `expert-${e.user_id}` === activeTab);
    return expert?.name || null;
  })();

  if (!projectId) {
    return <Navigate to={listPath} replace />;
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', bgcolor: 'grey.50' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          height: '100vh',
          bgcolor: 'grey.50',
        }}
      >
        <Paper
          elevation={0}
          sx={{
            px: 3,
            py: 1.5,
            borderBottom: '1px solid',
            borderColor: 'divider',
            borderRadius: 0,
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            flexShrink: 0,
            background: 'linear-gradient(90deg, #6366f1 0%, #8b5cf6 100%)',
          }}
        >
          <IconButton
            onClick={() => navigate(-1)}
            sx={{
              bgcolor: 'rgba(255,255,255,0.2)',
              color: 'white',
              '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' },
            }}
          >
            <ArrowBackIcon />
          </IconButton>
          <FolderOpenIcon sx={{ color: 'rgba(255,255,255,0.9)' }} />
          <Box sx={{ flex: 1 }}>
            <Typography
              variant="subtitle1"
              fontWeight={700}
              noWrap
              sx={{ color: 'white', maxWidth: { xs: 200, md: 500 } }}
            >
              {project?.project_name}
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>
              โครงการ ID: {projectId}
            </Typography>
          </Box>
          <Chip
            label="กำลังสนทนา"
            size="small"
            sx={{
              bgcolor: 'rgba(255,255,255,0.2)',
              color: 'white',
              border: '1px solid rgba(255,255,255,0.4)',
            }}
          />
        </Paper>

        <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

          {/* Channel Sidebar */}
          <Box
            sx={{
              width: { xs: '100%', md: 280 },
              minWidth: { md: 280 },
              display: { xs: showMobileChat ? 'none' : 'flex', md: 'flex' },
              flexDirection: 'column',
              flexShrink: 0,
              bgcolor: 'white',
              borderRight: '1px solid',
              borderColor: 'divider',
              overflowY: 'auto',
            }}
          >
            {/* Sidebar Header */}
            <Box
              sx={{
                px: 2.5,
                pt: 2.5,
                pb: 2,
                borderBottom: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  color: 'text.disabled',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                }}
              >
                ช่องทางสนทนา
              </Typography>
            </Box>

            {/* Group Channel */}
            <Box sx={{ px: 1.5, pt: 1.5 }}>
              <Typography
                variant="caption"
                sx={{ px: 1, color: 'text.disabled', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', fontSize: '0.65rem' }}
              >
                กลุ่ม
              </Typography>
              <List dense disablePadding sx={{ mt: 0.5 }}>
                <ListItemButton
                  selected={activeTab === 'group'}
                  onClick={() => handleTabChange('group')}
                  sx={{
                    borderRadius: 1.5,
                    mb: 0.5,
                    py: 0.75,
                    bgcolor: activeTab === 'group' ? alpha('#6366f1', 0.08) : 'transparent',
                    '&:hover': { bgcolor: activeTab === 'group' ? alpha('#6366f1', 0.12) : 'grey.50' },
                    '&.Mui-selected': { bgcolor: alpha('#6366f1', 0.08) },
                    '&.Mui-selected:hover': { bgcolor: alpha('#6366f1', 0.12) },
                  }}
                >
                  <ListItemAvatar sx={{ minWidth: 40 }}>
                    <Avatar sx={{ bgcolor: activeTab === 'group' ? '#6366f1' : alpha('#6366f1', 0.12), width: 32, height: 32 }}>
                      <GroupIcon sx={{ fontSize: 16, color: activeTab === 'group' ? 'white' : '#6366f1' }} />
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Typography variant="body2" fontWeight={activeTab === 'group' ? 700 : 500} color="text.primary" sx={{ fontSize: '0.875rem' }}>
                        แชทกลุ่มโครงการ
                      </Typography>
                    }
                    secondary={
                      <Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.7rem' }}>
                        ทุกคนในโครงการ
                      </Typography>
                    }
                  />
                </ListItemButton>
              </List>
            </Box>

            {/* Direct Messages */}
            {(participants.admin || participants.researcher || participants.experts.filter(e => Number(e.user_id) !== Number(user.user_id)).length > 0) && (
              <Box sx={{ px: 1.5, pt: 2 }}>
                <Typography
                  variant="caption"
                  sx={{ px: 1, color: 'text.disabled', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', fontSize: '0.65rem' }}
                >
                  ส่วนตัว
                </Typography>
                <List dense disablePadding sx={{ mt: 0.5 }}>

                  {participants.admin && user.role !== 'Admin' && (() => {
                    const isActive = activeTab === 'admin';
                    const unread = unreadMap[participants.admin.user_id] || 0;
                    return (
                      <ListItemButton
                        selected={isActive}
                        onClick={() => handleTabChange('admin')}
                        sx={{
                          borderRadius: 1.5, mb: 0.5, py: 0.75,
                          bgcolor: isActive ? alpha('#f43f5e', 0.08) : 'transparent',
                          '&:hover': { bgcolor: isActive ? alpha('#f43f5e', 0.12) : 'grey.50' },
                          '&.Mui-selected': { bgcolor: alpha('#f43f5e', 0.08) },
                          '&.Mui-selected:hover': { bgcolor: alpha('#f43f5e', 0.12) },
                        }}
                      >
                        <ListItemAvatar sx={{ minWidth: 40 }}>
                          <Badge badgeContent={unread} color="error" sx={{ '& .MuiBadge-badge': { fontSize: 9, minWidth: 16, height: 16 } }}>
                            <Avatar sx={{ bgcolor: isActive ? '#f43f5e' : '#fecdd3', width: 32, height: 32 }}>
                              <AdminIcon sx={{ fontSize: 16, color: isActive ? 'white' : '#f43f5e' }} />
                            </Avatar>
                          </Badge>
                        </ListItemAvatar>
                        <ListItemText
                          primary={<Typography variant="body2" fontWeight={unread > 0 ? 700 : 500} noWrap color="text.primary" sx={{ fontSize: '0.875rem' }}>{participants.admin.name}</Typography>}
                          secondary={<Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.7rem' }}>ผู้ดูแลระบบ</Typography>}
                        />
                        {unread > 0 && (
                          <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#f43f5e', flexShrink: 0 }} />
                        )}
                      </ListItemButton>
                    );
                  })()}

                  {participants.researcher && Number(user.user_id) !== Number(participants.researcher.user_id) && (() => {
                    const isActive = activeTab === 'researcher';
                    const unread = unreadMap[participants.researcher.user_id] || 0;
                    return (
                      <ListItemButton
                        selected={isActive}
                        onClick={() => handleTabChange('researcher')}
                        sx={{
                          borderRadius: 1.5, mb: 0.5, py: 0.75,
                          bgcolor: isActive ? alpha('#0284c7', 0.08) : 'transparent',
                          '&:hover': { bgcolor: isActive ? alpha('#0284c7', 0.12) : 'grey.50' },
                          '&.Mui-selected': { bgcolor: alpha('#0284c7', 0.08) },
                          '&.Mui-selected:hover': { bgcolor: alpha('#0284c7', 0.12) },
                        }}
                      >
                        <ListItemAvatar sx={{ minWidth: 40 }}>
                          <Badge badgeContent={unread} color="error" sx={{ '& .MuiBadge-badge': { fontSize: 9, minWidth: 16, height: 16 } }}>
                            <Avatar sx={{ bgcolor: isActive ? '#0284c7' : '#bae6fd', width: 32, height: 32 }}>
                              <ScienceIcon sx={{ fontSize: 16, color: isActive ? 'white' : '#0284c7' }} />
                            </Avatar>
                          </Badge>
                        </ListItemAvatar>
                        <ListItemText
                          primary={<Typography variant="body2" fontWeight={unread > 0 ? 700 : 500} noWrap color="text.primary" sx={{ fontSize: '0.875rem' }}>{participants.researcher.name}</Typography>}
                          secondary={<Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.7rem' }}>นักวิจัย</Typography>}
                        />
                        {unread > 0 && (
                          <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#0284c7', flexShrink: 0 }} />
                        )}
                      </ListItemButton>
                    );
                  })()}

                  {participants.experts
                    .filter((e) => Number(e.user_id) !== Number(user.user_id))
                    .map((expert) => {
                      const isActive = activeTab === `expert-${expert.user_id}`;
                      const unread = unreadMap[expert.user_id] || 0;
                      return (
                        <ListItemButton
                          key={expert.user_id}
                          selected={isActive}
                          onClick={() => handleTabChange(`expert-${expert.user_id}`)}
                          sx={{
                            borderRadius: 1.5, mb: 0.5, py: 0.75,
                            bgcolor: isActive ? alpha('#8b5cf6', 0.08) : 'transparent',
                            '&:hover': { bgcolor: isActive ? alpha('#8b5cf6', 0.12) : 'grey.50' },
                            '&.Mui-selected': { bgcolor: alpha('#8b5cf6', 0.08) },
                            '&.Mui-selected:hover': { bgcolor: alpha('#8b5cf6', 0.12) },
                          }}
                        >
                          <ListItemAvatar sx={{ minWidth: 40 }}>
                            <Badge badgeContent={unread} color="error" sx={{ '& .MuiBadge-badge': { fontSize: 9, minWidth: 16, height: 16 } }}>
                              <Avatar sx={{ bgcolor: isActive ? '#8b5cf6' : '#e9d5ff', width: 32, height: 32 }}>
                                <SchoolIcon sx={{ fontSize: 16, color: isActive ? 'white' : '#8b5cf6' }} />
                              </Avatar>
                            </Badge>
                          </ListItemAvatar>
                          <ListItemText
                            primary={<Typography variant="body2" fontWeight={unread > 0 ? 700 : 500} noWrap color="text.primary" sx={{ fontSize: '0.875rem' }}>{expert.name}</Typography>}
                            secondary={<Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.7rem' }}>ผู้ทรงคุณวุฒิ</Typography>}
                          />
                          {unread > 0 && (
                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#8b5cf6', flexShrink: 0 }} />
                          )}
                        </ListItemButton>
                      );
                    })}

                </List>
              </Box>
            )}
          </Box>

          <Box sx={{ flex: 1, display: { xs: showMobileChat ? 'flex' : 'none', md: 'flex' }, flexDirection: 'column', bgcolor: '#f8fafc' }}>
            <Paper
              elevation={0}
              sx={{
                px: 3, py: 1.5,
                borderBottom: '1px solid', borderColor: 'divider',
                bgcolor: 'white',
                display: 'flex', alignItems: 'center', gap: 1.5,
              }}
            >
              {/* Back to sidebar button - mobile only */}
              <IconButton
                onClick={() => setShowMobileChat(false)}
                size="small"
                sx={{ display: { xs: 'inline-flex', md: 'none' }, mr: 0.5 }}
              >
                <ArrowBackIcon fontSize="small" />
              </IconButton>

              {activeTab === 'group' ? (
                <>
                  <Avatar sx={{ bgcolor: alpha('#6366f1', 0.12), width: 34, height: 34 }}>
                    <GroupIcon sx={{ color: '#6366f1', fontSize: 18 }} />
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle2" fontWeight={700}>แชทกลุ่มโครงการ</Typography>
                    <Typography variant="caption" color="text.disabled">{project?.project_name}</Typography>
                  </Box>
                </>
              ) : (
                <>
                  <Avatar sx={{ bgcolor: avatarColor(activeTabName || ''), width: 34, height: 34, fontSize: 14, fontWeight: 700 }}>
                    {activeTabName?.charAt(0) || <PersonIcon fontSize="small" />}
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle2" fontWeight={700}>{activeTabName}</Typography>
                    <Typography variant="caption" color="text.disabled">สนทนาส่วนตัว</Typography>
                  </Box>
                </>
              )}
            </Paper>

            <Box sx={{ flex: 1, overflowY: 'auto', px: 3, py: 2 }}>
              {messages.length === 0 && (
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <ChatIcon sx={{ fontSize: 52, color: 'action.disabled', mb: 1 }} />
                  <Typography variant="body2" color="text.disabled">
                    ยังไม่มีข้อความในห้องสนทนา
                  </Typography>
                </Box>
              )}
              {messages.map((msg, idx) => {
                const isMe = Number(msg.sender_id) === Number(user.user_id);
                const senderName = msg.sender?.name || (isMe ? user.name : '?');
                const fileUrl = msg.file_url ? getFileUrl(msg.file_url) : null;
                const showDivider = idx === 0 || getDateKey(msg.created_at) !== getDateKey(messages[idx - 1].created_at);

                return (
                  <React.Fragment key={msg.message_id || msg.id}>
                    {showDivider && (
                      <Box sx={{ display: 'flex', alignItems: 'center', my: 1.5, gap: 1 }}>
                        <Box sx={{ flex: 1, height: '1px', bgcolor: 'divider' }} />
                        <Typography variant="caption" color="text.disabled" sx={{ px: 1, whiteSpace: 'nowrap' }}>
                          {formatDividerDate(msg.created_at)}
                        </Typography>
                        <Box sx={{ flex: 1, height: '1px', bgcolor: 'divider' }} />
                      </Box>
                    )}
                  <Box
                    sx={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', mb: 1.5 }}
                  >
                    <Box sx={{ display: 'flex', maxWidth: '70%', gap: 1, flexDirection: isMe ? 'row-reverse' : 'row' }}>
                      <Avatar
                        sx={{
                          width: 32, height: 32, mt: 0.5, fontSize: 14, fontWeight: 700, flexShrink: 0,
                          bgcolor: isMe ? '#6366f1' : avatarColor(senderName),
                        }}
                      >
                        {senderName.charAt(0)}
                      </Avatar>
                      <Box>
                        {!isMe && activeTab === 'group' && (
                          <Typography variant="caption" color="text.secondary" sx={{ ml: 0.5, mb: 0.3, display: 'block' }}>
                            {senderName}
                          </Typography>
                        )}
                        <Paper
                          elevation={0}
                          sx={{
                            px: 2, py: 1, borderRadius: 3,
                            borderTopRightRadius: isMe ? 4 : 16,
                            borderTopLeftRadius: isMe ? 16 : 4,
                            background: isMe ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'white',
                            color: isMe ? 'white' : 'text.primary',
                            border: isMe ? 'none' : '1px solid',
                            borderColor: 'divider',
                          }}
                        >
                          {msg.content && (
                            <Typography variant="body2" sx={{ lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                              {msg.content}
                            </Typography>
                          )}
                          {fileUrl && (
                            isImage(msg.file_type) ? (
                              <Box
                                sx={{ mt: msg.content ? 1 : 0, cursor: 'pointer', maxWidth: 260, borderRadius: 2, overflow: 'hidden' }}
                                onClick={() => setPreviewImage(fileUrl)}
                              >
                                <Box component="img" src={fileUrl} alt={msg.file_name} sx={{ maxWidth: '100%', maxHeight: 200, display: 'block', objectFit: 'cover' }} />
                              </Box>
                            ) : (
                              <Paper
                                component="a" href={fileUrl} target="_blank" rel="noopener noreferrer"
                                elevation={0}
                                sx={{
                                  mt: msg.content ? 1 : 0, p: 1.5, borderRadius: 2,
                                  bgcolor: isMe ? 'rgba(255,255,255,0.15)' : 'grey.100',
                                  display: 'flex', alignItems: 'center', gap: 1.5, maxWidth: 260,
                                  textDecoration: 'none', '&:hover': { opacity: 0.85 },
                                }}
                              >
                                {isPdf(msg.file_type)
                                  ? <PdfIcon sx={{ color: isMe ? 'rgba(255,255,255,0.8)' : 'error.main', fontSize: 30 }} />
                                  : <FileIcon sx={{ color: isMe ? 'rgba(255,255,255,0.8)' : 'primary.main', fontSize: 30 }} />}
                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                  <Typography variant="caption" fontWeight={600} noWrap sx={{ color: isMe ? 'white' : 'text.primary', display: 'block' }}>
                                    {msg.file_name}
                                  </Typography>
                                  <Typography variant="caption" sx={{ color: isMe ? 'rgba(255,255,255,0.55)' : 'text.disabled' }}>
                                    คลิกเพื่อเปิดไฟล์
                                  </Typography>
                                </Box>
                                <DownloadIcon sx={{ color: isMe ? 'rgba(255,255,255,0.5)' : 'action.disabled', fontSize: 16, flexShrink: 0 }} />
                              </Paper>
                            )
                          )}
                        </Paper>
                        <Typography
                          variant="caption" color="text.disabled"
                          sx={{ mt: 0.3, display: 'block', textAlign: isMe ? 'right' : 'left', px: 0.5 }}
                        >
                          {formatMsgTime(msg.created_at)}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                  </React.Fragment>
                );
              })}
              <div ref={scrollRef} />
            </Box>

            {selectedFile && (
              <Paper
                elevation={0}
                sx={{
                  mx: 3, mb: 0, px: 2, py: 1.5,
                  borderRadius: '12px 12px 0 0',
                  border: '1px solid', borderColor: 'divider', borderBottom: 'none',
                  bgcolor: 'grey.50', display: 'flex', alignItems: 'center', gap: 1.5,
                }}
              >
                {filePreview ? (
                  <Box component="img" src={filePreview} sx={{ width: 48, height: 48, borderRadius: 1, objectFit: 'cover' }} />
                ) : (
                  <Avatar sx={{ bgcolor: alpha('#6366f1', 0.1), width: 48, height: 48 }}>
                    <FileIcon sx={{ color: '#6366f1' }} />
                  </Avatar>
                )}
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" fontWeight={600} noWrap>{selectedFile.name}</Typography>
                  <Typography variant="caption" color="text.disabled">{(selectedFile.size / 1024).toFixed(1)} KB</Typography>
                </Box>
                <IconButton size="small" onClick={clearFile}><CloseIcon fontSize="small" /></IconButton>
              </Paper>
            )}

            <Paper
              elevation={0}
              sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'white' }}
            >
              <Box
                component="form"
                onSubmit={handleSendMessage}
                sx={{ display: 'flex', gap: 1, alignItems: 'flex-end', maxWidth: 900, mx: 'auto' }}
              >
                <input
                  type="file" ref={fileInputRef} hidden
                  accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.rar"
                  onChange={handleFileSelect}
                />
                <Tooltip title="แนบไฟล์ (สูงสุด 10MB)">
                  <IconButton onClick={() => fileInputRef.current?.click()} sx={{ bgcolor: 'grey.100', '&:hover': { bgcolor: 'grey.200' } }}>
                    <AttachFileIcon />
                  </IconButton>
                </Tooltip>
                <TextField
                  fullWidth size="small"
                  placeholder="พิมพ์ข้อความ..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  multiline maxRows={4}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3, bgcolor: 'grey.50' } }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage(e);
                    }
                  }}
                />
                <Tooltip title="ส่งข้อความ">
                  <span>
                    <IconButton
                      type="submit"
                      disabled={(!newMessage.trim() && !selectedFile) || sending}
                      sx={{
                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                        color: 'white',
                        '&:hover': { background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' },
                        '&.Mui-disabled': { background: 'none', bgcolor: 'grey.300', color: 'grey.500' },
                      }}
                    >
                      {sending ? <CircularProgress size={20} color="inherit" /> : <SendIcon />}
                    </IconButton>
                  </span>
                </Tooltip>
              </Box>
            </Paper>
          </Box>
        </Box>
      </Box>

      <Dialog open={!!previewImage} onClose={() => setPreviewImage(null)} maxWidth="md">
        <DialogContent sx={{ p: 1 }}>
          {previewImage && (
            <Box component="img" src={previewImage} sx={{ maxWidth: '100%', maxHeight: '80vh', display: 'block' }} />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

