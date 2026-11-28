import axiosInstance from "@/hooks/axiosInstance";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { showApiError } from "@/utils/api";

export const useCreateAuctionHook = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (auctionData) =>
      axiosInstance.post("v1/auctions/create", auctionData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auctions"] });
      message.success("Auction added successfully!");
    },
    onError: (error) => {
      showApiError(error, "Failed to add auction.");
    },
  });

  return mutation;
};
