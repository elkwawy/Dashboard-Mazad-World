import axiosInstance from "@/hooks/axiosInstance";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { showApiError } from "@/utils/api";

export const useDeleteUserHook = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (userId) => {
      await axiosInstance.delete(`v1/users/delete/${userId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      message.success("User deleted successfully!");
    },
    onError: (error) => {
      // A 409 here means the last super_admin cannot be deleted;
      // showApiError surfaces the backend message instead of hiding it.
      showApiError(error, "Failed to delete user.");
    },
  });

  return mutation;
};
