import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import { app } from "./firebaseConfig";

export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

const saveUser = (firebaseUser) => {
  const user = {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    name: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "Traveler",
    picture: firebaseUser.photoURL || "",
  };

  localStorage.setItem("user", JSON.stringify(user));
  return user;
};

export const registerWithEmail = async ({ name, email, password }) => {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(credential.user, { displayName: name });
  return saveUser(credential.user);
};

export const loginWithEmail = async ({ email, password }) => {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return saveUser(credential.user);
};

export const loginWithGoogle = async () => {
  const credential = await signInWithPopup(auth, googleProvider);
  return saveUser(credential.user);
};

export const sendPasswordReset = (email) =>
  sendPasswordResetEmail(auth, email);

export const logoutUser = () => signOut(auth);

export const getAuthErrorMessage = (error) => {
  const messages = {
    "auth/account-exists-with-different-credential":
      "This email is already registered with another sign-in method.",
    "auth/email-already-in-use": "This email is already registered. Try logging in.",
    "auth/invalid-credential": "Email or password is incorrect.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/missing-password": "Enter your password.",
    "auth/operation-not-allowed":
      "This sign-in method is not enabled in Firebase Authentication settings.",
    "auth/popup-blocked": "Allow pop-ups for this site, then try Google login again.",
    "auth/popup-closed-by-user": "Google login was cancelled.",
    "auth/unauthorized-domain":
      "Add localhost to Firebase Authentication's Authorized domains.",
    "auth/user-disabled": "This account has been disabled.",
    "auth/user-not-found": "No account exists for this email. Register first.",
    "auth/weak-password": "Use a password with at least 6 characters.",
    "auth/wrong-password": "Email or password is incorrect.",
  };

  return messages[error?.code] || error?.message || "Authentication failed. Try again.";
};
