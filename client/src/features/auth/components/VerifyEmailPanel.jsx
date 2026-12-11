import {
  refreshVerifiedUser,
  resendVerificationEmail,
} from "@/services/authApi";
import { signOut } from "firebase/auth";
import { auth } from "@/services/firebaseConfig";
import { Button } from "@/components/ui/button";

export default function VerifyEmailPanel({
  busy,
  run,
  completeLogin,
  changeMode,
  setNotice,
}) {
  return (
    <div className="grid gap-3">
      <Button
        disabled={busy}
        onClick={() =>
          run(async () => {
            const user = await refreshVerifiedUser();
            if (!user.emailVerified)
              throw Object.assign(new Error("Email verification required"), {
                code: "auth/email-not-verified",
              });
            await completeLogin(user);
          })
        }
      >
        {busy ? "Đang kiểm tra…" : "Tôi đã xác minh email"}
      </Button>
      <Button
        variant="outline"
        disabled={busy}
        onClick={() =>
          run(async () => {
            await resendVerificationEmail();
            setNotice(
              "Đã gửi lại email xác minh. Hãy kiểm tra hộp thư và thư rác.",
            );
          })
        }
      >
        Gửi lại email xác minh
      </Button>
      <button
        type="button"
        disabled={busy}
        className="text-sm underline"
        onClick={() =>
          run(async () => {
            await signOut(auth);
            changeMode("login");
          })
        }
      >
        Dùng tài khoản khác
      </button>
    </div>
  );
}
