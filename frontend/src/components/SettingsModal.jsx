import React, { useState, useEffect } from 'react';
import { notificationAPI } from '../lib/api';
import { toast } from 'sonner';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  TextField,
  MenuItem,
  Switch,
  Button,
  Chip,
  Divider,
  CircularProgress,
  Paper,
  Stack,
  IconButton,
  Alert,
} from '@mui/material';
import {
  NotificationsActive as BellIcon,
  Save as SaveIcon,
  Close as CloseIcon,
  Schedule as ClockIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  PowerSettingsNew as PowerIcon,
} from '@mui/icons-material';

const UNIT_OPTIONS = [
  { value: 'minutes', label: 'นาที' },
  { value: 'days', label: 'วัน' },
  { value: 'months', label: 'เดือน' },
];

export default function SettingsModal({ isOpen, onClose }) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    interval_value: 3,
    interval_unit: 'days',
    is_enabled: false,
    last_auto_sent: null,
  });
  const [originalSettings, setOriginalSettings] = useState(null);

  useEffect(() => {
    if (isOpen) {
      fetchSettings();
    }
  }, [isOpen]);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await notificationAPI.getSettings();
      if (res.success) {
        const data = {
          interval_value: res.data.interval_value ?? 3,
          interval_unit: res.data.interval_unit || 'days',
          is_enabled: !!res.data.is_enabled,
          last_auto_sent: res.data.last_auto_sent,
        };
        setSettings(data);
        setOriginalSettings({ ...data });
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
      // Still let user configure even if no settings exist yet
      setOriginalSettings({
        interval_value: 3,
        interval_unit: 'days',
        is_enabled: false,
        last_auto_sent: null,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (settings.interval_value < 1) {
      toast.error('ค่าความถี่ต้องมากกว่า 0');
      return;
    }

    setSaving(true);
    try {
      const res = await notificationAPI.updateSettings({
        interval_value: parseInt(settings.interval_value),
        interval_unit: settings.interval_unit,
        is_enabled: settings.is_enabled,
      });
      if (res.success) {
        toast.success(res.message || 'บันทึกการตั้งค่าเรียบร้อยแล้ว');
        setOriginalSettings({ ...settings });
      } else {
        toast.error('บันทึกไม่สำเร็จ');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('เกิดข้อผิดพลาดในการบันทึก');
    } finally {
      setSaving(false);
    }
  };

  const hasChanges = originalSettings
    ? settings.interval_value != originalSettings.interval_value ||
      settings.interval_unit !== originalSettings.interval_unit ||
      settings.is_enabled !== originalSettings.is_enabled
    : true;

  const getNextSendDate = () => {
    if (!settings.last_auto_sent || !settings.is_enabled) return null;
    const last = new Date(settings.last_auto_sent);
    const next = new Date(last);
    if (settings.interval_unit === 'minutes') {
      next.setMinutes(next.getMinutes() + settings.interval_value);
    } else if (settings.interval_unit === 'months') {
      next.setMonth(next.getMonth() + settings.interval_value);
    } else {
      next.setDate(next.getDate() + settings.interval_value);
    }
    return next;
  };

  const nextSend = getNextSendDate();
  const unitLabel = UNIT_OPTIONS.find(u => u.value === settings.interval_unit)?.label || settings.interval_unit;

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: { borderRadius: 3, overflow: 'hidden' },
      }}
    >
      {/* Header */}
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          py: 2,
          px: 3,
        }}
      >
        <BellIcon />
        <Box sx={{ flex: 1 }}>
          <Typography variant="h6" fontWeight={700} fontSize={18}>
            ตั้งค่าการแจ้งเตือนสถานะโครงการ
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.85, mt: 0.3 }}>
            ระบบแจ้งเตือนอัตโนมัติไปยังเจ้าของโครงการทุกคน
          </Typography>
        </Box>
        <IconButton size="small" onClick={onClose} sx={{ color: 'inherit' }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ px: 3, py: 3 }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Stack spacing={3}>
            {/* Toggle Card */}
            <Paper
              variant="outlined"
              onClick={() => setSettings(prev => ({ ...prev, is_enabled: !prev.is_enabled }))}
              sx={{
                p: 2.5,
                cursor: 'pointer',
                borderWidth: 2,
                borderColor: settings.is_enabled ? 'success.main' : 'divider',
                bgcolor: settings.is_enabled ? 'success.50' : 'grey.50',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderRadius: 2,
                '&:hover': {
                  borderColor: settings.is_enabled ? 'success.dark' : 'action.hover',
                  bgcolor: settings.is_enabled ? 'success.100' : 'grey.100',
                },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <PowerIcon
                  sx={{
                    fontSize: 28,
                    color: settings.is_enabled ? 'success.main' : 'text.disabled',
                  }}
                />
                <Box>
                  <Typography fontWeight={600} fontSize={15}>
                    {settings.is_enabled ? 'ระบบแจ้งเตือนเปิดอยู่' : 'ระบบแจ้งเตือนปิดอยู่'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" fontSize={13}>
                    {settings.is_enabled
                      ? 'ส่งแจ้งเตือนอัตโนมัติตามความถี่ที่กำหนด'
                      : 'คลิกเพื่อเปิดการแจ้งเตือนอัตโนมัติ'}
                  </Typography>
                </Box>
              </Box>
              <Switch
                checked={settings.is_enabled}
                color="success"
                onClick={(e) => e.stopPropagation()}
                onChange={() => setSettings(prev => ({ ...prev, is_enabled: !prev.is_enabled }))}
              />
            </Paper>

            {/* Frequency Setting */}
            <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                <ClockIcon sx={{ fontSize: 20, color: 'primary.main' }} />
                <Typography fontWeight={600} fontSize={15}>
                  ความถี่ในการแจ้งเตือน
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary" fontSize={13} sx={{ mb: 2 }}>
                กำหนดระยะเวลาที่ระบบจะส่งแจ้งเตือนสถานะโครงการไปยังเจ้าของโครงการทุกคนโดยอัตโนมัติ
              </Typography>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                  ส่งแจ้งเตือนทุก
                </Typography>
                <TextField
                  type="number"
                  size="small"
                  value={settings.interval_value}
                  onChange={(e) =>
                    setSettings(prev => ({
                      ...prev,
                      interval_value: Math.max(1, parseInt(e.target.value) || 1),
                    }))
                  }
                  inputProps={{ min: 1, max: 9999, style: { textAlign: 'center', fontWeight: 600 } }}
                  sx={{ width: 90 }}
                />
                <TextField
                  select
                  size="small"
                  value={settings.interval_unit}
                  onChange={(e) =>
                    setSettings(prev => ({ ...prev, interval_unit: e.target.value }))
                  }
                  sx={{ width: 120 }}
                >
                  {UNIT_OPTIONS.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Box>

              {/* Preview */}
              {settings.is_enabled && (
                <Alert severity="info" sx={{ mt: 2, borderRadius: 1.5 }} icon={<BellIcon fontSize="small" />}>
                  ระบบจะแจ้งเตือนทุก <strong>{settings.interval_value} {unitLabel}</strong> ไปยังเจ้าของโครงการทุกคน
                </Alert>
              )}
            </Paper>

            {/* Status Info */}
            <Paper
              variant="outlined"
              sx={{ p: 2.5, borderRadius: 2, bgcolor: 'grey.50' }}
            >
              <Typography
                variant="overline"
                color="text.secondary"
                fontWeight={700}
                fontSize={11}
                letterSpacing={1}
              >
                สถานะระบบ
              </Typography>
              <Stack spacing={1.5} sx={{ mt: 1.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">สถานะ:</Typography>
                  <Chip
                    icon={settings.is_enabled ? <CheckIcon /> : <WarningIcon />}
                    label={settings.is_enabled ? 'เปิดใช้งาน' : 'ปิดอยู่'}
                    color={settings.is_enabled ? 'success' : 'default'}
                    size="small"
                    variant={settings.is_enabled ? 'filled' : 'outlined'}
                  />
                </Box>
                <Divider />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">แจ้งเตือนล่าสุด:</Typography>
                  <Typography variant="body2" fontWeight={500}>
                    {settings.last_auto_sent
                      ? new Date(settings.last_auto_sent).toLocaleDateString('th-TH', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : 'ยังไม่เคยส่ง'}
                  </Typography>
                </Box>
                {nextSend && (
                  <>
                    <Divider />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" color="text.secondary">แจ้งเตือนถัดไป:</Typography>
                      <Typography variant="body2" fontWeight={600} color="primary.main">
                        {nextSend.toLocaleDateString('th-TH', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </Typography>
                    </Box>
                  </>
                )}
              </Stack>
            </Paper>

            {/* Info notes */}
            <Box sx={{ px: 0.5 }}>
              <Typography variant="body2" color="text.secondary" fontSize={12} sx={{ mb: 0.5 }}>
                • ส่งแจ้งเตือนสถานะทุกโครงการ (ยกเว้นเสร็จสิ้น) ไปยังเจ้าของโครงการ
              </Typography>
              <Typography variant="body2" color="text.secondary" fontSize={12} sx={{ mb: 0.5 }}>
                • การแจ้งเตือนระบุชื่อโครงการ สถานะปัจจุบัน และกำหนดส่ง (ถ้ามี)
              </Typography>
              <Typography variant="body2" color="text.secondary" fontSize={12}>
                • ระบบตรวจสอบทุก 5 นาที และจะส่งเมื่อถึงเวลาตามที่ตั้งค่า
              </Typography>
            </Box>
          </Stack>
        )}
      </DialogContent>

      <Divider />
      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <Button onClick={onClose} color="inherit" variant="outlined" sx={{ borderRadius: 2 }}>
          ปิด
        </Button>
        <Button
          onClick={handleSave}
          disabled={saving || !hasChanges}
          variant="contained"
          startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <SaveIcon />}
          sx={{ borderRadius: 2, px: 3 }}
        >
          {saving ? 'กำลังบันทึก...' : 'ยืนยันการตั้งค่า'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
