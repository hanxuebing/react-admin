import { http } from '@/api/http';

export interface DashboardMetric {
  label: string;
  value: string;
  delta: string;
  trend: 'up' | 'down';
}

export interface TrafficPoint {
  day: string;
  visits: number;
  orders: number;
}

export interface ActivityRecord {
  id: string;
  user: string;
  action: string;
  time: string;
}

export interface DashboardOverview {
  metrics: DashboardMetric[];
  traffic: TrafficPoint[];
  activities: ActivityRecord[];
}

export function fetchDashboardOverview(): Promise<DashboardOverview> {
  return http.get('/dashboard/overview');
}
