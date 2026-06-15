import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
} from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';

export default function NotificationModal({
  isOpen,
  onOpenChange,
  selectedCount,
  notifMessage,
  setNotifMessage,
  onSend,
}) {
  return (
    <Dialog
      open={isOpen}
      onClose={() => onOpenChange(false)}
      maxWidth="sm"
      fullWidth
      PaperProps={{ sx: { borderRadius: 3 } }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, pb: 0.5 }}>
        <NotificationsIcon color="primary" />
        <Box>
          <Typography variant="h6" fontWeight={600}>ส่งแจ้งเตือน</Typography>
          <Typography variant="body2" color="text.secondary">
            ส่งข้อความแจ้งเตือนผ่านระบบ Notification ไปยังโครงการที่เลือก ({selectedCount} รายการ)
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ pt: 2 }}>
        <Box
          sx={{
            mt: 1,
            p: 2.5,
            borderRadius: 2,
            bgcolor: '#EFF6FF',
            border: '1px solid',
            borderColor: '#BFDBFE',
          }}
        >
          <Typography variant="body2" fontWeight={600} color="#1E40AF" sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <NotificationsIcon fontSize="small" />
            ข้อความแจ้งเตือน
          </Typography>
          <TextField
            fullWidth
            multiline
            minRows={4}
            value={notifMessage}
            onChange={(e) => setNotifMessage(e.target.value)}
            placeholder="เช่น กรุณาส่งรายงานฉบับสมบูรณ์ภายในวันที่..."
            sx={{ bgcolor: 'white', borderRadius: 1 }}
          />
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
        <Button onClick={() => onOpenChange(false)} color="inherit">
          ยกเลิก
        </Button>
        <Button variant="contained" onClick={onSend} startIcon={<NotificationsIcon />}>
          ส่งข้อความ
        </Button>
      </DialogActions>
    </Dialog>
  );
}
