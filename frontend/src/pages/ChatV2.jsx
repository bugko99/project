import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { projectAPI, messageAPI } from '../lib/api';
import Layout from '../components/Layout';
import { toast } from 'sonner';
import {
  Box,
  Typography,
  Paper,
  Avatar,
  IconButton,
  Button,
  TextField,
  Stack,
  Chip,
  InputAdornment,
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
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Send as SendIcon,
  Group as GroupIcon,
  Person as PersonIcon,
  AdminPanelSettings as AdminIcon,
  Science as ScienceIcon,
  School as SchoolIcon,
  Search as SearchIcon,
  Chat as ChatIcon,
  AttachFile as AttachFileIcon,
  InsertDriveFile as FileIcon,
  Close as CloseIcon,
  Download as DownloadIcon,
  ChevronRight as ChevronRightIcon,
  FolderOpen as FolderOpenIcon,
  PictureAsPdf as PdfIcon,
} from '@mui/icons-material';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const getFileFullUrl = (url) => url?.startsWith('/') ? `${API_URL.replace('/api', '')}${url}` : url;
const isImageFile = (fileType) => fileType && fileType.startsWith('image/');
const isPdfFile = (fileType) => fileType && fileType === 'application/pdf';

export default function ChatV2() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [projects, setProjects] = useState([]);
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('group');
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [sending, setSending] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const scrollRef = useRef(null);
  const fileInputRef = useRef(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [latestMessageMap, setLatestMessageMap] = useState({});
  const [projectUnreadMap, setProjectUnreadMap] = useState({});

  const [unreadMap, setUnreadMap] = useState({});
  const [participants, setParticipants] = useState({
    researcher: null,
    experts: [],
    admin: null,
  });

  useEffect(() => {
    if (projectId) {
      fetchProjectAndParticipants();
      // Mark all messages in this project as read when entering
      messageAPI.markProjectAsRead(projectId).catch(() => {});
    } else {
      fetchProjects();
    }
  }, [projectId]);

  useEffect(() => {
    if (project && projectId) {
      fetchMessages();
      fetchUnreadCounts();
      const interval = setInterval(() => { fetchMessages(); fetchUnreadCounts(); }, 5000);
      return () => clearInterval(interval);
    }
  }, [project, activeTab, projectId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const [res, latestMap, unreadMap] = await Promise.all([
        projectAPI.getAll(),
        messageAPI.getProjectsLatestMessage().catch(() => ({})),
        messageAPI.getProjectUnreadCounts().catch(() => ({})),
      ]);
      if (res.success) setProjects(res.data);
      setLatestMessageMap(latestMap || {});
      setProjectUnreadMap(unreadMap || {});
    } catch (error) {
      console.error('Error fetching projects:', error);
      toast.error('ไม่สามารถโหลดรายชื่อโครงการได้');
    } finally {
      setLoading(false);
    }
  };

  const fetchProjectAndParticipants = async () => {
    try {
      setLoading(true);
      const res = await projectAPI.getById(projectId);
      if (res.success) {
        setProject(res.data);
        const reviewers = res.data.reviewers || [];
        if (res.data.expert && !reviewers.find(r => r.user_id === res.data.expert.user_id)) {
          reviewers.push(res.data.expert);
        }
        let adminUser = null;
        try {
          const adminRes = await messageAPI.getAdminContact();
          if (adminRes) adminUser = adminRes;
        } catch (e) {
          console.error('Failed to fetch admin', e);
        }
        setParticipants({ researcher: res.data.researcher, experts: reviewers, admin: adminUser });
      }
    } catch (error) {
      console.error('Error fetching project:', error);
      toast.error('ไม่สามารถโหลดข้อมูลโครงการได้');
    } finally {
      setLoading(false);
    }
  };

  // Helper to resolve target user ID from a tab name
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
      (res.perUser || []).forEach(item => {
        map[item.sender_id] = parseInt(item.count);
      });
      setUnreadMap(map);
    } catch (error) {
      console.error('Error fetching unread counts:', error);
    }
  };

  const handleTabChange = async (tab) => {
    setActiveTab(tab);
    // Mark DM messages as read when switching to a DM tab
    if (tab !== 'group') {
      const targetUserId = getTargetUserId(tab);
      if (targetUserId && unreadMap[targetUserId] > 0) {
        try {
          await messageAPI.markAsRead(targetUserId);
          setUnreadMap(prev => ({ ...prev, [targetUserId]: 0 }));
        } catch (e) {
          console.error('Error marking as read:', e);
        }
      }
    }
  };

  const fetchMessages = async () => {
    try {
      let msgs = [];
      if (activeTab === 'group') {
        const res = await messageAPI.getProjectMessages(projectId, 'group');
        msgs = res || [];
        // Mark group messages as read while viewing
        const hasUnread = msgs.some(m => Number(m.sender_id) !== Number(user.user_id) && !m.is_read);
        if (hasUnread) {
          await messageAPI.markProjectAsRead(projectId).catch(() => {});
        }
      } else {
        const targetUserId = getTargetUserId(activeTab);
        if (targetUserId) {
          const res = await messageAPI.getProjectMessages(projectId);
          const uid = Number(user.user_id);
          const tid = Number(targetUserId);
          msgs = res.filter(m =>
            m.type === 'direct' &&
            ((Number(m.sender_id) === uid && Number(m.receiver_id) === tid) ||
              (Number(m.sender_id) === tid && Number(m.receiver_id) === uid))
          );
          // Mark as read if we're viewing this DM
          const hasUnread = msgs.some(m => Number(m.sender_id) === tid && !m.is_read);
          if (hasUnread) {
            await messageAPI.markAsRead(targetUserId);
            setUnreadMap(prev => ({ ...prev, [targetUserId]: 0 }));
          }
        }
      }
      setMessages(msgs);
    } catch (error) {
      console.error('Error fetching messages', error);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error('ไฟล์มีขนาดเกิน 10MB');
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

    // For DM, ensure we have a valid receiver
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
    } catch (error) {
      console.error('Send message error:', error?.response?.data || error);
      toast.error('ส่งข้อความไม่สำเร็จ');
    } finally {
      setSending(false);
    }
  };

  const renderFileAttachment = (msg) => {
    if (!msg.file_url) return null;
    const fullUrl = getFileFullUrl(msg.file_url);
    const isMe = msg.sender_id === user.user_id;

    if (isImageFile(msg.file_type)) {
      return (
        <Box sx={{ mt: msg.content ? 1 : 0, cursor: 'pointer', maxWidth: 280 }} onClick={() => setPreviewImage(fullUrl)}>
          <Box component="img" src={fullUrl} alt={msg.file_name} sx={{ maxWidth: '100%', maxHeight: 200, borderRadius: 2, objectFit: 'cover', display: 'block' }} />
        </Box>
      );
    }
    return (
      <Paper
        elevation={0}
        sx={{
          mt: msg.content ? 1 : 0, p: 1.5, borderRadius: 2,
          bgcolor: isMe ? 'rgba(255,255,255,0.15)' : 'grey.100',
          display: 'flex', alignItems: 'center', gap: 1.5, maxWidth: 280, cursor: 'pointer',
        }}
        component="a" href={fullUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}
      >
        {isPdfFile(msg.file_type) ? (
          <PdfIcon sx={{ color: isMe ? 'rgba(255,255,255,0.8)' : 'error.main', fontSize: 32 }} />
        ) : (
          <FileIcon sx={{ color: isMe ? 'rgba(255,255,255,0.8)' : 'primary.main', fontSize: 32 }} />
        )}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="caption" fontWeight={600} noWrap sx={{ color: isMe ? 'white' : 'text.primary', display: 'block' }}>{msg.file_name}</Typography>
          <Typography variant="caption" sx={{ color: isMe ? 'rgba(255,255,255,0.6)' : 'text.disabled' }}>คลิกเพื่อเปิดไฟล์</Typography>
        </Box>
        <DownloadIcon sx={{ color: isMe ? 'rgba(255,255,255,0.6)' : 'action.disabled', fontSize: 18 }} />
      </Paper>
    );
  };

  // ==================== PROJECT LIST VIEW ====================
  if (!projectId) {
    const filteredProjects = projects
      .filter(p =>
        p.project_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.project_code && p.project_code.toLowerCase().includes(searchTerm.toLowerCase()))
      )
      .sort((a, b) => {
        const timeA = latestMessageMap[a.project_id]?.timestamp ? new Date(latestMessageMap[a.project_id].timestamp).getTime() : 0;
        const timeB = latestMessageMap[b.project_id]?.timestamp ? new Date(latestMessageMap[b.project_id].timestamp).getTime() : 0;
        return timeB - timeA; // newest first
      });
    const statusMap = {
      approved: { label: 'อนุมัติแล้ว', color: 'success' },
      pending: { label: 'รอพิจารณา', color: 'warning' },
      rejected: { label: 'ถูกปฏิเสธ', color: 'error' },
      in_progress: { label: 'กำลังดำเนินการ', color: 'info' },
      completed: { label: 'เสร็จสิ้น', color: 'default' },
    };

    return (
      <Layout>
        <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
          <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={2}>
              <Stack direction="row" alignItems="center" spacing={2}>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: 48, height: 48 }}>
                  <ChatIcon sx={{ fontSize: 28 }} />
                </Avatar>
                <Box>
                  <Typography variant="h5" fontWeight={700}>แชทโครงการ</Typography>
                  <Typography variant="body2" sx={{ opacity: 0.85 }}>เลือกโครงการเพื่อเริ่มสนทนา</Typography>
                </Box>
              </Stack>
              <TextField
                size="small" placeholder="ค้นหาโครงการ..." value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                sx={{
                  width: { xs: '100%', sm: 280 },
                  '& .MuiOutlinedInput-root': { bgcolor: 'rgba(255,255,255,0.15)', borderRadius: 2, color: 'white', '& fieldset': { borderColor: 'rgba(255,255,255,0.3)' }, '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.5)' }, '&.Mui-focused fieldset': { borderColor: 'white' } },
                  '& input::placeholder': { color: 'rgba(255,255,255,0.6)' },
                }}
                InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: 'rgba(255,255,255,0.7)' }} /></InputAdornment> }}
              />
            </Stack>
          </Paper>

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>
          ) : filteredProjects.length === 0 ? (
            <Paper elevation={0} sx={{ py: 8, textAlign: 'center', borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
              <ChatIcon sx={{ fontSize: 64, color: 'action.disabled', mb: 2 }} />
              <Typography variant="h6" color="text.secondary">ไม่พบโครงการ</Typography>
              <Typography variant="body2" color="text.disabled">ไม่มีโครงการที่เกี่ยวข้องกับคุณในขณะนี้</Typography>
            </Paper>
          ) : (
            <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
              {filteredProjects.map((proj, idx) => {
                const st = statusMap[proj.status] || { label: proj.status, color: 'default' };
                const unreadCount = projectUnreadMap[proj.project_id] || 0;
                const hasUnread = unreadCount > 0;
                const latestMsg = latestMessageMap[proj.project_id];
                const latestTime = latestMsg?.timestamp;
                const timeLabel = latestTime
                  ? new Date(latestTime).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' }) + ' ' + new Date(latestTime).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })
                  : null;

                return (
                  <React.Fragment key={proj.project_id}>
                    {idx > 0 && <Divider />}
                    <Box
                      onClick={() => navigate(`/chat/${proj.project_id}`)}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        px: 2.5,
                        py: 2,
                        cursor: 'pointer',
                        bgcolor: hasUnread ? 'primary.50' : 'white',
                        transition: 'background-color 0.15s ease',
                        '&:hover': { bgcolor: hasUnread ? 'primary.100' : 'grey.50' },
                        '&:active': { bgcolor: 'grey.100' },
                      }}
                    >
                      {/* Avatar with unread badge */}
                      <Badge
                        badgeContent={unreadCount}
                        color="error"
                        invisible={!hasUnread}
                        sx={{ '& .MuiBadge-badge': { fontSize: 11, fontWeight: 700, minWidth: 20, height: 20 } }}
                      >
                        <Avatar sx={{ bgcolor: hasUnread ? 'primary.main' : 'primary.light', width: 48, height: 48, flexShrink: 0 }}>
                          <ChatIcon sx={{ fontSize: 24, color: hasUnread ? 'white' : 'primary.main' }} />
                        </Avatar>
                      </Badge>

                      {/* Name + preview */}
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                          variant="body2"
                          noWrap
                          sx={{ fontWeight: hasUnread ? 700 : 600, color: 'text.primary', lineHeight: 1.4 }}
                        >
                          {proj.project_name}
                        </Typography>
                        <Typography
                          variant="caption"
                          noWrap
                          sx={{ color: hasUnread ? 'text.secondary' : 'text.disabled', display: 'block', mt: 0.25, lineHeight: 1.3 }}
                        >
                          {proj.researcher?.name || proj.project_code || 'ยังไม่มีข้อความ'}
                        </Typography>
                      </Box>

                      {/* Right side: status + time */}
                      <Stack alignItems="flex-end" spacing={0.5} sx={{ flexShrink: 0 }}>
                        <Chip label={st.label} color={st.color} size="small" variant="outlined" sx={{ height: 22, '& .MuiChip-label': { px: 1, fontSize: '0.7rem' } }} />
                        {timeLabel && (
                          <Typography variant="caption" sx={{ color: hasUnread ? 'primary.main' : 'text.disabled', fontWeight: hasUnread ? 600 : 400, fontSize: '0.7rem', whiteSpace: 'nowrap' }}>
                            {timeLabel}
                          </Typography>
                        )}
                      </Stack>

                      {/* Arrow */}
                      <ChevronRightIcon sx={{ color: 'action.disabled', fontSize: 20, flexShrink: 0 }} />
                    </Box>
                  </React.Fragment>
                );
              })}
            </Paper>
          )}
        </Box>
      </Layout>
    );
  }

  if (loading) {
    return <Layout noPadding><Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}><CircularProgress /></Box></Layout>;
  }

  // ==================== CHAT VIEW ====================
  return (
    <Layout noPadding>
      <Box sx={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 64px)', bgcolor: 'grey.50' }}>
        {/* Header */}
        <Paper elevation={0} sx={{ px: 3, py: 1.5, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 2, flexShrink: 0, bgcolor: 'white' }}>
          <IconButton onClick={() => navigate('/chat')} sx={{ bgcolor: 'grey.100' }}><ArrowBackIcon /></IconButton>
          <FolderOpenIcon color="primary" />
          <Box sx={{ flex: 1 }}>
            <Typography variant="subtitle1" fontWeight={700} noWrap sx={{ maxWidth: { xs: 200, md: 500 } }}>{project?.project_name}</Typography>
            <Typography variant="caption" color="text.secondary">โครงการ ID: {projectId}</Typography>
          </Box>
          <Chip label="กำลังใช้งาน" color="success" size="small" variant="outlined" />
        </Paper>

        <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          {/* Sidebar */}
          <Paper elevation={0} sx={{ width: 280, borderRight: '1px solid', borderColor: 'divider', display: 'flex', flexDirection: 'column', flexShrink: 0, overflowY: 'auto', bgcolor: 'white' }}>
            <Typography variant="overline" sx={{ px: 2, pt: 2, pb: 0.5, color: 'text.disabled', fontWeight: 700 }}>ช่องทางสนทนา</Typography>
            <List dense disablePadding>
              <ListItemButton selected={activeTab === 'group'} onClick={() => handleTabChange('group')} sx={{ mx: 1, borderRadius: 2, mb: 0.5, '&.Mui-selected': { bgcolor: 'primary.50', '&:hover': { bgcolor: 'primary.100' } } }}>
                <ListItemAvatar><Avatar sx={{ bgcolor: 'primary.light', width: 40, height: 40 }}><GroupIcon sx={{ color: 'primary.main' }} /></Avatar></ListItemAvatar>
                <ListItemText primary={<Typography variant="body2" fontWeight={600}>แชทกลุ่มโครงการ</Typography>} secondary={<Typography variant="caption" color="text.disabled">ทุกคนในโครงการ</Typography>} />
              </ListItemButton>
            </List>

            <Typography variant="overline" sx={{ px: 2, pt: 2, pb: 0.5, color: 'text.disabled', fontWeight: 700 }}>สนทนาส่วนตัว</Typography>
            <List dense disablePadding>
              {participants.admin && user.role !== 'Admin' && (
                <ListItemButton selected={activeTab === 'admin'} onClick={() => handleTabChange('admin')} sx={{ mx: 1, borderRadius: 2, mb: 0.5, '&.Mui-selected': { bgcolor: 'error.50', '&:hover': { bgcolor: 'error.100' } } }}>
                  <ListItemAvatar>
                    <Badge badgeContent={unreadMap[participants.admin.user_id] || 0} color="error" sx={{ '& .MuiBadge-badge': { fontSize: 10, minWidth: 18, height: 18 } }}>
                      <Avatar sx={{ bgcolor: '#fecdd3', width: 40, height: 40 }}><AdminIcon sx={{ color: '#f43f5e' }} /></Avatar>
                    </Badge>
                  </ListItemAvatar>
                  <ListItemText primary={<Typography variant="body2" fontWeight={unreadMap[participants.admin.user_id] > 0 ? 800 : 600} noWrap>{participants.admin.name}</Typography>} secondary={<Typography variant="caption" color="text.disabled">ผู้ดูแลระบบ</Typography>} />
                </ListItemButton>
              )}
              {participants.researcher && user.user_id !== participants.researcher.user_id && (
                <ListItemButton selected={activeTab === 'researcher'} onClick={() => handleTabChange('researcher')} sx={{ mx: 1, borderRadius: 2, mb: 0.5, '&.Mui-selected': { bgcolor: 'info.50', '&:hover': { bgcolor: 'info.100' } } }}>
                  <ListItemAvatar>
                    <Badge badgeContent={unreadMap[participants.researcher.user_id] || 0} color="error" sx={{ '& .MuiBadge-badge': { fontSize: 10, minWidth: 18, height: 18 } }}>
                      <Avatar sx={{ bgcolor: '#bae6fd', width: 40, height: 40 }}><ScienceIcon sx={{ color: '#0284c7' }} /></Avatar>
                    </Badge>
                  </ListItemAvatar>
                  <ListItemText primary={<Typography variant="body2" fontWeight={unreadMap[participants.researcher.user_id] > 0 ? 800 : 600} noWrap>{participants.researcher.name}</Typography>} secondary={<Typography variant="caption" color="text.disabled">นักวิจัย</Typography>} />
                </ListItemButton>
              )}
              {participants.experts.filter(e => e.user_id !== user.user_id).map(expert => (
                <ListItemButton key={expert.user_id} selected={activeTab === `expert-${expert.user_id}`} onClick={() => handleTabChange(`expert-${expert.user_id}`)} sx={{ mx: 1, borderRadius: 2, mb: 0.5, '&.Mui-selected': { bgcolor: '#f3e8ff', '&:hover': { bgcolor: '#ede9fe' } } }}>
                  <ListItemAvatar>
                    <Badge badgeContent={unreadMap[expert.user_id] || 0} color="error" sx={{ '& .MuiBadge-badge': { fontSize: 10, minWidth: 18, height: 18 } }}>
                      <Avatar sx={{ bgcolor: '#e9d5ff', width: 40, height: 40 }}><SchoolIcon sx={{ color: '#8b5cf6' }} /></Avatar>
                    </Badge>
                  </ListItemAvatar>
                  <ListItemText primary={<Typography variant="body2" fontWeight={unreadMap[expert.user_id] > 0 ? 800 : 600} noWrap>{expert.name}</Typography>} secondary={<Typography variant="caption" color="text.disabled">ผู้ทรงคุณวุฒิ</Typography>} />
                </ListItemButton>
              ))}
            </List>
          </Paper>

          {/* Chat Area */}
          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', bgcolor: '#f8fafc' }}>
            {/* Chat Sub-Header */}
            <Paper elevation={0} sx={{ px: 3, py: 1.5, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'white', display: 'flex', alignItems: 'center', gap: 1.5 }}>
              {activeTab === 'group' ? (
                <><GroupIcon color="primary" /><Typography variant="subtitle2" fontWeight={700}>แชทกลุ่ม - {project?.project_name}</Typography></>
              ) : (
                <><PersonIcon color="action" /><Typography variant="subtitle2" fontWeight={700}>สนทนากับ {activeTab === 'researcher' ? participants.researcher?.name : activeTab === 'admin' ? participants.admin?.name : participants.experts.find(e => `expert-${e.user_id}` === activeTab)?.name}</Typography></>
              )}
            </Paper>

            {/* Messages */}
            <Box sx={{ flex: 1, overflowY: 'auto', px: 3, py: 2 }}>
              {messages.length === 0 && (
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <ChatIcon sx={{ fontSize: 48, color: 'action.disabled', mb: 1 }} />
                  <Typography variant="body2" color="text.disabled">ยังไม่มีข้อความในห้องสนทนานี้</Typography>
                </Box>
              )}
              {messages.map((msg) => {
                const isMe = msg.sender_id === user.user_id;
                const senderName = msg.sender?.name || (isMe ? user.name : '?');
                return (
                  <Box key={msg.message_id || msg.id} sx={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', mb: 1.5 }}>
                    <Box sx={{ display: 'flex', maxWidth: '70%', gap: 1, flexDirection: isMe ? 'row-reverse' : 'row' }}>
                      <Avatar sx={{ width: 32, height: 32, mt: 0.5, fontSize: 14, fontWeight: 700, bgcolor: isMe ? 'primary.main' : 'grey.400' }}>
                        {senderName.charAt(0)}
                      </Avatar>
                      <Box>
                        {!isMe && activeTab === 'group' && (
                          <Typography variant="caption" color="text.secondary" sx={{ ml: 0.5, mb: 0.3, display: 'block' }}>{senderName}</Typography>
                        )}
                        <Paper elevation={0} sx={{ px: 2, py: 1, borderRadius: 3, borderTopRightRadius: isMe ? 4 : 16, borderTopLeftRadius: isMe ? 16 : 4, bgcolor: isMe ? 'primary.main' : 'white', color: isMe ? 'white' : 'text.primary', border: isMe ? 'none' : '1px solid', borderColor: 'divider' }}>
                          {msg.content && <Typography variant="body2" sx={{ lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{msg.content}</Typography>}
                          {renderFileAttachment(msg)}
                        </Paper>
                        <Typography variant="caption" color="text.disabled" sx={{ mt: 0.3, display: 'block', textAlign: isMe ? 'right' : 'left', px: 0.5 }}>
                          {new Date(msg.created_at).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                );
              })}
              <div ref={scrollRef} />
            </Box>

            {/* File Preview Bar */}
            {selectedFile && (
              <Paper elevation={0} sx={{ mx: 3, mb: 0, px: 2, py: 1.5, borderRadius: '12px 12px 0 0', border: '1px solid', borderColor: 'divider', borderBottom: 'none', bgcolor: 'grey.50', display: 'flex', alignItems: 'center', gap: 1.5 }}>
                {filePreview ? (
                  <Box component="img" src={filePreview} sx={{ width: 48, height: 48, borderRadius: 1, objectFit: 'cover' }} />
                ) : (
                  <Avatar sx={{ bgcolor: 'primary.light', width: 48, height: 48 }}><FileIcon sx={{ color: 'primary.main' }} /></Avatar>
                )}
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" fontWeight={600} noWrap>{selectedFile.name}</Typography>
                  <Typography variant="caption" color="text.disabled">{(selectedFile.size / 1024).toFixed(1)} KB</Typography>
                </Box>
                <IconButton size="small" onClick={clearFile}><CloseIcon fontSize="small" /></IconButton>
              </Paper>
            )}

            {/* Input Area */}
            <Paper elevation={0} sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'white' }}>
              <Box component="form" onSubmit={handleSendMessage} sx={{ display: 'flex', gap: 1, alignItems: 'flex-end', maxWidth: 900, mx: 'auto' }}>
                <input type="file" ref={fileInputRef} hidden accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.rar" onChange={handleFileSelect} />
                <Tooltip title="แนบไฟล์ (สูงสุด 10MB)">
                  <IconButton onClick={() => fileInputRef.current?.click()} sx={{ bgcolor: 'grey.100', '&:hover': { bgcolor: 'grey.200' } }}>
                    <AttachFileIcon />
                  </IconButton>
                </Tooltip>
                <TextField
                  fullWidth size="small" placeholder="พิมพ์ข้อความ..." value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)} multiline maxRows={4}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3, bgcolor: 'grey.50' } }}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(e); } }}
                />
                <Tooltip title="ส่งข้อความ">
                  <span>
                    <IconButton type="submit" disabled={(!newMessage.trim() && !selectedFile) || sending} sx={{ bgcolor: 'primary.main', color: 'white', '&:hover': { bgcolor: 'primary.dark' }, '&.Mui-disabled': { bgcolor: 'grey.300', color: 'grey.500' } }}>
                      {sending ? <CircularProgress size={20} color="inherit" /> : <SendIcon />}
                    </IconButton>
                  </span>
                </Tooltip>
              </Box>
            </Paper>
          </Box>
        </Box>
      </Box>

      {/* Image Preview Dialog */}
      <Dialog open={!!previewImage} onClose={() => setPreviewImage(null)} maxWidth="md">
        <DialogContent sx={{ p: 1 }}>
          {previewImage && <Box component="img" src={previewImage} sx={{ maxWidth: '100%', maxHeight: '80vh', display: 'block' }} />}
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
