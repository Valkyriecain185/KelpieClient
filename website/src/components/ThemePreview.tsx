import { useState } from 'react';
import dark from '../../../packages/oneclient_app/assets/themes/dark.json';
import light from '../../../packages/oneclient_app/assets/themes/light.json';
import glassDark from '../../../packages/oneclient_app/assets/themes/polyglass-dark.json';
import glassLight from '../../../packages/oneclient_app/assets/themes/polyglass-light.json';
import { MarkPaths } from './Mark';

const themes = [
  { name: 'Dark', ...dark.colors },
  { name: 'Light', ...light.colors },
  { name: 'Glass dark', ...glassDark.colors },
  { name: 'Glass light', ...glassLight.colors },
];

const accents = [
  { name: 'Default', colour: null },
  { name: 'Loch', colour: '#0f7c86' },
  { name: 'Heather', colour: '#8a4fae' },
  { name: 'Rowan', colour: '#c43c3c' },
];

/** The launcher's welcome screen in its own theme colours, read from the files it ships with */
export function ThemePreview() {
  const [theme, setTheme] = useState(themes[0]);
  const [accent, setAccent] = useState(accents[0]);
  const highlight = accent.colour ?? theme.accent;

  return (
    <div className="themes">
      <svg
        className="window"
        viewBox="0 0 600 400"
        role="img"
        aria-label={`The launcher's welcome screen with the ${theme.name.toLowerCase()} theme`}
      >
        <rect width="600" height="400" rx="8" fill={theme.page} />
        <rect width="600" height="2" fill={theme.component} />
        <rect width="67" height="2" fill={highlight} />
        <g fill={theme.text}>
          <g transform="translate(12 12) scale(.2)">
            <MarkPaths />
          </g>
          <text x="38" y="26" fontSize="12" fontWeight="700">
            KELPIE <tspan fontWeight="400">CLIENT</tspan>
          </text>
          <text x="300" y="203" fontSize="28" fontWeight="700" textAnchor="middle">
            Welcome to Kelpie Client
          </text>
        </g>
        <text x="300" y="233" fontSize="9.5" textAnchor="middle" fill={theme.text_secondary}>
          Let's get you set up. It only takes a minute.
        </text>
        <rect x="510" y="367" width="70" height="17" rx="4" fill={highlight} />
        <text x="545" y="378.7" fontSize="8" textAnchor="middle" fill="#fff">
          Next →
        </text>
      </svg>
      <div className="choices" role="group" aria-label="Theme">
        {themes.map((option) => (
          <button key={option.name} type="button" aria-pressed={option === theme} onClick={() => setTheme(option)}>
            {option.name}
          </button>
        ))}
      </div>
      <div className="choices" role="group" aria-label="Accent colour">
        {accents.map((option) => (
          <button key={option.name} type="button" aria-pressed={option === accent} onClick={() => setAccent(option)}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <circle cx="8" cy="8" r="8" fill={option.colour ?? theme.accent} />
            </svg>
            {option.name}
          </button>
        ))}
      </div>
    </div>
  );
}
