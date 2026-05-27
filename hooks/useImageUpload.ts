import { useState } from "react";
import { apiClient } from "@/lib/api-client";

export function useImageUpload() {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");

  const uploadImage = async (file: File) => {
    setIsUploading(true);
    setError("");

    try {
      // Create FormData to send the file directly to our Next.js backend API
      const formData = new FormData();
      formData.append("file", file);

      // The backend will handle the AWS/Cloudflare upload, bypassing browser CORS issues completely
      const res = await apiClient.post("/books/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const { publicUrl } = res.data;

      // Return the public URL for the database
      return publicUrl;
    } catch (err: any) {
      setError(err.message || "Failed to upload image. Please check your network or server logs.");
      throw err;
    } finally {
      setIsUploading(false);
    }
  };

  return { uploadImage, isUploading, error };
}
