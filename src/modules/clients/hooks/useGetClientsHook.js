import { useAdminList } from "@/hooks/useAdminList";

/**
 * Clients list: GET /clients (paginated, no v1 prefix).
 * Client-side search on name / email (the backend has no search param),
 * and client-side is_verified filter (the backend has no filter param
 * for it either) via useAdminList's filterFn.
 */
export const useGetClientsHook = ({ search = "", verified = "all" } = {}) => {
  const list = useAdminList({
    queryKey: "clients",
    url: "clients",
    search,
    searchFields: ["name", "email"],
    filterFn:
      verified === "verified"
        ? (row) => !!row.is_verified
        : verified === "unverified"
          ? (row) => !row.is_verified
          : null,
  });

  return {
    clients: list.items,
    ...list,
    refetchClients: list.refetch,
  };
};
