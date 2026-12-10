export const fetcher = async <T>(url: string): Promise<T> => {
  const path = url.startsWith("/") ? url : `/${url}`;
  const response = await fetch(path);

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return response.json();
};
