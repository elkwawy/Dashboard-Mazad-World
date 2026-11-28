import axiosInstance from "@/hooks/axiosInstance";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { showApiError } from "@/utils/api";

export const useCreateCategoryHook = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (categoryData) =>
      axiosInstance.post("v1/category/create", categoryData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      message.success("Category added successfully!");
    },
    onError: (error) => {
      showApiError(error, "Failed to add category.");
    },
  });

  return mutation;
};
