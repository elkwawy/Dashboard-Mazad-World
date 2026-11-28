import { useAdminList } from "@/hooks/useAdminList";

// Thin wrapper around the shared list hook, kept so the old
// `useGetLatestNewsHook()` call shape still works. The Latest News
// list page itself calls useAdminList directly.
export const useGetLatestNewsHook = (search = "") => {
  const list = useAdminList({
    queryKey: "latestNews",
    url: "v1/LatestNews",
    search,
    searchFields: ["title", "description"],
  });

  return {
    latestNews: list.items,
    total: list.total,
    error: list.error,
    isLoading: list.isLoading,
    isFetching: list.isFetching,
    tablePagination: list.tablePagination,
    refetchLatestNews: list.refetch,
  };
};
