import { useEffect, useState } from "react";

/**
 * Loading message. 🧠 The free API server sleeps after 15 idle minutes and takes
 * about a minute to wake (ADR 0006), so after a few seconds we say so honestly
 * instead of showing a spinner forever.
 */
export function Loading({ what }: { what: string }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <p className="status" role="status">
      Loading {what}…{slow && " The server is waking up, this can take up to a minute."}
    </p>
  );
}

export function Problem({ message }: { message: string }) {
  return <p className="note note--problem" role="alert">{message}</p>;
}
