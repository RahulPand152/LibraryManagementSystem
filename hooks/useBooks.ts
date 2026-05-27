import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { Book } from "@/types";
import { toast } from "sonner";

export function useBooks() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["books"],
    queryFn: async () => {
      const res = await apiClient.get<Book[]>("/books");
      return res.data;
    },
  });

  const createBook = useMutation({
    mutationFn: async (data: Partial<Book>) => {
      const res = await apiClient.post<Book>("/books", data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["books"] });
      toast.success("Book added successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to add book");
    },
  });

  const updateBook = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Book> }) => {
      const res = await apiClient.put<Book>(`/books/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["books"] });
      toast.success("Book updated successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update book");
    },
  });

  const deleteBook = useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/books/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["books"] });
      toast.success("Book deleted successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to delete book");
    },
  });

  return {
    books: query.data || [],
    isLoading: query.isLoading,
    isError: query.isError,
    createBook,
    updateBook,
    deleteBook,
  };
}
