// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getThemeValue = (obj: any, path: string): string | undefined => {
  const value = path.split('.').reduce((acc, key) => acc?.[key], obj);
  return typeof value === 'string' ? value : undefined;
};
