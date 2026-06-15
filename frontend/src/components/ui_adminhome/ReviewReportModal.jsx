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
  Radio,
  RadioGroup,
  FormControlLabel,
  Collapse,
} from '@mui/material';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';

export default function ReviewReportModal({
  isOpen,
  onOpenChange,
  selectedCount,
  reviewStatus,
  setReviewStatus,
  reviewReason,
  setReviewReason,
  correctionDate,
  setCorrectionDate,
  correctionTime,
  setCorrectionTime,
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
        <AssignmentTurnedInIcon color="primary" />
        <Box>
          <Typography variant="h6" fontWeight={600}>ตรวจผลการดำเนินงาน</Typography>
          <Typography variant="body2" color="text.secondary">
            ตรวจสอบและบันทึกผลการดำเนินงานสำหรับโครงการที่เลือก ({selectedCount} รายการ)
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ pt: 2 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 1 }}>
          {/* ผลการตรวจสอบ */}
          <Box>
            <Typography variant="body2" fontWeight={600} color="text.primary" sx={{ mb: 1 }}>
              ผลการตรวจสอบ
            </Typography>
            <RadioGroup
              value={reviewStatus}
              onChange={(e) => setReviewStatus(e.target.value)}
              row
              sx={{ gap: 1.5 }}
            >
              <Box
                sx={{
                  flex: 1,
                  border: '1px solid',
                  borderColor: reviewStatus === 'completed' ? 'success.main' : 'grey.300',
                  bgcolor: reviewStatus === 'completed' ? '#F0FDF4' : 'transparent',
                  borderRadius: 2,
                  p: 1.5,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onClick={() => setReviewStatus('completed')}
              >
                <FormControlLabel
                  value="completed"
                  control={<Radio size="small" color="success" />}
                  label={<Typography variant="body2" fontWeight={600} color="success.dark">ผ่าน (อนุมัติ)</Typography>}
                />
              </Box>
              <Box
                sx={{
                  flex: 1,
                  border: '1px solid',
                  borderColor: reviewStatus === 'rejected' ? 'error.main' : 'grey.300',
                  bgcolor: reviewStatus === 'rejected' ? '#FEF2F2' : 'transparent',
                  borderRadius: 2,
                  p: 1.5,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onClick={() => setReviewStatus('rejected')}
              >
                <FormControlLabel
                  value="rejected"
                  control={<Radio size="small" color="error" />}
                  label={<Typography variant="body2" fontWeight={600} color="error.dark">ไม่ผ่าน (แจ้งแก้ไข)</Typography>}
                />
              </Box>
            </RadioGroup>
          </Box>

          <Collapse in={reviewStatus === 'rejected'}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {/* เหตุผล */}
              <Box sx={{ p: 2.5, borderRadius: 2, bgcolor: '#FEF2F2', border: '1px solid', borderColor: '#FECACA' }}>
                <Typography variant="body2" fontWeight={600} color="error.dark" sx={{ mb: 1.5 }}>
                  เหตุผลที่ไม่ผ่าน <Typography component="span" color="error.main">*</Typography>
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  minRows={3}
                  value={reviewReason}
                  onChange={(e) => setReviewReason(e.target.value)}
                  placeholder="ระบุสิ่งที่ต้องแก้ไข..."
                  sx={{ bgcolor: 'white', borderRadius: 1 }}
                />
              </Box>

              {/* กำหนดส่งแก้ไข */}
              <Box sx={{ p: 2.5, borderRadius: 2, bgcolor: '#FEF2F2', border: '1px solid', borderColor: '#FECACA' }}>
                <Typography variant="body2" fontWeight={600} color="error.dark" sx={{ mb: 1.5 }}>
                  กำหนดส่งแก้ไข (Deadline) <Typography component="span" color="error.main">*</Typography>
                </Typography>
                <Box sx={{ display: 'flex', gap: 1.5 }}>
                  <TextField
                    type="date"
                    size="small"
                    fullWidth
                    value={correctionDate}
                    onChange={(e) => setCorrectionDate(e.target.value)}
                    sx={{ bgcolor: 'white', borderRadius: 1 }}
                  />
                  <TextField
                    type="time"
                    size="small"
                    value={correctionTime}
                    onChange={(e) => setCorrectionTime(e.target.value)}
                    sx={{ width: 160, bgcolor: 'white', borderRadius: 1 }}
                  />
                </Box>
              </Box>
            </Box>
          </Collapse>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
        <Button onClick={() => onOpenChange(false)} color="inherit">
          ยกเลิก
        </Button>
        <Button
          variant="contained"
          onClick={onSubmit}
          startIcon={<AssignmentTurnedInIcon />}
          color={reviewStatus === 'rejected' ? 'error' : 'success'}
        >
          บันทึกผล
        </Button>
      </DialogActions>
    </Dialog>
  );
}
