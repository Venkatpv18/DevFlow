export function apiResponse(data, meta) {
  return meta
    ? { success: true, data, meta }
    : { success: true, data };
}
