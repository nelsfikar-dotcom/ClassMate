import * as React from 'react';
import { Box, Grid, Typography } from '@mui/material';
import { cn } from '../../utils/cn';
import { StatCard } from '../ui/StatCard';
import { theme } from '../../theme/theme';

export interface SummaryStripProps {
  stats: {
    label: string;
    value: string | number;
    icon: string;
    color: 'primary' | 'secondary' | 'success' | 'warning' | 'info';
    trend?: { value: number; label: string; isPositive: boolean };
  }[];
}

export const SummaryStrip: React.FC<SummaryStripProps> = ({
  stats,
}) => {
  return (
    <Box sx={{ px: 3, py: 3 }}>
      <Typography variant="h5" sx={{ color: theme.palette.text.primary, mb: 3 }}>
        Ringkasan
      </Typography>

      <Grid container spacing={2}>
        {stats.map((stat, index) => (
          <Grid key={index} size={{ xs: 12, sm: 6, md: 3 }}>
            <StatCard
              label={stat.label}
              value={stat.value}
              icon={stat.icon}
              color={stat.color}
              trend={stat.trend}
            />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};