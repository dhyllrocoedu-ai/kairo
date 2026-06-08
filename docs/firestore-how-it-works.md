# How Firestore Works in InfoMakina

## 📊 Data Flow Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    YOUR REACT NATIVE APP                     │
│                                                             │
│  User taps "Save Profile"                                   │
│         ↓                                                    │
│  updateUserProfile(uid, { firstName: "Juan" })              │
│         ↓                                                    │
│  Firebase SDK packages the data into an HTTPS request        │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │ HTTPS POST/PUT
                         │ (encrypted, authenticated)
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              GOOGLE CLOUD FIRESTORE SERVERS                  │
│              Region: asia-southeast1 (Singapore)             │
│                                                             │
│  1. Authenticates the request (Firebase Auth token)          │
│  2. Checks Security Rules (can this user write here?)        │
│  3. Writes data to the `users/{uid}` document               │
│  4. Replicates data across 3 zones for durability            │
│  5. Sends confirmation back to your app                      │
└─────────────────────────────────────────────────────────────┘
```

## 🔑 Key Concepts

### 1. Data is Stored in Google Cloud, NOT Locally

When you call any write function in `lib/firestore.ts`:
- `saveUserProfile()` → writes to `users/{uid}` collection
- `toggleFavoriteItem()` → writes to `favorites/{uid}` collection
- `recordTriviaAttempt()` → writes to `progress/{uid}` collection

**The data goes directly to Google's servers in `asia-southeast1` (Singapore).**

It does NOT store data on the user's phone (unless you enable offline persistence).

### 2. Collections and Documents Structure

Your Firestore database is organized like this:

```
Firestore Database (asia-southeast1)
│
├── users/                          ← Collection
│   ├── abc123/                     ← Document (user's UID)
│   │   ├── displayName: "Juan"
│   │   ├── email: "juan@email.com"
│   │   ├── firstName: "Juan"
│   │   ├── lastName: "Dela Cruz"
│   │   ├── theme: "dark"
│   │   ├── notifications: { ... }
│   │   └── connectedAccounts: [ ... ]
│   └── xyz789/                     ← Another user
│       └── ...
│
├── favorites/                      ← Collection
│   ├── abc123/                     ← Document (user's UID)
│   │   ├── userId: "abc123"
│   │   ├── itemIds: ["engine-v8", "truck-foton"]
│   │   └── updatedAt: Timestamp
│   └── ...
│
├── progress/                       ← Collection
│   ├── abc123/                     ← Document (user's UID)
│   │   ├── userId: "abc123"
│   │   ├── triviaScore: 15
│   │   ├── triviaAttempts: 20
│   │   ├── itemsViewed: ["engine-v8", ...]
│   │   └── lastActive: Timestamp
│   └── ...
│
├── content/                        ← Collection
│   ├── engine-v8/                  ← Document (item ID)
│   │   ├── type: "engine"
│   │   ├── name: "V8 Engine"
│   │   └── ...
│   └── ...
│
└── email_otps/                     ← Collection (for OTP verification)
    ├── abc123/                     ← Document (user's UID)
    │   ├── otpHash: "sha256:..."
    │   ├── purpose: "email_verification"
    │   └── expiresAt: Timestamp
    └── ...
```

### 3. How a Write Operation Works (Step by Step)

Example: User updates their profile name

```typescript
// In your app (UserProfileContext.tsx):
await updateFullUserProfile(uid, { firstName: "Juan" });
```

**What happens behind the scenes:**

| Step | What Happens | Where |
|------|-------------|-------|
| 1 | `updateFullUserProfile()` is called | Your React Native app |
| 2 | `getFirestoreDb()` returns the Firestore instance | Your app (local) |
| 3 | `doc(db, "users", uid)` creates a reference to `users/abc123` | Your app (local) |
| 4 | `updateDoc(userRef, { firstName: "Juan", updatedAt: 1234567890 })` | Your app (local) |
| 5 | Firebase SDK sends HTTPS request to Google servers | Network → Google Cloud |
| 6 | Google authenticates the request using the user's auth token | Google servers |
| 7 | Security rules are checked | Google servers |
| 8 | Data is written to the document | Google servers (asia-southeast1) |
| 9 | Data is replicated to 3 zones | Google infrastructure |
| 10 | Success response sent back to your app | Network → Your app |

### 4. Real-time Sync

If another device is listening to the same document:

```typescript
// Device A writes:
await updateDoc(userRef, { firstName: "Juan" });

// Device B (listening with onSnapshot) receives the update AUTOMATICALLY:
onSnapshot(userRef, (snapshot) => {
  console.log(snapshot.data()); // { firstName: "Juan", ... }
});
```

This is Firestore's **real-time capability** — no polling needed.

## 🔐 Security

### Authentication
Every request includes the user's Firebase Auth token, proving who they are.

### Security Rules
Your Firestore security rules (configured in Firebase Console) control:
- Who can read which documents
- Who can write which documents
- What data format is allowed

Example rule:
```
match /users/{userId} {
  allow read, write: if request.auth != null && request.auth.uid == userId;
}
```

This means: "Only the user themselves can read/write their own profile."

## 🌐 How to View Your Data

### Option 1: Firebase Console (Web)
1. Go to https://console.firebase.google.com
2. Select your project: `infomakina-166b0`
3. Click **Firestore Database** in the left sidebar
4. Browse collections and documents

### Option 2: Firebase CLI (Terminal)
```bash
npx firebase-tools firestore:export ./backup
```

### Option 3: In Your App
Use the existing functions in `lib/firestore.ts` to read data:
- `getUserProfile(uid)` — Read user profile
- `getUserFavorites(uid)` — Read favorites
- `getUserProgress(uid)` — Read progress

## 📱 Offline Support (Optional)

Currently, your app uses Firestore in **online-only mode**. Data is NOT stored locally.

To enable offline caching (data persists on device when offline):

```typescript
// In lib/firebase.ts
import { enableMultiTabIndexedDbPersistence } from 'firebase/firestore';

const db = getFirestore(app);
enableMultiTabIndexedDbPersistence(db);
```

With this enabled:
- Read data is cached locally (10MB by default)
- Write operations are queued when offline
- Changes sync automatically when back online

## 📝 Summary

| Question | Answer |
|----------|--------|
| Where is my data stored? | Google Cloud data centers in `asia-southeast1` (Singapore) |
| Is data stored on my phone? | No (unless you enable offline persistence) |
| How does data get to Google? | HTTPS requests via Firebase SDK |
| Is data replicated? | Yes, across 3 zones automatically |
| Can I see my data? | Yes, in Firebase Console → Firestore Database |
| Is it secure? | Yes, authenticated + security rules control access |
| Does it work offline? | Not by default (can be enabled) |
| How fast is it? | ~50-200ms for reads/writes in Southeast Asia |