import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { roleRequestAPI } from '../../lib/api';
import { CheckCircle, XCircle, Clock, User, Mail, Calendar, FileText } from 'lucide-react';
import { toast } from 'sonner';
import Layout from '../../components/Layout';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api', '');

export default function Requests() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState('all');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [adminComment, setAdminComment] = useState('');

  useEffect(() => {
    fetchRequests();
  }, [filter]);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const filterStatus = filter === 'all' ? undefined : filter;
      const response = await roleRequestAPI.getAll(filterStatus);

      if (response.success) {
        setRequests(response.data);
      }
    } catch (error) {
      console.error('Error fetching requests:', error);
      toast.error('เกิดข้อผิดพลาดในการโหลดข้อมูล');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (requestId) => {
    if (!adminComment.trim()) {
      toast.error('กรุณากรอกความเห็นก่อนอนุมัติ');
      return;
    }

    setActionLoading(true);
    try {
      const response = await roleRequestAPI.approve(requestId, adminComment);

      if (response.success) {
        toast.success('อนุมัติคำขอเรียบร้อยแล้ว');
        setSelectedRequest(null);
        setAdminComment('');
        fetchRequests();
      } else {
        toast.error(response.message || 'เกิดข้อผิดพลาด');
      }
    } catch (error) {
      console.error('Error approving request:', error);
      toast.error(error.response?.data?.message || 'เกิดข้อผิดพลาดในการอนุมัติ');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (requestId) => {
    if (!adminComment.trim()) {
      toast.error('กรุณากรอกเหตุผลในการปฏิเสธ');
      return;
    }

    setActionLoading(true);
    try {
      const response = await roleRequestAPI.reject(requestId, adminComment);

      if (response.success) {
        toast.success('ปฏิเสธคำขอเรียบร้อยแล้ว');
        setSelectedRequest(null);
        setAdminComment('');
        fetchRequests();
      } else {
        toast.error(response.message || 'เกิดข้อผิดพลาด');
      }
    } catch (error) {
      console.error('Error rejecting request:', error);
      toast.error(error.response?.data?.message || 'เกิดข้อผิดพลาดในการปฏิเสธ');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: { label: 'รอพิจารณา', className: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
      approved: { label: 'อนุมัติแล้ว', className: 'bg-green-100 text-green-700 border-green-200' },
      rejected: { label: 'ปฏิเสธแล้ว', className: 'bg-red-100 text-red-700 border-red-200' },
    };
    return badges[status] || badges.pending;
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">กำลังโหลดข้อมูล...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">คำขอสิทธิ์เข้าใช้งาน</h1>
        <p className="text-gray-600 mt-2">จัดการคำขอเป็นนักวิจัยและผู้ทรงคุณวุฒิ</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
        <div className="flex gap-2 p-4">
          <button onClick={() => setFilter('all')} className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
            ทั้งหมด
          </button>
          <button onClick={() => setFilter('pending')} className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'pending' ? 'bg-yellow-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
            รอพิจารณา
          </button>
          <button onClick={() => setFilter('approved')} className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'approved' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
            อนุมัติแล้ว
          </button>
          <button onClick={() => setFilter('rejected')} className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'rejected' ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
            ปฏิเสธแล้ว
          </button>
        </div>
      </div>

      {requests.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">ไม่มีคำขอในขณะนี้</p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((request) => {
            const statusBadge = getStatusBadge(request.status);

            return (
              <div key={request.request_id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                      <User className="w-6 h-6 text-gray-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{request.user?.name}</h3>
                      <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                        <Mail className="w-4 h-4" />
                        {request.user?.email}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                        <Calendar className="w-4 h-4" />
                        {new Date(request.created_at).toLocaleDateString('th-TH', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </div>
                    </div>
                  </div>
                  <span className={`inline-block px-3 py-1 text-xs font-medium border rounded-full ${statusBadge.className}`}>
                    {statusBadge.label}
                  </span>
                </div>

                <div className="space-y-3 mb-4">
                  <div>
                    <span className="text-sm font-medium text-gray-700">บทบาทที่ขอ:</span>
                    <span className="ml-2 text-sm text-gray-900">{request.requested_role === 'Researcher' ? 'นักวิจัย' : 'ผู้ทรงคุณวุฒิ'}</span>
                  </div>

                  {request.expertise && (
                    <div>
                      <span className="text-sm font-medium text-gray-700">ความเชี่ยวชาญ:</span>
                      <span className="ml-2 text-sm text-gray-900">{request.expertise}</span>
                    </div>
                  )}

                  {request.organization && (
                    <div>
                      <span className="text-sm font-medium text-gray-700">หน่วยงาน:</span>
                      <span className="ml-2 text-sm text-gray-900">{request.organization}</span>
                    </div>
                  )}

                  <div>
                    <span className="text-sm font-medium text-gray-700">เหตุผล:</span>
                    <p className="mt-1 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">{request.reason}</p>
                  </div>

                  {request.admin_comment && (
                    <div>
                      <span className="text-sm font-medium text-gray-700">ความเห็นผู้ดูแลระบบ:</span>
                      <p className="mt-1 text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">{request.admin_comment}</p>
                    </div>
                  )}
                </div>

                {request.status === 'pending' && (
                  <div className="flex gap-3 pt-4 border-t border-gray-200">
                    <button
                      onClick={() => {
                        setSelectedRequest(request);
                        setAdminComment('');
                      }}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                      <FileText className="w-4 h-4" />
                      ตรวจสอบคำขอ
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">พิจารณาคำขอ</h2>
              <p className="text-gray-600 mt-1">
                {selectedRequest.user?.name} - {selectedRequest.requested_role === 'Researcher' ? 'นักวิจัย' : 'ผู้ทรงคุณวุฒิ'}
              </p>
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
              <div className="mb-6 bg-gray-50 p-4 rounded-lg space-y-3">
                <div>
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">เหตุผล</span>
                  <p className="mt-1 text-sm text-gray-700">{selectedRequest.reason}</p>
                </div>

                {selectedRequest.requested_role === 'Expert' && (
                  <>
                    <div>
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">ความเชี่ยวชาญ</span>
                      <p className="mt-1 text-sm text-gray-700">{selectedRequest.expertise}</p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">หน่วยงาน</span>
                      <p className="mt-1 text-sm text-gray-700">{selectedRequest.organization}</p>
                    </div>
                  </>
                )}
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ความเห็น / เหตุผล <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={adminComment}
                  onChange={(e) => setAdminComment(e.target.value)}
                  rows={4}
                  placeholder="กรอกความเห็นหรือเหตุผลในการอนุมัติ/ปฏิเสธ"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
              <button
                onClick={() => {
                  setSelectedRequest(null);
                  setAdminComment('');
                }}
                disabled={actionLoading}
                className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50 font-medium"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => handleReject(selectedRequest.request_id)}
                disabled={actionLoading}
                className="flex items-center gap-2 px-6 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 font-medium"
              >
                <XCircle className="w-4 h-4" />
                ปฏิเสธ
              </button>
              <button
                onClick={() => handleApprove(selectedRequest.request_id)}
                disabled={actionLoading}
                className="flex items-center gap-2 px-6 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 font-medium"
              >
                <CheckCircle className="w-4 h-4" />
                อนุมัติ
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
