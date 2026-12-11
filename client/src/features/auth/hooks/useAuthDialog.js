import { useState } from "react";
import {
  getAuthErrorMessage,
  registerWithEmail,
  resetPassword,
  saveAuthenticatedUser,
  signInWithEmail,
} from "@/services/authApi";
import { toast } from "sonner";

export default function useAuthDialog(onClose, onLoginSuccess) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const titles = {
    login: "Đăng nhập",
    register: "Tạo tài khoản",
    reset: "Đặt lại mật khẩu",
    verify: "Xác minh email",
  };
  const changeMode = (next) => {
    setMode(next);
    setError("");
    setNotice("");
    setForm((current) => ({ ...current, password: "", confirmPassword: "" }));
  };
  const changeField = (field, value) =>
    setForm((current) => ({ ...current, [field]: value }));
  const close = () => {
    if (busy) return;
    setForm((current) => ({ ...current, password: "", confirmPassword: "" }));
    setError("");
    onClose();
  };
  const completeLogin = async (user) => {
    if (!user.emailVerified) {
      localStorage.removeItem("user");
      setForm((current) => ({
        ...current,
        email: user.email || current.email,
        password: "",
        confirmPassword: "",
      }));
      changeMode("verify");
      return;
    }
    await saveAuthenticatedUser(user);
    setForm({ name: "", email: "", password: "", confirmPassword: "" });
    setMode("login");
    onClose();
    toast.success("Đăng nhập thành công!");
    onLoginSuccess?.();
  };
  const run = async (action) => {
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await action();
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  const submit = (event) => {
    event.preventDefault();
    if (mode === "register" && form.password !== form.confirmPassword) {
      setError("Mật khẩu nhập lại chưa khớp.");
      return;
    }
    if (mode === "register" && !form.name.trim()) {
      setError("Vui lòng nhập tên của bạn.");
      return;
    }
    run(async () => {
      if (mode === "reset") {
        await resetPassword(form.email);
        setNotice(
          "Nếu email có tài khoản phù hợp, bạn sẽ nhận được liên kết đặt lại mật khẩu. Hãy kiểm tra cả thư rác.",
        );
      } else if (mode === "register") {
        const { user, verificationError } = await registerWithEmail(
          form.name,
          form.email,
          form.password,
        );
        await completeLogin(user);
        if (verificationError)
          setError(
            `Tài khoản đã được tạo. ${getAuthErrorMessage(verificationError)} Bạn có thể bấm Gửi lại email.`,
          );
        else setNotice("Đã gửi email xác minh. Hãy kiểm tra cả thư rác.");
      } else {
        await completeLogin(await signInWithEmail(form.email, form.password));
      }
    });
  };

  return {
    mode,
    form,
    busy,
    error,
    notice,
    titles,
    changeMode,
    changeField,
    close,
    completeLogin,
    run,
    submit,
    setNotice,
  };
}
