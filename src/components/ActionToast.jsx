import { useEffect, useState } from "react";

const ActionToast = ({ message }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timeoutId = setTimeout(() => setVisible(false), 1500);
    return () => clearTimeout(timeoutId);
  }, []);

  if (!visible) return null;

  return (
    <div className="action-toast" role="status" aria-live="polite">
      <span className="action-toast-mark" aria-hidden="true">✓</span>
      <span>{message}</span>
    </div>
  );
};

export default ActionToast;
