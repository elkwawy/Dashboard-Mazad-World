import { useAdminList } from "@/hooks/useAdminList";

// Thin wrapper around the shared list hook, kept so the old
// `useGetSellersHook()` call shape still works. The Sellers list
// page itself calls useAdminList directly.
export const useGetSellersHook = (search = "") => {
  const list = useAdminList({
    queryKey: "sellers",
    url: "v1/featured-sellers",
    search,
    searchFields: ["name"],
  });

  return {
    sellers: list.items,
    total: list.total,
    error: list.error,
    isLoading: list.isLoading,
    isFetching: list.isFetching,
    tablePagination: list.tablePagination,
    refetchSellers: list.refetch,
  };
};
