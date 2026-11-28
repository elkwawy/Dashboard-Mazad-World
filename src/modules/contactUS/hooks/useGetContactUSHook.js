import { useAdminList } from "@/hooks/useAdminList";

// Thin wrapper around the shared list hook, kept so the old
// `useGetContactUSHook(isRead)` call shape still works. The Contact
// Us list page itself calls useAdminList directly.
export const useGetContactUSHook = (isRead, search = "") => {
  const params =
    typeof isRead === "number" ? { is_read: isRead } : {};
  const list = useAdminList({
    queryKey: "contactUS",
    url: "v1/contact",
    params,
    search,
    searchFields: ["email", "name"],
  });

  return {
    contactUS: list.items,
    total: list.total,
    error: list.error,
    isLoading: list.isLoading,
    isFetching: list.isFetching,
    tablePagination: list.tablePagination,
    refetchContactUS: list.refetch,
  };
};
