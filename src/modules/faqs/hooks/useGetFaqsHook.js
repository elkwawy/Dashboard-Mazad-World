import axiosInstance from "@/hooks/axiosInstance";
import { useQuery, useQueryClient } from "@tanstack/react-query";

// Compatibility wrapper kept for Dashboard.jsx (FAQ count), which
// needs the old return shape. Fetches up to 100 rows in one page.
// NOTE: the backend list endpoint only returns is_active=true FAQs,
// so this count (and the FAQs page) never includes inactive ones -
// there is no admin all-FAQs endpoint. The FAQs list page itself
// uses useAdminList directly.
export const useGetFaqsHook = () => {
  const queryClient = useQueryClient();

  const fetchFaqs = async () => {
    const res = await axiosInstance.get("v1/faqs", {
      params: { per_page: 100 },
    });
    return Array.isArray(res.data) ? res.data : [];
  };

  const {
    data: faqs = [],
    error,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: ["faqs"],
    queryFn: fetchFaqs,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });

  return {
    faqs,
    total: faqs.length,
    error,
    isLoading,
    isFetching,
    refetchFaqs: () =>
      queryClient.invalidateQueries({ queryKey: ["faqs"] }),
  };
};
