import { useEffect, useState } from "react";
import { Alert } from "antd";

/**
 * Inline 429 alert with a live countdown (H3 / A1 / A8).
 * `seconds` is the initial wait from the Retry-After header (or the
 * response); the countdown ticks every second and calls `onExpire`
 * when it reaches zero so the form becomes usable again.
 */
export function RateLimitAlert({ seconds, onExpire }) {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    setRemaining(seconds);
  }, [seconds]);

  useEffect(() => {
    if (remaining <= 0) {
      onExpire?.();
      return undefined;
    }
    const timer = setTimeout(() => setRemaining((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [remaining, onExpire]);

  if (!seconds || remaining <= 0) return null;

  return (
    <Alert
      type="warning"
      showIcon
      className="mb-4"
      message="Too many attempts"
      description={`Please wait ${remaining} second${remaining === 1 ? "" : "s"} before trying again.`}
    />
  );
}
