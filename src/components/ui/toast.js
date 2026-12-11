/**
 * Imperative toast API (Base UI / shadcn-style).
 *
 *   const id = toast.add({
 *     title: "Event created",
 *     description: "Sunday, December 3 at 9:00 AM",
 *     actionProps: { children: "Undo", onClick() { toast.close(id) } },
 *   })
 */

let bridge = null;

export function registerToastBridge(next) {
  bridge = next;
  return () => {
    if (bridge === next) bridge = null;
  };
}

export const toast = {
  add(options = {}) {
    if (!bridge?.add) {
      if (typeof console !== "undefined") {
        console.info("[toast]", options?.title || options?.description || options);
      }
      return null;
    }
    return bridge.add(options);
  },
  close(id) {
    bridge?.close?.(id);
  },
};

export default toast;
