import React from 'react';
import { useNavigate } from 'react-router-dom';

// MUI imports
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { alpha } from '@mui/material/styles';

// MUI Icons
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CancelIcon from '@mui/icons-material/Cancel';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';

const MILESTONE_CONFIG = {
  approved:  { Icon: CheckCircleIcon,           color: '#16a34a', bg: '#f0fdf4' },
  submitted: { Icon: AccessTimeIcon,             color: '#ca8a04', bg: '#fefce8' },
  reviewing: { Icon: AccessTimeIcon,             color: '#2563eb', bg: '#eff6ff' },
  rejected:  { Icon: CancelIcon,                 color: '#dc2626', bg: '#fef2f2' },
  draft:     { Icon: RadioButtonUncheckedIcon,    color: '#9ca3af', bg: '#f9fafb' },
  upcoming:  { Icon: RadioButtonUncheckedIcon,    color: '#d1d5db', bg: '#f9fafb' },
};

const STATUS_CHIP = {
  pending:                  { label: 'รอพิจารณา',       color: '#ca8a04', bg: '#fefce8', border: '#fde68a' },
  approved:                 { label: 'อนุมัติแล้ว',       color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
  rejected:                 { label: 'ไม่อนุมัติ',        color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
  in_progress:              { label: 'กำลังดำเนินการ',   color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
  completed:                { label: 'เสร็จสิ้น',        color: '#9333ea', bg: '#faf5ff', border: '#e9d5ff' },
  waiting_for_collection:   { label: 'รอรับเล่ม',        color: '#ea580c', bg: '#fff7ed', border: '#fed7aa' },
  collected:                { label: 'รับเล่มแล้ว',      color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4' },
};

export default function ProjectTimelineRow({ project, onViewDetails }) {
  const navigate = useNavigate();
  const cfg = STATUS_CHIP[project.status] || STATUS_CHIP.pending;
  const fiscalYear = new Date(project.created_at).getFullYear() + 543;

  const isApproved = ['approved', 'in_progress', 'waiting_for_collection', 'collected', 'completed'].includes(project.status);

  const getMilestoneStatus = (period) => {
    const report = project.Reports?.find(r => r.period === period);
    if (!report) return 'upcoming';
    if (report.status === 'approved') return 'approved';
    if (report.status === 'submitted') return 'submitted';
    if (report.status === 'rejected') return 'rejected';
    return 'reviewing';
  };

  const renderMilestone = (period, label) => {
    const status = getMilestoneStatus(period);
    const m = MILESTONE_CONFIG[status] || MILESTONE_CONFIG.upcoming;
    const { Icon } = m;

    return (
      <Stack alignItems="center" spacing={0.5} sx={{ position: 'relative', zIndex: 1 }}>
        <Box
          sx={{
            width: 42,
            height: 42,
            borderRadius: '50%',
            bgcolor: m.bg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '2px solid',
            borderColor: alpha(m.color, 0.3),
            transition: 'transform 0.15s',
            '&:hover': { transform: 'scale(1.1)' },
          }}
        >
          <Icon sx={{ fontSize: 22, color: m.color }} />
        </Box>
        <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: 'nowrap', fontWeight: 500 }}>
          {label}
        </Typography>
      </Stack>
    );
  };

  return (
    <Card
      elevation={0}
      onClick={() => onViewDetails && onViewDetails(project)}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 3,
        cursor: 'pointer',
        transition: 'box-shadow 0.2s, transform 0.2s',
        '&:hover': { boxShadow: '0 4px 20px rgba(0,0,0,0.08)', transform: 'translateY(-2px)' },
      }}
    >
      <CardContent sx={{ p: 3 }}>
        {/* Header */}
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 0.5 }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="subtitle1" fontWeight={700} noWrap sx={{ color: 'text.primary' }}>
              {project.project_name}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.3 }}>
              ปีงบประมาณ {fiscalYear} &bull; {project.funding_type === 'SF' ? 'SF' : 'FF'}
            </Typography>
          </Box>
          <Chip
            label={cfg.label}
            size="small"
            sx={{
              ml: 2,
              fontWeight: 600,
              fontSize: 12,
              bgcolor: cfg.bg,
              color: cfg.color,
              border: `1px solid ${cfg.border}`,
              borderRadius: 1.5,
            }}
          />
        </Stack>

        {/* Timeline */}
        <Box sx={{ mt: 3, position: 'relative' }}>
          {/* Progress Line */}
          <Box
            sx={{
              position: 'absolute',
              top: 21,
              left: 21,
              right: 21,
              height: 3,
              bgcolor: 'divider',
              borderRadius: 4,
              zIndex: 0,
            }}
          />
          {/* Filled progress line */}
          {(() => {
            const periods = ['6', '12'];
            let filled = 0;
            for (const p of periods) {
              const s = getMilestoneStatus(p);
              if (s === 'approved') filled++;
              else break;
            }
            const pct = filled > 0 ? (filled / periods.length) * 100 : 0;
            return pct > 0 ? (
              <Box
                sx={{
                  position: 'absolute',
                  top: 21,
                  left: 21,
                  width: `calc(${pct}% - 42px)`,
                  height: 3,
                  bgcolor: '#16a34a',
                  borderRadius: 4,
                  zIndex: 0,
                  transition: 'width 0.4s ease',
                }}
              />
            ) : null;
          })()}

          <Stack direction="row" justifyContent="space-between">
            {renderMilestone('6', '6 เดือน')}
            {renderMilestone('12', '12 เดือน')}
          </Stack>
        </Box>

        {/* Actions */}
        <Stack direction="row" spacing={1.5} sx={{ mt: 3 }}>
          {isApproved && (
            <Button
              variant="outlined"
              size="small"
              onClick={(e) => { e.stopPropagation(); navigate(`/researcher/projects/${project.project_id}/report`); }}
              sx={{
                textTransform: 'none',
                fontSize: 13,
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
      </CardContent>
    </Card>
  );
}
