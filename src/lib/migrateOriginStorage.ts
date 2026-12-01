type Options = { keys: readonly string[]; markerKey?: string };

export async function migrateOriginLocalStorageOnce({ keys, markerKey = '__ait_origin_migrated_v1__' }: Options) {
  if (localStorage.getItem(markerKey)) return true;
  if (!('ReactNativeWebView' in window)) return false;
  try {
    const { Migration } = await import('@apps-in-toss/web-framework');
    const { previous, current } = await Migration.getOriginStorage();
    if (previous.errors.length || current.errors.length) return false;
    for (const key of keys) {
      const previousValue = previous.localStorage[key];
      const currentValue = current.localStorage[key];
      if (currentValue == null && localStorage.getItem(key) == null && previousValue != null) localStorage.setItem(key, previousValue);
    }
    localStorage.setItem(markerKey, new Date().toISOString());
    return true;
  } catch {
    return false;
  }
}
