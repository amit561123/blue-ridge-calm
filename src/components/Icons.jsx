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
