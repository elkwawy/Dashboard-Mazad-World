import axiosInstance from "@/hooks/axiosInstance";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { showApiError } from "@/utils/api";

export const useCreateFaqsHook = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (faqData) =>
      axiosInstance.post("v1/faqs/create", faqData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["faqs"] });
      message.success("FAQ added successfully!");
    },
    onError: (error) => {
      showApiError(error, "Failed to add FAQ.");
    },
  });

  return mutation;
};
