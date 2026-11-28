import { useAdminList } from "@/hooks/useAdminList";

// Thin wrapper around the shared list hook, kept so the old
// `useGetBidsHook(isRead)` call shape still works. The Bids list
// page itself calls useAdminList directly.
export const useGetBidsHook = (isRead, search = "") => {
  const params =
    typeof isRead === "number" ? { is_read: isRead } : {};
  const list = useAdminList({
    queryKey: "bids",
    url: "v1/bids",
    params,
    search,
    searchFields: ["product_title", "name", "email"],
  });

  return {
    bids: list.items,
    total: list.total,
    error: list.error,
    isLoading: list.isLoading,
    isFetching: list.isFetching,
    tablePagination: list.tablePagination,
    refetchBids: list.refetch,
  };
};
