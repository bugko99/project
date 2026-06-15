import React from 'react';
import Card from '../../components/Card';

export default function Reports() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">รายงาน</h1>

        <Card>
          <p className="text-gray-500 text-center py-8">
            ยังไม่มีรายงานในระบบ
          </p>
        </Card>
      </div>
    </div>
  );
}
