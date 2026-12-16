# NØVA Android app

A single-activity WebView shell around the storefront's single-file build, so the
demo installs as an app and runs with no network at all.

- Package: `com.youssef.nova` · versionName 1.0 (versionCode 1)
- minSdk 24 (Android 7.0) · targetSdk 34
- No permissions. The site is bundled at `assets/index.html` (the same single-file
  build in `docs/`), so the app never touches the network. Web and mail links open
  in the phone's browser; the back button walks the site's history.
- Launcher icon: the site's own N mark on the bone background, at all five densities.

## Build

Needs a JDK 17 and the Android command-line tools (build-tools 34.0.0 and
platforms;android-34). No Gradle, no Android Studio.

    ./build.sh ~/android/sdk ../docs/index.html ~/keys/nova-release.jks

Icons are generated from `make_icons.py` (needs Pillow) and are already committed
under `res/mipmap-*`.

## Signing

Release builds are signed with `nova-release.jks` (alias `nova`). Keep that file
and its password out of this repository: losing it means future versions can no
longer update an installed copy, and publishing it lets anyone sign an update.
