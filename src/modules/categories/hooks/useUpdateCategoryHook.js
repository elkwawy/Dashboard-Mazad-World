import axiosInstance from "@/hooks/axiosInstance";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { showApiError } from "@/utils/api";

export const useUpdateCategoryHook = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ categoryId, categoryData }) =>
      axiosInstance.post(`v1/category/update/${categoryId}`, categoryData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      message.success("Category updated successfully!");
    },
    onError: (error) => {
      showApiError(error, "Failed to update category.");
    },
  });

  return mutation;
};
