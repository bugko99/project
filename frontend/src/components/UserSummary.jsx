import React from 'react';
import { Users, UserCheck, FlaskConical } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from './ui/card';

export default function UserSummary({ data }) {
  const summaryItems = [
    {
      role: 'Admin',
      count: data.Admin || 0,
      icon: UserCheck,
      color: 'purple',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-600',
      borderColor: 'border-purple-200'
    },
    {
      role: 'Expert',
      count: data.Expert || 0,
      icon: FlaskConical,
      color: 'blue',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600',
      borderColor: 'border-blue-200'
    },
    {
      role: 'Researcher',
      count: data.Researcher || 0,
      icon: Users,
      color: 'green',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600',
      borderColor: 'border-green-200'
    }
  ];

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-semibold text-gray-800">ผู้ใช้ในระบบ</CardTitle>
        <CardDescription>จำนวนผู้ใช้แบ่งตามบทบาท</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {summaryItems.map((item) => {
          const Icon = item.icon;
          return (
            <div 
              key={item.role}
              className={`flex items-center justify-between p-4 rounded-lg border ${item.borderColor} ${item.bgColor}`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg bg-white border ${item.borderColor}`}>
                  <Icon className={`w-5 h-5 ${item.textColor}`} />
                </div>
                <span className="font-medium text-gray-700">{item.role}</span>
              </div>
              <span className={`text-2xl font-bold ${item.textColor}`}>
                {item.count}
              </span>
            </div>
          );
        })}
      </CardContent>

      <CardFooter className="pt-4 border-t">
        <div className="flex items-center justify-between w-full">
          <span className="text-sm font-medium text-muted-foreground">ทั้งหมด</span>
          <span className="text-xl font-bold text-foreground">
            {(data.Admin || 0) + (data.Expert || 0) + (data.Researcher || 0)}
          </span>
        </div>
      </CardFooter>
    </Card>
  );
}
