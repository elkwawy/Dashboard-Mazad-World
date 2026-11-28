import { useAdminList } from "@/hooks/useAdminList";

// Thin wrapper around the shared list hook, kept so the old
// `useGetProductsHook()` call shape still works. The Products list
// page itself calls useAdminList directly.
export const useGetProductsHook = (search = "") => {
  const list = useAdminList({
    queryKey: "products",
    url: "v1/products",
    search,
    searchFields: ["name", "description"],
  });

  return {
    products: list.items,
    total: list.total,
    error: list.error,
    isLoading: list.isLoading,
    isFetching: list.isFetching,
    tablePagination: list.tablePagination,
    refetchProducts: list.refetch,
  };
};
