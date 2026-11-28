import { Empty, Button } from "antd";

/**
 * Shared custom empty state for every table (M3): icon + text and,
 * when given, the same add-action the page header offers (pass the
 * page's own Add component as `action`, or {label, onClick}).
 */
export function ListEmptyState({ description = "No data found", action }) {
  const actionNode = action
    ? (action && typeof action === "object" && "label" in action
      ? <Button type="primary" onClick={action.onClick}>{action.label}</Button>
      : action)
    : null;
  return (
    <Empty
      image={Empty.PRESENTED_IMAGE_SIMPLE}
      description={description}
    >
      {actionNode}
    </Empty>
  );
}

/** Shorthand for antd Table `locale`: locale={{ emptyText: tableEmpty(...) }} */
export function tableEmpty(description, action) {
  return <ListEmptyState description={description} action={action} />;
}
