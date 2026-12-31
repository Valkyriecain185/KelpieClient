import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { REPO } from '../components/Header';

const questions: { question: string; answer: ReactNode }[] = [
  {
    question: 'Is it free?',
    answer: (
      <p>
        Yes. The launcher is free and open source. You do need to own Minecraft: Java Edition on the Microsoft account
        you sign in with.
      </p>
    ),
  },
  {
    question: 'Can Kelpie Client see my Microsoft password?',
    answer: (
      <p>
        No. You sign in on Microsoft's own page. Microsoft then gives the launcher sign-in tokens, which are saved on
        your computer. You can withdraw its access at any time from your{' '}
        <a href="https://account.live.com/consent/Manage">Microsoft account's app permissions</a>.
      </p>
    ),
  },
  {
    question: 'What does it use my account for?',
    answer: (
      <p>
        To check that you own Minecraft, load your player name and skin, and start the game as you. The{' '}
        <Link to="/privacy">privacy page</Link> lists the services the launcher talks to.
      </p>
    ),
  },
  {
    question: 'Can I bring my instances from another launcher?',
    answer: <p>Yes. It imports from Prism Launcher and MultiMC, and from CurseForge exports.</p>,
  },
  {
    question: 'Do I have to use the mods it picks?',
    answer: (
      <p>
        No. Ready-made instances are a starting point. You can also create an instance with only the Minecraft version,
        mod loader and mods you choose.
      </p>
    ),
  },
  {
    question: 'Are the mods checked for safety?',
    answer: (
      <p>
        Mods belong to their authors and come from Modrinth and CurseForge. We don't check or control them, so only
        install content you trust.
      </p>
    ),
  },
  {
    question: 'Is this an official Minecraft launcher?',
    answer: (
      <p>
        No. Kelpie Client is an independent project by Sentinal Development. It isn't approved by or associated with
        Mojang or Microsoft.
      </p>
    ),
  },
  {
    question: 'How is it related to OneClient?',
    answer: (
      <p>
        Kelpie Client is a modified version of <a href="https://github.com/Polyfrost/OneLauncher">OneClient</a> by
        Polyfrost and contributors, under the same GPL-3.0 licence. It isn't affiliated with or endorsed by Polyfrost.
        Our changes are in the <a href={REPO}>source code</a>.
      </p>
    ),
  },
];

export function Questions() {
  return (
    <div className="wrap page-top questions">
      <div>
        <h1>Questions</h1>
        <p className="lead">
          Can't find yours? <a href="mailto:lewismcstay6@gmail.com">Send us an email</a>.
        </p>
      </div>
      <div>
        {questions.map(({ question, answer }) => (
          <section key={question}>
            <h2>{question}</h2>
            {answer}
          </section>
        ))}
      </div>
    </div>
  );
}
