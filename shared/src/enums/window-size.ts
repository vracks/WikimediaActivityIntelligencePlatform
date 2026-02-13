export enum WindowSize {
  OneMinute = '1m',
  FiveMinutes = '5m',
  FifteenMinutes = '15m',
}

export const WINDOW_SIZE_MS: Record<WindowSize, number> = {
  [WindowSize.OneMinute]: 60_000,
  [WindowSize.FiveMinutes]: 300_000,
  [WindowSize.FifteenMinutes]: 900_000,
};
