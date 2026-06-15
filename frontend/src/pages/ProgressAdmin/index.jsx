import Layout from '../../components/Layout';
import {
  Box, Paper, Stack, Avatar, Typography, IconButton,
  Button, Chip, Grid, Divider, CircularProgress,
  Dialog, DialogTitle, DialogContentText, DialogActions, DialogContent,
  TextField, Tooltip, alpha, LinearProgress,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ChatIcon from '@mui/icons-material/Chat';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import DescriptionIcon from '@mui/icons-material/Description';
import StorageIcon from '@mui/icons-material/Storage';
import PersonIcon from '@mui/icons-material/Person';
import BusinessIcon from '@mui/icons-material/Business';
import DownloadIcon from '@mui/icons-material/Download';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import AssignmentIcon from '@mui/icons-material/Assignment';
import SchoolIcon from '@mui/icons-material/School';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import TimelineIcon from '@mui/icons-material/Timeline';
import GroupIcon from '@mui/icons-material/Group';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import useProgressAdmin from './useProgressAdmin';
import { getCompletedReportsCount, getProgressColor, getProgressValue, getStatusMeta } from './helpers';

export default function ProgressAdmin() {
  const getStatusChip = (status) => {
    const cfg = getStatusMeta(status);
    return <Chip label={cfg.label} color={cfg.color} size="small" variant="filled" sx={{ fontWeight: 600 }} />;
  };

  const {
    navigate,
    project,
    loading,
    isNotifModalOpen,
    setIsNotifModalOpen,
    notifMessage,
    setNotifMessage,
    handleSendNotification,
  } = useProgressAdmin();

  if (loading) {
    return (
      <Layout>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
          <CircularProgress />
        </Box>
      </Layout>
    );
  }

  if (!project) return null;

  // Sort reports: Newest first
  const reports = [...(project.Reports || [])].sort((a, b) =>
    new Date(b.created_at) - new Date(a.created_at)
  );
  const completedReports = getCompletedReportsCount(reports);

  return (
    <Layout>
      <Box sx={{ px: { xs: 2, md: 3 }, py: 3, maxWidth: 1400, mx: 'auto', bgcolor: '#f1f5f9', minHeight: '100vh' }}>

        {/* ── Header Banner ── */}
        <Paper
          elevation={0}
          sx={{
            mb: 3, borderRadius: 4, overflow: 'hidden',
            background: 'linear-gradient(135deg, #1e40af 0%, #4f46e5 60%, #7c3aed 100%)',
            color: 'white',
            boxShadow: '0 8px 32px rgba(79,70,229,0.25)',
          }}
        >
          <Box sx={{ px: 3, pt: 3, pb: 2 }}>
            <Stack direction="row" alignItems="flex-start" spacing={2}>
              <IconButton
                onClick={() => navigate('/dashboard')}
                sx={{ bgcolor: 'rgba(255,255,255,0.15)', color: 'white', mt: 0.5, flexShrink: 0, '&:hover': { bgcolor: 'rgba(255,255,255,0.28)' } }}
              >
                <ArrowBackIcon />
              </IconButton>
              <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.18)', width: 56, height: 56, flexShrink: 0 }}>
                <TimelineIcon sx={{ fontSize: 28 }} />
              </Avatar>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Stack direction="row" alignItems="center" spacing={1.5} flexWrap="wrap" sx={{ mb: 0.5 }}>
                  <Typography variant="h5" fontWeight={800} sx={{ lineHeight: 1.2 }}>
                    {project.project_name}
                  </Typography>
                  {getStatusChip(project.status)}
                </Stack>
                <Typography variant="body2" sx={{ opacity: 0.82, mb: 1.5 }}>
                  ติดตามความก้าวหน้าโครงการ
                </Typography>
                <Stack spacing={0.5}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="caption" sx={{ opacity: 0.8 }}>ความคืบหน้าโดยรวม</Typography>
                    <Typography variant="caption" fontWeight={700}>{getProgressValue(project.status)}%</Typography>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={getProgressValue(project.status)}
                    color={getProgressColor(project.status)}
                    sx={{ height: 6, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.2)', '& .MuiLinearProgress-bar': { borderRadius: 3 } }}
                  />
                </Stack>
              </Box>
            </Stack>
          </Box>
          <Box sx={{ bgcolor: 'rgba(0,0,0,0.18)', px: 3, py: 1.5 }}>
            <Grid container spacing={2}>
              {[
                { icon: <AccountBalanceWalletIcon sx={{ fontSize: 18 }} />, label: 'งบประมาณ', value: `฿ ${Number(project.budget).toLocaleString()}` },
                { icon: <AssignmentIcon sx={{ fontSize: 18 }} />, label: 'ประเภททุน', value: project.funding_type === 'SF' ? 'SF – Short Fund' : 'FF – Full Fund' },
                { icon: <DescriptionIcon sx={{ fontSize: 18 }} />, label: 'รายงานที่ส่ง', value: `${reports.length} ฉบับ` },
                { icon: <CheckCircleOutlineIcon sx={{ fontSize: 18 }} />, label: 'ผ่านการตรวจแล้ว', value: `${completedReports} ฉบับ` },
              ].map((s, i) => (
                <Grid item xs={6} sm={3} key={i}>
                  <Stack direction="row" alignItems="center" spacing={0.75}>
                    <Box sx={{ opacity: 0.75 }}>{s.icon}</Box>
                    <Box>
                      <Typography variant="caption" sx={{ opacity: 0.7, display: 'block', lineHeight: 1 }}>{s.label}</Typography>
                      <Typography variant="body2" fontWeight={700}>{s.value}</Typography>
                    </Box>
                  </Stack>
                </Grid>
              ))}
            </Grid>
          </Box>
        </Paper>

        <Grid container spacing={3} alignItems="flex-start" sx={{ mb: 3 }}>

          {/* ══ LEFT – Researcher info + Report timeline ══ */}
          <Grid item xs={12} lg={8}>
            <Stack spacing={3}>

              {/* Researcher Card */}
              <Paper elevation={0} sx={{ borderRadius: 3, bgcolor: 'white', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
                <Box sx={{ p: 3 }}>
                  <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2.5 }}>
                    <PersonIcon sx={{ color: '#3b82f6' }} />
                    <Typography variant="h6" fontWeight={700}>ข้อมูลนักวิจัย</Typography>
                  </Stack>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2.5} alignItems={{ sm: 'center' }}>
                    <Avatar
                      sx={{ bgcolor: '#dbeafe', color: '#1d4ed8', width: 64, height: 64, fontWeight: 800, fontSize: '1.6rem', flexShrink: 0, border: '3px solid #bfdbfe' }}
                    >
                      {(project.researcher?.name || 'U').charAt(0)}
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6" fontWeight={700}>{project.researcher?.name}</Typography>
                      <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mt: 0.5 }}>
                        <BusinessIcon sx={{ fontSize: 15, color: 'text.secondary' }} />
                        <Typography variant="body2" color="text.secondary">{project.researcher?.affiliation || 'ไม่ระบุสังกัด'}</Typography>
                      </Stack>
                      <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mt: 0.25 }}>
                        <SchoolIcon sx={{ fontSize: 15, color: 'text.secondary' }} />
                        <Typography variant="body2" color="text.secondary">{project.researcher?.email || 'ไม่ระบุอีเมล'}</Typography>
                      </Stack>
                    </Box>
                  </Stack>
                </Box>
              </Paper>

              {/* Project Description */}
              <Paper elevation={0} sx={{ borderRadius: 3, bgcolor: 'white', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
                <Box sx={{ px: 3, pt: 2.5, pb: 1.5 }}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <FolderOpenIcon sx={{ fontSize: 20, color: '#6366f1' }} />
                    <Typography variant="h6" fontWeight={700}>รายละเอียดโครงการ</Typography>
                  </Stack>
                </Box>
                <Divider />
                <Box sx={{ p: 3 }}>
                  {project.description ? (
                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.9, whiteSpace: 'pre-wrap' }}>
                      {project.description}
                    </Typography>
                  ) : (
                    <Typography variant="body2" color="text.disabled" sx={{ fontStyle: 'italic' }}>ไม่มีรายละเอียดโครงการ</Typography>
                  )}
                </Box>
              </Paper>

              {/* Report History Timeline */}
              <Paper elevation={0} sx={{ borderRadius: 3, bgcolor: 'white', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
                <Box sx={{ px: 3, pt: 2.5, pb: 1.5 }}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Stack direction="row" alignItems="center" spacing={1}>
                    <DescriptionIcon sx={{ fontSize: 22, color: '#6366f1' }} />
                    <Typography variant="h6" fontWeight={700}>ประวัติการส่งรายงาน</Typography>
                  </Stack>
                  <Chip
                    label={`${reports.length} รายการ`}
                    size="small"
                    sx={{ bgcolor: '#ede9fe', color: '#5b21b6', fontWeight: 600 }}
                  />
                </Stack>
                </Box>
                <Divider />
                <Box sx={{ p: 3 }}>
                  {reports.length === 0 ? (
                    <Box sx={{ textAlign: 'center', py: 5, bgcolor: 'grey.50', borderRadius: 2, border: '2px dashed', borderColor: 'divider' }}>
                      <FolderOpenIcon sx={{ fontSize: 40, color: 'text.disabled', mb: 1 }} />
                      <Typography color="text.secondary" fontWeight={500}>ยังไม่มีการส่งรายงานความก้าวหน้า</Typography>
                      <Typography variant="caption" color="text.disabled">รายงานที่นักวิจัยส่งจะแสดงที่นี่</Typography>
                    </Box>
                  ) : (
                    <Box sx={{ position: 'relative', pl: 3.5, borderLeft: '2px solid', borderColor: 'divider' }}>
                      {reports.map((report, index) => (
                        <Box key={report.report_id} sx={{ position: 'relative', mb: index < reports.length - 1 ? 3 : 0 }}>
                          {/* Timeline dot */}
                          <Box sx={{
                            position: 'absolute', left: -30, top: 12,
                            width: 16, height: 16, borderRadius: '50%',
                            bgcolor: report.status === 'approved' || report.status === 'completed' ? '#10b981' : '#6366f1',
                            border: '3px solid white',
                            outline: '2px solid #e5e7eb',
                            boxShadow: '0 0 0 2px rgba(99,102,241,0.15)',
                          }} />
                          <Paper
                            elevation={0}
                            sx={{
                              p: 2.5, borderRadius: 2.5, bgcolor: 'white',
                              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                              transition: 'all 0.2s',
                              '&:hover': { boxShadow: '0 6px 24px rgba(99,102,241,0.14)', transform: 'translateY(-1px)' },
                            }}
                          >
                            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={1} sx={{ mb: 1.5 }}>
                              <Typography fontWeight={700} sx={{ fontSize: '0.97rem' }}>
                                รายงานงวดที่ {report.period === 'final' ? 'ฉบับสมบูรณ์' : `${report.period} เดือน`}
                              </Typography>
                              <Stack direction="row" spacing={1} alignItems="center">
                                {getStatusChip(report.status)}
                                <Typography variant="caption" color="text.secondary">
                                  {new Date(report.created_at).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })}
                                </Typography>
                              </Stack>
                            </Stack>
                            {report.productivity && (
                              <Box sx={{ bgcolor: '#eff6ff', p: 1.5, borderRadius: 1.5, mb: 1.5, border: '1px solid #bfdbfe' }}>
                                <Typography variant="body2" fontWeight={700} sx={{ color: '#1e3a8a', mb: 0.5 }}>ผลผลิต (Productivity):</Typography>
                                <Typography variant="body2" sx={{ color: '#1e3a8a' }}>{report.productivity}</Typography>
                              </Box>
                            )}
                            {report.description && (
                              <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5, lineHeight: 1.7 }}>{report.description}</Typography>
                            )}
                            {report.file_path && (
                              <Button
                                variant="outlined" size="small"
                                startIcon={<DownloadIcon />}
                                component="a"
                                href={`http://localhost:5000${report.file_path}`}
                                target="_blank" rel="noopener noreferrer"
                                sx={{ color: '#4f46e5', borderColor: '#a5b4fc', borderRadius: 2, '&:hover': { bgcolor: '#eef2ff', borderColor: '#6366f1' } }}
                              >
                                ดาวน์โหลดไฟล์รายงาน
                              </Button>
                            )}
                          </Paper>
                        </Box>
                      ))}
                    </Box>
                  )}
                </Box>
              </Paper>

            </Stack>
          </Grid>

          {/* ===== Right Column ===== */}
          <Grid item xs={12} lg={4}>
            <Stack spacing={3}>

              {/* Quick Actions */}
              <Paper elevation={0} sx={{ borderRadius: 3, bgcolor: 'white', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
                <Box sx={{ px: 3, pt: 2.5, pb: 1.5 }}>
                  <Typography variant="h6" fontWeight={700}>การจัดการ</Typography>
                  <Typography variant="caption" color="text.secondary">เครื่องมือสำหรับผู้ดูแลระบบ</Typography>
                </Box>
                <Divider />
                <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  <Button
                    fullWidth variant="contained"
                    startIcon={<NotificationsNoneIcon />}
                    onClick={() => setIsNotifModalOpen(true)}
                    sx={{
                      justifyContent: 'flex-start', py: 1.2, borderRadius: 2,
                      bgcolor: '#4f46e5', '&:hover': { bgcolor: '#4338ca' },
                      boxShadow: '0 2px 8px rgba(79,70,229,0.35)',
                    }}
                  >
                    ส่งแจ้งเตือนนักวิจัย
                  </Button>
                  <Button
                    fullWidth variant="contained"
                    startIcon={<ChatIcon />}
                    endIcon={<OpenInNewIcon sx={{ fontSize: 16 }} />}
                    onClick={() => navigate(`/admin/chatv3/${project.project_id}`)}
                    sx={{
                      justifyContent: 'flex-start', py: 1.2, borderRadius: 2,
                      bgcolor: '#059669', '&:hover': { bgcolor: '#047857' },
                      boxShadow: '0 2px 8px rgba(5,150,105,0.30)',
                    }}
                  >
                    พูดคุย / แชท
                  </Button>
                </Box>
              </Paper>

              {/* Project Status Card */}
              <Paper elevation={0} sx={{ borderRadius: 3, bgcolor: 'white', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
                <Box sx={{ px: 3, pt: 2.5, pb: 1.5 }}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <AssignmentIcon sx={{ fontSize: 20, color: '#3b82f6' }} />
                    <Typography variant="h6" fontWeight={700}>สถานะโครงการ</Typography>
                  </Stack>
                </Box>
                <Divider />
                <Box sx={{ p: 2.5 }}>
                  <Stack spacing={2}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Typography variant="body2" color="text.secondary">สถานะปัจจุบัน</Typography>
                      {getStatusChip(project.status)}
                    </Stack>
                    <Stack spacing={0.75}>
                      <Stack direction="row" justifyContent="space-between">
                        <Typography variant="body2" color="text.secondary">ความคืบหน้า</Typography>
                        <Typography variant="body2" fontWeight={700} color="primary.main">{getProgressValue(project.status)}%</Typography>
                      </Stack>
                      <LinearProgress
                        variant="determinate"
                        value={getProgressValue(project.status)}
                        color={getProgressColor(project.status)}
                        sx={{ height: 8, borderRadius: 4, bgcolor: 'grey.100' }}
                      />
                    </Stack>
                    <Divider />
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="body2" color="text.secondary">ประเภทงบ</Typography>
                      <Chip
                        label={project.funding_type === 'SF' ? 'SF – Short Fund' : 'FF – Full Fund'}
                        size="small"
                        sx={{ bgcolor: '#fef3c7', color: '#92400e', fontWeight: 600 }}
                      />
                    </Stack>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="body2" color="text.secondary">งบประมาณ</Typography>
                      <Typography variant="body2" fontWeight={700} color="success.dark" sx={{ fontFamily: 'monospace' }}>
                        ฿ {Number(project.budget).toLocaleString()}
                      </Typography>
                    </Stack>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="body2" color="text.secondary">รายงานทั้งหมด</Typography>
                      <Typography variant="body2" fontWeight={700}>{reports.length} ฉบับ</Typography>
                    </Stack>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="body2" color="text.secondary">ผ่านการตรวจแล้ว</Typography>
                      <Typography variant="body2" fontWeight={700} color="success.main">{completedReports} ฉบับ</Typography>
                    </Stack>
                  </Stack>
                </Box>
              </Paper>

              {/* Reviewers */}
              <Paper elevation={0} sx={{ borderRadius: 3, bgcolor: 'white', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
                <Box sx={{ px: 3, pt: 2.5, pb: 1.5 }}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <GroupIcon sx={{ fontSize: 20, color: '#7c3aed' }} />
                    <Typography variant="h6" fontWeight={700}>ผู้ทรงคุณวุฒิ</Typography>
                  </Stack>
                </Box>
                <Divider />
                <Box sx={{ p: 2.5 }}>
                  {project.reviewers && project.reviewers.length > 0 ? (
                    <Stack spacing={2}>
                      {project.reviewers.map((reviewer) => (
                        <Stack key={reviewer.user_id} direction="row" alignItems="center" spacing={1.5}>
                          <Avatar sx={{ bgcolor: '#ede9fe', color: '#7c3aed', width: 42, height: 42, fontWeight: 700, flexShrink: 0, fontSize: '1rem' }}>
                            {(reviewer.name || 'E').charAt(0)}
                          </Avatar>
                          <Box sx={{ overflow: 'hidden', flex: 1 }}>
                            <Typography fontWeight={600} noWrap title={reviewer.name} sx={{ fontSize: '0.9rem' }}>{reviewer.name}</Typography>
                            <Typography variant="caption" color="text.secondary" noWrap>{reviewer.email}</Typography>
                          </Box>
                        </Stack>
                      ))}
                    </Stack>
                  ) : (
                    <Box sx={{ textAlign: 'center', py: 3 }}>
                      <GroupIcon sx={{ fontSize: 36, color: 'text.disabled', mb: 1 }} />
                      <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>ยังไม่มีผู้ทรงคุณวุฒิรับผิดชอบ</Typography>
                    </Box>
                  )}
                </Box>
              </Paper>

              {/* Expert (legacy) */}
              {project.expert && !project.reviewers?.some(r => r.user_id === project.expert.user_id) && (
                <Paper elevation={0} sx={{ borderRadius: 3, bgcolor: 'white', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
                  <Box sx={{ px: 3, pt: 2.5, pb: 1.5 }}>
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <SchoolIcon sx={{ fontSize: 20, color: '#0ea5e9' }} />
                      <Typography variant="h6" fontWeight={700}>ผู้เชี่ยวชาญ (หลัก)</Typography>
                    </Stack>
                  </Box>
                  <Divider />
                  <Box sx={{ p: 2.5 }}>
                    <Stack direction="row" alignItems="center" spacing={1.5}>
                      <Avatar sx={{ bgcolor: '#e0f2fe', color: '#0369a1', width: 42, height: 42, fontWeight: 700, flexShrink: 0 }}>
                        {project.expert.name.charAt(0)}
                      </Avatar>
                      <Box sx={{ overflow: 'hidden' }}>
                        <Typography fontWeight={600} noWrap title={project.expert.name} sx={{ fontSize: '0.9rem' }}>{project.expert.name}</Typography>
                        <Typography variant="caption" color="text.secondary" noWrap>{project.expert.email}</Typography>
                      </Box>
                    </Stack>
                  </Box>
                </Paper>
              )}

            </Stack>
          </Grid>

        </Grid>

        {/* ── Notification Dialog ── */}
        <Dialog open={isNotifModalOpen} onClose={() => setIsNotifModalOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
          <DialogTitle sx={{ pb: 1 }}>
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Avatar sx={{ bgcolor: '#ede9fe', color: '#4f46e5', width: 38, height: 38 }}>
                <NotificationsNoneIcon sx={{ fontSize: 20 }} />
              </Avatar>
              <Box>
                <Typography fontWeight={700}>ส่งแจ้งเตือนถึงนักวิจัย</Typography>
                <Typography variant="caption" color="text.secondary">ผ่านระบบแจ้งเตือนภายใน</Typography>
              </Box>
            </Stack>
          </DialogTitle>
          <Divider />
          <DialogContent sx={{ pt: 2.5 }}>
            <DialogContentText sx={{ mb: 2, fontSize: '0.9rem' }}>
              ข้อความจะถูกส่งไปยัง <strong>{project.researcher?.name}</strong> ผ่านระบบแจ้งเตือน
            </DialogContentText>
            <TextField
              fullWidth multiline minRows={4}
              label="ข้อความแจ้งเตือน"
              value={notifMessage}
              onChange={(e) => setNotifMessage(e.target.value)}
              placeholder="พิมพ์ข้อความที่ต้องการแจ้งเตือน..."
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
            <Button variant="outlined" onClick={() => setIsNotifModalOpen(false)} sx={{ borderRadius: 2 }}>ยกเลิก</Button>
            <Button variant="contained" startIcon={<NotificationsNoneIcon />} onClick={handleSendNotification} sx={{ borderRadius: 2, bgcolor: '#4f46e5', '&:hover': { bgcolor: '#4338ca' } }}>
              ส่งข้อความ
            </Button>
          </DialogActions>
        </Dialog>

      </Box>
    </Layout>
  );
}