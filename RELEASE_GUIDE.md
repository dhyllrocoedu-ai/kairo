# Kairo App - Release Guide (v1.1.0)

## What's New in v1.1.0

### Bug Fixes
- **Comments System Fixed**: Comments now properly save and display in real-time
  - Fixed Firestore query issue where top-level comments weren't being retrieved
  - Added `parentId: null` to all new top-level comments for proper querying
  - Comment count now updates correctly on posts
- **Keyboard Handling Fixed**: Input fields no longer hidden behind keyboard
  - AI Chat screen: Container padding adjusts for keyboard height
  - Individual chat screen: Same keyboard-aware layout
  - Comments sheet: Sheet height increases when keyboard appears, keeping input visible
- **Safe Area Overlap Fixed**: Navigation bars no longer overlap with system status bar
- **App Icon Updated**: Using new app logo (`app_logo_new.png`) across all platforms
- **Comment Input Redesigned**: Now matches the chat input style (rounded pill with circular send button)

---

## Prerequisites

Before building, ensure you have:

1. **Node.js** v18+ installed
2. **Expo CLI** installed globally: `npm install -g expo-cli`
3. **EAS CLI** installed: `npm install -g eas-cli`
4. **Firebase CLI** (for deploying rules/functions): `npm install -g firebase-tools`
5. Logged into your Expo account: `eas login`
6. Logged into Firebase: `firebase login`

---

## Step 1: Test the App Locally

```bash
# Install dependencies (if needed)
npm install

# Start the development server
npx expo start

# Test on Android emulator or physical device
# Press 'a' to open on Android emulator
# Or scan the QR code with Expo Go on your phone
```

### Test Checklist
- [ ] App launches without errors
- [ ] Login/Register works
- [ ] Feed loads posts correctly
- [ ] **Comments can be posted and appear immediately**
- [ ] **Comment count updates on posts**
- [ ] **Comment input is fully visible when keyboard is open**
- [ ] **AI Chat input is visible when keyboard is open**
- [ ] **Individual chat input is visible when keyboard is open**
- [ ] Navigation bars don't overlap with status bar
- [ ] App icon shows the new logo

---

## Step 2: Deploy Firestore Rules

The comments fix relies on proper Firestore rules. Deploy them:

```bash
firebase deploy --only firestore:rules
```

---

## Step 3: Build the APK/AAB

### Option A: Build APK (for GitHub Release / testing)

```bash
eas build --platform android --profile preview
```

This produces an `.apk` file that can be shared directly or uploaded to GitHub Releases.

### Option B: Build AAB (for Google Play Store)

```bash
eas build --platform android --profile production
```

### Option C: Build locally (faster, requires Android SDK)

```bash
eas build --platform android --profile preview --local
```

The build will take 10-20 minutes. You'll get a download link when complete.

---

## Step 3.5: Create GitHub Release with APK

After the EAS build completes and you've downloaded the APK:

### Using GitHub CLI (recommended):

```bash
# Make sure you're logged in
gh auth login

# Create the release
gh release create v1.1.0 \
  --title "Kairo v1.1.0" \
  --notes "## What's New

- Comments now work correctly with real-time updates
- Comment input redesigned to match chat style
- Fixed keyboard hiding input fields in chat and comments
- Fixed navigation bar overlap on all screens
- Updated app icon with new logo"

# Upload the APK (replace with your actual APK path)
gh release upload v1.1.0 path/to/kairo-v1.1.0.apk
```

### Using GitHub Web Interface:

1. Go to https://github.com/dhyllrocoedu-ai/kairo/releases
2. Click "Draft a new release"
3. Tag: `v1.1.0`
4. Title: `Kairo v1.1.0`
5. Description: Copy the release notes above
6. Drag and drop the APK file
7. Click "Publish release"

---

## Step 4: Submit to Google Play Store

### If using EAS Submit (recommended):

```bash
eas submit --platform android
```

### If submitting manually:

1. Download the `.aab` file from the EAS build
2. Go to [Google Play Console](https://play.google.com/console)
3. Select your app → "Production" or "Internal testing"
4. Create a new release
5. Upload the `.aab` file
6. Fill in the release notes:

```
What's New in Version 1.1.0:

• Comments now work correctly - post and see comments in real-time
• Comment counts update properly on all posts
• Fixed keyboard hiding input fields in chat and comments
• Fixed navigation bar overlap on all screens
• Updated app icon with new logo
• Improved overall stability
```

7. Review and submit

---

## Step 5: Update Firebase Functions (if modified)

```bash
cd functions
npm install
firebase deploy --only functions
```

---

## Troubleshooting

### Build fails with "Cannot find module"
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npx expo start --clear
```

### Comments still not showing after deploy
- Ensure Firestore rules were deployed: `firebase deploy --only firestore:rules`
- Check Firestore console for existing comments without `parentId` field
- Old comments (before this fix) may not appear; new comments will work correctly

### Keyboard still covering input
- This fix uses `keyboardDidShow` events which work on Android
- On iOS, `KeyboardAvoidingView` handles it natively
- Test on a real device, not just emulator

### App icon not updating
- Clear build cache: `eas build --clear-cache`
- Ensure `app_logo_new.png` exists in `assets/images/`
- For Android adaptive icons, ensure foreground/background images exist

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.1.0 | 2026-06-09 | Comments fix, keyboard handling, icon update |
| 1.0.0 | - | Initial release |

---

## Files Changed in This Release

- `lib/social.ts` - Fixed `createComment` to always include `parentId`
- `components/CommentsSheet.tsx` - Fixed keyboard handling, auto-scroll, and redesigned input to match ChatInput style
- `app/(tabs)/ai-chat.tsx` - Fixed keyboard handling
- `app/chat/[id].tsx` - Fixed keyboard handling
- `app.json` - Version bump to 1.1.0
- `eas.json` - Created with build profiles (preview=APK, production=AAB)
- `RELEASE_GUIDE.md` - This file (updated with GitHub release instructions)
