import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { expertAPI, reportAPI } from '../../lib/api';
import { getFileUrl } from '../../lib/utils';
import Layout from '../../components/Layout';
import { Calendar, User, DollarSign, FileText, CheckCircle, XCircle, Clock, ArrowLeft, Download, Eye } from 'lucide-react';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Textarea } from '../../components/ui/textarea';


export default function ReportExpert() {
  const { id } = useParams(); // Report ID
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewAction, setReviewAction] = useState(null);
  const [reviewFile, setReviewFile] = useState(null);

  const fetchReport = async () => {
    try {
      // Assuming we have an API to get a single report details for expert
      // If not, we might need to use reportAPI.getById or similar
      const response = await reportAPI.getById(id); 
      if (response.success) {
        setReport(response.data);
      }
    } catch (error) {
      console.error('Error fetching report:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [id]);

  const handleReviewSubmit = async () => {
    if (!reviewAction) {
      alert('กรุณาเลือกผลการประเมิน');
      return;
    }



    try {
      const formData = new FormData();
      formData.append('report_id', id);
      formData.append('status', reviewAction);
      formData.append('comment', reviewComment);
      if (reviewFile) {
        formData.append('file', reviewFile);
      }

      const response = await expertAPI.reviewReport(formData);
      
      if (response.success) {
        alert('บันทึกผลการประเมินเรียบร้อยแล้ว');
        navigate(-1);
      }
    } catch (error) {
      console.error('Error reviewing report:', error);
      alert('เกิดข้อผิดพลาดในการบันทึกผลการประเมิน');
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </Layout>
    );
  }

  if (!report) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-screen">
          <p className="text-xl text-gray-600">ไม่พบข้อมูลรายงาน</p>
          <Button variant="link" onClick={() => navigate(-1)}>
            กลับหน้าหลัก
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout noPadding>
      <div className="pb-12">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 mb-8">
          <div className="container mx-auto px-4 py-6">
            <Button 
              variant="ghost" 
              className="mb-4 pl-0"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              กลับหน้าหลัก
            </Button>
            <h1 className="text-2xl font-bold text-gray-900">ประเมินรายงานความก้าวหน้า</h1>
            <p className="text-gray-600">โครงการ: {report.project?.project_name}</p>
          </div>
        </div>

        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Report Details */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>รายละเอียดรายงาน</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500">รอบรายงาน</label>
                      <p className="font-medium">{report.period === 'final' ? 'ฉบับสมบูรณ์' : `${report.period} เดือน`}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">วันที่ส่ง</label>
                      <p className="font-medium">{new Date(report.submitted_date).toLocaleDateString('th-TH')}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">งบประมาณที่ขอเบิก</label>
                      <p className="font-medium">{report.budget_request ? `${Number(report.budget_request).toLocaleString()} บาท` : '-'}</p>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-500">รายละเอียด/ผลการดำเนินงาน</label>
                    <div className="mt-2 p-4 bg-gray-50 rounded-md min-h-[100px]">
                      {report.description || '-'}
                    </div>
                  </div>

                  {report.file_path && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">ไฟล์แนบ</label>
                      <a 
                        href={getFileUrl(report.file_path)} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 mt-2 text-blue-600 hover:underline"
                      >
                        <FileText className="w-4 h-4" />
                        ดาวน์โหลดไฟล์รายงาน
                      </a>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Right Column: Review Form */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>ผลการประเมิน</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">สถานะการประเมิน</label>
                    <div className="flex flex-col gap-3 mt-1">
                      <label
                        className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-colors ${
                          reviewAction === 'approved'
                            ? 'border-green-500 bg-green-50'
                            : 'border-gray-200 hover:border-green-300 hover:bg-green-50/50'
                        }`}
                        onClick={() => setReviewAction('approved')}
                      >
                        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                          reviewAction === 'approved'
                            ? 'border-green-500 bg-green-500'
                            : 'border-gray-300'
                        }`}>
                          {reviewAction === 'approved' && (
                            <CheckCircle className="w-4 h-4 text-white" />
                          )}
                        </div>
                        <span className={`font-medium ${reviewAction === 'approved' ? 'text-green-700' : 'text-gray-700'}`}>ผ่าน (Approved)</span>
                      </label>
                      <label
                        className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-colors ${
                          reviewAction === 'rejected'
                            ? 'border-red-500 bg-red-50'
                            : 'border-gray-200 hover:border-red-300 hover:bg-red-50/50'
                        }`}
                        onClick={() => setReviewAction('rejected')}
                      >
                        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                          reviewAction === 'rejected'
                            ? 'border-red-500 bg-red-500'
                            : 'border-gray-300'
                        }`}>
                          {reviewAction === 'rejected' && (
                            <XCircle className="w-4 h-4 text-white" />
                          )}
                        </div>
                        <span className={`font-medium ${reviewAction === 'rejected' ? 'text-red-700' : 'text-gray-700'}`}>ไม่ผ่าน (Rejected)</span>
                      </label>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">ความคิดเห็น / ข้อเสนอแนะ</label>
                    <Textarea 
                      placeholder="ระบุความคิดเห็น..." 
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      rows={5}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">ไฟล์แนบ (ถ้ามี)</label>
                    <input 
                      type="file" 
                      onChange={(e) => setReviewFile(e.target.files[0])}
                      className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                    {reviewFile && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="mt-2 text-blue-600 border-blue-200 hover:bg-blue-50 w-full"
                        onClick={() => window.open(URL.createObjectURL(reviewFile), '_blank')}
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        ตรวจสอบไฟล์
                      </Button>
                    )}
                  </div>

                  <Button 
                    className="w-full" 
                    onClick={handleReviewSubmit}
                    disabled={!reviewAction}
                  >
                    บันทึกผลการประเมิน
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

