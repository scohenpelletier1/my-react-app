# Firebase Setup Guide

Follow these steps to set up Firebase Authentication for your app:

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"** or **"Create a project"**
3. Enter a project name (e.g., "air-quality-app")
4. (Optional) Disable Google Analytics if you don't need it
5. Click **"Create project"**
6. Wait for the project to be created, then click **"Continue"**

## Step 2: Register Your Web App

1. In your Firebase project, click the **Web icon** (`</>`) to add a web app
2. Register your app with a nickname (e.g., "Air Quality Web App")
3. **Don't** check "Also set up Firebase Hosting" (unless you want to use it)
4. Click **"Register app"**
5. You'll see your Firebase configuration object - **copy these values** (you'll need them in Step 4)

## Step 3: Enable Email/Password Authentication

1. In the Firebase Console, go to **Authentication** in the left sidebar
2. Click **"Get started"** if you haven't set up Authentication yet
3. Click on the **"Sign-in method"** tab
4. Click on **"Email/Password"**
5. Toggle **"Enable"** for the first option (Email/Password)
6. Click **"Save"**

## Step 4: Get Your Firebase Configuration

1. In Firebase Console, go to **Project Settings** (gear icon next to "Project Overview")
2. Scroll down to **"Your apps"** section
3. Find your web app and click the **gear icon** next to it
4. Select **"Config"** - you'll see something like:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

## Step 5: Create Your .env File

1. In your project root directory, create a file named `.env` (not `.env.example`)
2. Copy the following template and fill in your Firebase values:

```env
VITE_FIREBASE_API_KEY=your-api-key-here
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
VITE_FIREBASE_APP_ID=your-app-id
```

3. Replace each value with the corresponding value from your Firebase config

**Example:**
```env
VITE_FIREBASE_API_KEY=AIzaSyAbCdEfGhIjKlMnOpQrStUvWxYz
VITE_FIREBASE_AUTH_DOMAIN=air-quality-app.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=air-quality-app
VITE_FIREBASE_STORAGE_BUCKET=air-quality-app.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
VITE_FIREBASE_APP_ID=1:123456789012:web:abcdef123456
```

## Step 6: Restart Your Dev Server

After creating the `.env` file:

1. Stop your current dev server (Ctrl+C or Cmd+C)
2. Restart it with `npm run dev`
3. The app should now connect to Firebase!

## Step 7: Test Authentication

1. Open your app in the browser
2. You should see the login/signup form (no warning message)
3. Click "Sign Up" to create a test account
4. After signing up, you should be automatically logged in and see the charts

## Troubleshooting

- **Still seeing the warning banner?** Make sure:
  - Your `.env` file is in the project root (same folder as `package.json`)
  - You've restarted the dev server after creating `.env`
  - All environment variables start with `VITE_`
  - There are no spaces around the `=` sign

- **Authentication not working?** Check:
  - Email/Password is enabled in Firebase Console → Authentication → Sign-in method
  - Your `.env` file has the correct values
  - Browser console for any error messages

- **Can't find Firebase config?** 
  - Go to Project Settings → General → Your apps → Web app → Config

## Security Note

⚠️ **Important:** Never commit your `.env` file to Git! It contains sensitive information. The `.env` file should already be in `.gitignore`, but double-check to make sure.

