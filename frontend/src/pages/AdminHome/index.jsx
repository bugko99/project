import React from 'react';
import { Box, Grid } from '@mui/material';
import Layout from '../../components/Layout';
import {
  AdminHeaderSection,
  SummaryCard,
  AdminActionBar,
  AdminProjectTable,
  NotificationModal,
  ReceiveReportModal,
  ReviewReportModal,
  CollectedModal,
} from '../../components/ui_adminhome';
import useAdminHome from './useAdminHome';

export default function AdminHomePage() {
  const {
    loading,
    filteredProjects,
    selectedYear,
    setSelectedYear,
    filterYears,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    selectedProjectIds,
    isNotifModalOpen,
    setIsNotifModalOpen,
    notifMessage,
    setNotifMessage,
    isReceiveModalOpen,
    setIsReceiveModalOpen,
    receiveDate,
    setReceiveDate,
    receiveTime,
    setReceiveTime,
    deadlineDate,
    setDeadlineDate,
    deadlineTime,
    setDeadlineTime,
    isReviewModalOpen,
    setIsReviewModalOpen,
    reviewStatus,
    setReviewStatus,
    reviewReason,
    setReviewReason,
    correctionDate,
    setCorrectionDate,
    correctionTime,
    setCorrectionTime,
    isCollectedModalOpen,
    setIsCollectedModalOpen,
    stats6Month,
    stats12Month,
    handleSelectProject,
    handleSelectAll,
    handleSendNotification,
    handleReceiveReport,
    handleReviewReport,
    handleSubmitCollected,
  } = useAdminHome();

  return (
    <Layout>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <AdminHeaderSection
          selectedYear={selectedYear}
          setSelectedYear={setSelectedYear}
          filterYears={filterYears}
        />

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, xl: 6 }}>
            <SummaryCard title="สรุปข้อมูลรายงานช่วง 6 เดือน" stats={stats6Month} />
          </Grid>
          <Grid size={{ xs: 12, xl: 6 }}>
            <SummaryCard title="สรุปข้อมูลรายงานช่วง 12 เดือน (ปิดเล่ม)" stats={stats12Month} />
          </Grid>
        </Grid>

        <AdminActionBar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          selectedProjectIds={selectedProjectIds}
          setIsReviewModalOpen={setIsReviewModalOpen}
          setIsReceiveModalOpen={setIsReceiveModalOpen}
          setIsCollectedModalOpen={setIsCollectedModalOpen}
          setIsNotifModalOpen={setIsNotifModalOpen}
        />

        <AdminProjectTable
          loading={loading}
          filteredProjects={filteredProjects}
          selectedProjectIds={selectedProjectIds}
          handleSelectAll={handleSelectAll}
          handleSelectProject={handleSelectProject}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        <NotificationModal
          isOpen={isNotifModalOpen}
          onOpenChange={setIsNotifModalOpen}
          selectedCount={selectedProjectIds.length}
          notifMessage={notifMessage}
          setNotifMessage={setNotifMessage}
          onSend={handleSendNotification}
        />

        <ReceiveReportModal
          isOpen={isReceiveModalOpen}
          onOpenChange={setIsReceiveModalOpen}
          selectedCount={selectedProjectIds.length}
          receiveDate={receiveDate}
          setReceiveDate={setReceiveDate}
          receiveTime={receiveTime}
          setReceiveTime={setReceiveTime}
          deadlineDate={deadlineDate}
          setDeadlineDate={setDeadlineDate}
          deadlineTime={deadlineTime}
          setDeadlineTime={setDeadlineTime}
          onSubmit={handleReceiveReport}
        />

        <ReviewReportModal
          isOpen={isReviewModalOpen}
          onOpenChange={setIsReviewModalOpen}
          selectedCount={selectedProjectIds.length}
          reviewStatus={reviewStatus}
          setReviewStatus={setReviewStatus}
          reviewReason={reviewReason}
          setReviewReason={setReviewReason}
          correctionDate={correctionDate}
          setCorrectionDate={setCorrectionDate}
          correctionTime={correctionTime}
          setCorrectionTime={setCorrectionTime}
          onSubmit={handleReviewReport}
        />

        <CollectedModal
          isOpen={isCollectedModalOpen}
          onOpenChange={setIsCollectedModalOpen}
          selectedCount={selectedProjectIds.length}
          onSubmit={handleSubmitCollected}
        />
      </Box>
    </Layout>
  );
}
