import { useAdminList } from "@/hooks/useAdminList";

/** Hero section list: GET v1/hero-section/show (paginated). */
export const useGetHeroSectionHook = () => {
  const list = useAdminList({
    queryKey: "heroSection",
    url: "v1/hero-section/show",
  });

  return {
    heroSections: list.items,
    ...list,
    refetchHeroSection: list.refetch,
  };
};
