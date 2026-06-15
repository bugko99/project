import React from 'react';
import { useNavigate } from 'react-router-dom';
import { getFileUrl } from '../lib/utils';

// MUI imports
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import { alpha } from '@mui/material/styles';

// MUI Icons
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import DescriptionIcon from '@mui/icons-material/Description';
import SendIcon from '@mui/icons-material/Send';

const STATUS_CONFIG = {
  pending:                  { label: 'รอพิจารณา',       color: '#ca8a04', bg: '#fefce8', border: '#fde68a' },
  approved:                 { label: 'อนุมัติแล้ว',       color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
  rejected:                 { label: 'ไม่อนุมัติ',        color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
  in_progress:              { label: 'กำลังดำเนินการ',   color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
  completed:                { label: 'เสร็จสิ้น',        color: '#9333ea', bg: '#faf5ff', border: '#e9d5ff' },
  waiting_for_collection:   { label: 'รอรับเล่ม',        color: '#ea580c', bg: '#fff7ed', border: '#fed7aa' },
  collected:                { label: 'รับเล่มแล้ว',      color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4' },
};

const getStatusChip = (status) => {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  return (
    <Chip
      label={cfg.label}
      size="small"
      sx={{
        fontWeight: 600,
        fontSize: 12,
        bgcolor: cfg.bg,
        color: cfg.color,
        border: `1px solid ${cfg.border}`,
        borderRadius: 1.5,
      }}
    />
  );
};

export default function ProjectCard({ project, onEdit, onDelete, onViewDetails }) {
  const navigate = useNavigate();
  const fiscalYear = new Date(project.created_at).getFullYear() + 543;

  const isApproved = ['approved', 'in_progress', 'waiting_for_collection', 'collected', 'completed'].includes(project.status);

  const getCurrentRound = () => {
    if (!project.Reports || project.Reports.length === 0) return '3 เดือน';
    const periods = ['3', '6', '12', 'final'];
    const labels = { '3': '3 เดือน', '6': '6 เดือน', '12': '12 เดือน', 'final': 'ฉบับสมบูรณ์' };
    const sortedReports = [...project.Reports].sort((a, b) => periods.indexOf(a.period) - periods.indexOf(b.period));
    const lastReport = sortedReports[sortedReports.length - 1];
    if (lastReport.status === 'approved') {
      const nextIndex = periods.indexOf(lastReport.period) + 1;
      return nextIndex < periods.length ? labels[periods[nextIndex]] : 'เสร็จสิ้น';
    }
    return labels[lastReport.period];
  };

  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleString('th-TH', {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });

  const AlertBox = ({ icon: Icon, color, title, children }) => (
    <Box
      sx={{
        bgcolor: alpha(color, 0.06),
        border: '1px solid',
        borderColor: alpha(color, 0.2),
        borderRadius: 2,
        px: 2,
        py: 1.5,
        mb: 1,
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.3 }}>
        <Icon sx={{ fontSize: 18, color }} />
        <Typography variant="caption" fontWeight={700} sx={{ color }}>{title}</Typography>
      </Stack>
      <Typography variant="body2" fontWeight={600} sx={{ pl: 3.5, color }}>{children}</Typography>
    </Box>
  );

  return (
    <Card
      elevation={0}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 3,
        transition: 'box-shadow 0.2s, transform 0.2s',
        '&:hover': { boxShadow: '0 4px 20px rgba(0,0,0,0.08)', transform: 'translateY(-2px)' },
      }}
    >
      {/* Header */}
      <Box sx={{ px: 3, pt: 2.5, pb: 1.5 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant="subtitle1"
              fontWeight={700}
              sx={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                color: 'text.primary',
              }}
              title={project.project_name}
            >
              {project.project_name}
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                mt: 0.3,
                lineHeight: 1.5,
              }}
              title={project.description}
            >
              {project.description}
            </Typography>
          </Box>
          <Box sx={{ flexShrink: 0 }}>{getStatusChip(project.status)}</Box>
        </Stack>
      </Box>

      {/* Content */}
      <CardContent sx={{ px: 3, py: 1.5, flex: 1 }}>
        {/* Status Alerts */}
        {project.status === 'waiting_for_collection' && project.collection_date && (
          <AlertBox icon={AccessTimeIcon} color="#ea580c" title="กำหนดรับเล่ม">
            {formatDate(project.collection_date)}
          </AlertBox>
        )}

        {project.status === 'collected' && project.deadline_date && (
          <AlertBox icon={AccessTimeIcon} color="#0d9488" title="ระยะเวลาส่งรายงาน">
            {formatDate(project.deadline_date)}
          </AlertBox>
        )}

        {project.deadline_date && ['in_progress', 'waiting_for_collection', 'rejected'].includes(project.status) && (
          <AlertBox icon={CalendarTodayIcon} color="#dc2626" title={project.status === 'waiting_for_collection' ? 'สิ้นสุด' : 'กำหนดส่งงาน'}>
            {formatDate(project.deadline_date)}
          </AlertBox>
        )}

        {/* Info rows */}
        <Stack spacing={1} sx={{ mt: 1 }}>
          <InfoRow icon={<CalendarTodayIcon sx={{ fontSize: 17 }} />} label={`ปีงบประมาณ ${fiscalYear}`} />
          <InfoRow
            icon={<AccessTimeIcon sx={{ fontSize: 17 }} />}
            label={<>รอบรายงานปัจจุบัน: <Box component="span" sx={{ fontWeight: 600, color: 'primary.main' }}>{getCurrentRound()}</Box></>}
          />
          <InfoRow icon={<AttachMoneyIcon sx={{ fontSize: 17 }} />} label={`ประเภท: ${project.funding_type === 'SF' ? 'Short-term Funding' : 'Full Funding'}`} />

          {(project.reviewers && project.reviewers.length > 0) ? (
            <Typography variant="body2" color="text.secondary">
              <Box component="span" sx={{ fontWeight: 600, color: 'text.primary' }}>ผู้ทรงคุณวุฒิ:</Box> {project.reviewers.map(r => r.name).join(', ')}
            </Typography>
          ) : project.expert && (
            <Typography variant="body2" color="text.secondary">
              <Box component="span" sx={{ fontWeight: 600, color: 'text.primary' }}>ผู้เชี่ยวชาญ:</Box> {project.expert.name}
            </Typography>
          )}

          <Typography variant="body2" color="text.secondary">
            <Box component="span" sx={{ fontWeight: 600, color: 'text.primary' }}>งบประมาณ:</Box> {Number(project.budget).toLocaleString()} บาท
          </Typography>

          {/* Attached File */}
          {project.file_path && (
            <Stack direction="row" alignItems="center" spacing={1}>
              <DescriptionIcon sx={{ fontSize: 17, color: 'primary.main' }} />
              <Typography
                variant="body2"
                component="a"
                href={getFileUrl(project.file_path)}
                target="_blank"
                rel="noopener noreferrer"
                sx={{ color: 'primary.main', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
              >
                เอกสารแนบโครงการ
              </Typography>
            </Stack>
          )}
        </Stack>

        {/* Admin Comment */}
        {project.rejection_reason && (
          <Box
            sx={{
              mt: 2,
              p: 2,
              bgcolor: (theme) => alpha(theme.palette.error.main, 0.06),
              border: '1px solid',
              borderColor: (theme) => alpha(theme.palette.error.main, 0.15),
              borderRadius: 2,
            }}
          >
            <Stack direction="row" spacing={1} alignItems="flex-start">
              <ChatBubbleOutlineIcon sx={{ fontSize: 16, color: 'error.main', mt: 0.3, flexShrink: 0 }} />
              <Box>
                <Typography variant="caption" fontWeight={700} color="error.main">ความเห็นจากผู้ดูแลระบบ:</Typography>
                <Typography variant="caption" color="error.dark" sx={{ display: 'block', mt: 0.3 }}>{project.rejection_reason}</Typography>
              </Box>
            </Stack>
          </Box>
        )}
      </CardContent>

      {/* Footer */}
      <Divider />
      <CardActions sx={{ px: 3, py: 1.5, justifyContent: 'space-between' }}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Typography variant="caption" color="text.secondary">
            รายงาน: {project.reportCount || 0} รายการ
          </Typography>
        </Stack>

        <Stack direction="row" alignItems="center" spacing={0.5}>
          {(project.status === 'pending' || project.status === 'rejected') && onEdit && (
            <Tooltip title="แก้ไขโครงการ" arrow>
              <IconButton
                size="small"
                onClick={() => onEdit(project)}
                sx={{ color: '#ea580c', '&:hover': { bgcolor: alpha('#ea580c', 0.08) } }}
              >
                <EditIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
          )}

          {(project.status === 'pending' || project.status === 'rejected') && onDelete && (
            <Tooltip title="ลบโครงการ" arrow>
              <IconButton
                size="small"
                onClick={() => onDelete(project)}
                sx={{ color: 'error.main', '&:hover': { bgcolor: (theme) => alpha(theme.palette.error.main, 0.08) } }}
              >
                <DeleteIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
          )}

          {isApproved && (
            <Button
              variant="outlined"
              size="small"
              startIcon={<SendIcon sx={{ fontSize: 15 }} />}
              onClick={(e) => { e.stopPropagation(); navigate(`/researcher/projects/${project.project_id}/report`); }}
              sx={{
                textTransform: 'none',
                fontSize: 12,
                borderRadius: 2,
                borderColor: 'primary.light',
                color: 'primary.main',
                '&:hover': { bgcolor: (theme) => alpha(theme.palette.primary.main, 0.06) },
              }}
            >
              ส่งรายงาน
            </Button>
          )}
        </Stack>
      </CardActions>
    </Card>
  );
}

function InfoRow({ icon, label }) {
  return (
    <Stack direction="row" alignItems="center" spacing={1}>
      <Box sx={{ color: 'text.disabled', display: 'flex' }}>{icon}</Box>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
    </Stack>
  );
}
