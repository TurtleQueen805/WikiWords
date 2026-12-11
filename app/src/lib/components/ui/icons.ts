/* Line icons used across the app (24×24, drawn with currentColor). */
export type IconDef = { d: string; fill?: boolean; width?: number; extra?: string };

export const ICONS = {
  pause: { d: "M9 5v14M15 5v14" },
  play: { d: "M7 4.5v15l12-7.5z", fill: true },
  star: { d: "M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z", fill: true },
  people: { d: "M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16.5 14.2c2.9.2 5 2.3 5 5.3", extra: "people" },
  moon: { d: "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" },
  sun: {
    d: "M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
    extra: "sun",
  },
  eye: { d: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z", extra: "eye" },
  eyeoff: {
    d: "M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2",
  },
  hint: { d: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.8.6 1.1 1.3 1.1 2.2h5c0-.9.3-1.6 1.1-2.2A6 6 0 0 0 12 3z" },
  shuffle: { d: "M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" },
  book: { d: "M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z" },
  sparkle: {
    d: "M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z",
  },
  minus: { d: "M6 12h12", width: 2.6 },
  plus: { d: "M6 12h12M12 6v12", width: 2.6 },
  fit: { d: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5", width: 2.4 },
  chevronUp: { d: "M6 15l6-6 6 6", width: 2.6 },
} satisfies Record<string, IconDef>;

export type IconName = keyof typeof ICONS;
