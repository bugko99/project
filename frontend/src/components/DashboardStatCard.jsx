import React from 'react';

// MUI imports
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import { alpha } from '@mui/material/styles';

// MUI Icons
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import RemoveIcon from '@mui/icons-material/Remove';

const COLOR_MAP = {
  blue:   { main: '#2563eb', light: '#eff6ff' },
  green:  { main: '#16a34a', light: '#f0fdf4' },
  orange: { main: '#ea580c', light: '#fff7ed' },
  purple: { main: '#9333ea', light: '#faf5ff' },
  yellow: { main: '#ca8a04', light: '#fefce8' },
};

export default function DashboardStatCard({ title, value, icon: Icon, color = 'blue', trend }) {
  const palette = COLOR_MAP[color] || COLOR_MAP.blue;

  const getTrendIcon = () => {
    if (trend == null) return null;
    if (trend > 0) return <TrendingUpIcon sx={{ fontSize: 18, color: 'success.main' }} />;
    if (trend < 0) return <TrendingDownIcon sx={{ fontSize: 18, color: 'error.main' }} />;
    return <RemoveIcon sx={{ fontSize: 18, color: 'text.disabled' }} />;
  };

  const getTrendColor = () => {
    if (trend > 0) return 'success.main';
    if (trend < 0) return 'error.main';
    return 'text.secondary';
  };

  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 3,
        transition: 'box-shadow 0.2s, transform 0.2s',
        '&:hover': {
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          transform: 'translateY(-2px)',
        },
      }}
    >
      <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 2.5 }}>
          {/* Icon */}
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2.5,
              bgcolor: palette.light,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {Icon && <Icon style={{ width: 24, height: 24, color: palette.main }} />}
          </Box>

          {/* Trend */}
          {trend != null && (
            <Stack direction="row" alignItems="center" spacing={0.5}>
              {getTrendIcon()}
              <Typography variant="body2" fontWeight={600} sx={{ color: getTrendColor() }}>
                {Math.abs(trend)}%
              </Typography>
            </Stack>
          )}
        </Stack>

        {/* Value */}
        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
          {title}
        </Typography>
        <Typography variant="h4" fontWeight={800} color="text.primary" sx={{ lineHeight: 1.2 }}>
          {value}
        </Typography>
      </CardContent>
    </Card>
  );
}
