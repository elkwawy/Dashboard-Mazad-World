import { useAdminList } from "@/hooks/useAdminList";

/** Admin orders list: GET v1/orders?status= — server search via `q`
 * (client name/email, auction title, payment_reference). */
export const useGetOrdersHook = ({ search = "", status = "all" } = {}) => {
  const params = {};
  if (status && status !== "all") params.status = status;

  const list = useAdminList({
    queryKey: "orders",
    url: "v1/orders",
    params,
    search,
    searchFields: ["payment_reference"],
    serverSearchParam: "q",
  });

  return {
    orders: list.items,
    ...list,
    refetchOrders: list.refetch,
  };
};
