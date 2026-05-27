import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { ActivityLog } from "@/types";

interface DashboardStats {
  totalBooks: number;
  issuedBooks: number;
  totalStudents: number;
  activeStudents: number;
}

interface DashboardData {
  stats: DashboardStats;
  activity: ActivityLog[];
}

export function useDashboard() {
  const query = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const res = await apiClient.get<DashboardData>("/dashboard/stats");
      return res.data;
    },
    refetchInterval: 1000 * 60 * 5, // Refresh every 5 minutes
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
  };
}
