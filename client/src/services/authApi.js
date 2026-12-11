import {
  createUserWithEmailAndPassword, GoogleAuthProvider, reload,
  sendEmailVerification, sendPasswordResetEmail, signInWithEmailAndPassword,
  signInWithPopup, updateProfile,
} from "firebase/auth";
import { auth } from "./firebaseConfig.js";

export const getUserProfile = (user) => ({
  email: user.email,
  name: user.displayName || user.email?.split("@")[0] || "Traveler",
  picture: user.photoURL || "",
});

const authError = (code) => Object.assign(new Error(code), { code });

export const saveAuthenticatedUser = async (user) => {
  if (!user?.emailVerified) {
    localStorage.removeItem("user");
    throw authError("auth/email-not-verified");
  }
  await user.getIdToken(true);
  const profile = getUserProfile(user);
  localStorage.setItem("user", JSON.stringify(profile));
  return profile;
};

export const signInWithGoogle = async () => {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const { user } = await signInWithPopup(auth, provider);
  return user;
};

export const signInWithEmail = async (email, password) => {
  const { user } = await signInWithEmailAndPassword(auth, email.trim(), password);
  return user;
};

export const registerWithEmail = async (name, email, password) => {
  const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password);
  localStorage.removeItem("user");
  await updateProfile(user, { displayName: name.trim() });
  // Keep the account signed in so verification can be retried if delivery fails.
  let verificationError;
  try { await sendEmailVerification(user); }
  catch (error) { verificationError = error; }
  return { user, verificationError };
};

export const resendVerificationEmail = async () => {
  if (!auth.currentUser) throw authError("auth/user-token-expired");
  await sendEmailVerification(auth.currentUser);
};

export const refreshVerifiedUser = async () => {
  if (!auth.currentUser) throw authError("auth/user-token-expired");
  await reload(auth.currentUser);
  return auth.currentUser;
};

export const resetPassword = (email) => sendPasswordResetEmail(auth, email.trim());

export const getAuthErrorMessage = (error) => ({
  "auth/invalid-email": "Địa chỉ email không hợp lệ.",
  "auth/invalid-credential": "Email hoặc mật khẩu không đúng.",
  "auth/wrong-password": "Email hoặc mật khẩu không đúng.",
  "auth/user-not-found": "Email hoặc mật khẩu không đúng.",
  "auth/email-already-in-use": "Email này đã có tài khoản. Hãy đăng nhập hoặc chọn Quên mật khẩu.",
  "auth/weak-password": "Mật khẩu quá yếu. Hãy dùng ít nhất 8 ký tự.",
  "auth/password-does-not-meet-requirements": "Mật khẩu chưa đáp ứng yêu cầu. Hãy thêm chữ hoa, chữ thường, số và ký tự đặc biệt.",
  "auth/email-not-verified": "Email chưa được xác minh. Hãy mở liên kết trong email rồi thử lại.",
  "auth/operation-not-allowed": "Phương thức đăng nhập này chưa được bật. Vui lòng liên hệ quản trị viên.",
  "auth/configuration-not-found": "Dịch vụ đăng nhập chưa được cấu hình. Vui lòng liên hệ quản trị viên.",
  "auth/unauthorized-domain": "Địa chỉ website này chưa được cho phép đăng nhập. Vui lòng liên hệ quản trị viên.",
  "auth/popup-blocked": "Trình duyệt đã chặn cửa sổ Google. Hãy cho phép cửa sổ bật lên rồi thử lại.",
  "auth/popup-closed-by-user": "Cửa sổ Google đã đóng. Bạn có thể thử lại hoặc đăng nhập bằng email.",
  "auth/cancelled-popup-request": "Yêu cầu Google trước đó đã hủy. Hãy thử lại.",
  "auth/account-exists-with-different-credential": "Email đã dùng phương thức đăng nhập khác. Hãy dùng phương thức đã đăng ký.",
  "auth/too-many-requests": "Bạn thao tác quá nhiều lần. Hãy chờ một lúc rồi thử lại.",
  "auth/network-request-failed": "Không kết nối được dịch vụ đăng nhập. Hãy kiểm tra mạng rồi thử lại.",
  "auth/user-disabled": "Tài khoản đã bị vô hiệu hóa. Vui lòng liên hệ quản trị viên.",
  "auth/user-token-expired": "Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.",
  "auth/invalid-api-key": "Cấu hình dịch vụ đăng nhập không hợp lệ. Vui lòng liên hệ quản trị viên.",
}[error?.code] || "Không thể hoàn tất thao tác. Vui lòng thử lại.");
