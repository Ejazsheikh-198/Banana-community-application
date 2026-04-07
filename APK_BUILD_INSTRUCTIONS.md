# APK Build Instructions — Community Sports App

## Quick Steps to Get the APK

### Step 1: Install EAS CLI
```bash
npm install -g eas-cli
```

### Step 2: Login to Expo
```bash
eas login
```
(Create a free account at https://expo.dev if you don't have one)

### Step 3: Configure EAS in the project
```bash
cd community-app
eas build:configure
```

### Step 4: Build the APK
```bash
eas build -p android --profile preview
```
This uploads the code to Expo's cloud and builds the APK.
Build takes ~5-15 minutes.

### Step 5: Download
When done, EAS gives you a download link for the `.apk` file.
Install directly on any Android phone.

---

## App Details
- Package: `com.community.sportsapp`
- Version: 1.0.0
- OTP demo code: `1234`
- Supports: Android 6.0+

## Local Development
```bash
npm install
npx expo start
```
Scan the QR code with **Expo Go** app to preview instantly.
