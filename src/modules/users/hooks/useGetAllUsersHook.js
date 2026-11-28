import axiosInstance from "@/hooks/axiosInstance";
import { useQuery, useQueryClient } from "@tanstack/react-query";

// Compatibility wrapper kept for Dashboard.jsx (which counts
// users.length for its "Total Users" statistic) and any other
// consumer of the old shape. Fetches up to 100 rows in one page.
// The Users list page itself uses useAdminList directly.
export const useGetAllUsersHook = () => {
  const queryClient = useQueryClient();

  const fetchUsers = async () => {
    const res = await axiosInstance.get("v1/users/getAllUsers", {
      params: { per_page: 100 },
    });
    return Array.isArray(res.data) ? res.data : [];
  };

  const {
    data: users = [],
    error,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: ["users"],
    queryFn: fetchUsers,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });

  return {
    users,
    total: users.length,
    error,
    isLoading,
    isFetching,
    refetchUsers: () => queryClient.invalidateQueries({ queryKey: ["users"] }),
  };
};
