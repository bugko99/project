import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CheckIcon from '@mui/icons-material/Check';

export default function CollectedModal({
  isOpen,
  onOpenChange,
  selectedCount,
  onSubmit,
}) {
  return (
    <Dialog
      open={isOpen}
      onClose={() => onOpenChange(false)}
      maxWidth="xs"
      fullWidth
      PaperProps={{ sx: { borderRadius: 3 } }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, pb: 0.5 }}>
        <CheckCircleOutlineIcon sx={{ color: '#059669' }} />
        <Box>
          <Typography variant="h6" fontWeight={600}>ยืนยันรับเล่ม</Typography>
          <Typography variant="body2" color="text.secondary">
            ยืนยันว่าได้รับเล่มเรียบร้อยแล้ว สำหรับโครงการที่เลือก ({selectedCount} รายการ)
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ pt: 2 }}>
        <Box
          sx={{
            mt: 1,
            p: 3,
            borderRadius: 2,
            bgcolor: '#ECFDF5',
            border: '1px solid',
            borderColor: '#A7F3D0',
            textAlign: 'center',
          }}
        >
          <Box
            sx={{
              mx: 'auto',
              width: 48,
              height: 48,
              borderRadius: '50%',
              bgcolor: '#D1FAE5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 1.5,
            }}
          >
            <CheckIcon sx={{ fontSize: 28, color: '#059669' }} />
          </Box>
          <Typography variant="body2" fontWeight={500} sx={{ color: '#065F46' }}>
            ระบบจะบันทึกวันเวลาปัจจุบันเป็นวันที่รับเล่ม
          </Typography>
          <Typography variant="caption" sx={{ color: '#059669' }}>
            และส่งแจ้งเตือนไปยังแอดมินและเจ้าของโครงการ
          </Typography>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
        <Button onClick={() => onOpenChange(false)} color="inherit">
          ยกเลิก
        </Button>
        <Button
          variant="contained"
          onClick={onSubmit}
          startIcon={<CheckIcon />}
          sx={{ bgcolor: '#059669', '&:hover': { bgcolor: '#047857' } }}
        >
          ยืนยันรับเล่ม
        </Button>
      </DialogActions>
    </Dialog>
  );
}
