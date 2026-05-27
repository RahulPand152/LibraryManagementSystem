import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { CirculationRecord } from "@/types";
import { toast } from "sonner";

export function useCirculation() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["circulation"],
    queryFn: async () => {
      const res = await apiClient.get<CirculationRecord[]>("/circulation");
      return res.data;
    },
  });

  const issueBook = useMutation({
    mutationFn: async (data: Partial<CirculationRecord>) => {
      const res = await apiClient.post<CirculationRecord>("/circulation", data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["circulation"] });
      queryClient.invalidateQueries({ queryKey: ["books"] }); // Refresh books to update available quantity
      toast.success("Book issued successfully");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || error?.message || "Failed to issue book";
      toast.error(message);
    },
  });

  const returnBook = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiClient.put<CirculationRecord>(`/circulation/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["circulation"] });
      queryClient.invalidateQueries({ queryKey: ["books"] }); // Refresh books to update available quantity
      toast.success("Book returned successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to return book");
    },
  });

  return {
    records: query.data || [],
    isLoading: query.isLoading,
    isError: query.isError,
    issueBook,
    returnBook,
  };
}
