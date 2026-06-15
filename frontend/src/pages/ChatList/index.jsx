import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { projectAPI, messageAPI } from '../../lib/api';
import Layout from '../../components/Layout';
import { toast } from 'sonner';
import {
  Box,
  Typography,
  Paper,
  Avatar,
  TextField,
  Stack,
  Chip,
  InputAdornment,
  CircularProgress,
  Badge,
  Divider,
  alpha,
} from '@mui/material';
import {
  Chat as ChatIcon,
  Search as SearchIcon,
  ChevronRight as ChevronRightIcon,
} from '@mui/icons-material';

const statusMap = {
  approved: { label: 'อนุมัติแล้ว', color: 'success' },
  pending: { label: 'รอพิจารณา', color: 'warning' },
  rejected: { label: 'ถูกปฏิเสธ', color: 'error' },
  in_progress: { label: 'กำลังดำเนินการ', color: 'info' },
  completed: { label: 'เสร็จสิ้น', color: 'default' },
  waiting_for_collection: { label: 'รอรับเล่ม', color: 'warning' },
  collected: { label: 'รับเล่มแล้ว', color: 'success' },
};

export default function ChatList() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const chatBasePath = location.pathname.startsWith('/admin') ? '/admin/chatv3' : '/chatv3';

  const [projects, setProjects] = useState([]);
  const [latestMessageMap, setLatestMessageMap] = useState({});
  const [projectUnreadMap, setProjectUnreadMap] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProjects();
    const interval = setInterval(fetchProjects, 15000);
    return () => clearInterval(interval);
  }, []);

  const fetchProjects = async () => {
    try {
      const [projectsRes, latestRes, unreadRes] = await Promise.all([
        projectAPI.getAll(),
        messageAPI.getProjectsLatestMessage().catch(() => ({})),
        messageAPI.getProjectUnreadCounts().catch(() => ({})),
      ]);
      const allProjects = projectsRes.data || projectsRes || [];
      const approvedStatuses = ['approved', 'in_progress', 'waiting_for_collection', 'collected', 'completed'];
      setProjects(allProjects.filter((p) => approvedStatuses.includes(p.status)));
      setLatestMessageMap(latestRes || {});
      setProjectUnreadMap(unreadRes || {});
    } catch (err) {
      console.error('fetchProjects error', err);
      toast.error('ไม่สามารถโหลดรายชื่อโครงการได้');
    } finally {
      setLoading(false);
    }
  };

  const filtered = projects
    .filter(
      (p) =>
        p.project_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.project_code && p.project_code.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    .sort((a, b) => {
      const tA = latestMessageMap[a.project_id]?.timestamp
        ? new Date(latestMessageMap[a.project_id].timestamp).getTime()
        : 0;
      const tB = latestMessageMap[b.project_id]?.timestamp
        ? new Date(latestMessageMap[b.project_id].timestamp).getTime()
        : 0;
      return tB - tA;
    });

  return (
    <Layout>
      <Box sx={{ maxWidth: 1100, mx: 'auto' }}>
        {/* Header */}
        <Paper
          elevation={0}
          sx={{
            p: 3,
            mb: 3,
            borderRadius: 3,
            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            color: 'white',
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            flexWrap="wrap"
            gap={2}
          >
            <Stack direction="row" alignItems="center" spacing={2}>
              <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: 52, height: 52 }}>
                <ChatIcon sx={{ fontSize: 30 }} />
              </Avatar>
              <Box>
                <Typography variant="h5" fontWeight={700}>
                  แชทโครงการ
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.85 }}>
                  เลือกโครงการเพื่อเริ่มสนทนา
                </Typography>
              </Box>
            </Stack>

            <TextField
              size="small"
              placeholder="ค้นหาโครงการ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{
                width: { xs: '100%', sm: 280 },
                '& .MuiOutlinedInput-root': {
                  bgcolor: 'rgba(255,255,255,0.15)',
                  borderRadius: 2,
                  color: 'white',
                  '& fieldset': { borderColor: 'rgba(255,255,255,0.3)' },
                  '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.5)' },
                  '&.Mui-focused fieldset': { borderColor: 'white' },
                },
                '& input::placeholder': { color: 'rgba(255,255,255,0.6)' },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: 'rgba(255,255,255,0.7)' }} />
                  </InputAdornment>
                ),
              }}
            />
          </Stack>
        </Paper>

        {/* Project List */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : filtered.length === 0 ? (
          <Paper
            elevation={0}
            sx={{
              py: 8,
              textAlign: 'center',
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <ChatIcon sx={{ fontSize: 64, color: 'action.disabled', mb: 2 }} />
            <Typography variant="h6" color="text.secondary">
              ไม่พบโครงการ
            </Typography>
            <Typography variant="body2" color="text.disabled">
              ไม่มีโครงการที่เกี่ยวข้องกับคุณในขณะนี้
            </Typography>
          </Paper>
        ) : (
          <Paper
            elevation={0}
            sx={{
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              overflow: 'hidden',
            }}
          >
            {filtered.map((proj, idx) => {
              const st = statusMap[proj.status] || { label: proj.status, color: 'default' };
              const unreadCount = projectUnreadMap[proj.project_id] || 0;
              const hasUnread = unreadCount > 0;
              const latestMsg = latestMessageMap[proj.project_id];
              const latestTime = latestMsg?.timestamp;
              const timeLabel = latestTime
                ? new Date(latestTime).toLocaleDateString('th-TH', {
                    day: 'numeric',
                    month: 'short',
                  }) +
                  ' ' +
                  new Date(latestTime).toLocaleTimeString('th-TH', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : null;
              const isMyMessage = latestMsg && Number(latestMsg.sender_id) === Number(user?.user_id);
              const lastMsgPreview = latestMsg
                ? (isMyMessage ? 'คุณ: ' : (latestMsg.sender_name ? `${latestMsg.sender_name}: ` : ''))
                  + (latestMsg.content || (latestMsg.file_type?.startsWith('image/') ? '📷 รูปภาพ' : latestMsg.file_url ? '📎 ไฟล์แนบ' : ''))
                : null;

              return (
                <React.Fragment key={proj.project_id}>
                  {idx > 0 && <Divider />}
                  <Box
                    onClick={() => navigate(`${chatBasePath}/${proj.project_id}`)}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      px: 2.5,
                      py: 2,
                      cursor: 'pointer',
                      bgcolor: hasUnread ? alpha('#6366f1', 0.05) : 'white',
                      transition: 'background-color 0.15s ease',
                      '&:hover': {
                        bgcolor: hasUnread ? alpha('#6366f1', 0.1) : 'grey.50',
                      },
                    }}
                  >
                    <Badge
                      badgeContent={unreadCount}
                      color="error"
                      invisible={!hasUnread}
                      sx={{
                        '& .MuiBadge-badge': {
                          fontSize: 11,
                          fontWeight: 700,
                          minWidth: 20,
                          height: 20,
                        },
                      }}
                    >
                      <Avatar
                        sx={{
                          bgcolor: hasUnread ? '#6366f1' : alpha('#6366f1', 0.15),
                          width: 48,
                          height: 48,
                          flexShrink: 0,
                        }}
                      >
                        <ChatIcon
                          sx={{ fontSize: 24, color: hasUnread ? 'white' : '#6366f1' }}
                        />
                      </Avatar>
                    </Badge>

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        variant="body2"
                        noWrap
                        sx={{
                          fontWeight: hasUnread ? 700 : 600,
                          color: 'text.primary',
                          lineHeight: 1.4,
                        }}
                      >
                        {proj.project_name}
                      </Typography>
                      <Typography
                        variant="caption"
                        noWrap
                        sx={{
                          color: hasUnread ? 'text.secondary' : 'text.disabled',
                          display: 'block',
                          mt: 0.25,
                          fontStyle: lastMsgPreview ? 'normal' : 'italic',
                        }}
                      >
                        {lastMsgPreview || 'ยังไม่มีข้อความ'}
                      </Typography>
                    </Box>

                    <Stack alignItems="flex-end" spacing={0.5} sx={{ flexShrink: 0 }}>
                      <Chip
                        label={st.label}
                        color={st.color}
                        size="small"
                        variant="outlined"
                        sx={{ height: 22, '& .MuiChip-label': { px: 1, fontSize: '0.7rem' } }}
                      />
                      {timeLabel && (
                        <Typography
                          variant="caption"
                          sx={{
                            color: hasUnread ? '#6366f1' : 'text.disabled',
                            fontWeight: hasUnread ? 600 : 400,
                            fontSize: '0.7rem',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {timeLabel}
                        </Typography>
                      )}
                    </Stack>

                    <ChevronRightIcon
                      sx={{ color: 'action.disabled', fontSize: 20, flexShrink: 0 }}
                    />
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

