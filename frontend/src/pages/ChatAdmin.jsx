import React, { useState, useEffect, useRef } from 'react';
import { messageAPI } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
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
  Tooltip,
  Divider,
  List,
  ListItemButton,
  ListItemAvatar,
  ListItemText,
  InputAdornment,
  Badge,
  Dialog,
  DialogContent,
} from '@mui/material';
import {
  Send as SendIcon,
  Chat as ChatIcon,
  Person as PersonIcon,
  Search as SearchIcon,
  AttachFile as AttachFileIcon,
  InsertDriveFile as FileIcon,
  Close as CloseIcon,
  Download as DownloadIcon,
  PictureAsPdf as PdfIcon,
  Forum as ForumIcon,
} from '@mui/icons-material';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const getFileFullUrl = (url) => url?.startsWith('/') ? `${API_URL.replace('/api', '')}${url}` : url;
const isImageFile = (fileType) => fileType && fileType.startsWith('image/');
const isPdfFile = (fileType) => fileType && fileType === 'application/pdf';

const ChatAdmin = () => {
  const { user } = useAuth();
  const [chatUsers, setChatUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [sending, setSending] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [unreadMap, setUnreadMap] = useState({});
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const formatDateForDivider = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    if (date.toDateString() === today.toDateString()) return 'วันนี้';
    if (date.toDateString() === yesterday.toDateString()) return 'เมื่อวานนี้';
    return date.toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const users = await messageAPI.getChatUsers();
        setChatUsers(users);
      } catch (error) {
        console.error('Error fetching chat users:', error);
      } finally {
        setLoading(false);
      }
    };
    const fetchUnread = async () => {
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
    fetchUsers();
    fetchUnread();
    const interval = setInterval(() => { fetchUsers(); fetchUnread(); }, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedUser) {
      const fetchMessages = async () => {
        try {
          const msgs = await messageAPI.getMessages(selectedUser.user.user_id);
          setMessages(msgs);
          // Mark messages from this user as read
          await messageAPI.markAsRead(selectedUser.user.user_id);
          setUnreadMap(prev => ({ ...prev, [selectedUser.user.user_id]: 0 }));
        } catch (error) {
          console.error('Error fetching messages:', error);
        }
      };
      fetchMessages();
      const interval = setInterval(fetchMessages, 5000);
      return () => clearInterval(interval);
    }
  }, [selectedUser]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) return;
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
    if ((!newMessage.trim() && !selectedFile) || !selectedUser) return;
    try {
      setSending(true);
      const sentMsg = await messageAPI.sendMessage(selectedUser.user.user_id, newMessage, selectedFile);
      setMessages([...messages, sentMsg]);
      setNewMessage('');
      clearFile();
      // Mark any remaining unread messages as read to keep sidebar badge accurate
      await messageAPI.markAsRead(selectedUser.user.user_id);
    } catch (error) {
      console.error('Error sending message:', error);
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
        sx={{ mt: msg.content ? 1 : 0, p: 1.5, borderRadius: 2, bgcolor: isMe ? 'rgba(255,255,255,0.15)' : 'grey.100', display: 'flex', alignItems: 'center', gap: 1.5, maxWidth: 280, cursor: 'pointer' }}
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

  const filteredUsers = chatUsers.filter(item =>
    item.user.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout noPadding>
      <Box sx={{ display: 'flex', height: 'calc(100vh - 64px)', bgcolor: 'grey.50' }}>
        {/* User List Sidebar */}
        <Paper elevation={0} sx={{ width: 340, borderRight: '1px solid', borderColor: 'divider', display: 'flex', flexDirection: 'column', bgcolor: 'white' }}>
          {/* Sidebar Header */}
          <Box sx={{ p: 2.5, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
            <Stack direction="row" alignItems="center" spacing={1.5} mb={1.5}>
              <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: 40, height: 40 }}>
                <ForumIcon />
              </Avatar>
              <Box>
                <Typography variant="subtitle1" fontWeight={700}>สนทนา</Typography>
                <Typography variant="caption" sx={{ opacity: 0.8 }}>{chatUsers.length} บทสนทนา</Typography>
              </Box>
            </Stack>
            <TextField
              fullWidth size="small" placeholder="ค้นหาผู้ใช้..." value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              sx={{
                '& .MuiOutlinedInput-root': { bgcolor: 'rgba(255,255,255,0.15)', borderRadius: 2, color: 'white', '& fieldset': { borderColor: 'rgba(255,255,255,0.3)' }, '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.5)' } },
                '& input::placeholder': { color: 'rgba(255,255,255,0.6)' },
              }}
              InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: 'rgba(255,255,255,0.7)' }} /></InputAdornment> }}
            />
          </Box>

          {/* Users List */}
          <Box sx={{ flex: 1, overflowY: 'auto' }}>
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress size={28} /></Box>
            ) : filteredUsers.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <ChatIcon sx={{ fontSize: 40, color: 'action.disabled', mb: 1 }} />
                <Typography variant="body2" color="text.disabled">ยังไม่มีบทสนทนา</Typography>
              </Box>
            ) : (
              <List disablePadding>
                {filteredUsers.map((item, idx) => (
                  <React.Fragment key={item.user.user_id}>
                    {idx > 0 && <Divider />}
                    <ListItemButton
                      selected={selectedUser?.user.user_id === item.user.user_id}
                      onClick={() => setSelectedUser(item)}
                      sx={{
                        px: 2.5, py: 1.5,
                        '&.Mui-selected': { bgcolor: 'primary.50', borderLeft: '3px solid', borderLeftColor: 'primary.main' },
                      }}
                    >
                      <ListItemAvatar>
                        <Badge
                          overlap="circular"
                          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                          variant="dot"
                          color="success"
                        >
                          <Avatar sx={{ bgcolor: item.user.role === 'Researcher' ? '#0284c7' : '#8b5cf6', width: 44, height: 44 }}>
                            {item.user.name.charAt(0)}
                          </Avatar>
                        </Badge>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <Typography variant="body2" fontWeight={unreadMap[item.user.user_id] > 0 ? 800 : 600} noWrap>{item.user.name}</Typography>
                            <Chip label={item.user.role === 'Researcher' ? 'นักวิจัย' : item.user.role === 'Expert' ? 'ผู้ทรงคุณวุฒิ' : item.user.role} size="small" sx={{ height: 20, fontSize: '0.65rem' }} />
                          </Stack>
                        }
                        secondary={
                          <Typography variant="caption" color={unreadMap[item.user.user_id] > 0 ? 'text.primary' : 'text.disabled'} fontWeight={unreadMap[item.user.user_id] > 0 ? 600 : 400} noWrap sx={{ display: 'block', mt: 0.3 }}>
                            {item.lastMessage?.file_url && !item.lastMessage?.content ? '📎 ไฟล์แนบ' : (item.lastMessage.content || '')}
                          </Typography>
                        }
                      />
                      <Typography variant="caption" color="text.disabled" sx={{ ml: 1, flexShrink: 0, whiteSpace: 'nowrap' }}>
                        {new Date(item.lastMessage.created_at).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
                      </Typography>
                      {unreadMap[item.user.user_id] > 0 && (
                        <Box
                          sx={{
                            bgcolor: 'error.main',
                            color: 'white',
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
                          {unreadMap[item.user.user_id]}
                        </Box>
                      )}
                    </ListItemButton>
                  </React.Fragment>
                ))}
              </List>
            )}
          </Box>
        </Paper>

        {/* Chat Area */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {selectedUser ? (
            <>
              {/* Chat Header */}
              <Paper elevation={0} sx={{ px: 3, py: 1.5, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'white', display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: selectedUser.user.role === 'Researcher' ? '#0284c7' : '#8b5cf6', width: 40, height: 40 }}>
                  {selectedUser.user.name.charAt(0)}
                </Avatar>
                <Box>
                  <Typography variant="subtitle1" fontWeight={700}>{selectedUser.user.name}</Typography>
                  <Chip label={selectedUser.user.role === 'Researcher' ? 'นักวิจัย' : selectedUser.user.role === 'Expert' ? 'ผู้ทรงคุณวุฒิ' : selectedUser.user.role} size="small" variant="outlined" sx={{ height: 22 }} />
                </Box>
              </Paper>

              {/* Messages */}
              <Box sx={{ flex: 1, overflowY: 'auto', px: 3, py: 2, bgcolor: '#f8fafc' }}>
                {messages.map((msg, index) => {
                  const isMe = msg.sender_id === user.user_id;
                  const isNewDay = index === 0 || new Date(msg.created_at).toDateString() !== new Date(messages[index - 1].created_at).toDateString();

                  return (
                    <React.Fragment key={msg.message_id}>
                      {isNewDay && (
                        <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
                          <Chip label={formatDateForDivider(msg.created_at)} size="small" sx={{ bgcolor: 'grey.200', color: 'text.secondary', fontSize: '0.7rem' }} />
                        </Box>
                      )}
                      <Box sx={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', mb: 1.5 }}>
                        <Box sx={{ display: 'flex', maxWidth: '70%', gap: 1, flexDirection: isMe ? 'row-reverse' : 'row' }}>
                          <Avatar sx={{ width: 32, height: 32, mt: 0.5, fontSize: 14, fontWeight: 700, bgcolor: isMe ? 'primary.main' : 'grey.400' }}>
                            {(isMe ? user.name : selectedUser.user.name).charAt(0)}
                          </Avatar>
                          <Box>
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
                    </React.Fragment>
                  );
                })}
                <div ref={messagesEndRef} />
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
                <Box component="form" onSubmit={handleSendMessage} sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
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
            </>
          ) : (
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', bgcolor: '#f8fafc' }}>
              <Avatar sx={{ width: 80, height: 80, bgcolor: 'grey.200', mb: 2 }}>
                <ForumIcon sx={{ fontSize: 40, color: 'grey.400' }} />
              </Avatar>
              <Typography variant="h6" color="text.secondary" fontWeight={600}>เลือกบทสนทนา</Typography>
              <Typography variant="body2" color="text.disabled">เลือกผู้ใช้จากรายการด้านซ้ายเพื่อเริ่มสนทนา</Typography>
            </Box>
          )}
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
};

export default ChatAdmin;
