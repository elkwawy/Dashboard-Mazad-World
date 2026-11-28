import axiosInstance from "@/hooks/axiosInstance";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { showApiError } from "@/utils/api";

export const useMarkAsReadBid = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (bidId) => axiosInstance.post(`v1/bids/${bidId}/mark-as-read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bids"] });
      message.success("Bid marked as read successfully!");
    },
    onError: (error) => {
      showApiError(error, "Failed to mark bid as read.");
    },
  });

  return mutation;
};
