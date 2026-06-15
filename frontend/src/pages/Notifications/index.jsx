import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  IconButton,
  Button,
  Chip,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  InputAdornment,
  Tooltip,
  CircularProgress,
  Fade,
  Badge,
  Stack,
  Alert,
  Tabs,
  Tab,
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  CheckCircle as CheckCircleIcon,
  DoneAll as DoneAllIcon,
  Description as DescriptionIcon,
  Person as PersonIcon,
  AccessTime as AccessTimeIcon,
  FilterList as FilterListIcon,
  Search as SearchIcon,
  NotificationsOff as NotificationsOffIcon,
  FolderOpen as FolderOpenIcon,
  Info as InfoIcon,
  Warning as WarningIcon,
  Campaign as CampaignIcon,
  MarkEmailRead as MarkEmailReadIcon,
} from '@mui/icons-material';
import { notificationAPI } from '../../lib/api';
import Layout from '../../components/Layout';

const typeConfig = {
  PROJECT_STATUS: { label: 'สถานะโครงการ', color: 'info', icon: <InfoIcon /> },
  PROJECT_SUBMITTED: { label: 'ส่งโครงการ', color: 'primary', icon: <DescriptionIcon /> },
  REPORT_STATUS: { label: 'สถานะรายงาน', color: 'success', icon: <DescriptionIcon /> },
  REPORT_SUBMITTED: { label: 'ส่งรายงาน', color: 'success', icon: <DescriptionIcon /> },
  ROLE_REQUEST_STATUS: { label: 'คำขอบทบาท', color: 'secondary', icon: <PersonIcon /> },
  system: { label: 'ระบบ', color: 'warning', icon: <CampaignIcon /> },
  auto_status: { label: 'แจ้งเตือนอัตโนมัติ', color: 'warning', icon: <WarningIcon /> },
};

