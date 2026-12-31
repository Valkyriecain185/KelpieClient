/** The kelpie from mark.svg, in the current text colour */
export function MarkPaths() {
  return (
    <g fillRule="evenodd" clipRule="evenodd">
      <path d="M31 72 C31 60 35 53 41 47 C37 49 33 49 29 47 C37 44 41 38 42 31 C43 22 47 15 54 11 L55 4 L61 11 C65 14 67 18 68 23 L76 38 C78 42 76 46 72 47 L67 48 C63 48 60 46 57 43 C56 51 59 58 65 64 C67 67 68 69 68 72 Z M58 21 C56.5 21 55.5 22.2 55.5 23.6 C57.5 25 60 25 62 24 C61.5 22.2 60 21 58 21 Z" />
      <path d="M49 8 C37 8 28 14 25 24 C22 32 15 35 5 33 C10 41 20 43 28 38 C36 33 35 19 49 8 Z" />
      <path d="M25 43 C20 50 13 52 4 49 C8 58 18 61 26 55 C29 53 31 50 33 47.5 C30 47 27 45.5 25 43 Z" />
      <path d="M29 57 C24 63 17 66 9 65 C13 71 20 73 27 72 C27 66 28 61 29 57 Z" />
    </g>
  );
}

export function Mark() {
  return (
    <svg viewBox="0 0 80 76" fill="currentColor" aria-hidden="true">
      <MarkPaths />
    </svg>
  );
}
