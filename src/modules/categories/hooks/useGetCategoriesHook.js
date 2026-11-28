import axiosInstance from "@/hooks/axiosInstance";
import { useQuery, useQueryClient } from "@tanstack/react-query";

// Compatibility wrapper kept for the Auctions module (category
// dropdown) and Dashboard.jsx (category count), which need the full
// list and the old return shape. Fetches up to 100 rows in one page.
// The Categories list page itself uses useAdminList directly.
export const useGetCategoriesHook = () => {
  const queryClient = useQueryClient();

  const fetchCategories = async () => {
    const res = await axiosInstance.get("v1/category/show", {
      params: { per_page: 100 },
    });
    return Array.isArray(res.data) ? res.data : [];
  };

  const {
    data: categories = [],
    error,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });

  return {
    categories,
    total: categories.length,
    error,
    isLoading,
    isFetching,
    refetchCategories: () =>
      queryClient.invalidateQueries({ queryKey: ["categories"] }),
  };
};
