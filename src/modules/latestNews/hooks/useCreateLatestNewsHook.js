import axiosInstance from "@/hooks/axiosInstance";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { showApiError } from "@/utils/api";

export const useCreateLatestNewsHook = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (newsData) =>
      axiosInstance.post("v1/LatestNews/create", newsData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["latestNews"] });
      message.success("News added successfully!");
    },
    onError: (error) => {
      showApiError(error, "Failed to add news.");
    },
  });

  return mutation;
};
