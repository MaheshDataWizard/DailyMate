# DailyMate – Android & iOS Architecture and Release Build Guide

This document details the cross-platform production architecture configuration, native build tool setup, and release procedures for **DailyMate**.

---

## 1. Executive Summary & Configuration Overview

- **Application Display Name**: `DailyMate`
- **Application ID / Package**: `com.anonymous.MyApp`
- **Target Platforms**: Android (`arm64-v8a`, `armeabi-v7a`, `x86`, `x86_64`) and iOS (`arm64` physical devices, `x86_64` simulator)
- **Expo SDK Version**: `58.0.0`
- **React Native Version**: `0.88.1`
- **Android Gradle Plugin / NDK / CMake**:
  - NDK: `27.1.12297006`
  - CMake: `3.31.6` (`D:\Android\Sdk\cmake\3.31.6`)
  - Ninja: `1.12.1` (`D:\Android\Sdk\cmake\3.31.6\bin\ninja.exe`)

---

## 2. Android Architecture Configuration

### A. Production ABIs
Previously, temporary dev builds restricted compilation to `x86_64`. In production, DailyMate targets all 4 standard Android ABIs:

1. `arm64-v8a`: Modern 64-bit Android physical devices (Primary production target).
2. `armeabi-v7a`: Legacy 32-bit ARM physical devices.
3. `x86_64`: 64-bit Android emulators.
4. `x86`: 32-bit Android emulators.

### B. Configuration Files
- **`D:\MyApp\android\gradle.properties`**:
  ```properties
  reactNativeArchitectures=armeabi-v7a,arm64-v8a,x86,x86_64
  android.cmakeVersion=3.31.6
  ```
- **`D:\MyApp\android\app\build.gradle`**:
  ```groovy
  android {
      externalNativeBuild {
          cmake {
              version "3.31.6"
          }
      }
      ...
  }
  ```
- **`D:\MyApp\app.json`**:
  ```json
  {
    "expo": {
      "name": "DailyMate",
      "slug": "DailyMate",
      "android": {
        "package": "com.anonymous.MyApp",
        "adaptiveIcon": {
          "backgroundColor": "#2563EB",
          "foregroundImage": "./assets/images/android-icon-foreground.png",
          "backgroundImage": "./assets/images/android-icon-background.png",
          "monochromeImage": "./assets/images/android-icon-monochrome.png"
        }
      }
    }
  }
  ```

---

## 3. Separate Development & Production Builds

### Development Build (Fast Compile for single architecture)
```powershell
# Build debug APK for arm64-v8a physical device or x86_64 emulator
cd D:\MyApp\android
.\gradlew.bat app:assembleDebug -PreactNativeArchitectures=arm64-v8a
```

### Production Release Build (Full multi-ABI APK & AAB)
```powershell
cd D:\MyApp\android
.\gradlew.bat --stop
.\gradlew.bat app:assembleRelease
.\gradlew.bat app:bundleRelease
```

---

## 4. iOS Architecture & Build Configuration

- **Target Architecture**: `arm64` (Physical iPhones & iPads) & `x86_64` (iOS Simulator).
- **Deployment Strategy**:
  - Managed via Expo Router and EAS Build.
  - Profile configured in `D:\MyApp\eas.json`:
    ```json
    {
      "build": {
        "production": {
          "android": { "buildType": "app-bundle" },
          "ios": { "simulator": false }
        }
      }
    }
    ```
- **Remote / Local iOS Build Commands**:
  - EAS Build (Cloud):
    ```bash
    eas build --platform ios --profile production
    ```
  - Local Xcode / Mac Build:
    ```bash
    npx expo run:ios --configuration Release
    ```

---

## 5. Generated Deliverables & Verification Results

| Deliverable | Location | Size | Verification Status |
| :--- | :--- | :--- | :--- |
| **Release APK** | `D:\MyApp\android\app\build\outputs\apk\release\app-release.apk` | **101.0 MB** | Verified (Contains `arm64-v8a`, `armeabi-v7a`, `x86`, `x86_64` native libs) |
| **Release AAB** | `D:\MyApp\android\app\build\outputs\bundle\release\app-release.aab` | **73.9 MB** | Verified (Google Play Store ready) |
| **Debug APK** | `D:\MyApp\android\app\build\outputs\apk\debug\app-debug.apk` | **87.4 MB** | Verified |

---

## 6. Physical Device Installation Commands

### Android Device / Emulator Installation
```cmd
adb install -r D:\MyApp\android\app\build\outputs\apk\release\app-release.apk
```
