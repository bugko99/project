import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Checkbox,
  Chip,
  IconButton,
  Button,
  Typography,
  CircularProgress,
  Tooltip,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import ChatIcon from '@mui/icons-material/Chat';
import AccessTimeIcon from '@mui/icons-material/AccessTime';


const statusChipMap = {
  pending: { label: 'รอตรวจสอบ', color: 'warning' },
  approved: { label: 'อนุมัติแล้ว', color: 'success' },
  rejected: { label: 'แก้ไข', color: 'error' },
  in_progress: { label: 'กำลังดำเนินการ', color: 'info' },
  completed: { label: 'เสร็จสิ้น', color: 'default' },
  waiting_for_collection: { label: 'รอรับเล่ม', sx: { bgcolor: '#FFF7ED', color: '#C2410C', borderColor: '#FDBA74' } },
  collected: { label: 'รับเล่มแล้ว', sx: { bgcolor: '#F0FDFA', color: '#0F766E', borderColor: '#5EEAD4' } },
};

const getStatusChip = (status) => {
  const info = statusChipMap[status] || statusChipMap.pending;
  return (
    <Chip
      label={info.label}
      size="small"
      variant="outlined"
      color={info.color || undefined}
      sx={info.sx || {}}
    />
  );
};

export default function AdminProjectTable({
  loading,
  filteredProjects,
  selectedProjectIds,
  handleSelectAll,
  handleSelectProject,
}) {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const allSelected = filteredProjects.length > 0 && selectedProjectIds.length === filteredProjects.length;

  const paginatedProjects = filteredProjects.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Reset page when filtered data changes
  React.useEffect(() => {
    setPage(0);
  }, [filteredProjects.length]);

  return (
    <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'grey.200', overflow: 'hidden' }}>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell padding="checkbox" align="center">
                <Checkbox
                  size="small"
                  checked={allSelected}
                  indeterminate={selectedProjectIds.length > 0 && !allSelected}
                  onChange={(e) => handleSelectAll(e.target.checked)}
                />
              </TableCell>
              <TableCell sx={{ fontWeight: 700, width: '30%' }}>ชื่อโครงการ / นักวิจัย</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>สถานะ / Deadline</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>ผลผลิต</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>งบประมาณ</TableCell>
              <TableCell sx={{ fontWeight: 700 }} align="center">รายละเอียด</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                  <CircularProgress size={32} />
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    กำลังโหลดข้อมูล...
                  </Typography>
                </TableCell>
              </TableRow>
            ) : filteredProjects.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                  <Typography variant="body2" color="text.secondary">
                    ไม่พบข้อมูลโครงการตามเงื่อนไขที่ระบุ
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              paginatedProjects.map((project) => (
                <TableRow
                  key={project.project_id}
                  hover
                  sx={{ '&:last-child td': { borderBottom: 0 } }}
                >
                  <TableCell padding="checkbox" align="center">
                    <Checkbox
                      size="small"
                      checked={selectedProjectIds.includes(project.project_id)}
                      onChange={(e) => handleSelectProject(project.project_id, e.target.checked)}
                    />
                  </TableCell>

                  {/* Project Name / Researcher */}
                  <TableCell>
                    <Typography variant="body2" fontWeight={600} color="text.primary">
                      {project.project_name}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                      <Box
                        sx={{
                          width: 18,
                          height: 18,
                          borderRadius: '50%',
                          bgcolor: '#DBEAFE',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 10,
                          fontWeight: 700,
                          color: '#2563EB',
                        }}
                      >
                        {(project.researcher?.name || 'U').charAt(0)}
                      </Box>
                      <Typography variant="caption" color="text.secondary">
                        {project.researcher?.name || 'Unknown Researcher'}
                      </Typography>
                    </Box>
                  </TableCell>

                  {/* Status / Deadline */}
                  <TableCell>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, alignItems: 'flex-start' }}>
                      {getStatusChip(project.status)}

                      {project.status === 'waiting_for_collection' && project.collection_date && (
                        <Chip
                          icon={<AccessTimeIcon sx={{ fontSize: 14 }} />}
                          label={`รับเล่ม: ${new Date(project.collection_date).toLocaleString('th-TH', { year: '2-digit', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`}
                          size="small"
                          variant="outlined"
                          sx={{ fontSize: 11, bgcolor: '#FFF7ED', color: '#C2410C', borderColor: '#FDBA74' }}
                        />
                      )}

                      {project.status !== 'completed' && (
                        <Chip
                          icon={<AccessTimeIcon sx={{ fontSize: 14 }} />}
                          label={
                            project.deadline_date
                              ? `${project.status === 'waiting_for_collection' ? 'สิ้นสุด' : project.status === 'collected' ? 'ระยะเวลาส่งรายงาน' : 'ส่งงาน'}: ${new Date(project.deadline_date).toLocaleString('th-TH', { year: '2-digit', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`
                              : `ครบกำหนด: ${new Date(new Date(project.created_at).setFullYear(new Date(project.created_at).getFullYear() + 1)).toLocaleDateString('th-TH', { year: '2-digit', month: 'numeric', day: 'numeric' })}`
                          }
                          size="small"
                          variant="outlined"
                          sx={{ fontSize: 11, bgcolor: 'grey.50', color: 'text.secondary' }}
                        />
                      )}
                    </Box>
                  </TableCell>

                  {/* Productivity */}
                  <TableCell>
                    <Typography variant="body2" fontWeight={500} component="div">
                      {(() => {
                        const reports = project.Reports || project.reports || [];
                        const prodReport = reports.find((r) => r.productivity);
                        if (prodReport && prodReport.productivity) {
                          return (
                            <Tooltip title={prodReport.productivity} arrow>
                              <span>{prodReport.productivity.substring(0, 30) + (prodReport.productivity.length > 30 ? '...' : '')}</span>
                            </Tooltip>
                          );
                        }
                        return <Typography variant="body2" color="text.secondary">{reports.length} รายงาน</Typography>;
                      })()}
                    </Typography>
                    <Typography variant="caption" color="text.disabled">
                      {project.funding_type === 'SF' ? 'ทุน 6 เดือน' : 'ทุน 12 เดือน'}
                    </Typography>
                  </TableCell>

                  {/* Budget */}
                  <TableCell>
                    <Chip
                      label={`฿ ${Number(project.budget).toLocaleString()}`}
                      size="small"
                      sx={{ fontFamily: 'monospace', fontWeight: 600, bgcolor: 'grey.50' }}
                    />
                  </TableCell>

                  {/* Actions */}
                  <TableCell align="center">
                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                      <Tooltip title="แก้ไข / รายละเอียด" arrow>
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => navigate(`/admin/progress/${project.project_id}`)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Button
                        variant="outlined"
                        size="small"
                        color="success"
                        startIcon={<ChatIcon fontSize="small" />}
                        onClick={() => navigate(`/admin/chatv3/${project.project_id}`)}
                        sx={{ textTransform: 'none', fontSize: 12, py: 0.25 }}
                      >
                        แชท
                      </Button>
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      {filteredProjects.length > 10 && (
        <TablePagination
          component="div"
          count={filteredProjects.length}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[10, 25, 50]}
          labelRowsPerPage="แสดง:"
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} จาก ${count}`}
          sx={{ borderTop: '1px solid', borderColor: 'grey.200' }}
        />
      )}
    </Paper>
  );
}
