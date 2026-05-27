import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { Student } from "@/types";
import { toast } from "sonner";

export function useStudents() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["students"],
    queryFn: async () => {
      const res = await apiClient.get<Student[]>("/students");
      return res.data;
    },
  });

  const createStudent = useMutation({
    mutationFn: async (data: Partial<Student>) => {
      const res = await apiClient.post<Student>("/students", data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      toast.success("Student added successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to add student");
    },
  });

  const updateStudent = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Student> }) => {
      const res = await apiClient.put<Student>(`/students/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      toast.success("Student updated successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update student");
    },
  });

  const deleteStudent = useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/students/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      toast.success("Student deleted successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to delete student");
    },
  });

  return {
    students: query.data || [],
    isLoading: query.isLoading,
    isError: query.isError,
    createStudent,
    updateStudent,
    deleteStudent,
  };
}
