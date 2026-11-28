import axiosInstance from "@/hooks/axiosInstance";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { showApiError } from "@/utils/api";

export const useUpdateLatestNewsHook = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ newsId, newsData }) =>
      axiosInstance.post(`v1/LatestNews/update/${newsId}`, newsData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["latestNews"] });
      message.success("News updated successfully!");
    },
    onError: (error) => {
      showApiError(error, "Failed to update news.");
    },
  });

  return mutation;
};
