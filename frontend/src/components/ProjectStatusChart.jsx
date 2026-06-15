import React from 'react';
import { PieChart, Pie, Cell, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from './ui/chart';

const chartConfig = {
  pending: { label: 'รออนุมัติ', color: '#F59E0B' },
  approved: { label: 'ผ่านการอนุมัติ', color: '#10B981' },
  rejected: { label: 'ไม่ผ่าน', color: '#EF4444' },
  in_progress: { label: 'กำลังดำเนินการ', color: '#3B82F6' },
  completed: { label: 'เสร็จสิ้น', color: '#8B5CF6' }
};

export default function ProjectStatusChart({ data }) {
  // Transform data for pie chart
  const chartData = data.map(item => ({
    status: item.status,
    count: parseInt(item.count),
    fill: chartConfig[item.status]?.color || '#6B7280'
  }));

  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
    const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);

    if (percent < 0.05) return null; // Don't show label if slice is too small

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        fontSize="14"
        fontWeight="600"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <Card className="flex flex-col">
      <CardHeader className="items-center pb-0">
        <CardTitle>สถานะโครงการ</CardTitle>
        <CardDescription>สัดส่วนสถานะของโครงการทั้งหมด</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        {chartData.length > 0 ? (
          <ChartContainer config={chartConfig} className="mx-auto aspect-square max-h-[300px]">
            <PieChart>
              <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
              <Pie
                data={chartData}
                dataKey="count"
                nameKey="status"
                labelLine={false}
                label={renderCustomLabel}
              />
              <Legend />
            </PieChart>
          </ChartContainer>
        ) : (
          <div className="flex items-center justify-center h-[300px] text-muted-foreground">
            <p>ไม่มีข้อมูลโครงการ</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
