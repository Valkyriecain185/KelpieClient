import { useEffect, useRef, useState } from 'react';

/** Give up on a video that hasn't started by then, and show the site */
const START_TIMEOUT = 4000;
const FADE = 700;

/**
 * The opening animation, over the whole window. It is part of the prerendered page but hidden,
 * until intro-gate.js decides it should play.
 */
export function Intro({ playing, onEnd }: { playing: boolean; onEnd: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const edges = useRef<HTMLCanvasElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const element = video.current!;
    const context = edges.current!.getContext('2d');
    sessionStorage.setItem('intro-seen', '1');
    skip.current?.focus({ preventScroll: true });

    // On tall screens the picture's top row carries on up as sky, and its bottom row down as water
    let frame = requestAnimationFrame(function draw() {
      if (element.readyState >= 2) {
        const { videoWidth, videoHeight } = element;
        context?.drawImage(element, 0, 0, videoWidth, 1, 0, 0, 64, 1);
        context?.drawImage(element, 0, videoHeight - 2, videoWidth, 1, 0, 1, 64, 1);
      }
      frame = requestAnimationFrame(draw);
    });

    const leave = () => setLeaving(true);
    const timeout = setTimeout(leave, START_TIMEOUT);
    const started = () => clearTimeout(timeout);
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && leave();
    element.addEventListener('playing', started);
    element.addEventListener('ended', leave);
    element.addEventListener('error', leave);
    document.addEventListener('keydown', onKey);
    // Browsers can refuse to autoplay, for example in low power mode
    element.play().catch(leave);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      element.removeEventListener('playing', started);
      element.removeEventListener('ended', leave);
      element.removeEventListener('error', leave);
      document.removeEventListener('keydown', onKey);
    };
  }, [playing]);

  useEffect(() => {
    if (!leaving) return;
    // Lets the page scroll and its own entrance begin while the animation fades over it
    document.documentElement.classList.remove('intro');
    const done = setTimeout(onEnd, FADE);
    return () => clearTimeout(done);
  }, [leaving]);

  return (
    <div className={leaving ? 'intro-screen leaving' : 'intro-screen'}>
      <canvas ref={edges} width="64" height="2" aria-hidden="true" />
      <video ref={video} src="/intro.mp4" muted playsInline preload="none" aria-label="Kelpie Client" />
      <button ref={skip} type="button" onClick={() => setLeaving(true)}>
        Skip intro
      </button>
    </div>
  );
}
