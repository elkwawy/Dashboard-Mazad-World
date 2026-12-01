import { ListEmptyState } from "./EmptyState";

/**
 * Shorthand for antd Table `locale`: locale={{ emptyText: tableEmpty(...) }}
 *
 * Lives in its own file (not EmptyState.jsx) so the fast-refresh rule
 * `only-export-components` stays green: EmptyState.jsx exports only
 * the component, this file only the helper (QA mandate 2026-11-30, L2).
 */
export function tableEmpty(description, action) {
  return <ListEmptyState description={description} action={action} />;
}
