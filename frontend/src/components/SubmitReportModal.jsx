import React, { useState } from 'react';
import { Upload, FileText, Eye } from 'lucide-react';
import { reportAPI } from '../lib/api';

// MUI imports
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import InputAdornment from '@mui/material/InputAdornment';
import Chip from '@mui/material/Chip';
import CloseIcon from '@mui/icons-material/Close';
import SendIcon from '@mui/icons-material/Send';
import DescriptionIcon from '@mui/icons-material/Description';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import VisibilityIcon from '@mui/icons-material/Visibility';

export default function SubmitReportModal({ isOpen, onClose, onSuccess, project, period, periodLabel, editingReport }) {
  const [file, setFile] = useState(null);
  const [description, setDescription] = useState('');
  const [budgetRequest, setBudgetRequest] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isEditing = !!editingReport;

  // Pre-fill fields when editing
  React.useEffect(() => {
    if (editingReport && isOpen) {
      setDescription(editingReport.description || '');
      setBudgetRequest(editingReport.budget_request ? String(editingReport.budget_request) : '');
      setFile(null);
      setError('');
    } else if (!isOpen) {
      setFile(null);
      setDescription('');
      setBudgetRequest('');
      setError('');
    }
  }, [editingReport, isOpen]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.type !== 'application/pdf') {
        setError('กรุณาอัปโหลดไฟล์ PDF เท่านั้น');
        setFile(null);
        return;
      }
      if (selectedFile.size > 10 * 1024 * 1024) {
        setError('ขนาดไฟล์ต้องไม่เกิน 10MB');
        setFile(null);
        return;
      }
      setFile(selectedFile);
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isEditing && !file) {
      setError('กรุณาเลือกไฟล์รายงาน');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (isEditing) {
        // Update existing report
        const formData = new FormData();
        formData.append('description', description);
        formData.append('budget_request', budgetRequest);
        if (file) {
          formData.append('file', file);
        }
        const response = await reportAPI.update(editingReport.report_id, formData);
        if (response.success) {
          if (onSuccess) onSuccess(response.data);
          handleClose();
        }
      } else {
        // Submit new report
        const formData = new FormData();
        formData.append('project_id', project.project_id);
        formData.append('period', period);
        formData.append('file', file);
        formData.append('description', description);
        formData.append('budget_request', budgetRequest);

        const response = await reportAPI.submit(formData);

        if (response.success) {
          if (onSuccess) onSuccess(response.data);
          handleClose();
        }
      }
    } catch (error) {
      console.error('Submit report error:', error);
      setError(error.response?.data?.message || 'เกิดข้อผิดพลาดในการส่งรายงาน');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      setFile(null);
      setDescription('');
      setBudgetRequest('');
      setError('');
      onClose();
    }
  };

  return (
    <Dialog
      open={isOpen}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: { borderRadius: 3, maxHeight: '90vh' }
      }}
    >
      {/* Title Bar */}
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <DescriptionIcon color="primary" />
          <Typography variant="h6" fontWeight={700}>
            {isEditing ? 'แก้ไขรายงาน' : 'ส่งรายงานความก้าวหน้า'} ({periodLabel})
          </Typography>
        </Box>
        <IconButton onClick={handleClose} size="small" disabled={loading}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ pt: 3 }}>
        <form id="submit-report-form" onSubmit={handleSubmit}>
          <Stack spacing={3}>
            {/* Error Alert */}
            {error && (
              <Alert severity="error" variant="outlined" onClose={() => setError('')}>
                {error}
              </Alert>
            )}

            {/* Project Info Card */}
            <Box sx={{
              bgcolor: 'primary.50',
              background: 'linear-gradient(135deg, #eff6ff 0%, #f0f4ff 100%)',
              p: 2.5,
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'primary.100',
            }}>
              <Typography variant="subtitle2" fontWeight={700} color="primary.dark" gutterBottom>
                {project?.project_name}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="body2" color="primary.main">
                  งวดการรายงาน:
                </Typography>
                <Chip label={periodLabel} size="small" color="primary" variant="outlined" />
              </Box>
            </Box>

            {/* รายละเอียด */}
            <TextField
              label="รายละเอียด / ผลการดำเนินงาน"
              placeholder="ระบุรายละเอียดผลการดำเนินงาน..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              multiline
              rows={4}
              fullWidth
              size="small"
            />

            {/* งบประมาณ */}
            <TextField
              label="งบประมาณที่ต้องการเบิกเพิ่ม (บาท)"
              type="number"
              placeholder="ระบุจำนวนเงิน (ถ้ามี)"
              value={budgetRequest}
              onChange={(e) => {
                const val = e.target.value;
                if (val !== '' && parseFloat(val) < 0) {
                  setBudgetRequest('0');
                } else {
                  setBudgetRequest(val);
                }
              }}
              fullWidth
              size="small"
              InputProps={{
                startAdornment: <InputAdornment position="start">฿</InputAdornment>,
                inputProps: { min: 0, step: '0.01' }
              }}
            />

            {/* File Upload Area */}
            <Box>
              <Typography variant="body2" fontWeight={600} color="text.secondary" sx={{ mb: 1.5 }}>
                ไฟล์รายงาน (PDF) {!isEditing && <span style={{ color: '#ef4444' }}>*</span>}
                {isEditing && <span style={{ color: '#6b7280', fontWeight: 400 }}> (เลือกไฟล์ใหม่หากต้องการเปลี่ยน)</span>}
              </Typography>

              <Box
                component="label"
                htmlFor="report-file-upload"
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 1,
                  p: 4,
                  borderRadius: 2,
                  border: '2px dashed',
                  borderColor: file ? 'primary.main' : 'grey.300',
                  bgcolor: file ? 'primary.50' : 'grey.50',
                  cursor: loading ? 'default' : 'pointer',
                  transition: 'all 0.2s',
                  '&:hover': loading ? {} : {
                    borderColor: 'primary.main',
                    bgcolor: 'primary.50',
                  },
                }}
              >
                <input
                  id="report-file-upload"
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                  disabled={loading}
                />

                {file ? (
                  <>
                    <InsertDriveFileIcon sx={{ fontSize: 44, color: 'primary.main' }} />
                    <Typography variant="body2" fontWeight={600}>{file.name}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </Typography>
                    <Typography variant="caption" color="primary.main" sx={{ mt: 0.5 }}>
                      คลิกเพื่อเปลี่ยนไฟล์
                    </Typography>
                  </>
                ) : (
                  <>
                    <CloudUploadIcon sx={{ fontSize: 44, color: 'grey.400' }} />
                    <Typography variant="body2" fontWeight={600}>คลิกเพื่ออัปโหลดไฟล์</Typography>
                    <Typography variant="caption" color="text.secondary">
                      รองรับไฟล์ PDF ขนาดไม่เกิน 10MB
                    </Typography>
                  </>
                )}
              </Box>

              {file && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1.5 }}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<VisibilityIcon />}
                    onClick={() => window.open(URL.createObjectURL(file), '_blank')}
                    sx={{ textTransform: 'none', borderRadius: 2 }}
                  >
                    ตรวจสอบไฟล์
                  </Button>
                </Box>
              )}
            </Box>
          </Stack>
        </form>
      </DialogContent>

      <Divider />

      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <Button
          onClick={handleClose}
          disabled={loading}
          variant="outlined"
          color="inherit"
          sx={{ textTransform: 'none', borderRadius: 2 }}
        >
          ยกเลิก
        </Button>
        <Button
          type="submit"
          form="submit-report-form"
          disabled={loading || (!isEditing && !file)}
          variant="contained"
          color="primary"
          startIcon={<SendIcon />}
          sx={{ textTransform: 'none', borderRadius: 2, px: 3 }}
        >
          {loading ? 'กำลังส่งข้อมูล...' : isEditing ? 'บันทึกการแก้ไข' : 'ยืนยันการส่งรายงาน'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
