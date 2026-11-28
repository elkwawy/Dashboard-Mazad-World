import axiosInstance from "@/hooks/axiosInstance";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { showApiError } from "@/utils/api";

export const useCreateProductHook = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (productData) =>
      axiosInstance.post("v1/products/create", productData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      message.success("Product added successfully!");
    },
    onError: (error) => {
      showApiError(error, "Failed to add product.");
    },
  });

  return mutation;
};
