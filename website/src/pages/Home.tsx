import { Link } from 'react-router';
import { REPO } from '../components/Header';
import { LochScene } from '../components/LochScene';
import { Waves } from '../components/Waves';
import welcome from '../images/welcome.png';

const highlights = [
  {
    title: 'Pick a version',
    text: 'Start a ready-made instance with performance and quality-of-life mods already chosen and configured.',
  },
  {
    title: 'Add what you like',
    text: 'Browse Modrinth and CurseForge inside the launcher, or bring your instances over from another one.',
  },
  {
    title: 'Press play',
    text: 'The launcher can download the Java your game needs, then starts it for you.',
  },
];

export function Home() {
  return (
    <>
      <section className="hero">
        <LochScene />
        <div className="wrap">
          <div className="hero-copy">
            <h1>Minecraft, with the mods already set up</h1>
            <p>
              Kelpie Client is a free, open source launcher for Minecraft: Java Edition. Pick a version, sign in with
              the Microsoft account you own the game on, and play.
            </p>
            <div className="actions">
              <Link className="button" to="/features">
                See what it does
              </Link>
              <Link className="button quiet" to="/download">
                Downloads coming soon
              </Link>
            </div>
          </div>
        </div>
        <Waves />
      </section>

      <section className="band surface">
        <div className="wrap">
          <h2>From sign-in to in game, in three steps</h2>
          <ol className="steps">
            {highlights.map((step) => (
              <li key={step.title}>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
          <img
            className="window"
            src={welcome}
            width="1200"
            height="800"
            loading="lazy"
            alt="Kelpie Client's first screen, reading: Welcome to Kelpie Client. Let's get you set up. It only takes a minute."
          />
        </div>
      </section>

      <section className="band middle">
        <div className="wrap split">
          <h2>Why it asks for your Microsoft account</h2>
          <div>
            <p>
              Minecraft: Java Edition needs a Microsoft account that owns the game. You sign in on Microsoft's own page,
              so Kelpie Client never sees your password.
            </p>
            <p>
              The launcher uses that sign-in to check that you own Minecraft, load your player name and skin, and start
              the game as you.
            </p>
            <Link to="/privacy">Read how your data is handled</Link>
          </div>
        </div>
      </section>

      <section className="band deep">
        <div className="wrap split">
          <h2>Open source, built on OneClient</h2>
          <div>
            <p>
              Kelpie Client is a modified version of <a href="https://github.com/Polyfrost/OneLauncher">OneClient</a> by
              Polyfrost and contributors, released under the{' '}
              <a href="https://www.gnu.org/licenses/gpl-3.0.html">GPL-3.0 licence</a>. It is an independent project and
              is not affiliated with or endorsed by Polyfrost.
            </p>
            <a href={REPO}>Get the source code on GitHub</a>
          </div>
        </div>
      </section>
    </>
  );
}
