const PERIOD = 720;

/** One wave line, twice the width of its period longer than the view so it can drift and repeat */
function wave(top: number, height: number) {
  let path = `M0 ${top}`;
  for (let x = 0; x < PERIOD * 4; x += PERIOD) {
    path += ` q${PERIOD / 4} ${-height} ${PERIOD / 2} 0 t${PERIOD / 2} 0`;
  }
  return `${path} V120 H0 Z`;
}

/** The three waves from the opening animation, as the edge between two depths of water */
export function Waves() {
  return (
    <svg className="waves" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
      <path className="wave-back" d={wave(34, 40)} />
      <path className="wave-middle" d={wave(62, 34)} />
      <path className="wave-front" d={wave(92, 26)} />
    </svg>
  );
}
