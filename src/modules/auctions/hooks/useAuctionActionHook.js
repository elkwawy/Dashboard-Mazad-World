import axiosInstance from "@/hooks/axiosInstance";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { showApiError } from "@/utils/api";

/** POST v1/auctions/{id}/approve — 409 unless a draft seller auction. */
export const useApproveAuctionHook = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (auctionId) =>
      axiosInstance.post(`v1/auctions/${auctionId}/approve`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auctions"] });
      message.success("Auction approved successfully!");
    },
    onError: (error) => {
      showApiError(error, "Failed to approve auction.");
    },
  });
};

/** POST v1/auctions/{id}/publish — 409 when the auction is not ready yet. */
export const usePublishAuctionHook = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (auctionId) =>
      axiosInstance.post(`v1/auctions/${auctionId}/publish`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auctions"] });
      message.success("Auction published successfully!");
    },
    onError: (error) => {
      showApiError(error, "Failed to publish auction.");
    },
  });
};
