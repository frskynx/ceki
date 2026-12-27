export const colors = {
  ink: '#17153F',
  inkSoft: '#5A5785',
  cream: '#FFFDF4',
  creamDeep: '#FFF0CF',
  skyTop: '#37BBFF',
  skyBottom: '#A9ECFF',
  cloud: '#FFFFFF',
  cloudShade: '#D5F2FF',
  royal: '#1F5BFF',
  royalTop: '#2A66FF',
  royalDeep: '#1540D6',
  yellow: '#FFD21F',
  yellowLight: '#FFE66D',
  yellowPale: '#FFF6A8',
  orange: '#FF8A1F',
  red: '#FF3B4E',
  redDeep: '#C4162E',
  dangerBg: '#FFE3E6',
  dangerInk: '#A10E26',
  lime: '#7BE32B',
  limeLight: '#B7F45A',
  limeDeep: '#3DA414',
  suitRed: '#D91E36',
  white: '#FFFFFF',
  disabledBg: '#E9E4D6',
  mutedDisabled: '#5F5B80',
  line: '#17153F22',
  scrim: '#17153F99',
} as const;

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  section: 32,
  screen: 48,
} as const;

export const radii = {
  small: 12,
  control: 16,
  button: 22,
  panel: 28,
  large: 32,
  pill: 999,
} as const;

export const strokes = {
  thin: 1,
  control: 2,
  panel: 3,
} as const;

export const textSize = {
  body: 16,
  button: 17,
  title: 24,
  display: 44,
  caption: 12,
} as const;

export const fontFamily = {
  display: 'LilitaOne',
  body: 'Nunito',
  mono: 'JetBrainsMono',
} as const;

export const motion = {
  press: 120,
  dialog: 160,
  intro: 1600,
  connectionTimeout: 8000,
  preferenceDebounce: 150,
  sseReconnect: 5000,
  sseReconnectMax: 30000,
  sseReconnectJitter: 1000,
  countdownTick: 1000,
} as const;

export const touch = {
  minimum: 48,
} as const;

export const elevation = {
  control: 2,
  button: 4,
  panel: 6,
} as const;
