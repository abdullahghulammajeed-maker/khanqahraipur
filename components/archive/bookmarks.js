export function saved() {
  try {
    return JSON.parse(localStorage.getItem('kr_bookmarks_v8') || '[]').map(String);
  } catch {
    return [];
  }
}
