# Kairo User Manual

**Version 2.5.0**

*A Creative Social Platform for Photographers & Cinematographers*

---

![Kairo Logo](../assets/images/app_logo_new.png)

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [User Roles and Permissions](#2-user-roles-and-permissions)
3. [Installation and Setup Guide](#3-installation-and-setup-guide)
4. [Login and Authentication](#4-login-and-authentication)
5. [Module Descriptions](#5-module-descriptions)
   - [5.1 Authentication Module](#51-authentication-module)
   - [5.2 Feed Module](#52-feed-module)
   - [5.3 Explore Module](#53-explore-module)
   - [5.4 Messaging Module](#54-messaging-module)
   - [5.5 Kairo AI Module](#55-kairo-ai-module)
   - [5.6 Notifications Module](#56-notifications-module)
   - [5.7 Profile & Settings Module](#57-profile--settings-module)
   - [5.8 Gear Database Module](#58-gear-database-module)
   - [5.9 Search Module](#59-search-module)
   - [5.10 Admin Module](#510-admin-module)
   - [5.11 Onboarding Module](#511-onboarding-module)
   - [5.12 Collections Module](#512-collections-module)
   - [5.13 Groups Module](#513-groups-module)
6. [Step-by-Step User Procedures](#6-step-by-step-user-procedures)
   - [Creating an Account](#creating-an-account)
   - [Signing In](#signing-in)
   - [Creating a Post](#creating-a-post)
   - [Interacting with Posts](#interacting-with-posts)
   - [Messaging Other Users](#messaging-other-users)
   - [Using the AI Assistant](#using-the-ai-assistant)
   - [Managing Your Gear Profile](#managing-your-gear-profile)
   - [Creating a Collection](#creating-a-collection)
   - [Joining a Group](#joining-a-group)
   - [Submitting Feedback](#submitting-feedback)
   - [Reporting Content](#reporting-content)
   - [Managing Account Settings](#managing-account-settings)
7. [Flowchart](#7-flowchart)
8. [ERD (Entity Relationship Diagram)](#8-erd-entity-relationship-diagram)
9. [Placeholder Sections](#9-placeholder-sections)
10. [Frequently Asked Questions](#10-frequently-asked-questions)
11. [Troubleshooting Guide](#11-troubleshooting-guide)
12. [Glossary of Terms](#12-glossary-of-terms)
13. [Appendix](#13-appendix)

---

## 1. System Overview

Kairo is a mobile-first social platform built for photographers and cinematographers. It combines a social feed for sharing work, a comprehensive gear database (cameras, lenses, lighting, accessories), real-time messaging, an AI-powered photography assistant, and community features like collections and groups.

### Key Features

- **Social Feed** — Share photos with captions, tags, categories, and EXIF-style gear data
- **Gear Database** — Browse detailed specs, facts, timelines, and trivia for 50+ cameras, lenses, lighting, and accessories
- **Real-time Messaging** — Direct and group chats with images, polls, reactions, and reply threads
- **Kairo AI Assistant** — Photography expert AI powered by Groq (Llama-3.3-70B) for gear recommendations, settings advice, and techniques
- **User Profiles** — Customizable display name, bio, username, photo, gear showcase, and account preferences
- **Explore & Search** — Discover trending content, search users, posts, and gear across the platform
- **Collections** — Organize posts into curated albums
- **Groups** — Community groups for photo walks, workshops, challenges, and interest niches
- **Notifications** — Real-time alerts for likes, comments, follows, mentions, and messages
- **Admin Dashboard** — Moderator and admin tools for managing feedback, content reports, and user roles
- **Favorites** — Bookmark gear items for quick reference
- **Progress Tracking** — Track trivia scores and gear exploration history
- **Follow System** — Follow/unfollow users with follow notifications
- **Content Reporting** — Report inappropriate content for moderator review
- **Feedback System** — Submit bug reports, feature requests, and support inquiries

### Technology Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | React Native (0.81.5) with Expo SDK 54 |
| **Navigation** | Expo Router (file-based routing) |
| **Language** | TypeScript 5.9 |
| **Backend** | Firebase (Auth, Firestore, Storage) |
| **AI** | Groq API (llama-3.3-70b-versatile) |
| **Email/SMS** | Mailtrap API, Twilio API |
| **State** | React Context (Auth, Favorites, Notifications, Progress, Theme, UserProfile) |
| **Icons** | @expo/vector-icons (Ionicons) |

### Navigation Structure

```
Root Layout (GestureHandler + SafeArea + Providers)
├── index.tsx (splash/redirect)
├── onboarding/ (4-slide introduction)
├── (auth)/
│   ├── login.tsx
│   ├── register.tsx
│   ├── forgot-password.tsx
│   ├── reset-password.tsx
│   └── verify-email.tsx
├── (tabs)/
│   ├── index.tsx → Feed tab
│   ├── explore.tsx
│   ├── messages.tsx
│   ├── ai-chat.tsx
│   ├── notifications.tsx
│   ├── profile.tsx
│   ├── browse.tsx (hidden from tab bar)
│   ├── search.tsx (hidden from tab bar)
│   ├── favorites.tsx (hidden from tab bar)
│   ├── edit-profile.tsx (hidden from tab bar)
│   └── change-password.tsx (hidden from tab bar)
├── post/
│   ├── new.tsx
│   └── [id].tsx
├── detail/[id].tsx (gear detail)
├── collection/[id].tsx
├── chat/
│   ├── [id].tsx
│   ├── ai.tsx
│   ├── new.tsx
│   ├── new-group.tsx
│   └── settings/[id].tsx
├── profile/[id].tsx
├── gear/edit.tsx
├── admin/
│   ├── index.tsx
│   ├── feedback.tsx
│   └── reports.tsx
├── feedback.tsx
└── help.tsx
```

---

## 2. User Roles and Permissions

| Role | Permissions |
|------|-------------|
| **User** | Create posts, comment, like, save, follow users, send messages, create collections, join groups, submit feedback, report content, manage own profile & gear |
| **Moderator** | All User permissions plus: manage feedback (view/reply/resolve), review content reports, view admin dashboard with stats |
| **Admin** | All Moderator permissions plus: manage user roles and permissions (planned), full system access |

Roles are assigned via the `role` field in the user's Firestore document. Default role is `user`.

---

## 3. Installation and Setup Guide

### Prerequisites

- Node.js 18+
- Expo CLI (`npx expo`)
- A Firebase project with Authentication (Email/Password), Firestore, and Storage enabled
- A Groq API key for AI features
- Expo Go app (for physical device testing) or Xcode/Android Studio (for emulators)

### Environment Variables

Create a `.env` file in the project root:

```env
# Firebase Configuration
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=000000000000
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
EXPO_PUBLIC_FIREBASE_WEB_CLIENT_ID=your_web_client_id

# Groq AI API
EXPO_PUBLIC_GROQ_API_KEY=gsk_your_groq_key

# Mailtrap (Email OTP)
EXPO_PUBLIC_MAILTRAP_API_KEY=your_mailtrap_key
EXPO_PUBLIC_MAILTRAP_FROM_EMAIL=verify@yourdomain.com

# Twilio (SMS OTP)
EXPO_PUBLIC_TWILIO_ACCOUNT_SID=your_twilio_sid
EXPO_PUBLIC_TWILIO_AUTH_TOKEN=your_twilio_token
EXPO_PUBLIC_TWILIO_PHONE_NUMBER=+1234567890

# Expo
EXPO_PUBLIC_EXPO_USERNAME=your_expo_username
```

### Installation Steps

```bash
# Clone the repository
git clone <repo-url>
cd Kairo

# Install dependencies
npm install

# Run on iOS
npx expo run:ios

# Run on Android
npx expo run:android

# Run on web
npx expo start --web
```

### Firebase Setup

1. Create a Firebase project at https://console.firebase.google.com
2. Enable **Authentication** → **Sign-in method** → **Email/Password** and **Google**
3. Create a **Cloud Firestore** database in your preferred region
4. Enable **Storage** (for chat image uploads)
5. Register a **Web app** in Project Settings to get your Firebase config
6. Add your config values to the `.env` file

---

## 4. Login and Authentication

Kairo supports three authentication methods:

### Email & Password Login
- Standard email/password authentication via Firebase Auth
- Guest mode available when Firebase is not configured (browse-only)

### Google Sign-In
- OAuth 2.0 flow using Google Web Client ID
- Uses Expo Auth Proxy redirect for secure authentication
- Automatically creates/links a user profile on first sign-in

### Email Verification
- 8-digit OTP sent via Mailtrap email API
- OTP expires after 10 minutes
- Can be resent if expired or not received
- Email verification is required for badge status

### Password Reset Flow
1. User requests password reset via email
2. 8-digit OTP sent to registered email
3. User verifies OTP on reset-password screen
4. User sets new password via Firebase Auth

### Phone Verification (SMS)
- 8-digit OTP via Twilio SMS API
- Validates phone number in E.164 format
- Falls back to console logging in development mode

---

## 5. Module Descriptions

### 5.1 Authentication Module

**Files:** `context/AuthContext.tsx`, `app/(auth)/*.tsx`, `lib/authErrors.ts`, `lib/emailOTP.ts`

Manages user identity and session lifecycle. Powered by Firebase Auth with AsyncStorage for persistence. Tracks online/offline presence in Firestore.

**Key Functions:**
- `signIn(email, password)` — Authenticate with email/password
- `signInWithGoogle()` — OAuth sign-in via Google
- `register(email, password, displayName, phone?)` — Create new account
- `resetPassword(email)` — Send Firebase password reset email
- `logout()` — Sign out, clear push token, update offline status
- `refreshUser()` — Reload Firebase Auth user state

### 5.2 Feed Module

**Files:** `app/(tabs)/feed.tsx`, `components/FeedCard.tsx`, `components/CommentsSheet.tsx`, `lib/social.ts`

Real-time social feed with category filtering. Posts display images, captions, gear info, and engagement metrics.

**Features:**
- Category filter chips (Landscape, Portrait, Street, Macro, Wildlife, Architecture, Night, Film)
- Real-time updates via Firestore `onSnapshot`
- Pull-to-refresh
- Share posts via native share sheet
- Inline comments via bottom sheet
- Empty state with CTA to create first post

### 5.3 Explore Module

**Files:** `app/(tabs)/explore.tsx`, `lib/social.ts`

Discover trending content and search users. Two tabs: Trending (popular posts grid) and Users (searchable).

**Features:**
- Trending posts by likes count
- 3-column image grid with overlay stats (likes/comments)
- Search users by display name
- Tap to view post details or user profiles

### 5.4 Messaging Module

**Files:** `app/(tabs)/messages.tsx`, `app/chat/*.tsx`, `lib/firestore.ts`

Real-time chat system with direct and group messaging. Supports text, images, polls, reactions, and reply threads.

**Features:**
- Direct 1-on-1 chat creation via user search
- Group chat creation with multiple participants
- Message reactions (emoji toggle)
- Reply-to (quoted messages)
- Poll messages in group chats
- Image attachments via Firebase Storage
- Unread count badges
- Soft-delete conversations
- Online/offline participant indicators

### 5.5 Kairo AI Module

**Files:** `app/(tabs)/ai-chat.tsx`, `app/chat/ai.tsx`, `lib/groq.ts`

Photography and cinematography expert assistant powered by Groq's Llama-3.3-70B model.

**Features:**
- Camera & lens recommendations
- Photography tips & techniques
- Camera settings advice (ISO, aperture, shutter speed)
- Lens compatibility information
- Lighting setups for different scenarios
- Gear comparisons and buying advice
- Post-processing tips
- Cinematography techniques and video settings
- Quick prompt buttons for common questions
- Typing indicator, message history, clearing conversation

### 5.6 Notifications Module

**Files:** `context/NotificationContext.tsx`, `app/(tabs)/notifications.tsx`, `lib/social.ts`

Real-time notification system with Firestore-backed storage.

**Types:**
- **Like** — Someone liked your post
- **Comment** — Someone commented on your post
- **Follow** — Someone started following you
- **Mention** — Someone mentioned you
- **Message** — New message in a chat

**Features:**
- Mark individual or all notifications as read
- Clear all notifications
- Tap to navigate to source (post, profile, or chat)
- Unread count badge on Alerts tab
- Push notification registration via Expo Notifications

### 5.7 Profile & Settings Module

**Files:** `app/(tabs)/profile.tsx`, `app/(tabs)/edit-profile.tsx`, `context/UserProfileContext.tsx`

Comprehensive user profile management with sections for identity, contact, preferences, privacy, notifications, and support.

**Settings Categories:**

1. **Identity & Public Details** — Display name, username, first/last name, bio, profile photo, verification status
2. **Contact & Security** — Email verification, change password
3. **Preferences** — Theme (system/dark/light), language (English/Filipino/Spanish/French/German/Japanese/Korean/Chinese), date format, currency (USD/EUR/GBP/PHP/JPY), metric units
4. **Privacy & Sessions** — Profile visibility (public/private/hidden), profile discovery, activity status, connected OAuth accounts (Google)
5. **Notifications** — Push, email digests, SMS alerts, marketing, transactional, security, content updates, community

**Profile Tabs:**
- **Posts** — Grid of user's photo posts
- **Collections** — Curated photo albums
- **Gear** — Personal gear showcase with items, shooting style, and experience level
- **Saved** — Bookmarked posts from other users

### 5.8 Gear Database Module

**Files:** `app/(tabs)/browse.tsx`, `app/detail/[id].tsx`, `data/*.ts`, `types/index.ts`

Comprehensive database of photography gear organized by type and category.

**Categories:**

| Type | Subcategories |
|------|---------------|
| **Cameras** | Mirrorless, DSLR, Compact, Medium-Format, Film, Drone, Action, Smartphone |
| **Lenses** | Prime, Zoom, Wide-Angle, Telephoto, Macro, Fisheye, Tilt-Shift, Anamorphic |
| **Lighting** | Strobe, Continuous, Speedlight, Softbox, Umbrella, Reflector, LED Panel, Ring Light |
| **Accessories** | Tripod, Filter, Bag, Gimbal, Monitor, Microphone, Memory Card, Battery Grip |

**Each item includes:**
- Title, subtitle, and detailed description
- Specifications (key-value pairs)
- Interesting facts
- Product timeline
- Tags for browsing
- Related items
- Brand, region, and featured flags
- Gallery images
- Trivia questions

### 5.9 Search Module

**Files:** `app/(tabs)/search.tsx`

Unified search across users, posts, and gear with 5 tabs.

**Tabs:**
- **All** — Results from users, posts, and gear combined
- **Users** — Search by display name
- **Posts** — Search by caption text
- **Gear** — Search local gear database by title, subtitle, brand, tags
- **Trending** — Trending posts (default view when no query)

Quick-link suggestions for common searches (Sony gear, Canon gear, Trending).

### 5.10 Admin Module

**Files:** `app/admin/*.tsx`, `lib/social.ts`

Moderation and administration dashboard with role-based access.

**Stats Dashboard:**
- Total users, total posts
- Open feedback count
- Pending reports count

**Quick Actions:**
- Manage Feedback — View, reply to, and resolve user feedback
- Review Reports — Handle reported content and users
- User Management (Admin only, planned)

### 5.11 Onboarding Module

**Files:** `app/onboarding/*.tsx`, `lib/onboarding.ts`

Four-slide intro shown on first launch.

**Slides:**
1. Welcome to Kairo — creative community for photographers
2. Discover the Feed — browse by category
3. Explore the Gear Database — specs for equipment
4. Meet Kairo AI — photography expert assistant

Completion is stored in AsyncStorage and checked on app launch.

### 5.12 Collections Module

**Files:** `types/social.ts`, `lib/social.ts`, `app/collection/[id].tsx`

Curated photo albums with visibility control.

**Features:**
- Create, update, delete collections
- Add/remove posts to/from collections
- Like collections
- Public, private, or unlisted visibility
- Real-time subscription via `onSnapshot`
- Ordered post list with cover image

### 5.13 Groups Module

**Files:** `types/social.ts`, `lib/social.ts`

Community groups for photo walks, workshops, challenges, and interest communities.

**Group Types:**
- Photo Walk
- Workshop
- Challenge
- Community

**Features:**
- Create groups with type, name, description, region, and niche
- Join/leave groups
- Admin and member roles within groups
- Event location and time for photo walks
- Pinned messages
- Real-time member count

---

## 6. Step-by-Step User Procedures

### Creating an Account

1. Open the Kairo app
2. Tap **"Create account"** on the login screen
3. Enter your **Display name**
4. Enter your **Email address**
5. Optionally enter your **Phone number**
6. Enter a **Password** (minimum 6 characters)
7. **Confirm your password**
8. Tap **"Register"**
9. You will be automatically signed in and redirected to the Feed

### Signing In

1. On the login screen, enter your **Email** and **Password**
2. Tap **"Sign In"**
3. Alternatively, tap **"Continue with Google"** for OAuth sign-in
4. If Firebase is not configured, tap **"Continue as guest"** for browse-only access

### Creating a Post

1. Tap the **"+"** button in the top-right of the Feed screen
2. Tap **"Add Photos"** to select from your library (up to 10 images)
3. Write a **Caption** (up to 2,200 characters)
4. Select a **Category** (Landscape, Portrait, Street, etc.)
5. Optionally enter **Camera gear used**
6. Optionally enter the **Location**
7. Optionally add **Tags** (comma-separated)
8. Set **Visibility** (Public, Followers, Friends, Custom, or Private)
9. Tap **"Publish"** — images are converted to base64 and stored in Firestore
10. You'll receive a success alert with options to view the post or return to feed

### Interacting with Posts

**Like a post:** Tap the heart icon on any FeedCard
**Comment on a post:** Tap the comment icon to open the comments sheet
**Save a post:** Tap the bookmark icon to save for later
**Share a post:** Tap the share icon to use the native share sheet
**View full screen:** Tap the post image to open the detail view
**View author profile:** Tap the author's name or avatar
**Report a post:** Tap the three-dot menu and select Report (future feature)

### Messaging Other Users

**Start a Direct Chat:**
1. Go to the **Messages** tab
2. Tap the compose icon (✏️) in the top-right
3. Select **"New Chat"**
4. Search for a user by name
5. Tap a user to start chatting
6. Type your message and tap send

**Create a Group Chat:**
1. On the Messages tab, tap the compose icon
2. Select **"Create Group"**
3. Enter a **Group name**
4. Search and select participants
5. Tap **Create**

**Send an Image:**
1. Open a chat
2. Tap the attachment icon in the input bar
3. Select an image from your library
4. Optionally add a text caption
5. Tap send

**Vote on a Poll:**
1. In a group chat, tap the poll option you want to vote for
2. Your vote is recorded immediately

**React to a Message:**
1. Long-press on any message
2. Select an emoji reaction
3. Tap the same emoji again to remove your reaction

**Delete a Message:**
1. Long-press on your own message
2. Tap **Delete**

**Delete a Conversation:**
1. On the Messages list, tap and hold a conversation
2. Tap **Delete** to soft-delete (removed from your view only)

### Using the AI Assistant

1. Go to the **Kairo AI** tab (or tap **"Kairo AI Assistant"** from the Messages compose menu)
2. Start with a **Quick Prompt** or type your own question
3. Examples:
   - "Recommend a camera for beginners under $1000"
   - "What lens is best for portraits?"
   - "Settings for sunset landscape photography"
   - "Compare Sony A7 IV vs Canon R6 Mark II"
   - "Tips for shooting in low light"
4. Continue the conversation naturally
5. Tap the trash icon to clear the conversation history

### Managing Your Gear Profile

1. Go to the **Profile** tab
2. Tap the **Gear** tab (camera icon)
3. If no gear is listed, tap **"Add Gear"**
4. Search the gear database or add custom gear
5. Set a **Shooting Style** (Street, Landscape, Portrait, etc.)
6. Set your **Experience Level** (Beginner, Intermediate, Advanced, Professional)
7. Mark gear as **Primary** or backup
8. Tap on any gear item to view its full database details

### Creating a Collection

1. Go to your **Profile** tab
2. Select the **Collections** tab
3. Tap **Create Collection**
4. Enter a **Title** and **Description**
5. Set **Visibility** (Public, Private, Unlisted)
6. Add posts from your feed or your own posts
7. Tap **Save**

### Joining a Group

1. Go to the **Explore** → **Groups** section
2. Browse available groups or search by name
3. Tap on a group to view details
4. Tap **Join** to become a member
5. Once joined, you can view the group feed and participate

### Submitting Feedback

1. Go to **Profile** → **Support** section
2. Tap **"Send Feedback"**
3. Select the **Type** (Bug, Feature Request, General, Support)
4. Enter a **Subject** and **Message**
5. Optionally set a **Priority** (Low, Medium, High, Critical)
6. Tap **Submit**
7. Admins/moderators can reply, which triggers a notification

### Reporting Content

1. On a post, comment, or user profile, tap the **three-dot menu**
2. Select **"Report"**
3. Choose a **Reason** (Spam, Harassment, Hate Speech, Nudity, Violence, Misinformation, Copyright, Other)
4. Optionally add a **Description**
5. Tap **Submit**
6. Moderators and admins review reports in the Admin Panel

### Managing Account Settings

1. Go to **Profile** tab
2. Scroll through the settings sections:
   - **Change profile photo** — Tap the camera icon on your avatar
   - **Edit Profile** — Tap **"Edit"** next to your name
   - **Email Verification** — Tap to send verification OTP
   - **Change Password** — Tap to update password
   - **Theme** — Tap to cycle through System → Dark → Light
   - **Language** — Tap to cycle through available languages
   - **Profile Visibility** — Tap to cycle through Public → Private → Hidden
   - **Notification toggles** — Toggle individual notification preferences
   - **Connected Accounts** — Connect or disconnect Google
   - **Sign Out** — Tap at the bottom of the settings

---

## 7. Flowchart

### App Launch Flow

```
App Launch
    │
    ▼
[Auth State Check]
    │
    ├── No User → [Onboarding Check]
    │                  ├── Not completed → [Onboarding Slides (4)]
    │                  │                        │
    │                  │                        ▼
    │                  │                  [Mark Complete]
    │                  │                        │
    │                  └────────◄───────────────┘
    │                              │
    │                              ▼
    │                   [Login Screen]
    │                        │
    │                    ┌────┴────┐
    │                    │         │
    │               [Sign In]  [Register]
    │                    │         │
    │                    └────┬────┘
    │                         │
    ▼                         ▼
[Feed Screen (Main)]
    │
    ├── [Create Post] → Pick Images → Caption → Category → Publish
    ├── [Explore] → View Trending → Search Users/Posts/Gear
    ├── [Messages] → Chat List → Select Chat → Send/Receive
    ├── [Kairo AI] → Ask Question → Get AI Response
    ├── [Alerts] → View Notifications → Tap to Navigate
    └── [Profile] → Settings → Edit Profile → Logout
```

### Post Creation Flow

```
[Feed Screen]
    │
    ▼
[Tap + Button]
    │
    ▼
[New Post Screen]
    │
    ├── Add Photos (0-10 from Library/Camera)
    ├── Write Caption
    ├── Select Category (Landscape, Portrait, etc.)
    ├── Optional: Gear, Location, Tags
    ├── Set Visibility (Public/Friends/Private)
    │
    ▼
[Tap Publish]
    │
    ├── Create Post Document in Firestore
    ├── Upload Images → Convert to Base64
    ├── Check Total Size (< 900KB)
    ├── Update Post with Images
    │
    ▼
[Success Alert]
    ├── View Post
    └── Back to Feed
```

### Messaging Flow

```
[Messages Screen]
    │
    ├── [Compose]
    │       ├── New Chat → Search Users → Select → Send Message
    │       ├── Create Group → Name → Add Participants → Create
    │       └── Kairo AI → Open AI Chat
    │
    └── [Chat List]
            │
            ▼
    [Select Chat]
            │
            ▼
    [Chat Screen]
        ├── Send Text → Save to Firestore → Update Unread Counts
        ├── Send Image → Upload to Storage → Save Message
        ├── Send Poll → Create Poll Message → Accept Votes
        ├── React (Long-press) → Toggle Emoji Reaction
        └── Reply → Quote Original Message
```

---

## 8. ERD (Entity Relationship Diagram)

### Firestore Collections Structure

```
users/{uid}
├── displayName: string
├── username: string
├── firstName: string
├── lastName: string
├── email: string
├── emailVerified: boolean
├── phone: string
├── phoneVerified: boolean
├── bio: string
├── photoURL: string
├── verificationStatus: 'verified' | 'pending' | 'unverified'
├── role: 'user' | 'moderator' | 'admin'
├── theme: 'light' | 'dark' | 'system'
├── language: string
├── timezone: string
├── dateFormat: string
├── currency: string
├── metricUnits: boolean
├── visibility: 'public' | 'private' | 'hidden'
├── allowProfileDiscovery: boolean
├── showActivityStatus: boolean
├── isOnline: boolean
├── lastSeen: timestamp
├── pushToken: string
├── blockedUsers: string[]
├── following: string[]
├── followers: string[]
├── notifications: { pushEnabled, emailDigests, ... }
├── connectedAccounts: [{ provider, connectedAt, email, displayName }]
├── createdAt: number
└── updatedAt: number
    │
    ├── users/{uid}/notifications/{notifId}
    │   ├── type: 'like' | 'comment' | 'follow' | 'mention' | 'message'
    │   ├── fromUid: string
    │   ├── fromName: string
    │   ├── fromPhoto: string
    │   ├── postId: string (optional)
    │   ├── commentText: string (optional)
    │   ├── read: boolean
    │   └── createdAt: timestamp
    │
    ├── users/{uid}/sessions/{sessionId}
    │   ├── device: string
    │   ├── platform: string
    │   ├── location: string
    │   ├── ipAddress: string
    │   ├── lastActive: number
    │   └── isCurrent: boolean
    │
    └── users/{uid}/otp/{purpose}
        ├── hash: string
        ├── expiresAt: timestamp
        ├── purpose: string
        └── createdAt: timestamp

posts/{postId}
├── authorUid: string
├── authorName: string
├── authorPhoto: string
├── images: string[] (base64 or URLs)
├── caption: string
├── tags: string[]
├── category: PostCategory
├── gear: string (optional)
├── locationName: string (optional)
├── visibility: PostVisibility
├── excludedUids: string[]
├── includedUids: string[]
├── likesCount: number
├── likedBy: string[]
├── savesCount: number
├── savedBy: string[]
├── commentsCount: number
├── createdAt: timestamp
└── updatedAt: timestamp
    │
    └── posts/{postId}/comments/{commentId}
        ├── postId: string
        ├── authorUid: string
        ├── authorName: string
        ├── authorPhoto: string
        ├── text: string
        ├── parentId: string (null = top-level)
        ├── likesCount: number
        ├── likedBy: string[]
        ├── createdAt: timestamp
        └── updatedAt: timestamp

chats/{chatId}
├── type: 'direct' | 'group'
├── name: string
├── participants: string[]
├── participantDetails: [{ uid, displayName, photoURL, ... }]
├── lastMessage: { text, senderUid, timestamp }
├── unreadCount: { uid: number, ... }
├── deletedFor: string[]
├── createdAt: number
└── updatedAt: number
    │
    └── chats/{chatId}/messages/{messageId}
        ├── senderUid: string
        ├── text: string
        ├── timestamp: number
        ├── readBy: string[]
        ├── type: 'text' | 'image' | 'poll'
        ├── imageUrl: string (optional)
        ├── poll: { question, options, votes, ... } (optional)
        ├── reactions: { emoji: [uid, ...] } (optional)
        └── replyTo: { messageId, senderUid, text } (optional)

collections/{collectionId}
├── ownerUid: string
├── title: string
├── description: string
├── coverImage: string
├── postIds: string[]
├── postCount: number
├── visibility: 'public' | 'private' | 'unlisted'
├── tags: string[]
├── likesCount: number
├── likedBy: string[]
├── createdAt: timestamp
└── updatedAt: timestamp

groups/{groupId}
├── type: 'photo-walk' | 'workshop' | 'challenge' | 'community'
├── name: string
├── description: string
├── coverPhoto: string
├── members: string[]
├── admins: string[]
├── memberCount: number
├── region: string (optional)
├── niche: string (optional)
├── location: GeoPoint (optional)
├── locationName: string (optional)
├── eventTime: timestamp (optional)
├── pinnedMessage: string (optional)
├── lastMessage: { text, senderUid, timestamp }
├── createdAt: timestamp
└── updatedAt: timestamp

favorites/{uid}
├── userId: string
├── itemIds: string[]
└── updatedAt: timestamp

progress/{uid}
├── userId: string
├── triviaScore: number
├── triviaAttempts: number
├── itemsViewed: string[]
├── lastActive: timestamp
└── updatedAt: timestamp

gearProfiles/{uid}
├── uid: string
├── items: [{ id, contentItemId, customName, category, brand, model, ... }]
├── favoriteCamera: string
├── favoriteLens: string
├── shootingStyle: string
├── experienceLevel: string
└── updatedAt: timestamp

feedback/{feedbackId}
├── userId: string
├── userName: string
├── userEmail: string
├── type: 'bug' | 'feature' | 'general' | 'support'
├── subject: string
├── message: string
├── status: 'open' | 'in-progress' | 'resolved' | 'closed'
├── priority: 'low' | 'medium' | 'high' | 'critical'
├── adminReply: string
├── adminReplyAt: timestamp
├── resolvedBy: string
├── resolvedAt: timestamp
├── createdAt: timestamp
└── updatedAt: timestamp

reports/{reportId}
├── reportedBy: string
├── reportedByName: string
├── targetId: string
├── targetType: 'post' | 'comment' | 'user'
├── reason: ReportReason
├── description: string
├── status: 'pending' | 'reviewed' | 'action-taken' | 'dismissed'
├── reviewedBy: string
├── reviewedAt: timestamp
├── actionTaken: string
└── createdAt: timestamp

content/{contentId}
├── type: 'camera' | 'lens' | 'lighting' | 'accessory'
├── title: string
├── subtitle: string
├── description: string
├── imageUrl: string
├── category: string
├── brand: string (optional)
├── region: string (optional)
├── featured: boolean (optional)
├── specifications: [{ label, value }]
├── facts: [{ id, title, description }]
├── timeline: [{ year, title, description }]
├── tags: string[]
├── trivia: { question, answer } | [{ question, answer }]
├── gallery: string[]
└── relatedIds: string[]
```

---

## 9. Placeholder Sections

The following features are identified in the codebase as planned or in development:

| Feature | Status | Location |
|---------|--------|----------|
| **User Management in Admin** | Placeholder UI | `app/admin/index.tsx` line 156 |
| **Friends List & Mutual Followers** | Visibility option exists | `types/social.ts` (PostVisibility) |
| **Location-based Post Filtering** | Query types defined | `types/social.ts` (FeedQuery.nearLocation) |
| **Geolocation for Posts** | GeoPoint support defined | `types/social.ts` (Post.location) |
| **Active Sessions Management** | Full backend ready, UI placeholder | `lib/firestore.ts`, `context/UserProfileContext.tsx` |
| **Spotting Groups (Planespotting)** | Group type exists | `types/social.ts` (GroupType includes 'spotter' in mapper) |
| **Group Event Scheduling** | Event fields defined | `types/social.ts` (Group.eventTime, location) |
| **Post Edit** | Edit directory exists | `app/post/edit/` |

---

## 10. Frequently Asked Questions

**Q: How do I reset my password?**
A: On the login screen, tap "Forgot password?" Enter your email, check for an 8-digit OTP, then enter it on the reset screen to set a new password.

**Q: Why can't I see the Google Sign-In button working?**
A: Google Sign-In requires a Firebase Web Client ID set as `EXPO_PUBLIC_FIREBASE_WEB_CLIENT_ID` in your `.env` file. Get this from Firebase Console → Project Settings → Your apps → Web app.

**Q: How do favorite items sync between devices?**
A: Favorites are stored in both AsyncStorage (local cache) and Firestore (cloud). When you sign in on a new device, favorites are loaded from Firestore and cached locally.

**Q: How are images stored?**
A: Post images are converted to base64 strings and stored directly in Firestore documents (for Spark plan compatibility). Chat images are uploaded to Firebase Storage and stored as download URLs. For production, post images should be migrated to Firebase Storage or a CDN.

**Q: What is the maximum image size for posts?**
A: The total size of all images in a post must not exceed approximately 900KB (Firestore document limit is 1MB). Images are compressed using expo-image-picker's quality option (0.3 recommended).

**Q: Can I use Kairo without an internet connection?**
A: Basic browsing of cached content and favorites may work offline, but most features require an internet connection (Firebase, messaging, AI, etc.).

**Q: How do I become a moderator or admin?**
A: Admin/moderator roles are set in Firestore by an existing admin. Contact the project administrator to request a role change.

**Q: What happens when I delete a conversation?**
A: Soft-delete removes the conversation from your view only. Other participants can still see it. The conversation is completely removed only when all participants delete it.

---

## 11. Troubleshooting Guide

### Firebase Not Configured
**Error:** "Firebase is not configured" or guest mode banner appears
**Solution:** Add your Firebase config values to the `.env` file (see Section 3) or continue as guest for browse-only access.

### Google Sign-In Fails
**Error:** "Google Sign-In is not configured"
**Solution:**
1. Ensure `EXPO_PUBLIC_FIREBASE_WEB_CLIENT_ID` is set in `.env`
2. Verify the Web Client ID in Firebase Console matches
3. For Expo Go, the redirect URI must be `https://auth.expo.io/@<username>/<projectSlug>`
4. Ensure the Google sign-in method is enabled in Firebase Console

### Email Not Received
**Error:** OTP email not arriving
**Solution:**
1. Check spam folder
2. Ensure `EXPO_PUBLIC_MAILTRAP_API_KEY` is set
3. Verify the email address is correct
4. Request a new OTP (expires after 10 minutes)

### Messages Not Sending
**Error:** Can't send messages in chat
**Solution:**
1. Verify Firebase is configured
2. Ensure you are signed in
3. Check that the other user exists
4. Check the console for Firestore errors

### Posts Not Appearing
**Error:** Post created but not showing in feed
**Solution:**
1. Ensure post visibility is set to "Public"
2. Refresh the feed by pulling down
3. Check the category filter is not excluding the post
4. Verify the post size is under 900KB total for images

### Images Not Loading
**Error:** Images appear blank or fail to load
**Solution:**
1. Check that base64 image data is stored (for base64-stored posts)
2. Ensure Firebase Storage URLs are accessible (for chat images)
3. For very large base64 images, consider reducing quality

### AI Not Responding
**Error:** Kairo AI returns no response or error
**Solution:**
1. Ensure `EXPO_PUBLIC_GROQ_API_KEY` is set in `.env`
2. Check internet connection
3. Verify the Groq API key is valid and has quota
4. Clear the conversation and try again

### Notifications Not Appearing
**Error:** No push notifications received
**Solution:**
1. Check notification permissions in device settings
2. Verify push notifications are enabled in Profile settings
3. Push notifications are not fully supported in Expo Go
4. On Android, check the notification channel settings

### Chat Image Upload Fails
**Error:** Cannot send images in chat
**Solution:**
1. Ensure Firebase Storage is enabled in Firebase Console
2. Verify storage rules allow uploads
3. Check network connection
4. Try a smaller image

---

## 12. Glossary of Terms

| Term | Definition |
|------|------------|
| **Base64** | Encoding method used to store images as text strings in Firestore (Spark plan compatible). |
| **Collection** | A curated album of posts, similar to a playlist for photos. Can be public, private, or unlisted. |
| **E.164** | International phone number format: +[country code][number] (e.g., +639123456789). |
| **Firestore** | Firebase's NoSQL cloud database used for all app data storage. |
| **Gear** | Photography equipment — cameras, lenses, lighting, and accessories stored in the database. |
| **Gear Profile** | A user's personal showcase of photography equipment they own or use. |
| **Groq** | AI inference provider powering the Kairo AI assistant (Llama-3.3-70B model). |
| **IBIS** | In-Body Image Stabilization — camera sensor-shift stabilization. |
| **Mailtrap** | Email testing service used for sending OTP verification emails in development. |
| **Mirrorless** | Camera type without a mirror mechanism — uses electronic viewfinder. |
| **OAuth** | Open standard for token-based authentication (used by Google Sign-In). |
| **OTP** | One-Time Password — 8-digit code for email/SMS verification. |
| **Poll** | A message in group chats with voting options. |
| **Presence** | Online/offline status tracking for real-time user availability. |
| **Spark Plan** | Firebase's free tier (no Cloud Storage functions) — Kairo supports this by using base64 image storage. |
| **Twilio** | Cloud communications platform used for SMS OTP delivery. |
| **Visibility** | Control over who can see a post or collection: Public, Followers, Friends, Custom, or Private. |

---

## 13. Appendix

### A. File Structure Reference

```
Kairo/
├── app/                    # Expo Router screens
│   ├── (auth)/             # Authentication screens
│   ├── (tabs)/             # Main tab screens
│   ├── admin/              # Admin dashboard
│   ├── chat/               # Chat screens
│   ├── collection/         # Collection detail
│   ├── detail/             # Gear detail
│   ├── gear/               # Gear editing
│   ├── onboarding/         # Onboarding slides
│   ├── post/               # Post creation & detail
│   └── profile/            # User profile (other users)
├── assets/                 # App images, fonts, icons
├── components/             # Reusable UI components
├── config/                 # Firebase configuration
├── constants/              # Theme constants (colors, spacing, typography)
├── context/                # React Context providers
├── data/                   # Gear database (static content)
├── docs/                   # Documentation
├── functions/              # Firebase Cloud Functions (optional)
├── lib/                    # Libraries and business logic
├── public/                 # Public assets
├── scripts/                # Utility scripts
├── types/                  # TypeScript type definitions
├── .env                    # Environment variables
├── app.json                # Expo configuration
├── firebase.json           # Firebase configuration
├── firestore.rules         # Firestore security rules
├── storage.rules           # Storage security rules
└── package.json            # Dependencies
```

### B. Key Libraries and SDKs

| Package | Purpose |
|---------|---------|
| `expo-router` | File-based navigation |
| `firebase` | Auth, Firestore, Storage |
| `expo-image-picker` | Camera and photo library access |
| `expo-notifications` | Push and local notifications |
| `expo-haptics` | Haptic feedback |
| `expo-linear-gradient` | Gradient components |
| `@react-native-async-storage/async-storage` | Local persistence |
| `react-native-reanimated` | Animations |
| `react-native-gesture-handler` | Gesture support |
| `react-native-safe-area-context` | Safe area insets |
| `@expo/vector-icons` | Ionicons icon set |
| `react-native-worklets` | Worklet threading |

### C. Security Rules Overview

**Firestore rules** (`firestore.rules`): Define read/write access based on authentication status and document ownership. Users can read public posts and their own data; write access is limited to authenticated users for their own documents.

**Storage rules** (`storage.rules`): Control access to uploaded files (chat images, profile photos) with authentication checks.

*For complete security rules, see `firestore.rules` and `storage.rules` in the project root.*

---

*End of User Manual*

**Document Version:** 1.0  
**Last Updated:** June 2026  
**Application Version:** 2.5.0
