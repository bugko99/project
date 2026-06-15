import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from './ui/chart';

const MONTH_NAMES = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];

const chartConfig = {
  report: {
    label: "รายงาน",
    color: "#3B82F6",
  },
}

export default function ReportSubmissionChart({ data, year }) {
  // Transform data to include month names
  const chartData = data.map(item => ({
    month: MONTH_NAMES[item.month - 1],
    report: item.count
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>การส่งรายงาน</CardTitle>
        <CardDescription>จำนวนรายงานที่ส่งในแต่ละเดือน (ปี {year + 543})</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
          <LineChart data={chartData} margin={{ left: -20, right: 12 }}>
            <CartesianGrid vertical={false} />
            <XAxis 
              dataKey="month" 
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis 
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              allowDecimals={false}
            />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <Line 
              type="monotone" 
              dataKey="report" 
              stroke="var(--color-report)" 
              strokeWidth={2}
              dot={{ fill: "var(--color-report)", r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
