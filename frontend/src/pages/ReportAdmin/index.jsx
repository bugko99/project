
import React from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { getFileUrl } from '../../lib/utils';
import {
  Box,
  Typography,
  Paper,
  Avatar,
  Button,
  TextField,
  Stack,
  Chip,
  InputAdornment,
  CircularProgress,
  Badge,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Grid,
  Card,
  CardContent,
  Divider,
  Pagination as MuiPagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Alert,
  AlertTitle,
  Collapse,
  Tooltip,
} from '@mui/material';
import {
  Search as SearchIcon,
  Description as FileTextIcon,
  Person as PersonIcon,
  FilterAltOff as ResetIcon,
  Visibility as ViewIcon,
  Download as DownloadIcon,
  Close as CloseIcon,
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  HourglassEmpty as PendingIcon,
  Schedule as ScheduleIcon,
  RateReview as ReviewIcon,
  AssignmentTurnedIn as AssignmentIcon,
  Inbox as InboxIcon,
  Assessment as StatsIcon,
  History as HistoryIcon,
  ArrowForward as ArrowForwardIcon,
  ArrowBack as BackIcon,
  AttachMoney as MoneyIcon,
  CalendarMonth as CalendarIcon,
  Send as SendIcon,
  School as ExpertIcon,
  KeyboardArrowRight as ArrowRightIcon,
  FilterList as FilterListIcon,
  Flag as FlagIcon,
  EventNote as EventNoteIcon,
  Category as CategoryIcon,
  CalendarToday as CalendarTodayIcon,
} from '@mui/icons-material';
import useReportAdmin from './useReportAdmin';
import { getHistoryStatusLabel, getPeriodLabel, getReportStatusMeta } from './helpers';

const statusIconMap = {
  assignment: <AssignmentIcon sx={{ fontSize: 16 }} />,
  approve: <ApproveIcon sx={{ fontSize: 16 }} />,
  reject: <RejectIcon sx={{ fontSize: 16 }} />,
  pending: <PendingIcon sx={{ fontSize: 16 }} />,
  schedule: <ScheduleIcon sx={{ fontSize: 16 }} />,
  review: <ReviewIcon sx={{ fontSize: 16 }} />,
};

