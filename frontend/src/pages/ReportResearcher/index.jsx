import React from 'react';
import { getFileUrl } from '../../lib/utils';
import Layout from '../../components/Layout';
import { Calendar, User, DollarSign, FileText, CheckCircle, Clock, Circle, ArrowLeft, XCircle, Download, Edit3, Ban, Eye, EyeOff } from 'lucide-react';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import SubmitReportModal from '../../components/SubmitReportModal';
import useReportResearcher from './useReportResearcher';
import { REPORT_STEPS, getNextReportTitle, getStepStatus } from './helpers';

export default function ReportResearcher() {
  const {
    navigate,
    project,
    loading,
    showSubmitModal,
    setShowSubmitModal,
    selectedPeriod,
    setSelectedPeriod,
    editingReport,
    setEditingReport,
    expandedReport,
    setExpandedReport,
    cancellingId,
    handleOpenSubmitModal,
    handleReportSubmitted,
    handleEditReport,
    handleCancelReport,
  } = useReportResearcher();

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </Layout>
    );
  }

  if (!project) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-screen">
          <p className="text-xl text-gray-600">ไม่พบข้อมูลโครงการ</p>
          <Button variant="link" onClick={() => navigate(-1)}>
            กลับหน้ารายการโครงการ
          </Button>
        </div>
      </Layout>
    );
  }

  // Calculate Timeline Status
  const currentStep = REPORT_STEPS.find((step) => getStepStatus(project, step.id) === 'current');
  const isProjectPending = project.status !== 'collected';
  const nextReportTitle = getNextReportTitle(project, currentStep);

  return (
    <Layout noPadding>
      <div className="pb-12">
        {/* Header / Project Info Section */}
        <div className="bg-pink-50 border-b border-pink-100">
          <div className="container mx-auto px-4 py-8">
            <Button 
              variant="ghost" 
              className="mb-4 text-pink-700 hover:text-pink-800 hover:bg-pink-100 pl-0"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              กลับหน้ารายการ
            </Button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-2">{project.project_name}</h1>
                  <div className="flex flex-wrap gap-3">
                    <Badge variant="outline" className="bg-white">
                      {project.funding_type === 'SF' ? 'Short-term Funding' : 'Full Funding'}
                    </Badge>
                    <Badge variant={
                      project.status === 'approved' ? 'default' : 
                      project.status === 'rejected' ? 'destructive' : 'secondary'
                    }>
                      {project.status === 'approved' ? 'อนุมัติแล้ว' :
                       project.status === 'rejected' ? 'ไม่อนุมัติ' : 'รอพิจารณา'}
                    </Badge>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InfoItem label="นักวิจัย" value={project.researcher?.name} icon={User} />
                  <InfoItem label="ปีงบประมาณ" value={new Date(project.created_at).getFullYear() + 543} icon={Calendar} />
                  <InfoItem label="แหล่งทุน" value={project.funding_source} icon={DollarSign} />
                  <InfoItem 
                    label="ผู้ทรงคุณวุฒิ" 
                    value={
                      project.reviewers && project.reviewers.length > 0 
                        ? project.reviewers.map(r => r.name).join(', ') 
                        : (project.expert?.name || '-')
                    } 
                    icon={User} 
                  />
                </div>
              </div>
              
              <div className="bg-white p-6 rounded-xl shadow-sm border border-pink-100">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">สถานะปัจจุบัน</h3>
                <div className="flex items-center justify-center h-32 bg-pink-50 rounded-lg mb-4">
                  <div className="text-center">
                    <p className="text-sm text-pink-600 font-medium mb-1">ขั้นตอนปัจจุบัน</p>
                    <p className="text-2xl font-bold text-pink-800">
                      {currentStep ? currentStep.label : isWaitingForReview ? 'รอตรวจสอบ' : 'เสร็จสิ้น'}
                    </p>
                  </div>
                </div>
                <Button 
                  className="w-full bg-pink-600 hover:bg-pink-700 text-white"
                  disabled={!currentStep || isProjectPending}
                  onClick={() => currentStep && !isProjectPending && handleOpenSubmitModal(currentStep)}
                >
                  {isProjectPending ? 'โครงการยังไม่ได้รับเล่ม' : isWaitingForReview ? 'รอผลการตรวจสอบ' : 'ส่งรายงานความก้าวหน้า'}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Timeline Section */}
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-800 uppercase tracking-wider">
                {nextReportTitle}
              </h2>
              <div className="h-1 w-24 bg-pink-500 mx-auto mt-4 rounded-full"></div>
            </div>

            <div className="relative">
              {/* Vertical Line */}
              <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-200"></div>

              <div className="space-y-12">
                {REPORT_STEPS.map((step, index) => {
                  const status = getStepStatus(step.id);
                  const report = project.Reports?.find(r => r.period === step.id && r.status !== 'cancelled');
                  const isApproved = report && report.status === 'approved';
                  const isRejected = report && report.status === 'rejected';
                  const isScheduled = report && report.status === 'scheduled';
                  const isReviewing = report && (report.status === 'reviewing' || report.status === 'expert_approved');
                  const isSubmitted = report && report.status === 'submitted'; // Only plain submitted

                  // General "In Progress" check for styling
                  const isInProgress = isSubmitted || isScheduled || isReviewing;
                  
                  return (
                    <div key={step.id} className="relative flex items-start gap-6 group">
                      {/* Status Dot */}
                      <div className={`
                        relative z-10 flex items-center justify-center w-16 h-16 rounded-full border-4 transition-colors
                        ${isApproved ? 'bg-green-100 border-green-500' : 
                          isInProgress ? 'bg-yellow-100 border-yellow-500' :
                          isRejected ? 'bg-red-100 border-red-500' :
                          status === 'current' ? 'bg-blue-100 border-blue-500' : 
                          'bg-gray-50 border-gray-300'}
                      `}>
                        {isApproved ? (
                          <CheckCircle className="w-8 h-8 text-green-600" />
                        ) : isInProgress ? (
                          <Clock className="w-8 h-8 text-yellow-600" />
                        ) : isRejected ? (
                          <XCircle className="w-8 h-8 text-red-600" />
                        ) : status === 'current' ? (
                          <Clock className="w-8 h-8 text-blue-600" />
                        ) : (
                          <Circle className="w-8 h-8 text-gray-400" />
                        )}
                      </div>

                      {/* Content */}
                      <div className={`
                        flex-1 p-6 rounded-xl border transition-all
                        ${status === 'current' || isRejected ? 'bg-white shadow-md border-blue-200 ring-1 ring-blue-100' : 
                          'bg-white border-gray-100 hover:border-gray-200'}
                      `}>
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
                          <h3 className={`text-lg font-bold ${
                            isApproved ? 'text-green-700' :
                            isInProgress ? 'text-yellow-700' :
                            isRejected ? 'text-red-700' :
                            status === 'current' ? 'text-blue-700' :
                            'text-gray-500'
                          }`}>
                            {step.label}
                          </h3>
                          {isApproved && (
                            <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-0">
                              ผ่านแล้ว
                            </Badge>
                          )}
                          {isSubmitted && (
                            <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100 border-0">
                              รอตรวจสอบเบื้องต้น
                            </Badge>
                          )}
                          {isScheduled && (
                            <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-100 border-0">
                              นัดวันนำเสนอแล้ว
                            </Badge>
                          )}
                          {isReviewing && (
                            <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-0">
                              กำลังประเมินผล/รออนุมัติ
                            </Badge>
                          )}
                          {isRejected && (
                            <Badge className="bg-red-100 text-red-700 hover:bg-red-100 border-0">
                              ไม่ผ่าน (แก้ไข)
                            </Badge>
                          )}
                          {!isInProgress && !isApproved && !isRejected && status === 'current' && (
                            <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-0">
                              กำลังดำเนินการ
                            </Badge>
                          )}
                        </div>
                        
                        <p className="text-gray-600 mb-4">{step.description}</p>
                        
                        {isScheduled && report.presentation_date && (
                           <div className="mb-4 p-3 bg-purple-50 text-purple-800 rounded-md border border-purple-100 flex items-center gap-2">
                              <Calendar className="w-5 h-5" />
                              <span className="font-semibold">วันนำเสนอ: {new Date(report.presentation_date).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'})}</span>
                           </div>
                        )}

                        {/* Report Details Section */}
                        {report && (report.file_path || report.description || report.budget_request) && (
                          <div className="mb-4">
                            <button
                              onClick={() => setExpandedReport(expandedReport === report.report_id ? null : report.report_id)}
                              className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800 mb-2 transition-colors"
                            >
                              {expandedReport === report.report_id ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              {expandedReport === report.report_id ? 'ซ่อนรายละเอียด' : 'ดูรายละเอียดที่ส่ง'}
                            </button>

                            {expandedReport === report.report_id && (
                              <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-3">
                                {report.description && (
                                  <div>
                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">รายละเอียด / ผลการดำเนินงาน</p>
                                    <p className="text-sm text-gray-700 whitespace-pre-wrap">{report.description}</p>
                                  </div>
                                )}
                                {report.budget_request != null && Number(report.budget_request) > 0 && (
                                  <div>
                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">งบประมาณที่ขอเบิกเพิ่ม</p>
                                    <p className="text-sm text-gray-700 font-medium">฿ {Number(report.budget_request).toLocaleString()}</p>
                                  </div>
                                )}
                                {report.file_path && (
                                  <div>
                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">ไฟล์รายงาน</p>
                                    <a
                                      href={getFileUrl(report.file_path)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline"
                                    >
                                      <FileText className="w-4 h-4" />
                                      ดูไฟล์รายงาน
                                    </a>
                                  </div>
                                )}
                                {report.submitted_date && (
                                  <div>
                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">วันที่ส่ง</p>
                                    <p className="text-sm text-gray-700">{new Date(report.submitted_date).toLocaleString('th-TH', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Comments Section - only show after admin has made final decision */}
                        {report && (isApproved || isRejected) && report.reviews?.length > 0 && (
                          <div className="mt-4 pt-4 border-t border-gray-100 mb-4">
                            <h4 className="text-sm font-semibold text-gray-700 mb-2">ความคิดเห็น:</h4>
                            {report.reviews?.map((review, i) => (
                                <div key={i} className="mb-2 p-3 bg-gray-50 rounded-md text-sm text-gray-700">
                                    <div className="mb-1"><span className="font-bold">{review.expert?.name || 'ผู้ทรงคุณวุฒิ'}:</span> {review.comments || review.comment}</div>
                                    {review.file_path && (
                                      <a 
                                        href={getFileUrl(review.file_path)} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 hover:underline mt-1"
                                      >
                                        <Download className="w-3 h-3" />
                                        ดาวน์โหลดไฟล์แนบจากผู้ทรงฯ
                                      </a>
                                    )}
                                </div>
                            ))}
                          </div>
                        )}
                        
                        {/* Action Buttons */}
                        <div className="flex flex-wrap gap-2">
                          {status === 'current' && !isInProgress && !isApproved && !isRejected && !isProjectPending && (
                            <Button 
                              size="sm" 
                              className="bg-blue-600 hover:bg-blue-700"
                              onClick={() => handleOpenSubmitModal(step)}
                            >
                              ส่งรายงาน
                            </Button>
                          )}

                          {isRejected && !isProjectPending && (
                            <Button 
                              size="sm" 
                              className="bg-red-600 hover:bg-red-700 text-white"
                              onClick={() => handleOpenSubmitModal(step)}
                            >
                              แก้ไขรายงาน
                            </Button>
                          )}

                          {/* Edit & Cancel - only when submitted (before admin action) */}
                          {isSubmitted && (
                            <>
                              <Button 
                                size="sm" 
                                variant="outline"
                                className="border-orange-300 text-orange-600 hover:bg-orange-50"
                                onClick={() => handleEditReport(report, step)}
                              >
                                <Edit3 className="w-4 h-4 mr-1" />
                                แก้ไข
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline"
                                className="border-red-300 text-red-600 hover:bg-red-50"
                                onClick={() => handleCancelReport(report)}
                                disabled={cancellingId === report.report_id}
                              >
                                <Ban className="w-4 h-4 mr-1" />
                                {cancellingId === report.report_id ? 'กำลังยกเลิก...' : 'ยกเลิกการส่ง'}
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Submit / Edit Report Modal */}
      {selectedPeriod && (
        <SubmitReportModal
          isOpen={showSubmitModal}
          onClose={() => { setShowSubmitModal(false); setEditingReport(null); }}
          onSuccess={handleReportSubmitted}
          project={project}
          period={selectedPeriod.id}
          periodLabel={selectedPeriod.label}
          editingReport={editingReport}
        />
      )}
    </Layout>
  );
}

function InfoItem({ label, value, icon: Icon }) {
  return (
    <div className="flex items-start gap-3">
      <div className="p-2 bg-white rounded-lg shadow-sm text-pink-600">
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-sm text-gray-500 font-medium">{label}</p>
        <p className="text-gray-900 font-medium">{value || '-'}</p>
      </div>
    </div>
  );
}

