import axiosInstance from "@/hooks/axiosInstance";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { showApiError } from "@/utils/api";

export const useUpdateFaqsHook = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ faqId, faqData }) =>
      axiosInstance.post(`v1/faqs/update/${faqId}`, faqData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["faqs"] });
      message.success("FAQ updated successfully!");
    },
    onError: (error) => {
      showApiError(error, "Failed to update FAQ.");
    },
  });

  return mutation;
};
