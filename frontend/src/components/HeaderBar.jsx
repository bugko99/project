import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { notificationAPI } from '../lib/api';
import RoleRequestModal from './RoleRequestModal';
import SettingsModal from './SettingsModal';

// MUI imports
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import Badge from '@mui/material/Badge';
import Avatar from '@mui/material/Avatar';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import InputBase from '@mui/material/InputBase';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Popover from '@mui/material/Popover';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import { alpha } from '@mui/material/styles';

// MUI Icons
import MenuIcon from '@mui/icons-material/Menu';
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import LoginIcon from '@mui/icons-material/Login';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonAddAltIcon from '@mui/icons-material/PersonAddAlt';
import SettingsIcon from '@mui/icons-material/Settings';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import CircleIcon from '@mui/icons-material/Circle';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';

export default function HeaderBar({ onMenuClick, collapsed }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isRoleRequestModalOpen, setIsRoleRequestModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  // MUI anchor elements
  const [notifAnchor, setNotifAnchor] = useState(null);
  const [profileAnchor, setProfileAnchor] = useState(null);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  useEffect(() => {
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 60000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const res = await notificationAPI.getAll();
      if (res.success) {
        setNotifications(res.data);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationAPI.markAsRead(id);
      setNotifications(notifications.map(n =>
        n.id === id ? { ...n, is_read: true } : n
      ));
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationAPI.markAllAsRead();
      setNotifications(notifications.map(n => ({ ...n, is_read: true })));
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
    setProfileAnchor(null);
  };

  const handleRoleRequestSuccess = () => {};

  return (
    <>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          height: 64,
          bgcolor: 'background.paper',
          borderBottom: '1px solid',
          borderColor: 'divider',
          color: 'text.primary',
          zIndex: 30,
          left: { lg: collapsed ? '80px' : '256px' },
          width: { lg: collapsed ? 'calc(100% - 80px)' : 'calc(100% - 256px)' },
          transition: 'all 0.3s',
        }}
      >
        <Toolbar sx={{ height: '100%', px: 2, gap: 1 }}>
          {/* Mobile Menu Button */}
          <IconButton
            onClick={onMenuClick}
            sx={{ display: { lg: 'none' }, color: 'text.secondary' }}
          >
            <MenuIcon />
          </IconButton>

          {/* Search Bar */}
          <Paper
            elevation={0}
            sx={{
              display: { xs: 'none', md: 'flex' },
              alignItems: 'center',
              width: 380,
              px: 1.5,
              py: 0.5,
              borderRadius: 2,
              bgcolor: (theme) => alpha(theme.palette.action.hover, 0.06),
              border: '1px solid',
              borderColor: 'transparent',
              transition: 'all 0.2s',
              '&:focus-within': {
                borderColor: 'primary.main',
                bgcolor: 'background.paper',
                boxShadow: (theme) => `0 0 0 2px ${alpha(theme.palette.primary.main, 0.12)}`,
              },
            }}
          >
            <SearchIcon sx={{ color: 'text.disabled', mr: 1, fontSize: 20 }} />
            <InputBase
              placeholder="ค้นหาโครงการ, นักวิจัย, รายงาน..."
              fullWidth
              sx={{ fontSize: 14 }}
            />
          </Paper>

          <Box sx={{ flexGrow: 1 }} />

          {/* Right Section */}
          {user ? (
            <Stack direction="row" alignItems="center" spacing={0.5}>
              {/* Notification Button */}
              <IconButton
                onClick={(e) => setNotifAnchor(e.currentTarget)}
                sx={{
                  color: 'text.secondary',
                  '&:hover': { bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08) },
                }}
              >
                <Badge
                  badgeContent={unreadCount}
                  color="error"
                  variant={unreadCount > 0 ? 'standard' : 'dot'}
                  invisible={unreadCount === 0}
                  sx={{ '& .MuiBadge-badge': { fontSize: 10, minWidth: 18, height: 18 } }}
                >
                  <NotificationsNoneIcon />
                </Badge>
              </IconButton>

              {/* Notification Popover */}
              <Popover
                open={Boolean(notifAnchor)}
                anchorEl={notifAnchor}
                onClose={() => setNotifAnchor(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                slotProps={{
                  paper: {
                    sx: {
                      width: 360,
                      mt: 1,
                      borderRadius: 2,
                      boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
                      overflow: 'hidden',
                    },
                  },
                }}
              >
                {/* Header */}
                <Box sx={{ px: 2.5, py: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid', borderColor: 'divider' }}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <NotificationsActiveIcon sx={{ fontSize: 20, color: 'primary.main' }} />
                    <Typography variant="subtitle2" fontWeight={700}>การแจ้งเตือน</Typography>
                    {unreadCount > 0 && (
                      <Chip label={unreadCount} color="error" size="small" sx={{ height: 20, fontSize: 11, fontWeight: 700 }} />
                    )}
                  </Stack>
                  {unreadCount > 0 && (
                    <Button size="small" startIcon={<DoneAllIcon sx={{ fontSize: 16 }} />} onClick={handleMarkAllAsRead} sx={{ fontSize: 12, textTransform: 'none' }}>
                      อ่านทั้งหมด
                    </Button>
                  )}
                </Box>

                {/* Notification List */}
                <Box sx={{ maxHeight: 380, overflowY: 'auto' }}>
                  {notifications.length === 0 ? (
                    <Box sx={{ py: 5, textAlign: 'center' }}>
                      <NotificationsNoneIcon sx={{ fontSize: 40, color: 'text.disabled', mb: 1 }} />
                      <Typography variant="body2" color="text.secondary">ไม่มีการแจ้งเตือน</Typography>
                    </Box>
                  ) : (
                    notifications.map((notification) => (
                      <Box
                        key={notification.id}
                        onClick={() => handleMarkAsRead(notification.id)}
                        sx={{
                          px: 2.5,
                          py: 1.5,
                          display: 'flex',
                          gap: 1.5,
                          cursor: 'pointer',
                          borderBottom: '1px solid',
                          borderColor: 'divider',
                          bgcolor: !notification.is_read ? (theme) => alpha(theme.palette.primary.main, 0.04) : 'transparent',
                          '&:hover': { bgcolor: (theme) => alpha(theme.palette.action.hover, 0.06) },
                          transition: 'background 0.15s',
                        }}
                      >
                        {!notification.is_read && (
                          <CircleIcon sx={{ fontSize: 8, color: 'primary.main', mt: 0.8, flexShrink: 0 }} />
                        )}
                        <Box sx={{ flex: 1, ml: notification.is_read ? 2.5 : 0 }}>
                          <Typography variant="body2" fontWeight={!notification.is_read ? 600 : 400} sx={{ lineHeight: 1.4 }}>
                            {notification.title || notification.message}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                            {notification.message}
                          </Typography>
                          <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mt: 0.3, fontSize: 10 }}>
                            {new Date(notification.created_at).toLocaleDateString('th-TH', {
                              day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                            })}
                          </Typography>
                        </Box>
                      </Box>
                    ))
                  )}
                </Box>

                {/* Footer */}
                <Box sx={{ py: 1.5, textAlign: 'center', borderTop: '1px solid', borderColor: 'divider' }}>
                  <Button
                    component={Link}
                    to="/notifications"
                    size="small"
                    onClick={() => setNotifAnchor(null)}
                    sx={{ fontSize: 12, textTransform: 'none' }}
                  >
                    ดูทั้งหมด
                  </Button>
                </Box>
              </Popover>

              {/* Divider */}
              <Divider orientation="vertical" flexItem sx={{ mx: 1, my: 1.5 }} />

              {/* User Info + Avatar */}
              <Stack
                direction="row"
                alignItems="center"
                spacing={1.5}
                onClick={(e) => setProfileAnchor(e.currentTarget)}
                sx={{ cursor: 'pointer', pl: 0.5, borderRadius: 2, py: 0.5, px: 1, '&:hover': { bgcolor: 'action.hover' }, transition: 'background 0.15s' }}
              >
                <Box sx={{ display: { xs: 'none', md: 'block' }, textAlign: 'right' }}>
                  <Typography variant="body2" fontWeight={600} lineHeight={1.2}>{user.name}</Typography>
                  <Typography variant="caption" color="text.secondary">{user.role}</Typography>
                </Box>
                <Avatar
                  sx={{
                    width: 36,
                    height: 36,
                    bgcolor: 'primary.main',
                    fontSize: 15,
                    fontWeight: 700,
                  }}
                >
                  {user.name.charAt(0).toUpperCase()}
                </Avatar>
              </Stack>

              {/* Profile Dropdown Menu */}
              <Menu
                anchorEl={profileAnchor}
                open={Boolean(profileAnchor)}
                onClose={() => setProfileAnchor(null)}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                slotProps={{
                  paper: {
                    sx: {
                      mt: 1,
                      width: 220,
                      borderRadius: 2,
                      boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
                    },
                  },
                }}
              >
                <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="subtitle2" fontWeight={700}>{user.name}</Typography>
                  <Typography variant="caption" color="text.secondary">{user.email || user.role}</Typography>
                </Box>

                <MenuItem
                  component={Link}
                  to="/profile"
                  onClick={() => setProfileAnchor(null)}
                  sx={{ py: 1.2, mt: 0.5 }}
                >
                  <ListItemIcon><PersonOutlineIcon fontSize="small" /></ListItemIcon>
                  <ListItemText primaryTypographyProps={{ fontSize: 14 }}>โปรไฟล์</ListItemText>
                </MenuItem>

                {user.role === 'Admin' && (
                  <MenuItem
                    onClick={() => { setIsSettingsModalOpen(true); setProfileAnchor(null); }}
                    sx={{ py: 1.2 }}
                  >
                    <ListItemIcon><SettingsIcon fontSize="small" /></ListItemIcon>
                    <ListItemText primaryTypographyProps={{ fontSize: 14 }}>ตั้งค่าแจ้งเตือน</ListItemText>
                  </MenuItem>
                )}

                {user.role === 'Guest' && (
                  <>
                    <Divider />
                    <MenuItem
                      onClick={() => { setIsRoleRequestModalOpen(true); setProfileAnchor(null); }}
                      sx={{ py: 1.2, color: 'primary.main' }}
                    >
                      <ListItemIcon><PersonAddAltIcon fontSize="small" sx={{ color: 'primary.main' }} /></ListItemIcon>
                      <ListItemText primaryTypographyProps={{ fontSize: 14 }}>ขอสิทธิ์เข้าใช้งาน</ListItemText>
                    </MenuItem>
                  </>
                )}

                <Divider />
                <MenuItem
                  onClick={handleLogout}
                  sx={{ py: 1.2, color: 'error.main' }}
                >
                  <ListItemIcon><LogoutIcon fontSize="small" sx={{ color: 'error.main' }} /></ListItemIcon>
                  <ListItemText primaryTypographyProps={{ fontSize: 14 }}>ออกจากระบบ</ListItemText>
                </MenuItem>
              </Menu>
            </Stack>
          ) : (
            <Stack direction="row" spacing={1}>
              <Button
                component={Link}
                to="/login"
                variant="text"
                startIcon={<LoginIcon />}
                sx={{ textTransform: 'none', fontSize: 14 }}
              >
                เข้าสู่ระบบ
              </Button>
              <Button
                component={Link}
                to="/register"
                variant="contained"
                startIcon={<PersonAddAltIcon />}
                disableElevation
                sx={{ textTransform: 'none', fontSize: 14, borderRadius: 2 }}
              >
                สมัครสมาชิก
              </Button>
            </Stack>
          )}
        </Toolbar>
      </AppBar>

      <RoleRequestModal
        isOpen={isRoleRequestModalOpen}
        onClose={() => setIsRoleRequestModalOpen(false)}
        onSuccess={handleRoleRequestSuccess}
      />

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
      />
    </>
  );
}
