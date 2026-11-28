import axiosInstance from "@/hooks/axiosInstance";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { showApiError } from "@/utils/api";

export const useDeleteHeroSectionHook = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (heroSectionId) => {
      await axiosInstance.delete(`v1/hero-section/delete/${heroSectionId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["heroSection"] });
      message.success("Hero section deleted successfully!");
    },
    onError: (error) => {
      showApiError(error, "Failed to delete hero section.");
    },
  });

  return mutation;
};
