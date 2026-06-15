import React, { useState } from 'react';
import { X, Upload, FileText, AlertCircle, Loader2, Eye } from 'lucide-react';
import { roleRequestAPI } from '../lib/api';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';

export default function RoleRequestModal({ isOpen, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    requested_role: 'Researcher',
    reason: '',
    expertise: '',
    organization: '',
    supporting_documents: []
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSelectChange = (value) => {
    setFormData(prev => ({
      ...prev,
      requested_role: value
    }));
    if (errors.requested_role) {
      setErrors(prev => ({ ...prev, requested_role: '' }));
    }
  };


  const validate = () => {
    const newErrors = {};

    if (!formData.requested_role) {
      newErrors.requested_role = 'กรุณาเลือกบทบาทที่ต้องการ';
    }

    if (!formData.reason || formData.reason.trim().length === 0) {
      newErrors.reason = 'กรุณากรอกเหตุผลในการขอสิทธิ์';
    } else if (formData.reason.trim().length < 10) {
      newErrors.reason = 'เหตุผลต้องมีความยาวอย่างน้อย 10 ตัวอักษร';
    } else if (formData.reason.trim().length > 2000) {
      newErrors.reason = 'เหตุผลต้องไม่เกิน 2000 ตัวอักษร';
    }

    if (formData.requested_role === 'Expert') {
      if (!formData.expertise || formData.expertise.trim().length === 0) {
        newErrors.expertise = 'กรุณาระบุความเชี่ยวชาญ';
      }
      if (!formData.organization || formData.organization.trim().length < 3) {
        newErrors.organization = 'กรุณาระบุหน่วยงานอย่างน้อย 3 ตัวอักษร';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      toast.error('กรุณากรอกข้อมูลให้ครบถ้วนและถูกต้อง');
      return;
    }

    setLoading(true);
    try {
      const submitData = {
        requested_role: formData.requested_role,
        reason: formData.reason.trim(),
        expertise: formData.requested_role === 'Expert' ? formData.expertise.trim() : null,
        organization: formData.organization.trim() || null,
        supporting_documents: null 
      };

      const response = await roleRequestAPI.create(submitData);

      if (response.success) {
        toast.success('ส่งคำขอเรียบร้อยแล้ว รอการพิจารณาจากผู้ดูแลระบบ');
        onSuccess?.();
        handleClose();
      } else {
        toast.error(response.message || 'เกิดข้อผิดพลาดในการส่งคำขอ');
      }
    } catch (error) {
      console.error('Submit role request error:', error);
      const errorMessage = error.response?.data?.message || 'เกิดข้อผิดพลาดในการส่งคำขอ';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      requested_role: 'Researcher',
      reason: '',
      expertise: '',
      organization: '',
      supporting_documents: []
    });
    setErrors({});
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>ขอสิทธิ์เข้าใช้งานระบบ</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Info Alert */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg flex gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-1">คำแนะนำในการขอสิทธิ์</p>
              <p>กรุณากรอกข้อมูลให้ครบถ้วนและตรงตามความเป็นจริง ข้อมูลจะถูกนำไปพิจารณาโดยผู้ดูแลระบบ</p>
            </div>
          </div>

          {/* Role Selection */}
          <div className="space-y-2">
            <Label htmlFor="requested_role">
              บทบาทที่ต้องการ <span className="text-red-500">*</span>
            </Label>
            <Select
              value={formData.requested_role}
              onValueChange={handleSelectChange}
              disabled={loading}
            >
              <SelectTrigger id="requested_role" className={errors.requested_role ? 'border-red-500' : ''}>
                <SelectValue placeholder="เลือกบทบาท" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Researcher">นักวิจัย (Researcher)</SelectItem>
                <SelectItem value="Expert">ผู้ทรงคุณวุฒิ (Expert)</SelectItem>
              </SelectContent>
            </Select>
            {errors.requested_role && (
              <p className="text-sm text-red-600">{errors.requested_role}</p>
            )}
            <p className="text-xs text-muted-foreground">
              {formData.requested_role === 'Researcher' 
                ? 'นักวิจัย: สามารถสร้างและจัดการโครงการวิจัย ส่งรายงาน และติดตามผล'
                : 'ผู้ทรงคุณวุฒิ: สามารถตรวจสอบและประเมินโครงการและรายงานวิจัย'}
            </p>
          </div>

          {/* Expertise (for Expert only) */}
          {formData.requested_role === 'Expert' && (
            <div className="space-y-2">
              <Label htmlFor="expertise">
                ความเชี่ยวชาญ <span className="text-red-500">*</span>
              </Label>
              <Input
                id="expertise"
                name="expertise"
                value={formData.expertise}
                onChange={handleChange}
                disabled={loading}
                placeholder="เช่น วิศวกรรมซอฟต์แวร์, ปัญญาประดิษฐ์, วิทยาศาสตร์ข้อมูล"
                className={errors.expertise ? 'border-red-500' : ''}
              />
              {errors.expertise && (
                <p className="text-sm text-red-600">{errors.expertise}</p>
              )}
            </div>
          )}

          {/* Organization */}
          <div className="space-y-2">
            <Label htmlFor="organization">
              หน่วยงาน/สถาบัน {formData.requested_role === 'Expert' && <span className="text-red-500">*</span>}
            </Label>
            <Input
              id="organization"
              name="organization"
              value={formData.organization}
              onChange={handleChange}
              disabled={loading}
              placeholder="เช่น มหาวิทยาลัย, บริษัท, หน่วยงานรัฐ"
              className={errors.organization ? 'border-red-500' : ''}
            />
            {errors.organization && (
              <p className="text-sm text-red-600">{errors.organization}</p>
            )}
          </div>

          {/* Reason */}
          <div className="space-y-2">
            <Label htmlFor="reason">
              เหตุผลในการขอสิทธิ์ <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="reason"
              name="reason"
              value={formData.reason}
              onChange={handleChange}
              disabled={loading}
              rows={6}
              placeholder="กรุณาอธิบายเหตุผลที่ต้องการขอสิทธิ์เข้าใช้งานระบบ"
              className={errors.reason ? 'border-red-500' : ''}
            />
            <div className="flex items-center justify-between">
              <div>
                {errors.reason && (
                  <p className="text-sm text-red-600">{errors.reason}</p>
                )}
              </div>
              <p className={`text-xs ${
                formData.reason.length > 2000 ? 'text-red-500' : 'text-muted-foreground'
              }`}>
                {formData.reason.length} / 2000
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={loading}
            >
              ยกเลิก
            </Button>
            <Button
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  กำลังส่ง...
                </>
              ) : (
                'ส่งคำขอ'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
