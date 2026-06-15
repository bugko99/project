import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { reportAPI } from '../../lib/api';
import { getFileUrl } from '../../lib/utils';
import {
  Box,
  Typography,
  Paper,
  Avatar,
  Stack,
  Chip,
  Divider,
  CircularProgress,
  TextField,
  InputAdornment,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Pagination as MuiPagination,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tooltip,
} from '@mui/material';
import {
  History as HistoryIcon,
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  Search as SearchIcon,
  ArrowBack as ArrowBackIcon,
  FilterAltOff as ResetIcon,
  Close as CloseIcon,
  Download as DownloadIcon,
  Description as FileTextIcon,
  Person as PersonIcon,
} from '@mui/icons-material';

const getPeriodLabel = (period) => {
  switch (period) {
    case '6': return '6 เดือน';
    case '12': return '12 เดือน (ปิดโครงการ)';
    default: return period;
  }
};

export default function HistoryReport() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [activity, setActivity] = useState({ reports: [], reviews: [] });
  const [selectedReport, setSelectedReport] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [yearFilter, setYearFilter] = useState('all');
  const [periodFilter, setPeriodFilter] = useState('all');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const activityRes = await reportAPI.getActivity();
      if (activityRes.success) setActivity(activityRes.data);
    } catch (error) {
      console.error('Error fetching report activity:', error);
    } finally {
      setLoading(false);
    }
  };

  // All reviewed reports
  const allHistory = useMemo(() => {
    return activity.reports || [];
  }, [activity.reports]);

  // Available years
  const availableYears = useMemo(() => {
    const years = new Set();
    allHistory.forEach(r => {
      years.add((new Date(r.updated_at).getFullYear() + 543).toString());
    });
    return [...years].sort((a, b) => b - a);
  }, [allHistory]);

  // Filtered history
  const filteredHistory = useMemo(() => {
    return allHistory.filter(item => {
      const isRejected = item.status === 'rejected';
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'approved' && !isRejected) ||
        (statusFilter === 'rejected' && isRejected);
      const fiscalYear = (new Date(item.updated_at).getFullYear() + 543).toString();
      const matchesYear = yearFilter === 'all' || fiscalYear === yearFilter;
      const projectName = item.project?.project_name || '';
      const researcherName = item.researcher?.name || '';
      const ownerName = item.project?.researcher?.name || '';
      const matchesSearch =
        projectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        researcherName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ownerName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesPeriod = periodFilter === 'all' || item.period === periodFilter;
      return matchesStatus && matchesYear && matchesSearch && matchesPeriod;
    });
  }, [allHistory, statusFilter, yearFilter, searchQuery, periodFilter]);

  // Pagination
  const totalPages = Math.ceil(filteredHistory.length / itemsPerPage);
  const paginatedHistory = filteredHistory.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, yearFilter, searchQuery, periodFilter]);

  const handleViewDetails = (report) => {
    setSelectedReport(report);
    setIsDetailOpen(true);
  };

  const handleReset = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setYearFilter('all');
    setPeriodFilter('all');
    setCurrentPage(1);
  };

  const hasActiveFilters = searchQuery || statusFilter !== 'all' || yearFilter !== 'all' || periodFilter !== 'all';

  return (
    <Layout>
      <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
        {/* Header */}
        <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={1.5}>
            <Stack direction="row" alignItems="center" spacing={1.5} sx={{ flex: 1, minWidth: 0 }}>
              <IconButton onClick={() => navigate('/admin/reports')} sx={{ bgcolor: 'grey.100', flexShrink: 0 }}>
                <ArrowBackIcon />
              </IconButton>
              <HistoryIcon sx={{ color: 'primary.main', fontSize: 28, flexShrink: 0 }} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography fontWeight={700} sx={{ fontSize: { xs: '1rem', sm: '1.25rem' }, lineHeight: 1.3 }}>ประวัติการพิจารณารายงาน</Typography>
                <Typography variant="body2" color="text.secondary">
                  รายการรายงานที่ผ่านการพิจารณาแล้วทั้งหมด
                </Typography>
              </Box>
            </Stack>
            <Chip label={`${filteredHistory.length} รายการ`} color="primary" variant="outlined" />
          </Stack>
        </Paper>

        {/* Filters */}
        <Paper elevation={0} sx={{ p: 2, mb: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="center">
            <TextField
              size="small"
              placeholder="ค้นหาชื่อโครงการ หรือ นักวิจัย..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              sx={{ flex: 1, minWidth: 200, '& .MuiOutlinedInput-root': { bgcolor: 'grey.50' } }}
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
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>สถานะ</InputLabel>
              <Select value={statusFilter} label="สถานะ" onChange={(e) => setStatusFilter(e.target.value)}>
                <MenuItem value="all">ทั้งหมด</MenuItem>
                <MenuItem value="approved">อนุมัติ</MenuItem>
                <MenuItem value="rejected">ไม่อนุมัติ</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 130 }}>
              <InputLabel>ปีงบประมาณ</InputLabel>
              <Select value={yearFilter} label="ปีงบประมาณ" onChange={(e) => setYearFilter(e.target.value)}>
                <MenuItem value="all">ทั้งหมด</MenuItem>
                {availableYears.map(y => (
                  <MenuItem key={y} value={y}>{y}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>รอบรายงาน</InputLabel>
              <Select value={periodFilter} label="รอบรายงาน" onChange={(e) => setPeriodFilter(e.target.value)}>
                <MenuItem value="all">ทั้งหมด</MenuItem>
                <MenuItem value="6">6 เดือน</MenuItem>
                <MenuItem value="12">12 เดือน</MenuItem>
              </Select>
            </FormControl>
            {hasActiveFilters && (
              <Button
                size="small"
                variant="outlined"
                color="inherit"
                startIcon={<ResetIcon />}
                onClick={handleReset}
                sx={{ textTransform: 'none' }}
              >
                ล้างตัวกรอง
              </Button>
            )}
          </Stack>
        </Paper>

        {/* History List */}
        <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 10 }}>
              <CircularProgress size={32} />
              <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
                กำลังโหลดข้อมูล...
              </Typography>
            </Box>
          ) : filteredHistory.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 10 }}>
              <HistoryIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
              <Typography variant="body1" color="text.secondary">
                ไม่พบประวัติการพิจารณาตามเงื่อนไขที่ระบุ
              </Typography>
            </Box>
          ) : (
            <>
              {paginatedHistory.map((item, idx) => {
                const isRejected = item.status === 'rejected';
                return (
                  <Box key={item.report_id}>
                    {idx > 0 && <Divider />}
                    <Stack
                      direction="row"
                      alignItems="flex-start"
                      spacing={1.5}
                      sx={{
                        px: { xs: 2, sm: 3 },
                        py: 2,
                        '&:hover': { bgcolor: 'action.hover' },
                        cursor: 'pointer',
                        transition: '0.15s',
                      }}
                      onClick={() => handleViewDetails(item)}
                    >
                      <Avatar sx={{ width: 38, height: 38, bgcolor: isRejected ? 'error.light' : 'success.light', flexShrink: 0, mt: 0.25 }}>
                        {isRejected
                          ? <RejectIcon sx={{ fontSize: 20, color: 'error.main' }} />
                          : <ApproveIcon sx={{ fontSize: 20, color: 'success.main' }} />}
                      </Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
                          <Typography variant="body2" fontWeight={600} sx={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {item.project?.project_name}
                          </Typography>
                          <Typography variant="caption" color="text.disabled" sx={{ flexShrink: 0, whiteSpace: 'nowrap' }}>
                            {new Date(item.updated_at).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' })}
                          </Typography>
                        </Box>
                        <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="wrap" sx={{ mb: 0.75 }}>
                          <Typography variant="caption" color="text.secondary">
                            นักวิจัย: {item.researcher?.name || '-'}
                          </Typography>
                          {item.project?.researcher && item.project.researcher.user_id !== item.researcher?.user_id && (
                            <Typography variant="caption" color="text.secondary">
                              | เจ้าของโครงการ: {item.project.researcher.name}
                            </Typography>
                          )}
                        </Stack>
                        <Stack direction="row" spacing={0.5} flexWrap="wrap" gap={0.5}>
                          <Chip
                            label={`รอบ ${getPeriodLabel(item.period)}`}
                            size="small"
                            variant="outlined"
                            color="info"
                          />
                          <Chip
                            label={isRejected ? 'ไม่อนุมัติ' : item.status === 'reviewing' ? 'อนุมัติ (ส่งผู้ทรงฯ)' : item.status === 'scheduled' ? 'นัดนำเสนอ' : item.status === 'expert_approved' ? 'ผู้ทรงฯ อนุมัติ' : 'อนุมัติแล้ว'}
                            size="small"
                            color={isRejected ? 'error' : 'success'}
                            variant="outlined"
                          />
                        </Stack>
                      </Box>
                    </Stack>
                  </Box>
                );
              })}

              {/* Pagination */}
              {totalPages > 1 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                  <MuiPagination
                    count={totalPages}
                    page={currentPage}
                    onChange={(e, page) => setCurrentPage(page)}
                    color="primary"
                    size="small"
                    showFirstButton
                    showLastButton
                  />
                </Box>
              )}
            </>
          )}
        </Paper>

        {/* Detail Modal */}
        <Dialog
          open={isDetailOpen}
          onClose={() => setIsDetailOpen(false)}
          maxWidth="sm"
          fullWidth
          PaperProps={{ sx: { borderRadius: 3, maxHeight: '90vh' } }}
        >
          <DialogTitle sx={{ pb: 1, pr: 6 }}>
            <Typography variant="h6" fontWeight={700}>รายละเอียดรายงาน</Typography>
            <IconButton onClick={() => setIsDetailOpen(false)} sx={{ position: 'absolute', right: 12, top: 12, color: 'text.secondary' }}>
              <CloseIcon />
            </IconButton>
          </DialogTitle>
          <Divider />

          {selectedReport && (
            <DialogContent sx={{ pt: 2.5 }}>
              <Stack spacing={2.5}>
                {selectedReport.description && (
                  <Box>
                    <Typography variant="caption" color="text.secondary">ผลการดำเนินงาน</Typography>
                    <Paper variant="outlined" sx={{ p: 2, mt: 0.5, borderRadius: 2, bgcolor: 'grey.50' }}>
                      <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{selectedReport.description}</Typography>
                    </Paper>
                  </Box>
                )}

                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">โครงการ</Typography>
                    <Typography variant="body2" fontWeight={600} sx={{ mt: 0.3 }}>{selectedReport.project?.project_name}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">นักวิจัย</Typography>
                    <Typography variant="body2" fontWeight={600} sx={{ mt: 0.3 }}>{selectedReport.researcher?.name}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">เจ้าของโครงการ</Typography>
                    <Typography variant="body2" fontWeight={600} sx={{ mt: 0.3 }}>{selectedReport.project?.researcher?.name || selectedReport.researcher?.name || '-'}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">รอบรายงาน</Typography>
                    <Typography variant="body2" fontWeight={600} sx={{ mt: 0.3 }}>{getPeriodLabel(selectedReport.period)}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">สถานะ</Typography>
                    <Box sx={{ mt: 0.3 }}>
                      <Chip
                        label={
                          selectedReport.status === 'reviewing' ? 'อนุมัติ (ส่งผู้ทรงฯ)'
                          : selectedReport.status === 'approved' ? 'อนุมัติแล้ว'
                          : 'ไม่อนุมัติ'
                        }
                        size="small"
                        color={(selectedReport.status === 'approved' || selectedReport.status === 'reviewing') ? 'success' : 'error'}
                        variant="outlined"
                      />
                    </Box>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">วันที่พิจารณา</Typography>
                    <Typography variant="body2" fontWeight={600} sx={{ mt: 0.3 }}>
                      {new Date(selectedReport.updated_at).toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </Typography>
                  </Box>
                </Box>

                {selectedReport.file_path && (
                  <Box>
                    <Typography variant="caption" color="text.secondary">ไฟล์แนบ</Typography>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<DownloadIcon />}
                      href={getFileUrl(selectedReport.file_path)}
                      target="_blank"
                      sx={{ mt: 0.5, textTransform: 'none' }}
                    >
                      ดาวน์โหลดไฟล์
                    </Button>
                  </Box>
                )}

                {selectedReport.productivity && (
                  <Box>
                    <Typography variant="caption" color="text.secondary">ผลผลิต</Typography>
                    <Paper variant="outlined" sx={{ p: 2, mt: 0.5, borderRadius: 2, bgcolor: 'grey.50' }}>
                      <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{selectedReport.productivity}</Typography>
                    </Paper>
                  </Box>
                )}
              </Stack>
            </DialogContent>
          )}

          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={() => setIsDetailOpen(false)} sx={{ textTransform: 'none' }}>ปิด</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Layout>
  );
}