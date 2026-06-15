import { FolderOpen, DollarSign, TrendingUp } from 'lucide-react';

export const mapSummaryStats = (summaryStats) =>
  summaryStats.map((stat) => {
    let icon = FolderOpen;
    let bgColor = 'bg-blue-50';
    let iconColor = 'text-blue-600';

    if (stat.title.includes('Fundamental')) {
      icon = DollarSign;
      bgColor = 'bg-green-50';
      iconColor = 'text-green-600';
    } else if (stat.title.includes('Strategic')) {
      icon = TrendingUp;
      bgColor = 'bg-purple-50';
      iconColor = 'text-purple-600';
    }

    return { ...stat, icon, bgColor, iconColor };
  });

export const mapBudgetBySource = (budgetBySource) => {
  const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];
  return budgetBySource.map((item, index) => ({
    ...item,
    color: colors[index % colors.length],
  }));
};