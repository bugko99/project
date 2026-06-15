import React from 'react';
import Card from '../../components/Card';

export default function Projects() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">โครงการวิจัย</h1>
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
            + สร้างโครงการใหม่
          </button>
        </div>

        <Card>
          <p className="text-gray-500 text-center py-8">
            ยังไม่มีโครงการในระบบ
          </p>
        </Card>
      </div>
    </div>
  );
}
