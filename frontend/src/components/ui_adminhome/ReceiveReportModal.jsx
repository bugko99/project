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
import MenuBookIcon from '@mui/icons-material/MenuBook';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import DescriptionIcon from '@mui/icons-material/Description';

export default function ReceiveReportModal({
  isOpen,
  onOpenChange,
  selectedCount,
  receiveDate,
  setReceiveDate,
  receiveTime,
  setReceiveTime,
  deadlineDate,
  setDeadlineDate,
  deadlineTime,
  setDeadlineTime,
  onSubmit,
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
        <MenuBookIcon color="primary" />
        <Box>
          <Typography variant="h6" fontWeight={600}>นัดรับเล่ม</Typography>
          <Typography variant="body2" color="text.secondary">
            กำหนดวันนัดรับเล่มและวันส่งเล่มรายงาน สำหรับโครงการที่เลือก ({selectedCount} รายการ)
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ pt: 2 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 1 }}>
          {/* นัดวันรับเล่ม */}
          <Box sx={{ p: 2.5, borderRadius: 2, bgcolor: '#EFF6FF', border: '1px solid', borderColor: '#BFDBFE' }}>
            <Typography variant="body2" fontWeight={600} color="#1E40AF" sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <CalendarMonthIcon fontSize="small" />
              นัดวันรับเล่ม
            </Typography>
            <Box sx={{ display: 'flex', gap: 1.5 }}>
              <TextField
                type="date"
                size="small"
                fullWidth
                value={receiveDate}
                onChange={(e) => setReceiveDate(e.target.value)}
                sx={{ bgcolor: 'white', borderRadius: 1 }}
              />
              <TextField
                type="time"
                size="small"
                value={receiveTime}
                onChange={(e) => setReceiveTime(e.target.value)}
                sx={{ width: 160, bgcolor: 'white', borderRadius: 1 }}
              />
            </Box>
          </Box>

          {/* นัดวันส่งเล่มรายงาน */}
          <Box sx={{ p: 2.5, borderRadius: 2, bgcolor: '#FFF7ED', border: '1px solid', borderColor: '#FED7AA' }}>
            <Typography variant="body2" fontWeight={600} color="#C2410C" sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <DescriptionIcon fontSize="small" />
              นัดวันส่งเล่มรายงาน
            </Typography>
            <Box sx={{ display: 'flex', gap: 1.5 }}>
              <TextField
                type="date"
                size="small"
                fullWidth
                value={deadlineDate}
                onChange={(e) => setDeadlineDate(e.target.value)}
                sx={{ bgcolor: 'white', borderRadius: 1 }}
              />
              <TextField
                type="time"
                size="small"
                value={deadlineTime}
                onChange={(e) => setDeadlineTime(e.target.value)}
                sx={{ width: 160, bgcolor: 'white', borderRadius: 1 }}
              />
            </Box>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
        <Button onClick={() => onOpenChange(false)} color="inherit">
          ยกเลิก
        </Button>
        <Button variant="contained" onClick={onSubmit} startIcon={<MenuBookIcon />}>
          บันทึก
        </Button>
      </DialogActions>
    </Dialog>
  );
}
