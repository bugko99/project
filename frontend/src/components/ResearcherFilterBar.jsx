import React from 'react';

// MUI imports
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import { alpha } from '@mui/material/styles';

// MUI Icons
import FilterListIcon from '@mui/icons-material/FilterList';
import RestartAltIcon from '@mui/icons-material/RestartAlt';

export default function ResearcherFilterBar({ filters, onFilterChange, onReset, filterOptions }) {
  const currentYear = new Date().getFullYear();
  const years = filterOptions.years || [currentYear, currentYear - 1, currentYear - 2];

  const handleValueChange = (key, value) => {
    const newVal = value === 'all' ? '' : value;
    onFilterChange({ ...filters, [key]: newVal });
  };

  return (
    <Card
      elevation={0}
      sx={{
        mb: 3,
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 3,
        overflow: 'visible',
      }}
    >
      {/* Header */}
      <Box
        sx={{
          px: 3,
          py: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: (theme) => alpha(theme.palette.primary.main, 0.03),
        }}
      >
        <FilterListIcon sx={{ fontSize: 22, color: 'text.secondary' }} />
        <Typography variant="subtitle1" fontWeight={700}>
          ตัวกรองข้อมูล
        </Typography>
      </Box>

      <CardContent sx={{ px: 3, py: 2.5 }}>
        <Grid container spacing={2.5}>
          {/* Year Filter */}
          <Grid size={{ xs: 12, md: 3 }}>
            <FormControl fullWidth size="small">
              <InputLabel>ปีงบประมาณ</InputLabel>
              <Select
                value={filters.year ? String(filters.year) : 'all'}
                label="ปีงบประมาณ"
                onChange={(e) => handleValueChange('year', e.target.value)}
                sx={{ borderRadius: 2 }}
              >
                <MenuItem value="all">ทุกปี</MenuItem>
                {years.map((year) => (
                  <MenuItem key={year} value={String(year)}>{year}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Funding Type Filter */}
          <Grid size={{ xs: 12, md: 3 }}>
            <FormControl fullWidth size="small">
              <InputLabel>ประเภททุน</InputLabel>
              <Select
                value={filters.funding_type || 'all'}
                label="ประเภททุน"
                onChange={(e) => handleValueChange('funding_type', e.target.value)}
                sx={{ borderRadius: 2 }}
              >
                <MenuItem value="all">ทั้งหมด</MenuItem>
                <MenuItem value="SF">SF (Short-term Funding)</MenuItem>
                <MenuItem value="FF">FF (Full Funding)</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Status Filter */}
          <Grid size={{ xs: 12, md: 3 }}>
            <FormControl fullWidth size="small">
              <InputLabel>สถานะ</InputLabel>
              <Select
                value={filters.status || 'all'}
                label="สถานะ"
                onChange={(e) => handleValueChange('status', e.target.value)}
                sx={{ borderRadius: 2 }}
              >
                {[
                  { value: 'all', label: 'ทั้งหมด', dotColor: '#9CA3AF' },
                  { value: 'pending', label: 'รอตรวจสอบ', dotColor: '#FBBF24' },
                  { value: 'approved', label: 'อนุมัติแล้ว', dotColor: '#4ADE80' },
                  { value: 'in_progress', label: 'กำลังดำเนินการ', dotColor: '#60A5FA' },
                  { value: 'completed', label: 'เสร็จสิ้น', dotColor: '#6B7280' },
                  { value: 'rejected', label: 'แก้ไข', dotColor: '#F87171' },
                  { value: 'waiting_for_collection', label: 'รอรับเล่ม', dotColor: '#FB923C' },
                  { value: 'collected', label: 'รับเล่มแล้ว', dotColor: '#2DD4BF' },
                ].map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: opt.dotColor, flexShrink: 0 }} />
                      {opt.label}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Report Round Filter */}
          <Grid size={{ xs: 12, md: 3 }}>
            <FormControl fullWidth size="small">
              <InputLabel>รอบรายงาน</InputLabel>
              <Select
                value={filters.reportRound || 'all'}
                label="รอบรายงาน"
                onChange={(e) => handleValueChange('reportRound', e.target.value)}
                sx={{ borderRadius: 2 }}
              >
                <MenuItem value="all">ทั้งหมด</MenuItem>
                <MenuItem value="6">6 เดือน</MenuItem>
                <MenuItem value="12">12 เดือน (รวมปิดเล่ม)</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>

        {/* Reset Button */}
        <Stack direction="row" justifyContent="flex-end" sx={{ mt: 2 }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<RestartAltIcon />}
            onClick={onReset}
            sx={{
              textTransform: 'none',
              borderRadius: 2,
              px: 2.5,
              borderColor: 'divider',
              color: 'text.secondary',
              '&:hover': { borderColor: 'text.secondary', bgcolor: 'action.hover' },
            }}
          >
            รีเซ็ตตัวกรอง
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}
