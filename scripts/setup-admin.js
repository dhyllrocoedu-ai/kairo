/**
 * Admin Account Setup Script
 * 
 * This script creates an admin user account and sets the admin role in Firestore.
 * Run this ONCE to set up your admin account.
 * 
 * Usage:
 *   1. Make sure you have Firebase CLI installed and are logged in: npx firebase login
 *   2. Set your project: npx firebase use your-project-id
 *   3. Run: node scripts/setup-admin.js
 */

const { initializeApp, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore } = require('firebase-admin/firestore');

// Admin credentials
const ADMIN_EMAIL = 'dreedevloper@gmail.com';
const ADMIN_PASSWORD = 'admin@dredev';
const ADMIN_DISPLAY_NAME = 'Dre Developer';
const ADMIN_USERNAME = 'dreedevloper';

async function setupAdmin() {
  try {
    // Initialize Firebase Admin SDK
    // This requires GOOGLE_APPLICATION_CREDENTIALS env var or service account key
    const app = initializeApp({
      credential: cert(require('../service-account-key.json')),
    });

    const auth = getAuth(app);
    const db = getFirestore(app);

    console.log('🔧 Setting up admin account...');

    // Step 1: Create or get the user
    let userRecord;
    try {
      userRecord = await auth.getUserByEmail(ADMIN_EMAIL);
      console.log('✅ User already exists:', userRecord.uid);
    } catch (error) {
      if (error.code === 'auth/user-not-found') {
        userRecord = await auth.createUser({
          email: ADMIN_EMAIL,
          password: ADMIN_PASSWORD,
          displayName: ADMIN_DISPLAY_NAME,
          emailVerified: true,
        });
        console.log('✅ User created:', userRecord.uid);
      } else {
        throw error;
      }
    }

    // Step 2: Set custom claims (admin role in Auth)
    await auth.setCustomUserClaims(userRecord.uid, { role: 'admin' });
    console.log('✅ Custom claims set: role=admin');

    // Step 3: Update Firestore user document with admin role
    const userRef = db.collection('users').doc(userRecord.uid);
    const userDoc = await userRef.get();

    if (userDoc.exists) {
      await userRef.update({
        role: 'admin',
        updatedAt: new Date().toISOString(),
      });
      console.log('✅ Firestore user document updated with admin role');
    } else {
      await userRef.set({
        displayName: ADMIN_DISPLAY_NAME,
        username: ADMIN_USERNAME,
        firstName: 'Dre',
        lastName: 'Developer',
        email: ADMIN_EMAIL,
        emailVerified: true,
        role: 'admin',
        verificationStatus: 'verified',
        theme: 'dark',
        language: 'en',
        timezone: 'Asia/Manila',
        dateFormat: 'DD/MM/YYYY',
        currency: 'PHP',
        metricUnits: true,
        visibility: 'public',
        allowProfileDiscovery: true,
        showActivityStatus: true,
        notifications: {
          pushEnabled: true,
          emailDigests: false,
          smsAlerts: false,
          marketingUpdates: false,
          transactionalAlerts: true,
          securityAlerts: true,
          contentUpdates: true,
          communityNotifications: false,
        },
        connectedAccounts: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      console.log('✅ Firestore user document created with admin role');
    }

    console.log('\n🎉 Admin account setup complete!');
    console.log('📧 Email:', ADMIN_EMAIL);
    console.log('🔑 Password:', ADMIN_PASSWORD);
    console.log('👤 UID:', userRecord.uid);
    console.log('\nYou can now log in to the app and access the Admin Panel.');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error setting up admin account:', error.message);
    console.error('\nTroubleshooting:');
    console.error('1. Make sure you have a service-account-key.json file in the project root');
    console.error('2. Download it from Firebase Console > Project Settings > Service Accounts');
    console.error('3. Or use the manual method: Firebase Console > Firestore > users collection > add role field');
    process.exit(1);
  }
}

setupAdmin();