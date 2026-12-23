import * as React from 'react';
import { Box, Grid, Typography } from '@mui/material';
import { cn } from '../../utils/cn';
import { theme } from '../../theme/theme';
import { RecentClass } from '../../types';
import { PrimaryButton } from '../ui/PrimaryButton';
import { StatusBadge } from '../ui/StatusBadge';

export interface RecentClassesProps {
  classes: RecentClass[];
  onViewMore?: () => void;
}

export const RecentClasses: React.FC<RecentClassesProps> = ({
  classes,
  onViewMore,
}) => {
  return (
    <Box sx={{ px: 3, py: 3 }}>
      <Typography variant="h5" sx={{ color: theme.palette.text.primary, mb: 3 }}>
        Kelas Terbaru
      </Typography>

      <Grid container spacing={3}>
        {classes.map((cls, index) => (
          <Grid key={index} size={{ xs: 12, sm: 6, md: 4 }}>
            <Box
              sx={{
                backgroundColor: theme.palette.surface[0],
                border: `1px solid ${theme.palette.outlineVariant}`,
                borderRadius: theme.custom.shape.borderRadiusLg,
                padding: 16,
                transition: `background-color ${theme.custom.transitions.duration.stateChange} ${theme.custom.transitions.easing.stateChange}`,
                '&:hover': {
                  backgroundColor: theme.palette.surface[1],
                  boxShadow: 'none',
                },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 3 }}>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="titleMd" sx={{ fontWeight: 600, color: theme.palette.text.primary }}>
                    {cls.name}
                  </Typography>
                  <Typography variant="body2" sx={{ color: theme.palette.text.secondary, fontSize: '13px' }}>
                    {cls.code}
                  </Typography>
                </Box>

                <Box sx={{ textAlign: 'right', pt: 1 }}>
                  <StatusBadge
                    variant="numeric"
                    value={cls.students}
                    status="default"
                    label="mahasiswa"
                  />
                </Box>
              </Box>

              <Box sx={{ mt: 3, pt: 3, borderTop: `1px solid ${theme.palette.divider}` }}>
                <PrimaryButton
                  variant="outlined"
                  size="sm"
                  onClick={() => console.log('View class:', cls.id)}
                >
                  Lihat Detail
                </PrimaryButton>
              </Box>
            </Box>
          </Grid>
        ))}
      </Grid>

      {onViewMore && (
        <Box sx={{ mt: 4 }}>
          <PrimaryButton variant="secondary" onClick={onViewMore}>
            Lihat Semua Kelas
          </PrimaryButton>
        </Box>
      )}
    </Box>
  );
};

// Dummy data for RecentClasses
export const dummyRecentClasses: RecentClass[] = [
  {
    id: '1',
    name: 'Pemrograman Lanjut',
    code: 'CS301',
    students: 42,
    schedule: 'Senin 13:00 - 15:00',
    status: 'active',
    statusLabel: 'Berlangsung',
    actionLabel: 'Lihat Detail',
    actionHref: '/app/mata-kuliah/301',
  },
  {
    id: '2',
    name: 'Basis Data',
    code: 'CS202',
    students: 38,
    schedule: 'Rabu 08:00 - 10:00',
    status: 'active',
    statusLabel: 'Berlangsung',
    actionLabel: 'Lihat Detail',
    actionHref: '/app/mata-kuliah/202',
  },
  {
    id: '3',
    name: 'Sistem Operasi',
    code: 'CS302',
    students: 35,
    schedule: 'Jumat 14:00 - 16:00',
    status: 'pending',
    statusLabel: 'Dibuat',
    actionLabel: 'Lihat Detail',
    actionHref: '/app/mata-kuliah/302',
  },
];