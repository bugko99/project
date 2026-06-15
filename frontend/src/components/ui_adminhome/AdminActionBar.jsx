import React from 'react';
import {
  Box,
  Paper,
  TextField,
  InputAdornment,
  FormControl,
  Select,
  MenuItem,
  Button,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import StorageIcon from '@mui/icons-material/Storage';
import NotificationsIcon from '@mui/icons-material/Notifications';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

const statusOptions = [
  { value: 'all', label: 'ทั้งหมด', dotColor: '#9CA3AF' },
  { value: 'pending', label: 'รอตรวจสอบ', dotColor: '#FBBF24' },
  { value: 'approved', label: 'อนุมัติแล้ว', dotColor: '#4ADE80' },
  { value: 'in_progress', label: 'ดำเนินการ', dotColor: '#60A5FA' },
  { value: 'completed', label: 'เสร็จสิ้น', dotColor: '#6B7280' },
  { value: 'rejected', label: 'แก้ไข', dotColor: '#F87171' },
  { value: 'waiting_for_collection', label: 'รอรับเล่ม', dotColor: '#FB923C' },
  { value: 'collected', label: 'รับเล่มแล้ว', dotColor: '#2DD4BF' },
];

export default function AdminActionBar({
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  selectedProjectIds,
  setIsReviewModalOpen,
  setIsReceiveModalOpen,
  setIsCollectedModalOpen,
  setIsNotifModalOpen,
}) {
  const hasSelection = selectedProjectIds.length > 0;

  return (
    <Paper
      elevation={0}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        p: 2,
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'grey.200',
        position: 'sticky',
        top: 0,
        zIndex: 10,
        bgcolor: 'background.paper',
      }}
    >
      {/* Row 1: Search + Status Filter */}
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1.5, alignItems: { sm: 'center' } }}>
        <TextField
          size="small"
          placeholder="ค้นหาชื่อโครงการ หรือ นักวิจัย..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          sx={{ flex: 1, '& .MuiOutlinedInput-root': { bgcolor: 'grey.50' } }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" color="action" />
                </InputAdornment>
              ),
            },
          }}
        />
        <FormControl size="small" sx={{ minWidth: 160 }}>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            displayEmpty
            startAdornment={
              <InputAdornment position="start">
                <StorageIcon fontSize="small" color="action" />
              </InputAdornment>
            }
            sx={{ bgcolor: 'grey.50' }}
          >
            {statusOptions.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: opt.dotColor }} />
                  {opt.label}
                </Box>
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {/* Row 2: Action Buttons */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
        <Button
          variant={hasSelection ? 'contained' : 'outlined'}
          size="small"
          disabled={!hasSelection}
          onClick={() => setIsReviewModalOpen(true)}
          startIcon={<AssignmentTurnedInIcon />}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          ตรวจเล่ม {hasSelection && `(${selectedProjectIds.length})`}
        </Button>
        <Button
          variant="outlined"
          size="small"
          disabled={!hasSelection}
          onClick={() => setIsReceiveModalOpen(true)}
          startIcon={<MenuBookIcon />}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          นัดรับเล่ม {hasSelection && `(${selectedProjectIds.length})`}
        </Button>
        <Button
          variant="outlined"
          size="small"
          disabled={!hasSelection}
          onClick={() => setIsCollectedModalOpen(true)}
          startIcon={<CheckCircleIcon />}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          รับเล่มแล้ว {hasSelection && `(${selectedProjectIds.length})`}
        </Button>
        <Button
          variant="outlined"
          size="small"
          onClick={() => setIsNotifModalOpen(true)}
          startIcon={<NotificationsIcon />}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          ส่งแจ้งเตือน {hasSelection && `(${selectedProjectIds.length})`}
        </Button>
      </Box>
    </Paper>
  );
}
