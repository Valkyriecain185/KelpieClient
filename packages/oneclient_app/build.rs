fn main() {
    #[cfg(windows)]
    {
        let mut res = winresource::WindowsResource::new();
        res.set_icon("icons/icon.ico");

        let version = env!("CARGO_PKG_VERSION");
        res.set("CompanyName", "Kelpie Client");
        res.set("ProductName", "Kelpie Client");
        res.set("FileDescription", "Kelpie Client");
        res.set("LegalCopyright", "© 2026 Kelpie Client. Based on OneClient, © Polyfrost and Contributors");
        res.set("OriginalFilename", "kelpie_client.exe");
        res.set("InternalName", "kelpie_client");
        res.set("FileVersion", version);
        res.set("ProductVersion", version);

        res.compile()
            .expect("failed to embed Windows icon resource");
    }
}
