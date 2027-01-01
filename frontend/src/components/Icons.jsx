const icon = (path) =>
  function Icon({ className = 'size-5' }) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={`inline-block shrink-0 ${className}`}>
        <path d={path} />
      </svg>
    );
  };

export const Flame = icon('M13 1c1 5 7 7 7 13a8 8 0 0 1-16 0c0-3 1.500-5 3-6 0 2 1 3 2 3 1.500-3 0-6 4-10zm-1 13c-1 2-3 3-3 5a3 3 0 0 0 6 0c0-2-2-3-3-5z');
export const Crown = icon('M2 6l5 4 5-8 5 8 5-4-2 12H4L2 6zm2 14h16v2H4z');
export const Lock = icon('M7 10V7a5 5 0 0 1 10 0v3h2v12H5V10h2zm2 0h6V7a3 3 0 0 0-6 0v3zm2 4v4h2v-4z');
