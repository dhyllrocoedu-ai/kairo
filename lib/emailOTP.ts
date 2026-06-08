import { getApps } from 'firebase/app';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  query,
  setDoc,
  Timestamp,
  where,
} from 'firebase/firestore';

const MAILTRAP_API_KEY = process.env.EXPO_PUBLIC_MAILTRAP_API_KEY || '';
const MAILTRAP_FROM_EMAIL = process.env.EXPO_PUBLIC_MAILTRAP_FROM_EMAIL || 'verify@infomakina.com';
const TWILIO_ACCOUNT_SID = process.env.EXPO_PUBLIC_TWILIO_ACCOUNT_SID || '';
const TWILIO_AUTH_TOKEN = process.env.EXPO_PUBLIC_TWILIO_AUTH_TOKEN || '';
const TWILIO_PHONE_NUMBER = process.env.EXPO_PUBLIC_TWILIO_PHONE_NUMBER || '';
const OTP_EXPIRY_MINUTES = 10;
const OTP_LENGTH = 8;

export type OTPPurpose = 'email_verification' | 'forgot_password' | 'change_password' | 'phone_verification';
export type OTPDeliveryMethod = 'email' | 'sms';

/**
 * Normalize phone number to E.164 format for Twilio
 * E.164 format: +[country code][number] (e.g., +1234567890, +639123456789)
 */
export function normalizePhoneNumber(phone: string): string {
  // Remove all non-digit characters except leading +
  let cleaned = phone.replace(/[^\d+]/g, '');
  
  // If starts with +, keep it; otherwise add + if missing
  if (!cleaned.startsWith('+')) {
    cleaned = '+' + cleaned;
  }
  
  return cleaned;
}

/**
 * Validate phone number is in E.164 format
 */
export function isValidE164(phone: string): boolean {
  // E.164: + followed by 7-15 digits
  return /^\+[1-9]\d{6,14}$/.test(phone);
}

/**
 * Generate a random 6-digit OTP code
 */
export function generateOTP(): string {
  const digits = '0123456789';
  let otp = '';
  for (let i = 0; i < OTP_LENGTH; i++) {
    otp += digits[Math.floor(Math.random() * 10)];
  }
  return otp;
}

/**
 * Hash OTP for storage (simple hash for development)
 */
