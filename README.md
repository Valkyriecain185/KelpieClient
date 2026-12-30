<div align="center">

<img src=".github/media/RepoBanner.png" alt="Kelpie Client" />

# Kelpie Client

A free, open source launcher for Minecraft: Java Edition, with mods already set up for you.

[Website](https://kelpieclient.sentinal-dev.co.uk) · [Source](https://github.com/Valkyriecain185/KelpieClient) · [Privacy](https://kelpieclient.sentinal-dev.co.uk/privacy.html) · [Contributing](CONTRIBUTING.md) · [Credits](ATTRIBUTION.md)

</div>

## Features

- **Ready-made instances** with performance and quality-of-life mods configured for your Minecraft version
- **Mods and modpacks** from Modrinth and CurseForge, installed from inside the launcher
- **Custom instances** with the Minecraft version and mod loader you choose
- **Imports** from Prism Launcher, MultiMC and CurseForge exports
- **Java** downloaded for you when the game needs it
- **Themes** in dark, light, glass and pixel styles, or your own colours

You need a Microsoft account that owns Minecraft: Java Edition. There are no public downloads yet; they will be on the
[website](https://kelpieclient.sentinal-dev.co.uk). Until then, you can [build it yourself](#building--running).

## Contributing

We welcome contributions! Please read our [contributing guidelines](CONTRIBUTING.md) before getting started.


### Requirements

The project targets **Rust 1.97** or later. You can install Rust via [rustup](https://rustup.rs/).


### Building & Running

```sh
# Run the app
cargo run -p oneclient_app

# Build a release binary
cargo build -p oneclient_app --release
```

CurseForge needs an API key at build time. Set `ONECLIENT_CURSEFORGE_API_KEY` as an environment variable, or in
the `[env]` table of your own `~/.cargo/config.toml`. Never commit it.


### Packaging / Releasing

Installers are produced with [**cargo-packager**](https://github.com/crabnebula-dev/cargo-packager)
(the standalone bundler spun out of the Tauri bundler). Config lives in
[`packages/oneclient_app/Cargo.toml`](./packages/oneclient_app/Cargo.toml) under
`[package.metadata.packager]`.

```sh
cargo install cargo-packager --locked

# Build the binary, then bundle it for the current OS:
cargo build --release -p oneclient_app
cargo packager --release -p oneclient_app --formats <targets>
#   Windows: nsis      macOS: app,dmg      Linux: deb,appimage
```


### Versioning

The workspace shares a single version, defined in the root [`Cargo.toml`](./Cargo.toml) under `[workspace.package]`.

Versions and release notes come from [Knope](https://knope.tech) change files in [`.changeset/`](./.changeset).
Add one per user-facing change with `knope document-change` (installed via `cargo install knope`). The
`Kelpie Client Release Build` workflow consumes them, bumps the version, writes [`CHANGELOG.md`](./CHANGELOG.md),
and uses the new entry as the GitHub release body, which is what the launcher's changelog page shows.


## License

Kelpie Client is licensed under the [GNU General Public License, version 3 only](LICENSE).

It is a modified version of [OneClient](https://github.com/Polyfrost/OneLauncher), copyright Polyfrost and Contributors,
first modified in December 2026. Kelpie Client is an independent project, not affiliated with or endorsed by Polyfrost.
[ATTRIBUTION.md](ATTRIBUTION.md) has the full copyright notices and third-party credits.

The crates keep their upstream `oneclient_*` names so upstream changes stay easy to merge, and releases before
December 2026 in the [changelog](CHANGELOG.md) are upstream's.

NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.
