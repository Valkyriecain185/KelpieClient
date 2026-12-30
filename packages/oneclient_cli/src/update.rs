use cargo_packager_updater::{Config, Error, Update, UpdaterBuilder, WindowsConfig, check_update};
use oneclient_java::{HostArch, HostOs, HostTarget};

/// Updates are off unless the build names its own release feed and signing key. Upstream's
/// feed must never be used here: it would replace Kelpie Client with OneClient
pub const UPDATER_ENDPOINT: Option<&str> = option_env!("ONECLIENT_UPDATER_ENDPOINT");
pub const UPDATER_PUBKEY: Option<&str> = option_env!("ONECLIENT_UPDATER_PUBKEY");
pub const RELEASES_URL: &str = match option_env!("ONECLIENT_RELEASES_URL") {
    Some(url) => url,
    None => "",
};

#[must_use]
pub fn updates_configured() -> bool {
    UPDATER_ENDPOINT.is_some() && UPDATER_PUBKEY.is_some()
}

pub fn can_self_update() -> bool {
    if cfg!(debug_assertions) {
        return false;
    }

    if std::env::var_os("ONECLIENT_DISABLE_AUTOUPDATE")
        .is_some_and(|val| val.eq_ignore_ascii_case("1"))
    {
        return false;
    }

    #[cfg(target_os = "linux")]
    {
        std::env::var_os("APPIMAGE").is_some()
    }
    #[cfg(not(target_os = "linux"))]
    {
        true
    }
}

pub fn check_for_update() -> anyhow::Result<Option<Update>> {
    let (Some(endpoint), Some(pubkey)) = (UPDATER_ENDPOINT, UPDATER_PUBKEY) else {
        return Ok(None);
    };
    let current: cargo_packager_updater::semver::Version = env!("CARGO_PKG_VERSION").parse()?;
    let config = Config {
        endpoints: vec![endpoint.parse()?],
        pubkey: pubkey.into(),
        // The NSIS installer recreates the desktop and start menu shortcuts on every passive
        // install unless told not to, which brings back a shortcut the user deleted
        windows: Some(WindowsConfig {
            installer_args: Some(vec!["/NS".into()]),
            ..Default::default()
        }),
    };

    if let Some(target) = native_update_target(HostTarget::CURRENT, HostTarget::native().arch) {
        let native = UpdaterBuilder::new(current.clone(), config.clone())
            .target(target)
            .build()?
            .check();
        match native {
            Err(Error::TargetNotFound(_)) => {
                tracing::info!(
                    target,
                    "release has no native build, keeping this architecture"
                );
            }
            result => return Ok(result?),
        }
    }

    Ok(check_update(current, config)?)
}

fn native_update_target(built_for: HostTarget, native: HostArch) -> Option<&'static str> {
    match (built_for.os, built_for.arch, native) {
        (HostOs::Windows, HostArch::X86_64, HostArch::Aarch64) => Some("windows-aarch64"),
        _ => None,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_an_emulated_windows_x64_build_moves_to_arm64() {
        let target = |os, arch, native| native_update_target(HostTarget { arch, os }, native);
        let (x64, arm64) = (HostArch::X86_64, HostArch::Aarch64);

        assert_eq!(target(HostOs::Windows, x64, arm64), Some("windows-aarch64"));
        assert_eq!(target(HostOs::Windows, x64, x64), None);
        assert_eq!(target(HostOs::Windows, arm64, arm64), None);
        assert_eq!(target(HostOs::MacOs, x64, arm64), None);
    }
}
