import axiosInstance from "@/hooks/axiosInstance";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { showApiError } from "@/utils/api";

export const useDeleteProductHook = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (productId) => {
      await axiosInstance.delete(`v1/products/delete/${productId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      message.success("Product deleted successfully!");
    },
    onError: (error) => {
      showApiError(error, "Failed to delete product.");
    },
  });

  return mutation;
};
