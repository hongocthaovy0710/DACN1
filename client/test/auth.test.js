import { beforeEach, mock, test } from "node:test";
import assert from "node:assert/strict";

const calls = [];
const storage = new Map();
globalThis.localStorage = {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: (key) => storage.delete(key),
};
let user;
let verificationFailure;
let loginFailure;
let tokenRefreshes;
const auth = { currentUser: null };
const record = (name, args) => calls.push([name, ...args]);
class GoogleAuthProvider {
  setCustomParameters(params) {
    this.params = params;
  }
}
mock.module(
  new URL("../src/services/firebaseConfig.js", import.meta.url).href,
  { exports: { auth } },
);
mock.module(import.meta.resolve("firebase/auth"), {
  exports: {
    GoogleAuthProvider,
    createUserWithEmailAndPassword: async (...args) => {
      record("register", args);
      auth.currentUser = user;
      return { user };
    },
    signInWithEmailAndPassword: async (...args) => {
      record("login", args);
      if (loginFailure) throw loginFailure;
      auth.currentUser = user;
      return { user };
    },
    signInWithPopup: async (...args) => {
      record("google", args);
      auth.currentUser = user;
      return { user };
    },
    updateProfile: async (target, values) => {
      Object.assign(target, values);
      record("profile", [values]);
    },
    sendEmailVerification: async (target) => {
      record("verify", [target.email]);
      if (verificationFailure) throw verificationFailure;
    },
    sendPasswordResetEmail: async (...args) => {
      record("reset", args);
    },
    reload: async (target) => {
      record("reload", [target.email]);
    },
  },
});
const service = await import("../src/services/authApi.js");
beforeEach(() => {
  calls.length = 0;
  storage.clear();
  auth.currentUser = null;
  verificationFailure = undefined;
  loginFailure = undefined;
  tokenRefreshes = [];
  user = {
    uid: "test-user",
    email: "traveler@example.test",
    emailVerified: false,
    displayName: null,
    photoURL: null,
    getIdToken: async (force) => {
      tokenRefreshes.push(force);
      return "test-id-token";
    },
  };
});

test("email registration creates an account, sets display name and sends verification without publishing a login", async () => {
  storage.set("user", "stale profile");
  const result = await service.registerWithEmail(
    "  Traveler  ",
    " traveler@example.test ",
    "long-password",
  );
  assert.equal(result.user, user);
  assert.equal(result.verificationError, undefined);
  assert.deepEqual(calls[0], [
    "register",
    auth,
    "traveler@example.test",
    "long-password",
  ]);
  assert.equal(user.displayName, "Traveler");
  assert.ok(calls.some(([name]) => name === "verify"));
  assert.equal(localStorage.getItem("user"), null);
});

test("verification delivery failure keeps the new account available for retry", async () => {
  verificationFailure = { code: "auth/network-request-failed" };
  const result = await service.registerWithEmail(
    "Traveler",
    user.email,
    "long-password",
  );
  assert.equal(result.user, auth.currentUser);
  assert.equal(result.verificationError.code, "auth/network-request-failed");
  verificationFailure = undefined;
  await service.resendVerificationEmail();
  assert.equal(calls.filter(([name]) => name === "verify").length, 2);
});

test("unverified accounts cannot publish an authenticated profile", async () => {
  await service.signInWithEmail(" traveler@example.test ", "long-password");
  await assert.rejects(service.saveAuthenticatedUser(user), {
    code: "auth/email-not-verified",
  });
  assert.equal(localStorage.getItem("user"), null);
  assert.deepEqual(tokenRefreshes, []);
});

test("verified email login refreshes the Firebase token and stores no password or token", async () => {
  user.emailVerified = true;
  const result = await service.signInWithEmail(
    " traveler@example.test ",
    " password-with-spaces ",
  );
  const profile = await service.saveAuthenticatedUser(result);
  assert.deepEqual(calls[0], [
    "login",
    auth,
    "traveler@example.test",
    " password-with-spaces ",
  ]);
  assert.deepEqual(tokenRefreshes, [true]);
  assert.deepEqual(JSON.parse(localStorage.getItem("user")), profile);
  assert.deepEqual(Object.keys(profile).sort(), ["email", "name", "picture"]);
  assert.equal(profile.picture, "");
  assert.equal(profile.name, "traveler");
});

test("verification recheck reloads user before publishing a refreshed verified token", async () => {
  auth.currentUser = user;
  assert.equal(await service.refreshVerifiedUser(), user);
  assert.deepEqual(calls[0], ["reload", user.email]);
  user.emailVerified = true;
  await service.saveAuthenticatedUser(await service.refreshVerifiedUser());
  assert.deepEqual(tokenRefreshes, [true]);
});

test("verification actions require a live Firebase session", async () => {
  await assert.rejects(service.refreshVerifiedUser(), {
    code: "auth/user-token-expired",
  });
  await assert.rejects(service.resendVerificationEmail(), {
    code: "auth/user-token-expired",
  });
});

test("password reset trims the email and delegates email delivery to Firebase", async () => {
  await service.resetPassword(" traveler@example.test ");
  assert.deepEqual(calls[0], ["reset", auth, "traveler@example.test"]);
});

test("Google login uses the Firebase popup provider without a separate OAuth client ID", async () => {
  assert.equal(await service.signInWithGoogle(), user);
  assert.equal(calls[0][0], "google");
  assert.equal(calls[0][1], auth);
  assert.deepEqual(calls[0][2].params, { prompt: "select_account" });
});

test("wrong credentials are propagated, never stored as a logged-in profile", async () => {
  loginFailure = { code: "auth/invalid-credential" };
  await assert.rejects(service.signInWithEmail(user.email, "wrong"), {
    code: "auth/invalid-credential",
  });
  assert.equal(localStorage.getItem("user"), null);
  assert.match(service.getAuthErrorMessage(loginFailure), /không đúng/);
  assert.match(
    service.getAuthErrorMessage({ code: "auth/operation-not-allowed" }),
    /chưa được bật/,
  );
  assert.match(
    service.getAuthErrorMessage({ code: "auth/unauthorized-domain" }),
    /chưa được cho phép/,
  );
});
