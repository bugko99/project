import React from 'react';
import { Box, Paper, Typography, Grid } from '@mui/material';

const statItems = [
  { key: 'waitAppt', label: 'รอนัดวันโครงการ', color: '#F59E0B', bg: '#FFFBEB' },
  { key: 'waitExpert', label: 'รอผู้ทรงตรวจสอบ', color: '#3B82F6', bg: '#EFF6FF' },
  { key: 'waitPickup', label: 'รอมารับเล่ม', color: '#F97316', bg: '#FFF7ED' },
  { key: 'pickedUpOrEditing', label: 'รับเล่มแล้ว/แก้ไข', color: '#EF4444', bg: '#FEF2F2' },
  { key: 'waitReview', label: 'รอตรวจสอบเล่ม', color: '#8B5CF6', bg: '#F5F3FF' },
  { key: 'completed', label: 'แล้วเสร็จ', color: '#22C55E', bg: '#F0FDF4' },
];

export default function SummaryCard({ title, stats }) {
  return (
    <Paper
      elevation={0}
      sx={{
        width: '100%',
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'grey.200',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ px: 3, py: 1.5, borderBottom: '1px solid', borderColor: 'grey.100', bgcolor: 'grey.50' }}>
        <Typography variant="subtitle1" fontWeight={700} textAlign="center" color="text.primary">
          {title}
        </Typography>
      </Box>
      <Box sx={{ p: 2 }}>
        <Grid container spacing={1.5}>
          {statItems.map((item) => (
            <Grid size={{ xs: 6, md: 4 }} key={item.key}>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: item.bg,
                  border: '1px solid',
                  borderColor: 'grey.100',
                  transition: 'transform 0.15s',
                  '&:hover': { transform: 'scale(1.04)' },
                }}
              >
                <Typography variant="h5" fontWeight={700} sx={{ color: item.color, mb: 0.25 }}>
                  {stats[item.key]}
                </Typography>
                <Typography variant="caption" color="text.secondary" textAlign="center">
                  {item.label}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Paper>
  );
}