function hashOTP(otp: string): string {
  // Simple hash for development — in production use bcrypt
  let hash = 0;
  for (let i = 0; i < otp.length; i++) {
    const char = otp.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return hash.toString(36);
}

/**
 * Send OTP email via Mailtrap API
 */
export async function sendOTPEmail(
  toEmail: string,
  otp: string,
  purpose: OTPPurpose,
): Promise<boolean> {
  if (!MAILTRAP_API_KEY) {
    console.error('Mailtrap API key not configured');
    return false;
  }

  const subjectMap: Record<OTPPurpose, string> = {
    email_verification: 'Verify Your Email — InfoMakina',
    forgot_password: 'Reset Your Password — InfoMakina',
    change_password: 'Change Password Verification — InfoMakina',
    phone_verification: 'Phone Verification — InfoMakina',
  };

  const bodyMap: Record<OTPPurpose, string> = {
    email_verification: `Your email verification code is: ${otp}\n\nThis code expires in ${OTP_EXPIRY_MINUTES} minutes.\n\nIf you didn't request this, please ignore this email.`,
    forgot_password: `Your password reset code is: ${otp}\n\nThis code expires in ${OTP_EXPIRY_MINUTES} minutes.\n\nIf you didn't request this, please ignore this email.`,
    change_password: `Your password change verification code is: ${otp}\n\nThis code expires in ${OTP_EXPIRY_MINUTES} minutes.\n\nIf you didn't request this, please ignore this email.`,
    phone_verification: `Your phone verification code is: ${otp}\n\nThis code expires in ${OTP_EXPIRY_MINUTES} minutes.\n\nIf you didn't request this, please ignore this email.`,
  };

  const htmlBodyMap: Record<OTPPurpose, string> = {
    email_verification: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #E63946;">Verify Your Email</h2>
        <p>Your verification code is:</p>
        <div style="background: #f4f4f4; padding: 16px; border-radius: 8px; text-align: center; margin: 16px 0;">
          <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #333;">${otp}</span>
        </div>
        <p style="color: #666; font-size: 14px;">This code expires in ${OTP_EXPIRY_MINUTES} minutes.</p>
        <p style="color: #999; font-size: 12px;">If you didn't request this, please ignore this email.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 24px 0;">
        <p style="color: #999; font-size: 12px;">InfoMakina</p>
      </div>
    `,
    forgot_password: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #E63946;">Reset Your Password</h2>
        <p>Your password reset code is:</p>
        <div style="background: #f4f4f4; padding: 16px; border-radius: 8px; text-align: center; margin: 16px 0;">
          <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #333;">${otp}</span>
        </div>
        <p style="color: #666; font-size: 14px;">This code expires in ${OTP_EXPIRY_MINUTES} minutes.</p>
        <p style="color: #999; font-size: 12px;">If you didn't request this, please ignore this email.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 24px 0;">
        <p style="color: #999; font-size: 12px;">InfoMakina</p>
      </div>
    `,
    change_password: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #E63946;">Change Password Verification</h2>
        <p>Your verification code is:</p>
        <div style="background: #f4f4f4; padding: 16px; border-radius: 8px; text-align: center; margin: 16px 0;">
          <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #333;">${otp}</span>
        </div>
        <p style="color: #666; font-size: 14px;">This code expires in ${OTP_EXPIRY_MINUTES} minutes.</p>
        <p style="color: #999; font-size: 12px;">If you didn't request this, please ignore this email.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 24px 0;">
        <p style="color: #999; font-size: 12px;">InfoMakina</p>
      </div>
    `,
    phone_verification: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #E63946;">Phone Verification</h2>
        <p>Your phone verification code is:</p>
        <div style="background: #f4f4f4; padding: 16px; border-radius: 8px; text-align: center; margin: 16px 0;">
          <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #333;">${otp}</span>
        </div>
        <p style="color: #666; font-size: 14px;">This code expires in ${OTP_EXPIRY_MINUTES} minutes.</p>
        <p style="color: #999; font-size: 12px;">If you didn't request this, please ignore this email.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 24px 0;">
        <p style="color: #999; font-size: 12px;">InfoMakina</p>
      </div>
    `,
  };

  try {
    const response = await fetch('https://send.api.mailtrap.io/api/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${MAILTRAP_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: {
          email: MAILTRAP_FROM_EMAIL,
          name: 'InfoMakina',
        },
        to: [{ email: toEmail }],
        subject: subjectMap[purpose],
        text: bodyMap[purpose],
        html: htmlBodyMap[purpose],
        category: purpose,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Mailtrap API error:', response.status, errorText);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Failed to send email via Mailtrap:', error);
    return false;
  }
}

/**
 * Store OTP in Firestore for verification
 */
export async function storeOTP(
  uid: string,
  otp: string,
  purpose: OTPPurpose,
): Promise<void> {
  const apps = getApps();
  if (apps.length === 0) return;

  const db = getFirestore();
  const otpRef = doc(db, `users/${uid}/otp/${purpose}`);

  const expiresAt = Timestamp.fromDate(
    new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000),
  );

  await setDoc(otpRef, {
    hash: hashOTP(otp),
    expiresAt,
    purpose,
    createdAt: Timestamp.now(),
  });
}

/**
 * Verify OTP against stored value in Firestore
 */
export async function verifyOTP(
  uid: string,
  otp: string,
  purpose: OTPPurpose,
): Promise<{ valid: boolean; error?: string }> {
  const apps = getApps();
  if (apps.length === 0) {
    return { valid: false, error: 'Firebase not initialized' };
  }

  const db = getFirestore();
  const otpRef = doc(db, `users/${uid}/otp/${purpose}`);
  const snap = await getDoc(otpRef);

  if (!snap.exists()) {
    return { valid: false, error: 'No OTP found. Please request a new code.' };
  }

  const data = snap.data();
  const now = Timestamp.now();

  // Check expiry
  if (data.expiresAt && data.expiresAt.toMillis() < now.toMillis()) {
    return { valid: false, error: 'Code has expired. Please request a new one.' };
  }

  // Check hash
  if (data.hash !== hashOTP(otp)) {
    return { valid: false, error: 'Invalid code. Please try again.' };
  }

  return { valid: true };
}

