import React from 'react';
import {
  Box,
  Typography,
  Paper,
  FormControl,
  Select,
  MenuItem,
  InputLabel,
} from '@mui/material';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';

export default function AdminHeaderSection({ selectedYear, setSelectedYear, filterYears }) {
  return (
    <Paper
      elevation={0}
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 2,
        p: 3,
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'grey.200',
      }}
    >
      <Box>
        <Typography variant="h5" fontWeight={700} color="text.primary">
          หน้าหลักผู้ดูแลระบบ
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          จัดการและติดตามสถานะโครงการวิจัย
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <CalendarMonthIcon fontSize="small" color="action" />
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel>ปีงบประมาณ</InputLabel>
          <Select
            value={selectedYear}
            label="ปีงบประมาณ"
            onChange={(e) => setSelectedYear(e.target.value)}
          >
            <MenuItem value="all">ทุกปี</MenuItem>
            {filterYears.map((year) => (
              <MenuItem key={year} value={year.toString()}>
                {year}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>
    </Paper>
  );
}
