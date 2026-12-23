import * as React from 'react';
import { Box, Grid, Typography } from '@mui/material';
import { cn } from '../../utils/cn';
import { theme } from '../../theme/theme';
import { ActivityItem } from '../../types';
import { StatusBadge } from '../ui/StatusBadge';

export interface RecentActivityProps {
  activities: ActivityItem[];
}

export const RecentActivity: React.FC<RecentActivityProps> = ({
  activities,
}) => {
  return (
    <Box sx={{ px: 3, py: 3 }}>
      <Typography variant="h5" sx={{ color: theme.palette.text.primary, mb: 3 }}>
        Aktivitas Terbaru
      </Typography>

      <Grid container spacing={3}>
        {activities.map((activity, index) => (
          <Grid key={index} size={{ xs: 12, sm: 6 }}>
            <Box
              sx={{
                backgroundColor: theme.palette.surface[0],
                border: `1px solid ${theme.palette.outlineVariant}`,
                borderRadius: theme.custom.shape.borderRadiusLg,
                padding: 12,
                transition: `background-color ${theme.custom.transitions.duration.stateChange} ${theme.custom.transitions.easing.stateChange}`,
                '&:hover': {
                  backgroundColor: theme.palette.surface[1],
                  boxShadow: 'none',
                },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 3 }}>
                <Box sx={{ width: 32, height: 32, borderRadius: theme.custom.shape.borderRadius, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 18, color: theme.palette.primary.main }}>
                    {activity.icon}
                  </span>
                </Box>

                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" sx={{ color: theme.palette.text.primary, fontWeight: 500 }}>
                    {activity.title}
                  </Typography>
                  <Typography variant="caption" sx={{ color: theme.palette.text.secondary, fontSize: '12px' }}>
                    {activity.description}
                  </Typography>
                </Box>

                <Box sx={{ textAlign: 'right', pt: 1 }}>
                  <StatusBadge
                    variant="text"
                    value={activity.timestamp}
                    status="default"
                  />
                </Box>
              </Box>
            </Box>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

// Dummy data for RecentActivity
export const dummyRecentActivities: ActivityItem[] = [
  {
    id: '1',
    type: 'grade',
    title: 'Nilai baru diterbitkan',
    description: '20 mahasiswa nilai terbaru untuk Pemrograman Lanjut',
    icon: 'trending_up',
    color: 'success',
    timestamp: '2 menit lalu',
  },
  {
    id: '2',
    type: 'class',
    title: 'Jadwal kelas diupdate',
    description: 'Jadwal Baru untuk basis data kelas Minggu 09:00',
    icon: 'calendar_today',
    color: 'info',
    timestamp: '15 menit lalu',
  },
  {
    id: '3',
    type: 'student',
    title: 'Mahasiswa baru terdaftar',
    description: '15 mahasiswa baru masuk kelas CS301',
    icon: 'person_add',
    color: 'warning',
    timestamp: '1 jam lalu',
  },
];