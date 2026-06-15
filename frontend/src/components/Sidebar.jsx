import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { notificationAPI, messageAPI } from '../lib/api';

// MUI imports
import Drawer from '@mui/material/Drawer';
import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Badge from '@mui/material/Badge';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import Backdrop from '@mui/material/Backdrop';
import { alpha } from '@mui/material/styles';

// MUI Icons
import HomeIcon from '@mui/icons-material/Home';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import DescriptionIcon from '@mui/icons-material/Description';
import CloseIcon from '@mui/icons-material/Close';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import WorkIcon from '@mui/icons-material/Work';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';

const EXPANDED_WIDTH = 256;
const COLLAPSED_WIDTH = 72;

export default function Sidebar({ isOpen, setIsOpen, collapsed, setCollapsed }) {
  const location = useLocation();
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadChatCount, setUnreadChatCount] = useState(0);

  useEffect(() => {
    if (user) {
      fetchUnreadCount();
      fetchUnreadChatCount();
      const interval = setInterval(fetchUnreadCount, 60000);
      // Poll chat unread count more frequently when on chat page
      const isOnChatPage = location.pathname.startsWith('/chatv3') || location.pathname.startsWith('/admin/chatv3') || location.pathname.startsWith('/chat-list') || location.pathname.startsWith('/admin/chat-list');
      const chatInterval = setInterval(fetchUnreadChatCount, isOnChatPage ? 3000 : 15000);
      return () => { clearInterval(interval); clearInterval(chatInterval); };
    }
  }, [user, location.pathname]);

  const fetchUnreadCount = async () => {
    try {
      const res = await notificationAPI.getAll();
      if (res.success) {
        const count = res.data.filter(n => !n.is_read).length;
        setUnreadCount(count);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const fetchUnreadChatCount = async () => {
    try {
      const [dmRes, projectRes] = await Promise.all([
        messageAPI.getUnreadCount(),
        messageAPI.getProjectUnreadCounts().catch(() => ({})),
      ]);
      const dmTotal = dmRes.total || 0;
      const projectTotal = Object.values(projectRes || {}).reduce((sum, c) => sum + parseInt(c), 0);
      setUnreadChatCount(dmTotal + projectTotal);
    } catch (error) {
      console.error('Error fetching unread chat count:', error);
    }
  };

  // Icon mapping
  const iconMap = {
    Home: HomeIcon,
    FolderOpen: FolderOpenIcon,
    FileText: DescriptionIcon,
    UserCheck: VerifiedUserIcon,
    Briefcase: WorkIcon,
    MessageSquare: ChatBubbleOutlineIcon,
    Bell: NotificationsNoneIcon,
  };

  // Resolve home path based on role
  const homePath = user?.role === 'Admin' ? '/dashboard' : user?.role === 'Researcher' ? '/researcher' : '/';

  // Base menu items for all users
  const baseMenuItems = [
    { title: 'หน้าหลัก', icon: 'Home', path: homePath, description: 'ภาพรวมระบบ', roles: ['Admin', 'Researcher', 'Expert', 'Guest'] },
    { title: 'การแจ้งเตือน', icon: 'Bell', path: '/notifications', description: 'รายการแจ้งเตือน', roles: ['Admin', 'Researcher', 'Expert', 'Guest'], badge: unreadCount > 0 ? unreadCount : null },
    { title: 'โครงการวิจัย', icon: 'FolderOpen', path: user?.role === 'Admin' ? '/admin/projects' : '/projects', description: 'รายการโครงการทั้งหมด', roles: ['Admin', 'Expert'] },
    { title: 'รายงาน', icon: 'FileText', path: user?.role === 'Admin' ? '/admin/reports' : '/reports', description: 'รายงานความก้าวหน้า', roles: ['Admin', 'Expert'] },
  ];

  const adminMenuItems = [
    { title: 'คำขอสิทธิ์', icon: 'UserCheck', path: '/requests', description: 'จัดการคำขอเข้าใช้งาน', roles: ['Admin'] },
    { title: 'แชท', icon: 'MessageSquare', path: '/admin/chat-list', description: 'สนทนากับผู้ใช้', roles: ['Admin'], badge: unreadChatCount > 0 ? unreadChatCount : null },
  ];

  const researcherMenuItems = [
    { title: 'จัดการโครงการ', icon: 'Briefcase', path: '/researcher/projects', description: 'จัดการโครงการวิจัยของคุณ', roles: ['Researcher'] },
    { title: 'แชท', icon: 'MessageSquare', path: '/chat-list', description: 'ติดต่อผู้ดูแลระบบ', roles: ['Researcher'], badge: unreadChatCount > 0 ? unreadChatCount : null },
  ];

  const expertMenuItems = [
    { title: 'หน้าหลัก', icon: 'Home', path: '/expert', description: 'ภาพรวมระบบ', roles: ['Expert'] },
    { title: 'การแจ้งเตือน', icon: 'Bell', path: '/notifications', description: 'รายการแจ้งเตือน', roles: ['Expert'], badge: unreadCount > 0 ? unreadCount : null },
    { title: 'จัดการรายงาน', icon: 'FileText', path: '/expert/reports', description: 'ตรวจสอบและประเมินรายงาน', roles: ['Expert'] },
    { title: 'แชท', icon: 'MessageSquare', path: '/chat-list', description: 'ติดต่อผู้ดูแลระบบ', roles: ['Expert'], badge: unreadChatCount > 0 ? unreadChatCount : null },
  ];

  let menuItems = baseMenuItems;
  if (user?.role === 'Admin') {
    menuItems = [...baseMenuItems, ...adminMenuItems];
  } else if (user?.role === 'Researcher') {
    menuItems = [...baseMenuItems, ...researcherMenuItems];
  } else if (user?.role === 'Expert') {
    menuItems = expertMenuItems;
  }

  const visibleMenuItems = user
    ? menuItems.filter(item => item.roles.includes(user.role))
    : menuItems.filter(item => item.roles.includes('Guest'));

  const isActive = (path) => location.pathname === path;

  const sidebarWidth = collapsed ? COLLAPSED_WIDTH : EXPANDED_WIDTH;

  const sidebarContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Logo Section */}
      <Box
        sx={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'space-between',
          px: collapsed ? 1 : 2.5,
          borderBottom: '1px solid',
          borderColor: 'divider',
          flexShrink: 0,
        }}
      >
        {!collapsed && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: 2,
                bgcolor: 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
              }}
            >
              <Typography variant="caption" fontWeight={800} sx={{ color: 'primary.contrastText', fontSize: 13 }}>
                ARS
              </Typography>
            </Box>
            <Box>
              <Typography variant="subtitle2" fontWeight={700} lineHeight={1.2}>Assist Research</Typography>
              <Typography variant="caption" color="text.secondary" lineHeight={1}>System</Typography>
            </Box>
          </Box>
        )}

        {collapsed && (
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: 2,
              bgcolor: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
            }}
          >
            <Typography variant="caption" fontWeight={800} sx={{ color: 'primary.contrastText', fontSize: 13 }}>
              ARS
            </Typography>
          </Box>
        )}

        {/* Mobile Close */}
        <IconButton
          onClick={() => setIsOpen(false)}
          sx={{ display: { xs: 'flex', lg: 'none' } }}
          size="small"
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* Menu Items */}
      <Box sx={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', py: 1.5, px: collapsed ? 1 : 1.5 }}>
        <List disablePadding>
          {visibleMenuItems.map((item) => {
            const active = isActive(item.path);
            const IconComp = iconMap[item.icon] || HomeIcon;

            const listButton = (
              <ListItemButton
                component={Link}
                to={item.path}
                onClick={() => setIsOpen(false)}
                sx={{
                  borderRadius: 2,
                  mb: 0.5,
                  px: collapsed ? 1.5 : 2,
                  py: 1.2,
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  bgcolor: active ? (theme) => alpha(theme.palette.primary.main, 0.1) : 'transparent',
                  color: active ? 'primary.main' : 'text.secondary',
                  '&:hover': {
                    bgcolor: active
                      ? (theme) => alpha(theme.palette.primary.main, 0.16)
                      : 'action.hover',
                    color: active ? 'primary.main' : 'text.primary',
                  },
                  transition: 'all 0.15s',
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: collapsed ? 0 : 40,
                    justifyContent: 'center',
                    color: active ? 'primary.main' : 'text.secondary',
                  }}
                >
                  {item.badge ? (
                    <Badge badgeContent={item.badge} color="error" sx={{ '& .MuiBadge-badge': { fontSize: 10, minWidth: 18, height: 18 } }}>
                      <IconComp fontSize="small" />
                    </Badge>
                  ) : (
                    <IconComp fontSize="small" />
                  )}
                </ListItemIcon>

                {!collapsed && (
                  <ListItemText
                    primary={item.title}
                    secondary={item.description}
                    primaryTypographyProps={{
                      fontSize: 13.5,
                      fontWeight: active ? 700 : 500,
                      lineHeight: 1.3,
                      noWrap: true,
                    }}
                    secondaryTypographyProps={{
                      fontSize: 11,
                      noWrap: true,
                      lineHeight: 1.3,
                    }}
                  />
                )}

                {!collapsed && item.badge > 0 && (
                  <Box
                    sx={{
                      bgcolor: 'error.main',
                      color: 'error.contrastText',
                      fontSize: 11,
                      fontWeight: 700,
                      borderRadius: 10,
                      minWidth: 22,
                      height: 20,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      px: 0.8,
                      ml: 1,
                    }}
                  >
                    {item.badge}
                  </Box>
                )}
              </ListItemButton>
            );

            return (
              <ListItem key={item.path} disablePadding>
                {collapsed ? (
                  <Tooltip title={item.title} placement="right" arrow>
                    {listButton}
                  </Tooltip>
                ) : (
                  listButton
                )}
              </ListItem>
            );
          })}
        </List>
      </Box>

      {/* Collapse Toggle (Desktop) */}
      <Box
        sx={{
          display: { xs: 'none', lg: 'flex' },
          justifyContent: collapsed ? 'center' : 'flex-end',
          p: 1.5,
          borderTop: '1px solid',
          borderColor: 'divider',
        }}
      >
        <IconButton
          onClick={() => setCollapsed(!collapsed)}
          size="small"
          sx={{
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
            '&:hover': { bgcolor: 'action.hover' },
          }}
        >
          {collapsed ? <ChevronRightIcon fontSize="small" /> : <ChevronLeftIcon fontSize="small" />}
        </IconButton>
      </Box>
    </Box>
  );

  return (
    <>
      {/* Mobile Drawer (temporary) */}
      <Drawer
        variant="temporary"
        open={isOpen}
        onClose={() => setIsOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', lg: 'none' },
          '& .MuiDrawer-paper': {
            width: EXPANDED_WIDTH,
            boxSizing: 'border-box',
            borderRight: '1px solid',
            borderColor: 'divider',
          },
        }}
      >
        {sidebarContent}
      </Drawer>

      {/* Desktop Drawer (permanent) */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', lg: 'block' },
          '& .MuiDrawer-paper': {
            width: sidebarWidth,
            boxSizing: 'border-box',
            borderRight: '1px solid',
            borderColor: 'divider',
            transition: 'width 0.3s ease-in-out',
            overflowX: 'hidden',
          },
        }}
        open
      >
        {sidebarContent}
      </Drawer>
    </>
  );
}