/**
 * Send email verification OTP via Mailtrap
 */
export async function sendEmailVerificationOTP(
  uid: string,
  email: string,
): Promise<{ success: boolean; error?: string }> {
  const apps = getApps();
  if (apps.length === 0) {
    return { success: false, error: 'Firebase not initialized' };
  }

  const trimmedEmail = email.toLowerCase().trim();

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmedEmail)) {
    return { success: false, error: 'Please enter a valid email address.' };
  }

  const otp = generateOTP();

  // Store OTP
  try {
    await storeOTP(uid, otp, 'email_verification');
  } catch (error) {
    console.error('Failed to store email verification OTP:', error);
    return { success: false, error: 'Failed to generate code. Please try again.' };
  }

  // Send email via Mailtrap
  const emailSent = await sendOTPEmail(trimmedEmail, otp, 'email_verification');

  if (!emailSent) {
    return { success: false, error: 'Failed to send email. Please try again.' };
  }

  console.log(`[Email Verification] Code sent to ${trimmedEmail}: ${otp}`);
  return { success: true };
}

/**
 * Verify email verification OTP and mark email as verified in Firestore
 */
export async function verifyEmailOTP(
  uid: string,
  email: string,
  otp: string,
): Promise<{ valid: boolean; error?: string }> {
  const apps = getApps();
  if (apps.length === 0) {
    return { valid: false, error: 'Firebase not initialized' };
  }

  // Verify OTP
  const result = await verifyOTP(uid, otp, 'email_verification');

  if (!result.valid) {
    return { valid: false, error: result.error };
  }

  // Mark email as verified in Firestore
  const db = getFirestore();
  const userRef = doc(db, 'users', uid);
  
  try {
    await setDoc(userRef, {
      email: email.toLowerCase().trim(),
      emailVerified: true,
      verificationStatus: 'verified',
      updatedAt: Date.now(),
    }, { merge: true });
  } catch (error) {
    console.error('Failed to update email verification status:', error);
    return { valid: false, error: 'Failed to save verification status.' };
  }

  return { valid: true };
}

/**
 * Send OTP and store it — complete flow
 */
export async function sendAndStoreOTP(
  uid: string,
  email: string,
  purpose: OTPPurpose,
): Promise<{ success: boolean; error?: string }> {
  const otp = generateOTP();

  // Store OTP first
  try {
    await storeOTP(uid, otp, purpose);
  } catch (error) {
    console.error('Failed to store OTP:', error);
    return { success: false, error: 'Failed to generate code. Please try again.' };
  }

  // Send email
  const emailSent = await sendOTPEmail(email, otp, purpose);

  if (!emailSent) {
    return { success: false, error: 'Failed to send email. Please try again.' };
  }

  return { success: true };
}

/**
 * Send forgot password OTP — looks up user by email
 * Returns uid on success (needed for subsequent password reset)
 */
export async function sendForgotPasswordOTP(
  email: string,
): Promise<{ success: boolean; uid?: string; error?: string }> {
  const apps = getApps();
  if (apps.length === 0) {
    return { success: false, error: 'Firebase not initialized' };
  }

  const db = getFirestore();

  // Look up user by email in Firestore
  const usersRef = collection(db, 'users');
  const q = query(usersRef, where('email', '==', email.toLowerCase().trim()));
  const snap = await getDocs(q);

  if (snap.empty) {
    // For security, don't reveal if email exists — pretend success
    // But don't actually send anything
    console.log('No user found with email:', email);
    return { success: true }; // Security: don't reveal if email exists
  }

  const userDoc = snap.docs[0];
  const uid = userDoc.id;
  const userData = userDoc.data();

  const otp = generateOTP();

  // Store OTP
  try {
    await storeOTP(uid, otp, 'forgot_password');
  } catch (error) {
    console.error('Failed to store OTP:', error);
    return { success: false, error: 'Failed to generate code. Please try again.' };
  }

  // Send email
  const emailSent = await sendOTPEmail(email, otp, 'forgot_password');

  if (!emailSent) {
    return { success: false, error: 'Failed to send email. Please try again.' };
  }

  return { success: true, uid };
}

