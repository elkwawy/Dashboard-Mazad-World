import axiosInstance from "@/hooks/axiosInstance";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { showApiError } from "@/utils/api";

export const useCreateSellerHook = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (sellerData) =>
      axiosInstance.post("v1/featured-sellers/create", sellerData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sellers"] });
      message.success("Seller added successfully!");
    },
    onError: (error) => {
      showApiError(error, "Failed to add seller.");
    },
  });

  return mutation;
};
