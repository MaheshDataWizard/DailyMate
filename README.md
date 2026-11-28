# DailyMate 📱

**Your daily companion for notes and reminders.**

DailyMate is a simple and intuitive mobile application designed to help users organize their notes and manage daily reminders in one place.

Built using **React Native and Expo**, DailyMate focuses on a clean user experience, useful functionality and efficient performance.

## ✨ Features

- 📝 Create and manage notes
- ✏️ Edit existing notes
- 🗑️ Delete unwanted notes
- 🔍 Search and organize notes
- 🔔 Reminder notifications
- 🔊 Notification sound support using device notification sounds
- 📳 Vibration settings for reminders
- 📱 Android-first application experience
- 🎨 Clean and user-friendly interface

*Feature availability depends on the implemented application version.*

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React Native | Mobile application development |
| Expo SDK | Development and native integration |
| JavaScript / TypeScript | Application development |
| Android | Primary target platform |
| Gradle | Android build system |
| Hermes | JavaScript engine |

## 📂 Project Structure

```text
DailyMate/
│
├── android/                 # Native Android project
├── src/                     # Application source code
├── assets/                  # Images, icons and fonts
├── components/              # Reusable UI components
├── app.json                 # Expo configuration
├── package.json             # Dependencies and scripts
├── package-lock.json        # Dependency lockfile
├── eas.json                 # EAS build configuration (if configured)
├── .gitignore
└── README.md
```

The actual project structure may contain additional directories and modules.

## 🚀 Getting Started

### Prerequisites

Install the following:

- Node.js (compatible with the project's Expo SDK)
- npm
- Android Studio
- Android SDK
- Android SDK Platform Tools
- Java JDK compatible with the project Gradle configuration

### Installation

Clone the repository:

```bash
git clone https://github.com/MaheshDataWizard/DailyMate.git
```

Navigate to the project:

```bash
cd DailyMate
```

Install dependencies:

```bash
npm install
```

Check the Expo project:

```bash
npx expo-doctor
```

### Run the application

Start Expo:

```bash
npx expo start
```

Run on Android:

```bash
npx expo run:android
```

## 📦 Android Production Build

Navigate to the Android directory:

```bash
cd android
```

Generate a release APK:

```bash
gradlew.bat app:assembleRelease
```

Generate a Google Play App Bundle:

```bash
gradlew.bat app:bundleRelease
```

Release artifacts are generated under:

```text
android/app/build/outputs/apk/release/
android/app/build/outputs/bundle/release/
```

For production distribution, use a properly signed release build.

## 🔔 Notification Support

DailyMate is designed to support reminder notifications using Android notification channels.

Notification sound functionality can use existing system notification sounds rather than requiring bundled audio files.

Android notification permissions and channel settings must be configured appropriately.

## 📱 Platform Support

- **Android:** Primary development and release platform.
- **iOS:** Future platform target, retaining the shared Expo and React Native architecture.

iOS production builds require macOS/Xcode or a supported remote build service.

## 🔐 Configuration

Before running the application, configure any required environment variables, Firebase configuration files or other project-specific credentials.

Never commit private signing keys, passwords or secret API credentials.

Refer to `.env.example` if provided.

## 🏗️ Development

Contributions and improvements are welcome.

When modifying the application:

1. Preserve existing functionality.
2. Follow the existing project architecture.
3. Test changes on a physical Android device.
4. Verify production builds before submitting changes.

## 📄 License

Choose an appropriate open-source license before allowing public reuse. Until then, all rights are reserved by the project owner.

---

**DailyMate – Organize your day, one note at a time.**
