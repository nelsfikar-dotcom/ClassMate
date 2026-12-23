'use client';

import * as React from 'react';
import { Box, Button, Typography } from '@mui/material';
import { cn } from '../../utils/cn';
import { theme } from '../../theme/theme';

export interface GreetingSectionProps {
  userName: string;
  userRole: string;
  onPrimaryClick?: () => void;
}

export const GreetingSection: React.FC<GreetingSectionProps> = ({
  userName,
  userRole,
  onPrimaryClick,
}) => {
  const [greeting, setGreeting] = React.useState('Selamat pagi');

  React.useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 11 && hour < 15) {
      setGreeting('Selamat siang');
    } else if (hour >= 15 && hour < 18) {
      setGreeting('Selamat sore');
    } else if (hour >= 18 || hour < 5) {
      setGreeting('Selamat malam');
    }
  }, []);

  return (
    <Box sx={{ px: 3, py: 6 }}>
      <Typography variant="h3" sx={{ color: theme.palette.text.primary, mb: 2 }}>
        {greeting}, {userName}
      </Typography>
      <Typography variant="subtitle2" color="text.secondary">
        {userRole}
      </Typography>

      {/* Summary Stats CTA */}
      <Box sx={{ mt: 4 }}>
        <Button
          variant="primary"
          sx={{
            bg: theme.palette.primary.main,
            color: theme.palette.primary.contrastText,
            '&:hover': {
              bg: theme.palette.primary.light,
            },
            '&:active': {
              bg: theme.palette.primary.dark,
            },
          }}
          onClick={onPrimaryClick}
        >
          Lihat Seluruh Kelas
        </Button>
      </Box>
    </Box>
  );
};
