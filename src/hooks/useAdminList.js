import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/hooks/axiosInstance";

const PAGE_SIZE = 15;
const SEARCH_PAGE_SIZE = 100;
const SEARCH_DEBOUNCE_MS = 300;

/**
 * Shared paginated list hook for the new backend.
 *
 * - Server pagination (page state, per_page=15) from the envelope
 *   meta: {current_page, last_page, per_page, total, from, to}.
 * - Search is debounced 300ms (H8): typing no longer fires a
 *   request per keystroke. When `serverSearchParam` is given (e.g.
 *   "q" for the admin auctions / orders lists) the search goes to
 *   the server. Otherwise the search fetches up to 100 rows and
 *   filters them client-side on `searchFields` (the backend has no
 *   search param for those endpoints) — and `searchCapHit` is true
 *   when the 100-row cap was hit, so the page can warn that rows
 *   beyond the first 100 are not searched.
 * - `filterFn` (optional) applies an extra client-side filter to
 *   the fetched rows (e.g. clients by is_verified, where the
 *   backend has no filter param).
 * - The returned `tablePagination` object can be passed straight to
 *   antd Table's `pagination` prop in both modes.
 */
export function useAdminList({
  queryKey,
  url,
  params = {},
  search = "",
  searchFields = [],
  serverSearchParam = null,
  filterFn = null,
}) {
  const [page, setPage] = useState(1);
  // H8: debounce the search input so a burst of keystrokes is one request.
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [search]);

  const trimmedSearch = String(debouncedSearch || "").trim();
  const isSearching = trimmedSearch.length > 0;
  const useServerSearch = isSearching && Boolean(serverSearchParam);
  // A client-side filter (filterFn) also needs the wide fetch: the
  // server paginates 15 rows, so filtering one page would hide most
  // matching rows. Fetch the first 100 and filter those instead.
  const useWideFetch = isSearching || typeof filterFn === "function";

  const requestParams = useServerSearch
    ? { ...params, [serverSearchParam]: trimmedSearch, page: 1, per_page: PAGE_SIZE }
    : useWideFetch
      ? { ...params, page: 1, per_page: SEARCH_PAGE_SIZE }
      : { ...params, page, per_page: PAGE_SIZE };

  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: [queryKey, page, trimmedSearch, JSON.stringify(params)],
    queryFn: async () => {
      const res = await axiosInstance.get(url, { params: requestParams });
      return {
        items: Array.isArray(res.data) ? res.data : [],
        meta: res.meta || null,
      };
    },
    placeholderData: (previousData) => previousData,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });

  let items = query.data?.items ?? [];
  let meta = query.data?.meta ?? null;
  // H8: true when the client-side search fetched a full 100-row page
  // — rows beyond the first 100 were never searched. Also true when
  // a client-side filter is active and the list was capped at 100.
  const searchCapHit =
    !useServerSearch &&
    (query.data?.meta?.total ?? 0) >= SEARCH_PAGE_SIZE &&
    (isSearching || typeof filterFn === "function");

  if (typeof filterFn === "function") {
    items = items.filter(filterFn);
    // The filtered rows are the whole (capped) list: report their
    // count instead of the server total.
    meta = {
      current_page: 1,
      last_page: 1,
      per_page: SEARCH_PAGE_SIZE,
      total: items.length,
      from: items.length ? 1 : null,
      to: items.length,
    };
  }

  // Client-side search mode (no server search param): filter the
  // fetched rows and report the filtered total.
  if (isSearching && !useServerSearch && searchFields.length > 0) {
    const q = trimmedSearch.toLowerCase();
    items = items.filter((row) =>
      searchFields.some((field) =>
        String(row?.[field] ?? "")
          .toLowerCase()
          .includes(q)
      )
    );
    meta = {
      current_page: 1,
      last_page: 1,
      per_page: SEARCH_PAGE_SIZE,
      total: items.length,
      from: items.length ? 1 : null,
      to: items.length,
    };
  }

  const currentPage = useWideFetch && !useServerSearch ? 1 : page;
  const total = meta?.total ?? items.length;

  return {
    items,
    meta,
    total,
    page: currentPage,
    setPage,
    isSearching,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    searchCapHit,
    refetch: () => queryClient.invalidateQueries({ queryKey: [queryKey] }),
    // antd Table pagination: controlled (server) in normal mode,
    // plain client-side in search / client-filtered mode.
    tablePagination: useWideFetch && !useServerSearch
      ? { pageSize: 10 }
      : {
          current: currentPage,
          pageSize: meta?.per_page || PAGE_SIZE,
          total,
          showSizeChanger: false,
          onChange: (nextPage) => setPage(nextPage),
        },
  };
}
