'use client';

import { DashboardLayout } from '../../src/components/layout/DashboardLayout';
import Providers from '../providers';

/**
 * Dashboard route group layout.
 * Wraps all dashboard routes with the DashboardLayout (Sidebar + Topbar + Content).
 */
export default function DashboardLayoutWrapper({ children }: { children: React.ReactNode }) {
  return <Providers><DashboardLayout>{children}</DashboardLayout></Providers>;
}
