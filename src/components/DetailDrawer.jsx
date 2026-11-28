import { useQuery } from "@tanstack/react-query";
import { Drawer, Descriptions, Spin, Alert } from "antd";
import axiosInstance from "@/hooks/axiosInstance";
import { getErrorMessage } from "@/utils/api";
import { formatDateTime } from "@/utils/helpers";

/**
 * Generic detail drawer (M18): one pattern reused by every entity.
 *
 * `title` — drawer title. `url` — the show endpoint, fetched when
 * the drawer opens. `record` — the list row, shown as a fallback
 * while the fresh show payload loads. `fields` — [{ key, label,
 * render? }] where render receives (value, fullRecord) and may
 * return any React node; otherwise the raw value (dates are
 * formatted when the key ends in `_at` or is a known date key).
 */
const DATE_KEYS = new Set([
  "created_at",
  "updated_at",
  "start_time",
  "end_time",
  "published_at",
  "payment_deadline",
  "paid_at",
  "cancelled_at",
  "expired_at",
  "verified_at",
  "date",
]);

export function DetailDrawer({ title, url, record, fields, open, onClose, width = 640 }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["detail", url],
    queryFn: async () => {
      const res = await axiosInstance.get(url);
      return res.data ?? null;
    },
    enabled: open && Boolean(url),
    staleTime: 0,
    refetchOnWindowFocus: false,
  });

  const shown = data || record || {};

  return (
    <Drawer title={title} open={open} onClose={onClose} width={width} destroyOnClose>
      {isLoading && !data ? (
        <div className="flex justify-center items-center h-[30vh]">
          <Spin size="large" />
        </div>
      ) : error ? (
        <Alert type="error" showIcon message={getErrorMessage(error)} />
      ) : (
        <Descriptions bordered column={1} size="small">
          {fields.map(({ key, label, render }) => {
            const value = shown?.[key];
            let content;
            if (render) {
              content = render(value, shown);
            } else if (value === null || value === undefined || value === "") {
              content = "—";
            } else if (DATE_KEYS.has(key)) {
              content = formatDateTime(value);
            } else if (typeof value === "object") {
              content = JSON.stringify(value);
            } else {
              content = String(value);
            }
            return (
              <Descriptions.Item key={key} label={label}>
                {content}
              </Descriptions.Item>
            );
          })}
        </Descriptions>
      )}
    </Drawer>
  );
}
