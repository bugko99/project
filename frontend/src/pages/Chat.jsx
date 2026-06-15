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
  Dialog,
  DialogContent,
} from '@mui/material';
import {
  Send as SendIcon,
  Chat as ChatIcon,
  AdminPanelSettings as AdminIcon,
  AttachFile as AttachFileIcon,
  InsertDriveFile as FileIcon,
  Close as CloseIcon,
  Download as DownloadIcon,
  PictureAsPdf as PdfIcon,
} from '@mui/icons-material';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const getFileFullUrl = (url) => url?.startsWith('/') ? `${API_URL.replace('/api', '')}${url}` : url;
const isImageFile = (fileType) => fileType && fileType.startsWith('image/');
const isPdfFile = (fileType) => fileType && fileType === 'application/pdf';

const Chat = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [sending, setSending] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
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
    const initChat = async () => {
      try {
        const adminData = await messageAPI.getAdminContact();
        setAdmin(adminData);
        if (adminData) {
          const msgs = await messageAPI.getMessages(adminData.user_id);
          setMessages(msgs);
          // Mark messages from admin as read
          await messageAPI.markAsRead(adminData.user_id);
        }
      } catch (error) {
        console.error('Error initializing chat:', error);
      } finally {
        setLoading(false);
      }
    };
    initChat();
    const interval = setInterval(async () => {
      if (admin) {
        try {
          const msgs = await messageAPI.getMessages(admin.user_id);
          setMessages(msgs);
          // Mark new messages as read
          const hasUnread = msgs.some(m => m.sender_id !== user.user_id && !m.is_read);
          if (hasUnread) {
            await messageAPI.markAsRead(admin.user_id);
          }
        } catch (e) {
          console.error('Polling error', e);
        }
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [admin?.user_id]);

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
    if ((!newMessage.trim() && !selectedFile) || !admin) return;
    try {
      setSending(true);
      const sentMsg = await messageAPI.sendMessage(admin.user_id, newMessage, selectedFile);
      setMessages([...messages, sentMsg]);
      setNewMessage('');
      clearFile();
      // Mark any remaining unread messages as read to keep sidebar badge accurate
      await messageAPI.markAsRead(admin.user_id);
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

  return (
    <Layout noPadding>
      <Box sx={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 64px)', bgcolor: 'grey.50' }}>
        {/* Header */}
        <Paper
          elevation={0}
          sx={{
            px: 3, py: 2,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            flexShrink: 0,
          }}
        >
          <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: 44, height: 44 }}>
            <AdminIcon />
          </Avatar>
          <Box>
            <Typography variant="subtitle1" fontWeight={700}>
              สนทนากับ {admin ? admin.name : 'ผู้ดูแลระบบ'}
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.8 }}>ผู้ดูแลระบบ</Typography>
          </Box>
        </Paper>

        {/* Messages */}
        <Box sx={{ flex: 1, overflowY: 'auto', px: 3, py: 2, bgcolor: '#f8fafc' }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>
          ) : messages.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <ChatIcon sx={{ fontSize: 48, color: 'action.disabled', mb: 1 }} />
              <Typography variant="body2" color="text.disabled">ยังไม่มีข้อความ เริ่มสนทนาเลย!</Typography>
            </Box>
          ) : (
            messages.map((msg, index) => {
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
                      <Avatar sx={{ width: 32, height: 32, mt: 0.5, fontSize: 14, fontWeight: 700, bgcolor: isMe ? 'primary.main' : '#f43f5e' }}>
                        {isMe ? user.name.charAt(0) : (admin?.name?.charAt(0) || 'A')}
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
            })
          )}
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
                <IconButton type="submit" disabled={(!newMessage.trim() && !selectedFile) || !admin || sending} sx={{ bgcolor: 'primary.main', color: 'white', '&:hover': { bgcolor: 'primary.dark' }, '&.Mui-disabled': { bgcolor: 'grey.300', color: 'grey.500' } }}>
                  {sending ? <CircularProgress size={20} color="inherit" /> : <SendIcon />}
                </IconButton>
              </span>
            </Tooltip>
          </Box>
        </Paper>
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

export default Chat;