/**
 * Verify forgot password OTP and return uid if valid
 */
export async function verifyForgotPasswordOTP(
  email: string,
  otp: string,
): Promise<{ valid: boolean; uid?: string; error?: string }> {
  const apps = getApps();
  if (apps.length === 0) {
    return { valid: false, error: 'Firebase not initialized' };
  }

  const db = getFirestore();

  // Look up user by email
  const usersRef = collection(db, 'users');
  const q = query(usersRef, where('email', '==', email.toLowerCase().trim()));
  const snap = await getDocs(q);

  if (snap.empty) {
    return { valid: false, error: 'No account found with this email.' };
  }

  const userDoc = snap.docs[0];
  const uid = userDoc.id;

  // Verify OTP
  const result = await verifyOTP(uid, otp, 'forgot_password');

  if (!result.valid) {
    return { valid: false, error: result.error };
  }

  return { valid: true, uid };
}

/**
 * Send OTP via SMS using Twilio API
 */
export async function sendOTPSMS(
  phoneNumber: string,
  otp: string,
  purpose: OTPPurpose,
): Promise<boolean> {
  const messageMap: Record<OTPPurpose, string> = {
    email_verification: `Your InfoMakina verification code is: ${otp}. Expires in ${OTP_EXPIRY_MINUTES} minutes.`,
    forgot_password: `Your InfoMakina password reset code is: ${otp}. Expires in ${OTP_EXPIRY_MINUTES} minutes.`,
    change_password: `Your InfoMakina password change code is: ${otp}. Expires in ${OTP_EXPIRY_MINUTES} minutes.`,
    phone_verification: `Your InfoMakina phone verification code is: ${otp}. Expires in ${OTP_EXPIRY_MINUTES} minutes.`,
  };

  // Check if Twilio is configured
  if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_PHONE_NUMBER) {
    console.warn('[SMS] Twilio not configured. Logging code instead.');
    console.log(`[SMS DEV] To: ${phoneNumber}`);
    console.log(`[SMS DEV] Code: ${otp}`);
    console.log(`[SMS DEV] Message: ${messageMap[purpose]}`);
    return true; // Dev mode: pretend success
  }

  try {
    // Twilio Messages API endpoint
    const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`;

    // Create Basic Auth header (Base64 encode SID:Token)
    const authHeader = `Basic ${btoa(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`)}`;

    // URL-encode the form body
    const body = new URLSearchParams({
      From: TWILIO_PHONE_NUMBER,
      To: phoneNumber,
      Body: messageMap[purpose],
    });

    const response = await fetch(twilioUrl, {
      method: 'POST',
      headers: {
        Authorization: authHeader,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      console.error('Twilio API error:', response.status, errorData);
      return false;
    }

    const data = await response.json();
    console.log(`[SMS] Sent successfully to ${phoneNumber}. SID: ${data.sid}`);
    return true;
  } catch (error) {
    console.error('Failed to send SMS via Twilio:', error);
    return false;
  }
}

/**
 * Send forgot password OTP via SMS — looks up user by phone
 * Returns uid on success (needed for subsequent password reset)
 */
export async function sendForgotPasswordOTPSMS(
  phoneNumber: string,
): Promise<{ success: boolean; uid?: string; error?: string }> {
  const apps = getApps();
  if (apps.length === 0) {
    return { success: false, error: 'Firebase not initialized' };
  }

  const db = getFirestore();

  // Normalize phone number to E.164 format
  const normalizedPhone = normalizePhoneNumber(phoneNumber);

  // Validate E.164 format
  if (!isValidE164(normalizedPhone)) {
    return { success: false, error: 'Please enter a valid phone number with country code (e.g., +639123456789).' };
  }

  // Look up user by phone in Firestore
  const usersRef = collection(db, 'users');
  const q = query(usersRef, where('phone', '==', normalizedPhone));
  const snap = await getDocs(q);

  if (snap.empty) {
    // For security, don't reveal if phone exists — pretend success
    console.log('No user found with phone:', phoneNumber);
    return { success: true }; // Security: don't reveal if phone exists
  }

  const userDoc = snap.docs[0];
  const uid = userDoc.id;

  const otp = generateOTP();

  // Store OTP
  try {
    await storeOTP(uid, otp, 'forgot_password');
  } catch (error) {
    console.error('Failed to store OTP:', error);
    return { success: false, error: 'Failed to generate code. Please try again.' };
  }

  // Send SMS
  const smsSent = await sendOTPSMS(normalizedPhone, otp, 'forgot_password');

  if (!smsSent) {
    return { success: false, error: 'Failed to send SMS. Please try again.' };
  }

  return { success: true, uid };
}

/**
 * Verify forgot password OTP by phone and return uid if valid
 */
export async function verifyForgotPasswordOTPByPhone(
  phoneNumber: string,
  otp: string,
): Promise<{ valid: boolean; uid?: string; error?: string }> {
  const apps = getApps();
  if (apps.length === 0) {
    return { valid: false, error: 'Firebase not initialized' };
  }

  const db = getFirestore();

  // Normalize phone number to E.164 format
  const normalizedPhone = normalizePhoneNumber(phoneNumber);

  // Validate E.164 format
  if (!isValidE164(normalizedPhone)) {
    return { valid: false, error: 'Please enter a valid phone number with country code.' };
  }

  // Look up user by phone
  const usersRef = collection(db, 'users');
  const q = query(usersRef, where('phone', '==', normalizedPhone));
  const snap = await getDocs(q);

  if (snap.empty) {
    return { valid: false, error: 'No account found with this phone number.' };
  }

  const userDoc = snap.docs[0];
  const uid = userDoc.id;

  // Verify OTP
  const result = await verifyOTP(uid, otp, 'forgot_password');

  if (!result.valid) {
    return { valid: false, error: result.error };
  }

  return { valid: true, uid };
}

/**
 * Send phone verification OTP via SMS
 */
export async function sendPhoneVerificationOTP(
  uid: string,
  phoneNumber: string,
): Promise<{ success: boolean; error?: string }> {
  const apps = getApps();
  if (apps.length === 0) {
    return { success: false, error: 'Firebase not initialized' };
  }

  // Normalize phone number to E.164 format
  const normalizedPhone = normalizePhoneNumber(phoneNumber);

  // Validate E.164 format
  if (!isValidE164(normalizedPhone)) {
    return { success: false, error: 'Please enter a valid phone number with country code (e.g., +639123456789).' };
  }

  const otp = generateOTP();

  // Store OTP
  try {
    await storeOTP(uid, otp, 'phone_verification');
  } catch (error) {
    console.error('Failed to store phone verification OTP:', error);
    return { success: false, error: 'Failed to generate code. Please try again.' };
  }

  // Send SMS
  const smsSent = await sendOTPSMS(normalizedPhone, otp, 'phone_verification');

  if (!smsSent) {
    return { success: false, error: 'Failed to send SMS. Please check your number and try again.' };
  }

  console.log(`[Phone Verification] Code sent to ${normalizedPhone}: ${otp}`);
  return { success: true };
}

/**
 * Verify phone verification OTP and mark phone as verified in Firestore
 */
export async function verifyPhoneOTP(
  uid: string,
  phoneNumber: string,
  otp: string,
): Promise<{ valid: boolean; error?: string }> {
  const apps = getApps();
  if (apps.length === 0) {
    return { valid: false, error: 'Firebase not initialized' };
  }

  // Verify OTP
  const result = await verifyOTP(uid, otp, 'phone_verification');

  if (!result.valid) {
    return { valid: false, error: result.error };
  }

  // Mark phone as verified in Firestore
  const db = getFirestore();
  const normalizedPhone = normalizePhoneNumber(phoneNumber);
  const userRef = doc(db, 'users', uid);
  
  try {
    await setDoc(userRef, {
      phone: normalizedPhone,
      phoneVerified: true,
      updatedAt: Date.now(),
    }, { merge: true });
  } catch (error) {
    console.error('Failed to update phone verification status:', error);
    return { valid: false, error: 'Failed to save verification status.' };
  }

  return { valid: true };
}
