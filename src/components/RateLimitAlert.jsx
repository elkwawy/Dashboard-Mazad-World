import { useEffect, useRef, useState } from "react";
import { Alert } from "antd";

/**
 * Inline 429 alert with a live countdown (H3 / A1 / A8).
 * `seconds` is the initial wait from the Retry-After header (or the
 * response); the countdown ticks every second and calls `onExpire`
 * when it reaches zero so the form becomes usable again.
 *
 * Implementation note: the countdown lives in ONE effect keyed on
 * `seconds`. The previous version kept `remaining` in a separate
 * effect and called `onExpire` whenever `remaining` was 0 — but on
 * the first render after `seconds` went 0 -> 60, `remaining` was
 * still the stale 0, so `onExpire` fired immediately and reset the
 * lockout before the alert ever rendered (the inline countdown
 * could never appear; only the toast was visible).
 */
export function RateLimitAlert({ seconds, onExpire }) {
  const [remaining, setRemaining] = useState(seconds);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => {
    setRemaining(seconds);
    if (!seconds) return undefined;
    const timer = setInterval(() => {
      setRemaining((s) => {
        if (s <= 1) {
          clearInterval(timer);
          onExpireRef.current?.();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [seconds]);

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
