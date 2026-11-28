import axiosInstance from "@/hooks/axiosInstance";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { showApiError } from "@/utils/api";

export const useDeleteSellerHook = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (sellerId) => {
      await axiosInstance.delete(`v1/featured-sellers/delete/${sellerId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sellers"] });
      message.success("Seller deleted successfully!");
    },
    onError: (error) => {
      showApiError(error, "Failed to delete seller.");
    },
  });

  return mutation;
};
