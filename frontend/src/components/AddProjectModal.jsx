import React, { useState, useEffect } from 'react';
import { AlertCircle, Eye, FileText } from 'lucide-react';
import { projectAPI } from '../lib/api';
import { getFileUrl } from '../lib/utils';

// MUI imports
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import InputAdornment from '@mui/material/InputAdornment';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CloseIcon from '@mui/icons-material/Close';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import SaveIcon from '@mui/icons-material/Save';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';

export default function AddProjectModal({ isOpen, onClose, onSuccess, projectToEdit = null }) {
  const [formData, setFormData] = useState({
    project_name: '',
    description: '',
    funding_source: '',
    funding_type: 'SF',
    budget: ''
  });

  React.useEffect(() => {
    if (projectToEdit) {
      setFormData({
        project_name: projectToEdit.project_name || '',
        description: projectToEdit.description || '',
        funding_source: projectToEdit.funding_source || '',
        funding_type: projectToEdit.funding_type || 'SF',
        budget: projectToEdit.budget || ''
      });
      setFile(null);
    } else {
      setFormData({
        project_name: '',
        description: '',
        funding_source: '',
        funding_type: 'SF',
        budget: ''
      });
      setFile(null);
    }
  }, [projectToEdit, isOpen]);

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setPreviewUrl(null);
    }
  }, [file]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'budget' && value !== '' && parseFloat(value) < 0) {
      setFormData(prev => ({ ...prev, [name]: '0' }));
      return;
    }

    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.project_name.trim()) newErrors.project_name = 'กรุณากรอกชื่อโครงการ';
    if (!formData.description.trim()) newErrors.description = 'กรุณากรอกรายละเอียดโครงการ';
    if (!formData.funding_source.trim()) newErrors.funding_source = 'กรุณากรอกแหล่งทุน';
    if (!formData.budget) newErrors.budget = 'กรุณากรอกงบประมาณ';
    else if (parseFloat(formData.budget) <= 0) newErrors.budget = 'งบประมาณต้องมากกว่า 0';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setSubmitError('');

    try {
      const dataToSubmit = new FormData();
      dataToSubmit.append('project_name', formData.project_name);
      dataToSubmit.append('description', formData.description);
      dataToSubmit.append('funding_source', formData.funding_source);
      dataToSubmit.append('funding_type', formData.funding_type);
      dataToSubmit.append('budget', formData.budget);
      if (file) dataToSubmit.append('file', file);

      let response;
      if (projectToEdit) {
        response = await projectAPI.update(projectToEdit.project_id, dataToSubmit);
      } else {
        response = await projectAPI.create(dataToSubmit);
      }
      
      const isSuccess = response.success || (response && !response.error);
      if (isSuccess) {
        setFormData({ project_name: '', description: '', funding_source: '', funding_type: 'SF', budget: '' });
        setFile(null);
        setErrors({});
        if (onSuccess) onSuccess(response.data || response);
        onClose();
      }
    } catch (error) {
      console.error('Submit project error:', error);
      setSubmitError(error.response?.data?.message || 'เกิดข้อผิดพลาดในการส่งข้อมูล');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      setFormData({ project_name: '', description: '', funding_source: '', funding_type: 'SF', budget: '' });
      setFile(null);
      setErrors({});
      setSubmitError('');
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
          {projectToEdit ? <SaveIcon color="primary" /> : <AddCircleOutlineIcon color="primary" />}
          <Typography variant="h6" fontWeight={700}>
            {projectToEdit ? 'แก้ไขโครงการวิจัย' : 'เพิ่มโครงการวิจัยใหม่'}
          </Typography>
        </Box>
        <IconButton onClick={handleClose} size="small" disabled={loading}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ pt: 3 }}>
        <form id="add-project-form" onSubmit={handleSubmit}>
          <Stack spacing={3}>
            {/* Error Alert */}
            {submitError && (
              <Alert severity="error" variant="outlined" onClose={() => setSubmitError('')}>
                {submitError}
              </Alert>
            )}

            {/* ชื่อโครงการ */}
            <TextField
              label="ชื่อโครงการ"
              name="project_name"
              value={formData.project_name}
              onChange={handleChange}
              placeholder="ระบุชื่อโครงการ"
              disabled={loading}
              required
              fullWidth
              error={!!errors.project_name}
              helperText={errors.project_name}
              size="small"
            />

            {/* รายละเอียดโครงการ */}
            <TextField
              label="รายละเอียดโครงการ"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="อธิบายรายละเอียดของโครงการ"
              disabled={loading}
              required
              fullWidth
              multiline
              rows={4}
              error={!!errors.description}
              helperText={errors.description}
              size="small"
            />

            {/* แหล่งทุน */}
            <TextField
              label="แหล่งทุน"
              name="funding_source"
              value={formData.funding_source}
              onChange={handleChange}
              placeholder="เช่น สำนักงานคณะกรรมการวิจัยแห่งชาติ"
              disabled={loading}
              required
              fullWidth
              error={!!errors.funding_source}
              helperText={errors.funding_source}
              size="small"
            />

            {/* ประเภททุน + งบประมาณ */}
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                select
                label="ประเภททุน"
                name="funding_type"
                value={formData.funding_type}
                onChange={handleChange}
                disabled={loading}
                required
                sx={{ flex: 1 }}
                size="small"
              >
                <MenuItem value="SF">SF (Science Fund)</MenuItem>
                <MenuItem value="FF">FF (Free Fund)</MenuItem>
              </TextField>

              <TextField
                label="งบประมาณ (บาท)"
                name="budget"
                type="number"
                value={formData.budget}
                onChange={handleChange}
                placeholder="0.00"
                disabled={loading}
                required
                sx={{ flex: 1 }}
                error={!!errors.budget}
                helperText={errors.budget}
                size="small"
                InputProps={{
                  startAdornment: <InputAdornment position="start">฿</InputAdornment>,
                  inputProps: { min: 0, step: '0.01' }
                }}
              />
            </Box>

            {/* File Upload */}
            <Box>
              <Typography variant="body2" fontWeight={600} color="text.secondary" sx={{ mb: 1 }}>
                อัปโหลดไฟล์รายละเอียดโครงการ
              </Typography>
              <Button
                component="label"
                variant="outlined"
                startIcon={<CloudUploadIcon />}
                disabled={loading}
                sx={{ textTransform: 'none', borderStyle: 'dashed', py: 1.2, width: '100%' }}
              >
                {file ? file.name : 'เลือกไฟล์ (.pdf, .doc, .docx, .jpg, .png)'}
                <input
                  type="file"
                  hidden
                  onChange={handleFileChange}
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                />
              </Button>

              {file && previewUrl && (
                <Box sx={{ mt: 1 }}>
                  <a
                    href={previewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: '#2563eb', textDecoration: 'none' }}
                  >
                    <Eye style={{ width: 16, height: 16 }} />
                    ตรวจสอบไฟล์ที่เลือก ({file.name})
                  </a>
                </Box>
              )}

              {projectToEdit && projectToEdit.file_path && !file && (
                <Box sx={{ mt: 1 }}>
                  <a
                    href={getFileUrl(projectToEdit.file_path)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: '#2563eb', textDecoration: 'none' }}
                  >
                    <FileText style={{ width: 16, height: 16 }} />
                    ดูไฟล์เดิม: {projectToEdit.file_path.split(/[/\\]/).pop()}
                  </a>
                </Box>
              )}
            </Box>

            {/* Info Note */}
            <Alert severity="info" icon={<InfoOutlinedIcon />} variant="outlined">
              <Typography variant="body2">
                <strong>หมายเหตุ:</strong> หลังจากส่งข้อมูล โครงการจะถูกส่งไปยังผู้ดูแลระบบเพื่อพิจารณาอนุมัติ
                และมอบหมายผู้ทรงคุณวุฒิให้กับโครงการ สถานะโครงการจะเป็น "รอการอนุมัติ" จนกว่าจะได้รับการพิจารณา
              </Typography>
            </Alert>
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
          form="add-project-form"
          disabled={loading}
          variant="contained"
          color="primary"
          startIcon={projectToEdit ? <SaveIcon /> : <AddCircleOutlineIcon />}
          sx={{ textTransform: 'none', borderRadius: 2, px: 3 }}
        >
          {loading ? 'กำลังส่งข้อมูล...' : (projectToEdit ? 'บันทึกการแก้ไข' : 'สร้างโครงการ')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
