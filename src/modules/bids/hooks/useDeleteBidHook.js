import axiosInstance from "@/hooks/axiosInstance";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { showApiError } from "@/utils/api";

export const useDeleteBidHook = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (bidId) => {
      await axiosInstance.delete(`v1/bids/${bidId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bids"] });
      message.success("Bid deleted successfully!");
    },
    onError: (error) => {
      // A 409 here means a linked order exists for this bid;
      // showApiError surfaces the backend message instead of hiding it.
      showApiError(error, "Failed to delete bid.");
    },
  });

  return mutation;
};
