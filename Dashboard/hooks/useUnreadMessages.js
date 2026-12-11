import { useCallback, useEffect, useState } from "react";
import { fetchUnreadMessageCount } from "../../src/api/messagesApi";

export function useUnreadMessages() {
  const [unreadMessages, setUnreadMessages] = useState(0);

  const refresh = useCallback(async () => {
    const count = await fetchUnreadMessageCount();
    setUnreadMessages(Number(count) || 0);
  }, []);

  useEffect(() => {
    refresh();
    const timer = window.setInterval(refresh, 60000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  return { unreadMessages, refresh };
}
