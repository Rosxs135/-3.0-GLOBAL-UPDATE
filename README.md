# Шахова арена 3.0 — Android demo

Java Android app with embedded local game in WebView. No browser is opened. The visual in the app icon was generated with Microsoft Copilot. The Telegram QR is user-supplied.

## Included now
- 4-second splash "Привет".
- Chess board: legal moves, check, mate, stalemate, castling, en passant, pawn promotion, undo.
- Basic local bot (400–2000 are labels, NOT calibrated Elo), local two-player game.
- Capture burn animation, movement pop, basic generated sound.
- 25-level XP pass, local coins, skins, board themes.
- Local trainer hint, two text tutorials, local nickname/stats.
- Telegram QR and link to https://t.me/haxmatsKW183.

## Not implemented (requires backend / further work)
- Real room-code online multiplayer, secure account/password login, shared Top-20, anti-cheat engine detection, subscription verification and automatic Premium grant.
- Real videos, advanced AI coaching, calibrated Elo, comprehensive chess draw rules, fully tested tournament logic.
- No actual paid product or ads are configured. The QR is promotional only.

## Build using GitHub without Android Studio
1. Create a **new empty repository**.
2. Upload the CONTENTS of this archive into the repository root, keeping full folder paths and hidden `.github/workflows/android.yml`.
3. GitHub Actions > Build Android APK. Wait for green check, open run > Artifacts > Arena3-debug-APK.
4. Unzip and transfer `app-debug.apk` to your Android phone.

This is a DEBUG APK for testing, NOT a Play Store-ready signed AAB. It has not been built in this sandbox because the Android SDK is unavailable here. Test on a real phone before distributing. APK size is not artificially padded to 93 MB.