const getTypeConfig = (type) => typeConfig[type] || { label: type || 'อื่นๆ', color: 'default', icon: <NotificationsIcon /> };

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [searchText, setSearchText] = useState('');
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await notificationAPI.getAll();
      if (res.success) {
        setNotifications(res.data);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationAPI.markAsRead(id);
      setNotifications(notifications.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationAPI.markAllAsRead();
      setNotifications(notifications.map((n) => ({ ...n, is_read: true })));
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const projectOptions = useMemo(() => {
    const projectMap = new Map();
    notifications.forEach((n) => {
      if (n.related_type === 'Project' && n.related_id) {
        const name = n.project_name || `โครงการ #${n.related_id}`;
        projectMap.set(n.related_id, name);
      }
    });
    return Array.from(projectMap.entries()).map(([id, name]) => ({ id, name }));
  }, [notifications]);

  const typeOptions = useMemo(() => {
    const types = new Set(notifications.map((n) => n.type));
    return Array.from(types).map((t) => ({
      value: t,
      ...getTypeConfig(t),
    }));
  }, [notifications]);

  const filteredNotifications = useMemo(() => {
    return notifications.filter((n) => {
      if (tabValue === 1 && n.is_read) return false;
      if (tabValue === 2 && !n.is_read) return false;

      if (selectedProject !== 'all') {
        if (n.related_id !== Number(selectedProject) || n.related_type !== 'Project') return false;
      }

      if (selectedType !== 'all' && n.type !== selectedType) return false;

      if (searchText.trim()) {
        const q = searchText.toLowerCase();
        const matchMsg = n.message?.toLowerCase().includes(q);
        const matchProject = n.project_name?.toLowerCase().includes(q);
        if (!matchMsg && !matchProject) return false;
      }

      return true;
    });
  }, [notifications, tabValue, selectedProject, selectedType, searchText]);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <Layout>
      <Box sx={{ maxWidth: 1100, mx: 'auto' }}>
        <Paper
          elevation={0}
          sx={{
            p: 3,
            mb: 3,
            borderRadius: 3,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
          }}
        >
          <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={2}>
            <Stack direction="row" alignItems="center" spacing={2}>
              <Badge badgeContent={unreadCount} color="error" max={99}>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: 52, height: 52 }}>
                  <NotificationsIcon sx={{ fontSize: 30 }} />
                </Avatar>
              </Badge>
              <Box>
                <Typography variant="h5" fontWeight={700}>การแจ้งเตือน</Typography>
                <Typography variant="body2" sx={{ opacity: 0.85 }}>
                  ทั้งหมด {notifications.length} รายการ
                  {unreadCount > 0 && ` • ยังไม่อ่าน ${unreadCount} รายการ`}
                </Typography>
              </Box>
            </Stack>
            {unreadCount > 0 && (
              <Button
                variant="contained"
                startIcon={<DoneAllIcon />}
                onClick={handleMarkAllAsRead}
                sx={{
                  bgcolor: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' },
                  textTransform: 'none',
                  borderRadius: 2,
                }}
              >
                อ่านทั้งหมด
              </Button>
            )}
          </Stack>
        </Paper>

        <Paper elevation={0} sx={{ mb: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
          <Tabs
            value={tabValue}
            onChange={(_, v) => setTabValue(v)}
            variant="fullWidth"
            sx={{ '& .MuiTab-root': { textTransform: 'none', fontWeight: 600, py: 1.5 } }}
          >
            <Tab label={`ทั้งหมด (${notifications.length})`} />
            <Tab
              label={
                <Badge badgeContent={unreadCount} color="error" sx={{ '& .MuiBadge-badge': { right: -12, top: 2 } }}>
                  ยังไม่อ่าน
                </Badge>
              }
            />
            <Tab label={`อ่านแล้ว (${notifications.length - unreadCount})`} />
          </Tabs>
        </Paper>

        <Paper elevation={0} sx={{ p: 2, mb: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
          <Stack direction="row" alignItems="center" spacing={1} mb={1.5}>
            <FilterListIcon color="action" fontSize="small" />
            <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>ตัวกรอง</Typography>
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <FormControl size="small" sx={{ minWidth: 220 }}>
              <InputLabel id="project-filter-label">
                <Stack direction="row" alignItems="center" spacing={0.5} component="span">
                  <FolderOpenIcon fontSize="small" />
                  <span>โครงการ</span>
                </Stack>
              </InputLabel>
              <Select
                labelId="project-filter-label"
                value={selectedProject}
                label="โครงการxxxxxx"
                onChange={(e) => setSelectedProject(e.target.value)}
                sx={{ borderRadius: 2 }}
              >
                <MenuItem value="all">
                  <em>ทุกโครงการ</em>
                </MenuItem>
                {projectOptions.map((p) => (
                  <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel id="type-filter-label">ประเภท</InputLabel>
              <Select
                labelId="type-filter-label"
                value={selectedType}
                label="ประเภท"
                onChange={(e) => setSelectedType(e.target.value)}
                sx={{ borderRadius: 2 }}
              >
                <MenuItem value="all"><em>ทุกประเภท</em></MenuItem>
                {typeOptions.map((t) => (
                  <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              size="small"
              placeholder="ค้นหาข้อความ..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              sx={{ flex: 1, minWidth: 180, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
          </Stack>
        </Paper>

        {(selectedProject !== 'all' || selectedType !== 'all' || searchText.trim()) && (
          <Alert
            severity="info"
            variant="outlined"
            sx={{ mb: 2, borderRadius: 2, '& .MuiAlert-message': { width: '100%' } }}
            action={
              <Button size="small" onClick={() => { setSelectedProject('all'); setSelectedType('all'); setSearchText(''); }}>
                ล้างตัวกรอง
              </Button>
            }
          >
            แสดง {filteredNotifications.length} จาก {notifications.length} รายการ
          </Alert>
        )}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : filteredNotifications.length === 0 ? (
          <Paper elevation={0} sx={{ py: 8, textAlign: 'center', borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
            <NotificationsOffIcon sx={{ fontSize: 64, color: 'action.disabled', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              {notifications.length === 0 ? 'ไม่มีการแจ้งเตือน' : 'ไม่พบการแจ้งเตือนที่ตรงกับตัวกรอง'}
            </Typography>
            <Typography variant="body2" color="text.disabled">
              {notifications.length === 0 ? 'เมื่อมีการแจ้งเตือนใหม่จะปรากฏที่นี่' : 'ลองเปลี่ยนเงื่อนไขตัวกรองเพื่อดูการแจ้งเตือนอื่น'}
            </Typography>
          </Paper>
        ) : (
          <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
            <List disablePadding>
              {filteredNotifications.map((notification, index) => {
                const config = getTypeConfig(notification.type);
                return (
                  <Fade in key={notification.id}>
                    <Box>
                      {index > 0 && <Divider component="li" />}
                      <ListItem
                        alignItems="flex-start"
                        sx={{
                          px: 3,
                          py: 2,
                          bgcolor: !notification.is_read ? 'action.hover' : 'transparent',
                          borderLeft: !notification.is_read ? '4px solid' : '4px solid transparent',
                          borderLeftColor: !notification.is_read ? 'primary.main' : 'transparent',
                          transition: 'all 0.2s',
                          '&:hover': { bgcolor: 'action.selected' },
                        }}
                        secondaryAction={
                          !notification.is_read ? (
                            <Tooltip title="ทำเครื่องหมายว่าอ่านแล้ว">
                              <IconButton
                                edge="end"
                                onClick={() => handleMarkAsRead(notification.id)}
                                color="primary"
                                sx={{ border: '1px solid', borderColor: 'primary.light', '&:hover': { bgcolor: 'primary.50' } }}
                              >
                                <MarkEmailReadIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          ) : (
                            <CheckCircleIcon color="disabled" fontSize="small" sx={{ mr: 1 }} />
                          )
                        }
                      >
                        <ListItemAvatar>
                          <Avatar
                            sx={{
                              bgcolor: !notification.is_read ? `${config.color}.main` : 'grey.200',
                              color: !notification.is_read ? 'white' : 'grey.500',
                              width: 44,
                              height: 44,
                            }}
                          >
                            {config.icon}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          sx={{ pr: 5 }}
                          primary={
                            <Typography
                              variant="body2"
                              fontWeight={!notification.is_read ? 700 : 400}
                              color={!notification.is_read ? 'text.primary' : 'text.secondary'}
                              sx={{ lineHeight: 1.6 }}
                            >
                              {notification.message}
                            </Typography>
                          }
                          secondary={
                            <Stack direction="row" alignItems="center" spacing={1} mt={0.8} flexWrap="wrap" useFlexGap>
                              <Chip label={config.label} color={config.color} size="small" variant={!notification.is_read ? 'filled' : 'outlined'} sx={{ height: 22, fontSize: '0.7rem' }} />
                              {notification.project_name && (
                                <Chip icon={<FolderOpenIcon />} label={notification.project_name} size="small" variant="outlined" color="default" sx={{ height: 22, fontSize: '0.7rem' }} />
                              )}
                              <Stack direction="row" alignItems="center" spacing={0.5} sx={{ color: 'text.disabled' }}>
                                <AccessTimeIcon sx={{ fontSize: 14 }} />
                                <Typography variant="caption" color="text.disabled">
                                  {new Date(notification.created_at).toLocaleString('th-TH', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </Typography>
                              </Stack>
                            </Stack>
                          }
                        />
                      </ListItem>
                    </Box>
                  </Fade>
                );
              })}
            </List>
          </Paper>
        )}
      </Box>
    </Layout>
  );
}
