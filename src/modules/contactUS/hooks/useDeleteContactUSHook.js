import axiosInstance from "@/hooks/axiosInstance";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { showApiError } from "@/utils/api";

export const useDeleteContactUSHook = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (contactUSId) => {
      await axiosInstance.delete(`v1/contact/${contactUSId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contactUS"] });
      message.success("ContactUS deleted successfully!");
    },
    onError: (error) => {
      showApiError(error, "Failed to delete contactUS.");
    },
  });

  return mutation;
};
