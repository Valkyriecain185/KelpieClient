import { REPO } from '../components/Header';

export function Download() {
  return (
    <div className="wrap page-top">
      <h1>Downloads are on the way</h1>
      <p className="lead">
        There isn't an installer yet. When there is, you'll get it on this page. Until then you can build Kelpie Client
        from its source code.
      </p>
      <div className="download">
        <section>
          <h2>Build it yourself</h2>
          <ol>
            <li>
              Install <a href="https://rustup.rs/">Rust 1.97 or later</a> and Git.
            </li>
            <li>
              Get the source code.
              <pre tabIndex={0}>
                <code>{`git clone ${REPO}.git\ncd KelpieClient`}</code>
              </pre>
            </li>
            <li>
              Start the launcher. The first build takes a while.
              <pre tabIndex={0}>
                <code>cargo run -p oneclient_app --release</code>
              </pre>
            </li>
          </ol>
          <p>
            CurseForge needs its own API key when you build. The <a href={`${REPO}#building--running`}>readme</a>{' '}
            explains how to add one.
          </p>
        </section>
        <section>
          <h2>What you'll need</h2>
          <ul>
            <li>A Microsoft account that owns Minecraft: Java Edition</li>
            <li>An internet connection to sign in and download the game</li>
            <li>No separate Java install, as the launcher can download it for you</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
