import React, { useState, useEffect } from 'react';
import { userAPI } from '../lib/api';
import { getFileUrl } from '../lib/utils';
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  Chip,
  Avatar,
  Divider,
  TextField,
  Checkbox,
  CircularProgress,
  IconButton,
  Alert,
  AlertTitle,
  Paper,
} from '@mui/material';
import {
  Close as CloseIcon,
  CheckCircle as CheckIcon,
  Cancel as RejectIcon,
  Person as PersonIcon,
  AttachMoney as MoneyIcon,
  AccountBalance as FundingIcon,
  Category as TypeIcon,
  Description as FileTextIcon,
  CloudUpload as UploadIcon,
  ArrowBack as BackIcon,
  HowToReg as ExpertIcon,
  Download as DownloadIcon,
  HourglassEmpty as PendingIcon,
} from '@mui/icons-material';

export default function ProjectDetailsModal({ isOpen, onClose, project, onApprove, onReject }) {
  const [mode, setMode] = useState('view'); // view, approve, reject
  const [experts, setExperts] = useState([]);
  const [selectedExperts, setSelectedExperts] = useState([]);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectFile, setRejectFile] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && mode === 'approve') {
      fetchExperts();
    }
  }, [isOpen, mode]);

  useEffect(() => {
    if (!isOpen) {
      setMode('view');
      setSelectedExperts([]);
      setRejectReason('');
      setRejectFile(null);
    }
  }, [isOpen, project]);

  const fetchExperts = async () => {
    try {
      const response = await userAPI.getAll('Expert');
      setExperts(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching experts:', error);
    }
  };

  const handleApproveSubmit = async () => {
    if (selectedExperts.length === 0) {
      return;
    }
    setLoading(true);
    await onApprove(project.project_id, selectedExperts);
    setLoading(false);
    onClose();
  };

  const handleRejectSubmit = async () => {
    if (!rejectReason) return;
    setLoading(true);
    const formData = new FormData();
    formData.append('reason', rejectReason);
    if (rejectFile) {
      formData.append('file', rejectFile);
    }
    await onReject(project.project_id, formData);
    setLoading(false);
    onClose();
  };

  const toggleExpert = (expertId) => {
    setSelectedExperts(prev =>
      prev.includes(expertId)
        ? prev.filter(id => id !== expertId)
        : [...prev, expertId]
    );
  };

  if (!project) return null;

  const InfoRow = ({ icon, label, value }) => (
    <Stack direction="row" spacing={2} alignItems="flex-start">
      <Box sx={{ color: 'text.disabled', mt: 0.2 }}>{icon}</Box>
      <Box>
        <Typography variant="caption" color="text.secondary">{label}</Typography>
        <Typography variant="body2" fontWeight={500}>{value || '-'}</Typography>
      </Box>
    </Stack>
  );

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{ sx: { borderRadius: 3, maxHeight: '90vh' } }}
    >
      {/* ===== Title ===== */}
      <DialogTitle sx={{ pb: 1, pr: 6 }}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          {mode !== 'view' && (
            <IconButton size="small" onClick={() => setMode('view')} sx={{ mr: 0.5 }}>
              <BackIcon fontSize="small" />
            </IconButton>
          )}
          <Typography variant="h6" fontWeight={700}>
            {mode === 'view' ? 'รายละเอียดโครงการ' :
              mode === 'approve' ? 'อนุมัติโครงการ' : 'ไม่อนุมัติโครงการ'}
          </Typography>
        </Stack>
        <IconButton
          onClick={onClose}
          sx={{ position: 'absolute', right: 12, top: 12, color: 'text.secondary' }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ pt: 2.5 }}>
        {/* ===== VIEW MODE ===== */}
        {mode === 'view' && (
          <Stack spacing={2.5}>
            {/* Project Name */}
            <Box>
              <Typography variant="caption" color="text.secondary">ชื่อโครงการ</Typography>
              <Typography variant="subtitle1" fontWeight={700} sx={{ mt: 0.3 }}>
                {project.project_name}
              </Typography>
            </Box>

            {/* Status */}
            <Box>
              <Chip
                icon={<PendingIcon sx={{ fontSize: 16 }} />}
                label="รอพิจารณา"
                color="warning"
                size="small"
                variant="outlined"
              />
            </Box>

            {/* Description */}
            {project.description && (
              <Box>
                <Typography variant="caption" color="text.secondary">รายละเอียด</Typography>
                <Typography variant="body2" sx={{ mt: 0.3, whiteSpace: 'pre-wrap', color: 'text.primary' }}>
                  {project.description}
                </Typography>
              </Box>
            )}

            <Divider />

            {/* Info Grid */}
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <InfoRow
                icon={<PersonIcon sx={{ fontSize: 20 }} />}
                label="นักวิจัย"
                value={project.researcher?.name}
              />
              <InfoRow
                icon={<MoneyIcon sx={{ fontSize: 20 }} />}
                label="งบประมาณ"
                value={project.budget ? `${Number(project.budget).toLocaleString()} บาท` : '-'}
              />
              <InfoRow
                icon={<FundingIcon sx={{ fontSize: 20 }} />}
                label="แหล่งทุน"
                value={project.funding_source}
              />
              <InfoRow
                icon={<TypeIcon sx={{ fontSize: 20 }} />}
                label="ประเภททุน"
                value={project.funding_type === 'SF' ? 'Short-term Funding' : 'Full Funding'}
              />
            </Box>

            {/* Attached File */}
            {project.file_path && (
              <>
                <Divider />
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                    เอกสารแนบ
                  </Typography>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<DownloadIcon />}
                    href={getFileUrl(project.file_path)}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ textTransform: 'none', borderRadius: 2 }}
                  >
                    ดาวน์โหลดเอกสารโครงการ
                  </Button>
                </Box>
              </>
            )}
          </Stack>
        )}

        {/* ===== APPROVE MODE ===== */}
        {mode === 'approve' && (
          <Stack spacing={2.5}>
            <Alert severity="info" variant="outlined" sx={{ borderRadius: 2 }}>
              <AlertTitle sx={{ fontWeight: 700 }}>เลือกผู้ทรงคุณวุฒิ</AlertTitle>
              กรุณาเลือกผู้ทรงคุณวุฒิเพื่อทำการประเมินโครงการ (เลือกได้มากกว่า 1 ท่าน)
            </Alert>

            <Paper variant="outlined" sx={{ borderRadius: 2, maxHeight: 280, overflow: 'auto' }}>
              {experts.length > 0 ? experts.map((expert, idx) => {
                const isSelected = selectedExperts.includes(expert.user_id);
                return (
                  <Box key={expert.user_id}>
                    {idx > 0 && <Divider />}
                    <Stack
                      direction="row"
                      alignItems="center"
                      spacing={2}
                      sx={{
                        px: 2,
                        py: 1.5,
                        cursor: 'pointer',
                        bgcolor: isSelected ? 'primary.50' : 'transparent',
                        '&:hover': { bgcolor: isSelected ? 'primary.50' : 'action.hover' },
                        transition: 'background 0.15s',
                      }}
                      onClick={() => toggleExpert(expert.user_id)}
                    >
                      <Checkbox
                        checked={isSelected}
                        size="small"
                        color="primary"
                        sx={{ p: 0 }}
                      />
                      <Avatar sx={{ width: 36, height: 36, bgcolor: isSelected ? 'primary.main' : 'grey.300', fontSize: 14 }}>
                        {expert.name?.charAt(0)}
                      </Avatar>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="body2" fontWeight={600}>{expert.name}</Typography>
                        <Typography variant="caption" color="text.secondary">{expert.email}</Typography>
                      </Box>
                      {isSelected && (
                        <Chip label="เลือกแล้ว" size="small" color="primary" variant="outlined" />
                      )}
                    </Stack>
                  </Box>
                );
              }) : (
                <Box sx={{ py: 6, textAlign: 'center' }}>
                  <ExpertIcon sx={{ fontSize: 48, color: 'action.disabled', mb: 1 }} />
                  <Typography variant="body2" color="text.secondary">ไม่พบข้อมูลผู้ทรงคุณวุฒิ</Typography>
                </Box>
              )}
            </Paper>

            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="caption" color="text.secondary">
                ผู้ทรงคุณวุฒิทั้งหมด {experts.length} ท่าน
              </Typography>
              <Typography variant="caption" color="primary" fontWeight={600}>
                เลือกแล้ว {selectedExperts.length} ท่าน
              </Typography>
            </Stack>

            {selectedExperts.length === 0 && (
              <Alert severity="warning" variant="outlined" sx={{ borderRadius: 2 }}>
                กรุณาเลือกผู้ทรงคุณวุฒิอย่างน้อย 1 ท่าน
              </Alert>
            )}
          </Stack>
        )}

        {/* ===== REJECT MODE ===== */}
        {mode === 'reject' && (
          <Stack spacing={2.5}>
            <Alert severity="error" variant="outlined" sx={{ borderRadius: 2 }}>
              <AlertTitle sx={{ fontWeight: 700 }}>ไม่อนุมัติโครงการ</AlertTitle>
              กรุณาระบุเหตุผลในการไม่อนุมัติโครงการนี้
            </Alert>

            <Box>
              <Typography variant="body2" fontWeight={600} sx={{ mb: 1 }}>
                เหตุผล <Typography component="span" color="error">*</Typography>
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={4}
                placeholder="ระบุเหตุผลที่ไม่อนุมัติ..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              />
            </Box>

            <Box>
              <Typography variant="body2" fontWeight={600} sx={{ mb: 1 }}>
                แนบไฟล์เอกสาร (ถ้ามี)
              </Typography>
              <Paper
                variant="outlined"
                sx={{
                  p: 3,
                  borderRadius: 2,
                  borderStyle: 'dashed',
                  textAlign: 'center',
                  cursor: 'pointer',
                  position: 'relative',
                  '&:hover': { bgcolor: 'action.hover' },
                }}
              >
                <input
                  type="file"
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }}
                  onChange={(e) => setRejectFile(e.target.files[0])}
                />
                <UploadIcon sx={{ fontSize: 36, color: 'action.disabled', mb: 0.5 }} />
                <Typography variant="body2" color="text.secondary">
                  {rejectFile ? rejectFile.name : 'คลิกเพื่อเลือกไฟล์ หรือลากไฟล์มาวาง'}
                </Typography>
              </Paper>
            </Box>
          </Stack>
        )}
      </DialogContent>

      <Divider />

      {/* ===== Actions ===== */}
      <DialogActions sx={{ px: 3, py: 2 }}>
        {mode === 'view' ? (
          <>
            <Button onClick={onClose} color="inherit" sx={{ textTransform: 'none' }}>
              ปิด
            </Button>
            <Box sx={{ flex: 1 }} />
            {project.status === 'pending' && (
              <>
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<RejectIcon />}
                  onClick={() => setMode('reject')}
                  sx={{ textTransform: 'none', borderRadius: 2 }}
                >
                  ไม่อนุมัติ
                </Button>
                <Button
                  variant="contained"
                  color="success"
                  startIcon={<CheckIcon />}
                  onClick={() => setMode('approve')}
                  sx={{ textTransform: 'none', borderRadius: 2, ml: 1 }}
                >
                  อนุมัติ
                </Button>
              </>
            )}
          </>
        ) : (
          <>
            <Button onClick={() => setMode('view')} color="inherit" sx={{ textTransform: 'none' }}>
              ย้อนกลับ
            </Button>
            <Box sx={{ flex: 1 }} />
            <Button
              variant="contained"
              color={mode === 'approve' ? 'success' : 'error'}
              onClick={mode === 'approve' ? handleApproveSubmit : handleRejectSubmit}
              disabled={loading || (mode === 'approve' && selectedExperts.length === 0) || (mode === 'reject' && !rejectReason)}
              startIcon={loading ? <CircularProgress size={16} color="inherit" /> : (mode === 'approve' ? <CheckIcon /> : <RejectIcon />)}
              sx={{ textTransform: 'none', borderRadius: 2, minWidth: 120 }}
            >
              {loading ? 'กำลังบันทึก...' : 'ยืนยัน'}
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
}
