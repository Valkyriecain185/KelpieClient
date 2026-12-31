import { Link } from 'react-router';
import { ThemePreview } from '../components/ThemePreview';

const features = [
  {
    title: 'Ready-made instances',
    text: 'Start with performance and quality-of-life mods chosen and configured for your Minecraft version. Each setup lives in its own instance.',
  },
  {
    title: 'Mods and modpacks',
    text: 'Browse Modrinth and CurseForge and install into an instance without leaving the launcher.',
  },
  {
    title: 'Build your own',
    text: 'Choose a Minecraft version and mod loader, then add only the mods you want.',
  },
  {
    title: 'Bring your setup',
    text: 'Import instances from Prism Launcher, MultiMC or CurseForge exports, and export your own to share.',
  },
  {
    title: 'Java handled',
    text: 'Different Minecraft versions need different versions of Java. The launcher can download the right one.',
  },
];

export function Features() {
  return (
    <div className="wrap page-top">
      <h1>What Kelpie Client does</h1>
      <p className="lead">
        It installs Minecraft: Java Edition, keeps your mods in order and starts the game for you.
      </p>

      <section className="feature">
        <div>
          <h2>Your look</h2>
          <p>
            Switch between dark, light, glass and pixel styles, or make a theme with your own colours. Try a few here on
            the launcher's welcome screen.
          </p>
        </div>
        <ThemePreview />
      </section>

      <div className="feature-list">
        {features.map((feature) => (
          <section key={feature.title}>
            <h2>{feature.title}</h2>
            <p>{feature.text}</p>
          </section>
        ))}
      </div>

      <Link className="button" to="/download">
        How to get it
      </Link>
    </div>
  );
}
