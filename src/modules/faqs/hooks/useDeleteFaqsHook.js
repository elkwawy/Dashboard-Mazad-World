import axiosInstance from "@/hooks/axiosInstance";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { showApiError } from "@/utils/api";

export const useDeleteFaqsHook = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (faqId) => {
      await axiosInstance.delete(`v1/faqs/delete/${faqId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["faqs"] });
      message.success("FAQ deleted successfully!");
    },
    onError: (error) => {
      showApiError(error, "Failed to delete FAQ.");
    },
  });

  return mutation;
};
