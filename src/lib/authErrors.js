const FIREBASE_ERRORS = {
  "auth/invalid-credential": "Email or password is incorrect.",
  "auth/wrong-password": "Email or password is incorrect.",
  "auth/user-not-found": "No account found with this email.",
  "auth/email-already-in-use": "An account with this email already exists. Try signing in.",
  "auth/weak-password": "Password must be at least 6 characters.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
  "auth/user-cancelled": "Google sign-in was cancelled.",
  "auth/web-storage-unsupported": "Your browser is blocking cookies. Allow them for this site, then try again.",
  "auth/user-disabled": "This account has been disabled. Please contact us.",
  "auth/popup-closed-by-user":
    "The Google window closed before sign-in finished. Please try again.",
  "auth/popup-blocked":
    "Your browser blocked the Google window. Click “Continue with Google” again, or allow pop-ups for this site.",
  "auth/unauthorized-domain": "Google sign-in isn't enabled for this website address yet.",
  "auth/account-exists-with-different-credential":
    "This email already has an account. Sign in with email and password instead.",
  "auth/network-request-failed": "Network error. Check your internet connection.",
  "auth/operation-not-allowed": "This sign-in method is disabled in Firebase.",
};

export const authErrorMessage = (error) =>
  FIREBASE_ERRORS[error?.code] || error?.message || "Authentication failed.";