export default function ReportAdmin() {
  const navigate = useNavigate();
  const {
    loading,
    selectedReport,
    isReviewModalOpen,
    setIsReviewModalOpen,
    reviewComment,
    setReviewComment,
    presentationDate,
    setPresentationDate,
    reviewAction,
    setReviewAction,
    submitting,
    stats,
    activity,
    filters,
    currentPage,
    setCurrentPage,
    syncing,
    handleFilterChange,
    handleResetFilters,
    handleViewDetails,
    handleReviewSubmit,
    handleSyncCompletedProjects,
    totalPages,
    currentReports,
    hasActiveFilters,
    displayedHistory,
    isActionable,
  } = useReportAdmin();

  const statCards = [
    { label: 'รายงานทั้งหมด', value: stats.totalReports, icon: <FileTextIcon />, color: '#3b82f6', bg: '#eff6ff' },
    { label: 'รายงานของนักวิจัย', value: stats.researcherReports, icon: <PersonIcon />, color: '#f97316', bg: '#fff7ed' },
    { label: 'รออนุมัติขั้นสุดท้าย', value: stats.waitingApproval || 0, icon: <AssignmentIcon />, color: '#8b5cf6', bg: '#f5f3ff' },
  ];

  const getStatusChip = (report) => {
    const meta = getReportStatusMeta(report);
    return (
      <Chip
        icon={meta.iconKey ? statusIconMap[meta.iconKey] : null}
        label={meta.label}
        size="small"
        color={meta.color}
        variant={meta.variant === 'standard' ? undefined : meta.variant}
        sx={meta.sx}
      />
    );
  };

  return (
    <Layout>
      <Box sx={{ maxWidth: 1100, mx: 'auto' }}>
        {/* ===== Header ===== */}
        <Paper
          elevation={0}
          sx={{ p: 3, mb: 3, borderRadius: 3, background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)', color: 'white' }}
        >
          <Stack direction="row" alignItems="center" spacing={2}>
            <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: 52, height: 52 }}>
              <StatsIcon sx={{ fontSize: 28 }} />
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h5" fontWeight={700}>จัดการรายงานความก้าวหน้า</Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>ตรวจสอบ อนุมัติ และติดตามรายงานของนักวิจัย</Typography>
            </Box>
            <Tooltip title="ซิงค์สถานะโครงการที่รายงาน 12 เดือนอนุมัติแล้ว ให้เป็นสถานะเสร็จสิ้น">
              <Button
                variant="contained"
                size="small"
                onClick={handleSyncCompletedProjects}
                disabled={syncing}
                startIcon={syncing ? <CircularProgress size={16} color="inherit" /> : <ApproveIcon />}
                sx={{
                  bgcolor: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  textTransform: 'none',
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' },
                  whiteSpace: 'nowrap',
                }}
              >
                {syncing ? 'กำลังซิงค์...' : 'ซิงค์สถานะโครงการ'}
              </Button>
            </Tooltip>
          </Stack>
        </Paper>

        {/* ===== Stats ===== */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          {statCards.map((s, i) => (
            <Grid item xs={12} sm={4} key={i}>
              <Paper elevation={0} sx={{ p: 2.5, borderRadius: 3, border: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: s.bg, color: s.color, width: 48, height: 48 }}>{s.icon}</Avatar>
                <Box>
                  <Typography variant="h5" fontWeight={700}>{s.value}</Typography>
                  <Typography variant="caption" color="text.secondary">{s.label}</Typography>
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>

        {/* ===== Filters ===== */}
        <Paper elevation={0} sx={{ p: 2.5, mb: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
          {/* Filter Header */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <FilterListIcon sx={{ color: 'primary.main' }} />
              <Typography variant="subtitle1" fontWeight={700}>ตัวกรองข้อมูล</Typography>
              {hasActiveFilters && (
                <Chip label={`กรองอยู่`} size="small" color="primary" variant="outlined" sx={{ ml: 1 }} />
              )}
            </Box>
            <Button variant="text" color="inherit" size="small" startIcon={<ResetIcon />} onClick={handleResetFilters} disabled={!hasActiveFilters} sx={{ textTransform: 'none' }}>
              ล้างตัวกรองทั้งหมด
            </Button>
          </Box>

          {/* Row 1: Text search */}
          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={12} sm={6}>
              <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                <SearchIcon sx={{ fontSize: 16 }} /> ค้นหาชื่อโครงการ
              </Typography>
              <TextField
                fullWidth size="small" placeholder="พิมพ์ชื่อโครงการที่ต้องการค้นหา..."
                value={filters.project_name}
                onChange={e => handleFilterChange('project_name', e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 20, color: 'text.disabled' }} /></InputAdornment> }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                <PersonIcon sx={{ fontSize: 16 }} /> ค้นหานักวิจัย
              </Typography>
              <TextField
                fullWidth size="small" placeholder="พิมพ์ชื่อนักวิจัยที่ต้องการค้นหา..."
                value={filters.researcher_name}
                onChange={e => handleFilterChange('researcher_name', e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start"><PersonIcon sx={{ fontSize: 20, color: 'text.disabled' }} /></InputAdornment> }}
              />
            </Grid>
          </Grid>

          {/* Row 2: Dropdowns */}
          <Grid container spacing={2}>
            <Grid item xs={6} sm={6} md={3}>
              <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                <FlagIcon sx={{ fontSize: 16 }} /> สถานะรายงาน
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={filters.status}
                  onChange={e => handleFilterChange('status', e.target.value)}
                  displayEmpty
                  renderValue={(val) => {
                    if (!val) return <Typography color="text.secondary">-- เลือกสถานะ --</Typography>;
                    const map = { submitted: 'รอตรวจสอบเบื้องต้น', scheduled: 'นัดวันนำเสนอแล้ว', reviewing: 'กำลังดำเนินการ (ผู้ทรงฯ)', waiting_approval: 'รออนุมัติขั้นสุดท้าย', approved: 'อนุมัติแล้ว', rejected: 'ไม่อนุมัติ' };
                    return map[val] || val;
                  }}
                >
                  <MenuItem value="">ทั้งหมด</MenuItem>
                  <MenuItem value="submitted">รอตรวจสอบเบื้องต้น</MenuItem>
                  <MenuItem value="scheduled">นัดวันนำเสนอแล้ว</MenuItem>
                  <MenuItem value="reviewing">กำลังดำเนินการ (ผู้ทรงฯ)</MenuItem>
                  <MenuItem value="waiting_approval">รออนุมัติขั้นสุดท้าย</MenuItem>
                  <MenuItem value="approved">อนุมัติแล้ว</MenuItem>
                  <MenuItem value="rejected">ไม่อนุมัติ</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} sm={6} md={3}>
              <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                <EventNoteIcon sx={{ fontSize: 16 }} /> รอบรายงาน
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={filters.period}
                  onChange={e => handleFilterChange('period', e.target.value)}
                  displayEmpty
                  renderValue={(val) => {
                    if (!val) return <Typography color="text.secondary">-- เลือกรอบ --</Typography>;
                    const map = { '6': '6 เดือน', '12': '12 เดือน (ปิดโครงการ)' };
                    return map[val] || val;
                  }}
                >
                  <MenuItem value="">ทั้งหมด</MenuItem>
                  <MenuItem value="6">6 เดือน</MenuItem>
                  <MenuItem value="12">12 เดือน (ปิดโครงการ)</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} sm={6} md={3}>
              <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                <CategoryIcon sx={{ fontSize: 16 }} /> ประเภททุน
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={filters.funding_type}
                  onChange={e => handleFilterChange('funding_type', e.target.value)}
                  displayEmpty
                  renderValue={(val) => {
                    if (!val) return <Typography color="text.secondary">-- เลือกประเภท --</Typography>;
                    const map = { SF: 'Short-term Funding', FF: 'Full Funding' };
                    return map[val] || val;
                  }}
                >
                  <MenuItem value="">ทั้งหมด</MenuItem>
                  <MenuItem value="SF">Short-term Funding</MenuItem>
                  <MenuItem value="FF">Full Funding</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} sm={6} md={3}>
              <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                <CalendarTodayIcon sx={{ fontSize: 16 }} /> ปีงบประมาณ
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={filters.year}
                  onChange={e => handleFilterChange('year', e.target.value)}
                  displayEmpty
                  renderValue={(val) => {
                    if (!val) return <Typography color="text.secondary">-- เลือกปี --</Typography>;
                    return val;
                  }}
                >
                  <MenuItem value="">ทั้งหมด</MenuItem>
                  {[2569, 2568, 2567, 2566, 2565].map(y => <MenuItem key={y} value={y.toString()}>{y}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Paper>

        {/* ===== Report List ===== */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress /></Box>
        ) : currentReports.length === 0 ? (
          <Paper elevation={0} sx={{ py: 10, textAlign: 'center', borderRadius: 3, border: '2px dashed', borderColor: 'divider' }}>
            <InboxIcon sx={{ fontSize: 72, color: 'action.disabled', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" fontWeight={600}>ไม่พบรายการรายงาน</Typography>
            <Typography variant="body2" color="text.disabled" sx={{ mt: 0.5 }}>
              {hasActiveFilters ? 'ลองเปลี่ยนเงื่อนไขการค้นหาใหม่' : 'ยังไม่มีรายงานในระบบ'}
            </Typography>
            {hasActiveFilters && (
              <Button variant="text" startIcon={<ResetIcon />} onClick={handleResetFilters} sx={{ mt: 2 }}>ล้างตัวกรอง</Button>
            )}
          </Paper>
        ) : (
          <>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              แสดง {currentReports.length} จาก {filteredReports.length} รายงาน
            </Typography>

            <Stack spacing={2}>
              {currentReports.map(report => {
                const fiscalYear = report.project?.created_at ? new Date(report.project.created_at).getFullYear() + 543 : '-';
                return (
                  <Card
                    key={report.report_id}
                    elevation={0}
                    sx={{
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 3,
                      transition: 'all 0.2s',
                      '&:hover': { borderColor: 'primary.light', boxShadow: '0 4px 16px rgba(59,130,246,0.08)' },
                    }}
                  >
                    <CardContent sx={{ p: { xs: 2, md: 3 } }}>
                      <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }} spacing={2}>
                        {/* Left side */}
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
                            <Chip
                              label={report.project?.funding_type === 'SF' ? 'Short-term' : 'Full Funding'}
                              size="small"
                              variant="outlined"
                              sx={{ fontWeight: 500 }}
                            />
                            <Typography variant="caption" color="text.disabled">ปีงบประมาณ {fiscalYear}</Typography>
                          </Stack>
                          <Typography variant="subtitle1" fontWeight={700} noWrap sx={{ mb: 0.5 }}>
                            {report.project?.project_name}
                          </Typography>
                          <Stack direction="row" spacing={3}>
                            <Stack direction="row" alignItems="center" spacing={0.5}>
                              <PersonIcon sx={{ fontSize: 16, color: 'text.disabled' }} />
                              <Typography variant="caption" color="text.secondary">{report.researcher?.name}</Typography>
                            </Stack>
                            <Stack direction="row" alignItems="center" spacing={0.5}>
                              <CalendarIcon sx={{ fontSize: 16, color: 'text.disabled' }} />
                              <Typography variant="caption" color="text.secondary">รอบ {getPeriodLabel(report.period)}</Typography>
                            </Stack>
                          </Stack>
                        </Box>

                        {/* Right side */}
                        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ flexShrink: 0 }}>
                          {getStatusChip(report)}
                          {report.file_path && (
                            <Tooltip title="ดาวน์โหลดรายงาน">
                              <IconButton size="small" onClick={() => window.open(getFileUrl(report.file_path), '_blank')} sx={{ bgcolor: 'grey.100' }}>
                                <DownloadIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          <Button
                            variant="contained"
                            size="small"
                            startIcon={<ViewIcon />}
                            onClick={() => handleViewDetails(report)}
                            sx={{
                              textTransform: 'none',
                              fontWeight: 600,
                              borderRadius: 2,
                              background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                              '&:hover': { background: 'linear-gradient(135deg, #2563eb, #7c3aed)' },
                            }}
                          >
                            ตรวจสอบ
                          </Button>
                        </Stack>
                      </Stack>
                    </CardContent>
                  </Card>
                );
              })}
            </Stack>

            {totalPages > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <MuiPagination count={totalPages} page={currentPage} onChange={(_, p) => setCurrentPage(p)} color="primary" shape="rounded" showFirstButton showLastButton />
              </Box>
            )}
          </>
        )}

        {/* ===== Approval History ===== */}
        {activity.reports.length > 0 && (
          <Paper elevation={0} sx={{ mt: 4, borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 3, py: 2, bgcolor: 'grey.50', borderBottom: '1px solid', borderColor: 'divider' }}>
              <Stack direction="row" alignItems="center" spacing={1.5}>
                <HistoryIcon sx={{ color: 'text.secondary' }} />
                <Typography variant="subtitle1" fontWeight={700}>ประวัติการพิจารณารายงาน</Typography>
                <Chip label={activity.reports.length} size="small" />
              </Stack>
              <Button
                size="small"
                onClick={() => navigate('/admin/reports/history')}
                endIcon={<ArrowForwardIcon />}
                sx={{ textTransform: 'none' }}
              >
                ดูทั้งหมด ({activity.reports.length})
              </Button>
            </Stack>
            {displayedHistory.map((item, idx) => {
              const isRejected = item.status === 'rejected';
              return (
                <Box key={item.report_id}>
                  {idx > 0 && <Divider />}
                  <Stack direction="row" alignItems="center" spacing={2} sx={{ px: 3, py: 1.5, '&:hover': { bgcolor: 'action.hover' }, cursor: 'pointer', transition: '0.15s' }} onClick={() => handleViewDetails(item)}>
                    <Avatar sx={{ width: 32, height: 32, bgcolor: isRejected ? 'error.light' : 'success.light' }}>
                      {isRejected ? <RejectIcon sx={{ fontSize: 16, color: 'error.main' }} /> : <ApproveIcon sx={{ fontSize: 16, color: 'success.main' }} />}
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" fontWeight={600} noWrap>{item.project?.project_name}</Typography>
                      <Typography variant="caption" color="text.secondary">{item.researcher?.name || '-'}</Typography>
                    </Box>
                    <Chip label={getHistoryStatusLabel(item)} size="small" color={isRejected ? 'error' : 'success'} variant="outlined" />
                    <Typography variant="caption" color="text.disabled" sx={{ minWidth: 70, textAlign: 'right' }}>
                      {new Date(item.updated_at).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' })}
                    </Typography>
                  </Stack>
                </Box>
              );
            })}
          </Paper>
        )}
      </Box>

      {/* ===== Review Modal ===== */}
      <Dialog
        open={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3, maxHeight: '90vh' } }}
      >
        <DialogTitle sx={{ pb: 1, pr: 6 }}>
          <Typography variant="h6" fontWeight={700}>ตรวจสอบรายงานความก้าวหน้า</Typography>
          <IconButton onClick={() => setIsReviewModalOpen(false)} sx={{ position: 'absolute', right: 12, top: 12, color: 'text.secondary' }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <Divider />

        {selectedReport && (
          <DialogContent sx={{ pt: 2.5 }}>
            <Stack spacing={2.5}>
              {/* Description */}
              {selectedReport.description && (
                <Box>
                  <Typography variant="caption" color="text.secondary">ผลการดำเนินงาน</Typography>
                  <Paper variant="outlined" sx={{ p: 2, mt: 0.5, borderRadius: 2, bgcolor: 'grey.50' }}>
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{selectedReport.description}</Typography>
                  </Paper>
                </Box>
              )}

              {/* Info Grid */}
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
                  <Typography variant="caption" color="text.secondary">รอบรายงาน</Typography>
                  <Typography variant="body2" fontWeight={600} sx={{ mt: 0.3 }}>{getPeriodLabel(selectedReport.period)}</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">วันที่ส่ง</Typography>
                  <Typography variant="body2" fontWeight={600} sx={{ mt: 0.3 }}>
                    {selectedReport.submitted_date ? new Date(selectedReport.submitted_date).toLocaleDateString('th-TH') : '-'}
                  </Typography>
                </Box>
                {selectedReport.budget_request && (
                  <Box>
                    <Typography variant="caption" color="text.secondary">งบประมาณที่ขอเพิ่ม</Typography>
                    <Typography variant="body2" fontWeight={600} color="primary" sx={{ mt: 0.3 }}>
                      {Number(selectedReport.budget_request).toLocaleString()} บาท
                    </Typography>
                  </Box>
                )}
              </Box>

              {/* File */}
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>ไฟล์รายงาน</Typography>
                {selectedReport.file_path ? (
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<DownloadIcon />}
                    onClick={() => window.open(getFileUrl(selectedReport.file_path), '_blank')}
                    sx={{ textTransform: 'none', borderRadius: 2 }}
                  >
                    ดาวน์โหลดไฟล์รายงาน
                  </Button>
                ) : (
                  <Typography variant="body2" color="error">ไม่พบไฟล์รายงาน</Typography>
                )}
              </Box>

              {/* Expert Reviews */}
              {selectedReport.reviews && selectedReport.reviews.length > 0 && (
                <>
                  <Divider />
                  <Box>
                    <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
                      <ExpertIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
                      <Typography variant="subtitle2" fontWeight={700}>ความเห็นผู้ทรงคุณวุฒิ</Typography>
                    </Stack>
                    <Stack spacing={1.5}>
                      {selectedReport.reviews.map((review, index) => (
                        <Paper key={index} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                            <Typography variant="body2" fontWeight={600}>{review.expert?.name || 'ผู้ทรงคุณวุฒิ'}</Typography>
                            <Chip
                              label={review.recommendation === 'continue' ? 'เห็นควรอนุมัติ' : 'เห็นควรแก้ไข'}
                              size="small"
                              color={review.recommendation === 'continue' ? 'success' : 'error'}
                              variant="outlined"
                            />
                          </Stack>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{review.comments}</Typography>
                          {review.file_path && (
                            <Button
                              variant="text"
                              size="small"
                              startIcon={<DownloadIcon />}
                              onClick={() => window.open(getFileUrl(review.file_path), '_blank')}
                              sx={{ textTransform: 'none', p: 0, minWidth: 0 }}
                            >
                              ดาวน์โหลดไฟล์แนบจากผู้ทรงฯ
                            </Button>
                          )}
                          <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mt: 0.5 }}>
                            ประเมินเมื่อ: {new Date(review.reviewed_at).toLocaleDateString('th-TH')}
                          </Typography>
                        </Paper>
                      ))}
                    </Stack>
                  </Box>
                </>
              )}

              {/* Admin Action */}
              {isActionable(selectedReport) && (
                <>
                  <Divider />
                  <Box>
                    <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>การดำเนินการ (Admin)</Typography>
                    <Stack direction="row" spacing={1.5}>
                      <Button
                        fullWidth
                        variant={reviewAction === 'approve' ? 'contained' : 'outlined'}
                        color="success"
                        startIcon={<ApproveIcon />}
                        onClick={() => setReviewAction('approve')}
                        sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 2 }}
                      >
                        {selectedReport.status === 'submitted' ? 'รับเล่มและนัดนำเสนอ' :
                          selectedReport.status === 'scheduled' ? 'นำเสนอเสร็จสิ้น (ส่งผู้ทรงฯ)' :
                            'อนุมัติขั้นสุดท้าย'}
                      </Button>
                      <Button
                        fullWidth
                        variant={reviewAction === 'reject' ? 'contained' : 'outlined'}
                        color="error"
                        startIcon={<RejectIcon />}
                        onClick={() => setReviewAction('reject')}
                        sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 2 }}
                      >
                        ไม่อนุมัติ (ส่งคืนแก้ไข)
                      </Button>
                    </Stack>

                    {/* Schedule date input */}
                    <Collapse in={reviewAction === 'approve' && selectedReport.status === 'submitted'}>
                      <Box sx={{ mt: 2 }}>
                        <Typography variant="body2" fontWeight={600} sx={{ mb: 1 }}>
                          ระบุวันและเวลานำเสนอ <Typography component="span" color="error">*</Typography>
                        </Typography>
                        <TextField
                          fullWidth
                          type="datetime-local"
                          size="small"
                          value={presentationDate}
                          onChange={e => setPresentationDate(e.target.value)}
                          sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                        />
                      </Box>
                    </Collapse>

                    {/* Reject reason */}
                    <Collapse in={reviewAction === 'reject'}>
                      <Box sx={{ mt: 2 }}>
                        <Typography variant="body2" fontWeight={600} sx={{ mb: 1 }}>
                          เหตุผลที่ไม่อนุมัติ <Typography component="span" color="error">*</Typography>
                        </Typography>
                        <TextField
                          fullWidth
                          multiline
                          rows={4}
                          size="small"
                          placeholder="ระบุรายละเอียดสิ่งที่ต้องแก้ไข..."
                          value={reviewComment}
                          onChange={e => setReviewComment(e.target.value)}
                          sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                        />
                      </Box>
                    </Collapse>
                  </Box>
                </>
              )}
            </Stack>
          </DialogContent>
        )}

        <Divider />
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setIsReviewModalOpen(false)} color="inherit" sx={{ textTransform: 'none' }}>ยกเลิก</Button>
          {isActionable(selectedReport) && (
            <Button
              variant="contained"
              color={reviewAction === 'approve' ? 'success' : reviewAction === 'reject' ? 'error' : 'primary'}
              onClick={handleReviewSubmit}
              disabled={submitting || !reviewAction || (reviewAction === 'reject' && !reviewComment.trim()) || (reviewAction === 'approve' && selectedReport?.status === 'submitted' && !presentationDate)}
              startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : null}
              sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 2, minWidth: 160 }}
            >
              {submitting ? 'กำลังบันทึก...' : 'ยืนยันผลการตรวจสอบ'}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Layout>
  );
}