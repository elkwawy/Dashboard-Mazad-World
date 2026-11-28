import axiosInstance from "@/hooks/axiosInstance";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { showApiError } from "@/utils/api";

export const useMarkAsReadContactUS = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (contactUSId) => axiosInstance.post(`v1/contact/${contactUSId}/mark-as-read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contactUS"] });
      message.success("ContactUS marked as read successfully!");
    },
    onError: (error) => {
      showApiError(error, "Failed to mark contactUS as read.");
    },
  });

  return mutation;
};
