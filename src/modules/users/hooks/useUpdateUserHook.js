import axiosInstance from "@/hooks/axiosInstance";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { showApiError } from "@/utils/api";

export const useUpdateUserHook = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ userId, userData }) =>
      axiosInstance.post(`v1/users/update/${userId}`, userData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      message.success("User updated successfully!");
    },
    onError: (error) => {
      showApiError(error, "Failed to update user.");
    },
  });

  return mutation;
};
