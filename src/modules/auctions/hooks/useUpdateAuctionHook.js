import axiosInstance from "@/hooks/axiosInstance";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { showApiError } from "@/utils/api";

export const useUpdateAuctionHook = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ auctionId, auctionData }) =>
      axiosInstance.post(`v1/auctions/update/${auctionId}`, auctionData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auctions"] });
      message.success("Auction updated successfully!");
    },
    onError: (error) => {
      // The backend freezes starting_price / end_time / reserve_price
      // after the first bid and answers 409 — surfaced here as-is.
      showApiError(error, "Failed to update auction.");
    },
  });

  return mutation;
};
