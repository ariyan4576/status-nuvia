export const log = {
  info: (message: string) => console.log(message),
  warn: (message: string) => console.warn(`WARNING: ${message}`),
  error: (message: string) => console.error(`ERROR: ${message}`),
};
