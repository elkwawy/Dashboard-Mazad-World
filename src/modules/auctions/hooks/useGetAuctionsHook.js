import { useAdminList } from "@/hooks/useAdminList";

/**
 * Admin auctions list (new backend): GET /v1/auctions — all statuses.
 * Server search via `q`, plus `status`, `categoryId`, `sort`
 * (latest / ending_soonest / price_asc / price_desc), `min_price`,
 * `max_price`, `ending_soon` and `seller_id` filters.
 */
export const useGetAuctionsHook = ({
  search = "",
  status = "all",
  categoryId = null,
  sort = "latest",
  minPrice = null,
  maxPrice = null,
  endingSoon = false,
  sellerId = null,
} = {}) => {
  const params = {};
  if (status && status !== "all") params.status = status;
  if (categoryId) params.categoryId = categoryId;
  if (sort) params.sort = sort;
  if (minPrice != null) params.min_price = minPrice;
  if (maxPrice != null) params.max_price = maxPrice;
  if (endingSoon) params.ending_soon = 1;
  if (sellerId) params.seller_id = sellerId;

  const list = useAdminList({
    queryKey: "auctions",
    url: "v1/auctions",
    params,
    search,
    searchFields: ["title"],
    serverSearchParam: "q",
  });

  return {
    auctions: list.items,
    ...list,
    refetchAuctions: list.refetch,
  };
};
