import axiosInstance from "@/hooks/axiosInstance";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { showApiError } from "@/utils/api";

export const useUpdateProductHook = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ productId, productData }) =>
      axiosInstance.post(`v1/products/update/${productId}`, productData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      message.success("Product updated successfully!");
    },
    onError: (error) => {
      showApiError(error, "Failed to update product.");
    },
  });

  return mutation;
};
