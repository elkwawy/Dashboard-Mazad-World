import { useAdminList } from "@/hooks/useAdminList";

/** Seller accounts list: GET v1/sellers?status= */
export const useGetSellerAccountsHook = ({ search = "", status = "all" } = {}) => {
  const params = {};
  if (status && status !== "all") params.status = status;

  const list = useAdminList({
    queryKey: "sellerAccounts",
    url: "v1/sellers",
    params,
    search,
    searchFields: ["name", "email", "business_name"],
  });

  return {
    sellers: list.items,
    ...list,
    refetchSellers: list.refetch,
  };
};
