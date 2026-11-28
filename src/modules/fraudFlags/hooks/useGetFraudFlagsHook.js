import { useAdminList } from "@/hooks/useAdminList";

/** Fraud flags list: GET v1/fraud-flags?status=&rule= */
export const useGetFraudFlagsHook = ({ status = "all", rule = "" } = {}) => {
  const params = {};
  if (status && status !== "all") params.status = status;
  if (rule && String(rule).trim() !== "") params.rule = String(rule).trim();

  const list = useAdminList({
    queryKey: "fraudFlags",
    url: "v1/fraud-flags",
    params,
  });

  return {
    fraudFlags: list.items,
    ...list,
    refetchFraudFlags: list.refetch,
  };
};
