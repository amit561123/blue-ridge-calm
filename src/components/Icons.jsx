const Svg = ({ children }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">{children}</svg>
);

export const BirdIcon = () => (
  <Svg>
    <path d="M3 15c2.5.2 4.6-.9 5.8-3.2l1.8-3.6c1-2 3.9-2.1 5-.2l.6 1H20l-3 2c.2 4.4-3 8-7.4 8H6.5L4 21" />
    <circle cx="15.2" cy="8.6" r=".6" fill="currentColor" />
  </Svg>
);
export const RainIcon = () => (
  <Svg>
    <path d="M7 14a4 4 0 0 1 .4-8A5.2 5.2 0 0 1 17.2 7 3.6 3.6 0 0 1 17 14z" />
    <path d="M8.5 17l-1 3M12.5 17l-1 3M16.5 17l-1 3" />
  </Svg>
);
export const CreekIcon = () => (
  <Svg><path d="M3 8c2-1.4 4-1.4 6 0s4 1.4 6 0 4-1.4 6 0M3 13c2-1.4 4-1.4 6 0s4 1.4 6 0 4-1.4 6 0M3 18c2-1.4 4-1.4 6 0s4 1.4 6 0 4-1.4 6 0" /></Svg>
);
export const WindIcon = () => (
  <Svg><path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7" /></Svg>
);
export const InsectIcon = () => (
  <Svg>
    <ellipse cx="12" cy="14" rx="4" ry="6" />
    <path d="M12 8V6M10 5l-2-2M14 5l2-2M8 12H4M8 16l-3 2M16 12h4M16 16l3 2" />
  </Svg>
);
export const ThunderIcon = () => (
  <Svg>
    <path d="M7 13a4 4 0 0 1 .4-8A5.2 5.2 0 0 1 17.2 6 3.6 3.6 0 0 1 17 13" />
    <path d="M12.5 11l-2.5 5h4l-2.5 5" />
  </Svg>
);
export const FireIcon = () => (
  <Svg><path d="M12 21c-3.9 0-6-2.6-6-5.8 0-3.6 3-5.6 3.6-9.2 2 1.2 3 3 3.2 5 1-.6 1.6-1.7 1.8-3 1.9 1.7 3.4 4.2 3.4 7.2 0 3.2-2.1 5.8-6 5.8z" /></Svg>
);
export const SoundsIcon = () => (
  <Svg><path d="M4 7h10M18 7h2M4 12h4M12 12h8M4 17h12" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="18" cy="17" r="2" /></Svg>
);
export const PlayIcon = () => <Svg><path d="M8 5l11 7-11 7z" /></Svg>;
export const PauseIcon = () => <Svg><path d="M9 6v12M15 6v12" /></Svg>;
export const MoonIcon = () => <Svg><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" /></Svg>;
export const NextIcon = () => <Svg><path d="M6 5l9 7-9 7zM18 5v14" /></Svg>;
export const FullscreenIcon = () => <Svg><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></Svg>;
export const ZoomOutIcon = () => (
  <Svg><circle cx="10.5" cy="10.5" r="6" /><path d="M15 15l5 5M8 10.5h5" /></Svg>
);
export const ZoomInIcon = () => (
  <Svg><circle cx="10.5" cy="10.5" r="6" /><path d="M15 15l5 5M8 10.5h5M10.5 8v5" /></Svg>
);
export const ViewsIcon = () => (
  <Svg><path d="M2 19l6-8 4 5 3-4 7 7z" /><circle cx="17" cy="6" r="2" /></Svg>
);
export const ShareIcon = () => (
  <Svg><path d="M12 15V4M8 8l4-4 4 4" /><path d="M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7" /></Svg>
);
export const InfoIcon = () => (
  <Svg><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.5" /></Svg>
);
export const MoreIcon = () => (
  <Svg><circle cx="5" cy="12" r="1.2" fill="currentColor" /><circle cx="12" cy="12" r="1.2" fill="currentColor" /><circle cx="19" cy="12" r="1.2" fill="currentColor" /></Svg>
);
export const LiveIcon = () => (
  <Svg><circle cx="12" cy="12" r="2.5" /><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M4.9 4.9a10 10 0 0 0 0 14.2M19.1 4.9a10 10 0 0 1 0 14.2" /></Svg>
);
export const FocusIcon = () => (
  <Svg><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2.5M9 2h6" /></Svg>
);
export const SleepIcon = () => (
  <Svg><path d="M4 18h16M6 18v-4a6 6 0 0 1 12 0v4" /><path d="M15 3h4l-4 4h4" /></Svg>
);
export const CleanIcon = () => (
  <Svg><rect x="3" y="5" width="18" height="12" rx="2" /><path d="M8 21h8M12 17v4" /></Svg>
);
export const InstallIcon = () => (
  <Svg><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></Svg>
);
export const CloseIcon = () => <Svg><path d="M6 6l12 12M18 6L6 18" /></Svg>;
