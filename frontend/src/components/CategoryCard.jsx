import React from 'react';
import { Card, CardContent } from './ui/card';

export default function CategoryCard({ icon: Icon, title, count, bgColor, iconColor }) {
  return (
    <Card className="hover:shadow-md transition-all hover:scale-105 cursor-pointer border-gray-200">
      <CardContent className="p-4 flex items-center gap-3">
        <div className={`${bgColor} p-3 rounded-lg`}>
          <Icon className={`w-6 h-6 ${iconColor}`} />
        </div>
        <div className="flex-1">
          <p className="text-sm text-muted-foreground font-medium">{title}</p>
          <p className="text-2xl font-bold text-foreground">{count}</p>
        </div>
      </CardContent>
    </Card>
  );
}
