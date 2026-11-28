import axiosInstance from "@/hooks/axiosInstance";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { showApiError } from "@/utils/api";

export const useUpdateSellerHook = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ sellerId, sellerData }) =>
      axiosInstance.post(`v1/featured-sellers/update/${sellerId}`, sellerData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sellers"] });
      message.success("Seller updated successfully!");
    },
    onError: (error) => {
      showApiError(error, "Failed to update seller.");
    },
  });

  return mutation;
};
