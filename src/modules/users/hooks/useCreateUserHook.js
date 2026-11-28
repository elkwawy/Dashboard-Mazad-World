import axiosInstance from "@/hooks/axiosInstance";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { showApiError } from "@/utils/api";

export const useCreateUserHook = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (userData) => axiosInstance.post("v1/users/create", userData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      message.success("User added successfully!");
    },
    onError: (error) => {
      showApiError(error, "Failed to add user.");
    },
  });

  return mutation;
};
