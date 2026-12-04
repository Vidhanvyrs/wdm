// Browser tokens are JavaScript-accessible. Keep them within this tab's session.
export const sessionStorage = {
  getItem: async (key) =>
    typeof window === "undefined" ? null : window.sessionStorage.getItem(key),
  setItem: async (key, value) => {
    if (typeof window !== "undefined")
      window.sessionStorage.setItem(key, value);
  },
  removeItem: async (key) => {
    if (typeof window !== "undefined") window.sessionStorage.removeItem(key);
  },
};
