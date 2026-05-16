import { useEffect, useState } from "react";
import { useToastStore } from "./toastStore";

export default function Toast() {
  const message = useToastStore((s) => s.message);
  const clear = useToastStore((s) => s.clear);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!message) return;
    setVisible(true);
    const t1 = setTimeout(() => setVisible(false), 3000);
    const t2 = setTimeout(() => clear(), 3800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [message, clear]);

  if (!message) return null;

  return (
    <div className={`toast ${visible ? "toast-visible" : ""}`}>
      {message}
    </div>
  );
}
