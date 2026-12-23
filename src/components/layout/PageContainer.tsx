import * as React from 'react';
import { Box } from '@mui/material';

export interface PageContainerProps {
  children: React.ReactNode;
  config?: {
    title?: string;
    description?: string;
  };
  className?: string;
}

export const PageContainer = ({ children, className }: PageContainerProps) => {
  return (
    <Box
      sx={{
        maxWidth: 1440,
        margin: '0 auto',
        width: '100%',
      }}
      className={className}
    >
      {children}
    </Box>
  );
};
