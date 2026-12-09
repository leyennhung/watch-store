let sessionVersion = 0;
let loggingOut = false;

export const authSession = {
  getVersion(): number {
    return sessionVersion;
  },

  isCurrent(version: number): boolean {
    return !loggingOut && sessionVersion === version;
  },

  start(): void {
    sessionVersion++;
    loggingOut = false;
  },

  beginLogout(): void {
    sessionVersion++;
    loggingOut = true;
  },

  invalidate(): void {
    sessionVersion++;
    loggingOut = true;
  },

  isLoggingOut(): boolean {
    return loggingOut;
  },
};