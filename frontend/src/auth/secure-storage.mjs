// Split session JSON into small SecureStore values and publish the manifest last.
export function createSecureSessionStorage(secureStore) {
  let queue = Promise.resolve();
  const serialize = (work) => {
    const result = queue.then(work);
    queue = result.catch(() => {});
    return result;
  };
  const readManifest = async (key) => {
    const raw = await secureStore.getItemAsync(key);
    if (raw === null) return null;
    const value = JSON.parse(raw);
    if (
      !/^[a-z0-9-]+$/.test(value.generation) ||
      !Number.isInteger(value.count) ||
      value.count < 1 ||
      value.count > 1000
    )
      throw new Error("Invalid secure session manifest");
    return value;
  };
  const partKey = (key, value, index) => `${key}.${value.generation}.${index}`;
  const cleanup = async (key, value) => {
    if (value)
      await Promise.all(
        Array.from({ length: value.count }, (_, i) =>
          secureStore.deleteItemAsync(partKey(key, value, i)),
        ),
      );
  };
  return {
    getItem: (key) =>
      serialize(async () => {
        const value = await readManifest(key);
        if (!value) return null;
        const parts = await Promise.all(
          Array.from({ length: value.count }, (_, i) =>
            secureStore.getItemAsync(partKey(key, value, i)),
          ),
        );
        if (parts.some((part) => part === null))
          throw new Error("Incomplete secure session");
        return parts.join("");
      }),
    setItem: (key, text) =>
      serialize(async () => {
        const previous = await readManifest(key);
        const chars = Array.from(text);
        const parts = [];
        for (let i = 0; i < chars.length; i += 200)
          parts.push(chars.slice(i, i + 200).join(""));
        if (parts.length === 0) parts.push("");
        if (parts.length > 1000) throw new Error("Secure session too large");
        const value = {
          generation: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`,
          count: parts.length,
        };
        try {
          for (let i = 0; i < parts.length; i++)
            await secureStore.setItemAsync(partKey(key, value, i), parts[i]);
          await secureStore.setItemAsync(key, JSON.stringify(value));
        } catch (error) {
          await cleanup(key, value).catch(() => {});
          throw error;
        }
        // A cleanup failure must not turn an already committed write into failure.
        await cleanup(key, previous).catch(() => {});
      }),
    removeItem: (key) =>
      serialize(async () => {
        const previous = await readManifest(key);
        await secureStore.deleteItemAsync(key);
        await cleanup(key, previous).catch(() => {});
      }),
  };
}
