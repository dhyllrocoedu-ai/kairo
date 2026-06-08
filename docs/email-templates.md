# Email Templates Configuration

## Overview

InfoMakina uses Firebase Authentication's built-in email system for:
- **Email Verification** (`sendEmailVerification()`)
- **Password Reset** (`sendPasswordResetEmail()`)

## How to Customize Email Templates

### Option 1: Firebase Console (Recommended - Easy)

Firebase provides built-in email template customization in the Firebase Console.

#### Steps:

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **infomakina-166b0**
3. Navigate to **Authentication** → **Templates** (in the left sidebar)
4. You'll see templates for:
   - Email verification
   - Password reset
   - Email address change

#### Customization Options:

| Setting | What to Enter |
|---------|---------------|
| **Logo URL** | `https://infomakina-166b0.web.app/app_logo.png` |
| **Project name** | `InfoMakina` |
| **From name** | `InfoMakina` |
| **Reply-to email** | Your support email |
| **Subject (Verification)** | `Verify your InfoMakina account` |
| **Subject (Password Reset)** | `Reset your InfoMakina password` |
| **Body text** | See templates below |
| **Action URL** | `https://infomakina-166b0.web.app/email-action.html` |
| **Button color** | `#111827` |
| **Button text (Verification)** | `Verify Account` |
| **Button text (Password Reset)** | `Reset Password` |

#### Email Verification Body Template:

```
Hi {{displayName}},

Please verify your email address to activate your account and start using all features.

This verification link expires in 1 hour.

If you didn't create an account, you can safely ignore this email.

© {{year}} InfoMakina
```

#### Password Reset Body Template:

```
Hello {{displayName}},

We received a request to reset your password.

Use the button below to reset your password. This link expires in 1 hour.

Never share this link with anyone.

If you didn't request a password reset, you can safely ignore this email.

© {{year}} InfoMakina
```

### Option 2: Custom Email Service (Full Control)

If you need full HTML control over email templates, you'll need to use an external email service like:
- **Mailtrap** (for testing)
- **SendGrid**
- **Resend**
- **AWS SES**

This requires:
1. A working API key from the email service
2. Custom backend/cloud function to send emails
3. Generating action codes manually using Firebase Admin SDK

---

## Files Created

| File | Purpose |
|------|---------|
| `public/app_logo.png` | App logo for emails (hosted on Firebase Hosting) |
| `public/email-action.html` | Custom action handler for verification & password reset |
| `docs/email-templates.md` | This documentation |
| `docs/email-verification-template.html` | Reference HTML template for verification emails |
| `docs/email-password-reset-template.html` | Reference HTML template for password reset emails |

---

## Deploy to Firebase Hosting

After configuring templates, deploy the hosting to make the logo and action handler available:

```bash
npx firebase-tools deploy --only hosting
```

Your files will be available at:
- Logo: `https://infomakina-166b0.web.app/app_logo.png`
- Action Handler: `https://infomakina-166b0.web.app/email-action.html`

---

## Testing

### Email Verification:
1. Create a new account in the app
2. Go to Profile → Verify Email
3. Tap "Send Verification Email"
4. Check your email inbox
5. Click the verification link
6. You should see the custom action handler page

### Password Reset:
1. Go to Login → Forgot Password
2. Enter your email
3. Check your email inbox
4. Click the reset link
5. Enter a new password on the custom action handler page