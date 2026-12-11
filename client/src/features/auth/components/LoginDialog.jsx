import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FaGoogle } from "react-icons/fa6";
import { signInWithGoogle } from "@/services/authApi";
import useAuthDialog from "../hooks/useAuthDialog";
import EmailAuthForm from "./EmailAuthForm";
import VerifyEmailPanel from "./VerifyEmailPanel";

const LoginDialog = ({ open, onClose, onLoginSuccess }) => {
  const {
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
  } = useAuthDialog(onClose, onLoginSuccess);
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) close();
      }}
    >
      <DialogContent
        className="sm:max-w-md max-h-[90vh] overflow-y-auto"
        showCloseButton={!busy}
      >
        <DialogHeader>
          <DialogTitle>{titles[mode]}</DialogTitle>
          <DialogDescription>
            {mode === "verify"
              ? `Mở email gửi đến ${form.email}, bấm liên kết xác minh rồi quay lại đây.`
              : mode === "register"
                ? "Đăng ký để lưu lịch trình và quản lý chuyến đi của bạn."
                : mode === "reset"
                  ? "Nhập email của bạn để nhận liên kết đặt lại mật khẩu."
                  : "Đăng nhập bằng email hoặc tiếp tục với Google."}
          </DialogDescription>
        </DialogHeader>
        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}
        {notice && (
          <p
            role="status"
            className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800"
          >
            {notice}
          </p>
        )}
        {mode === "verify" ? (
          <VerifyEmailPanel
            busy={busy}
            run={run}
            completeLogin={completeLogin}
            changeMode={changeMode}
            setNotice={setNotice}
          />
        ) : (
          <>
            <EmailAuthForm
              mode={mode}
              form={form}
              busy={busy}
              changeField={changeField}
              submit={submit}
            />
            {mode === "login" && (
              <button
                type="button"
                disabled={busy}
                className="text-sm underline"
                onClick={() => changeMode("reset")}
              >
                Quên mật khẩu?
              </button>
            )}
            {mode !== "reset" && (
              <Button
                variant="outline"
                disabled={busy}
                onClick={() =>
                  run(async () => completeLogin(await signInWithGoogle()))
                }
              >
                <FaGoogle /> Tiếp tục với Google
              </Button>
            )}
            <p className="text-center text-sm">
              {mode === "login" ? "Chưa có tài khoản? " : "Đã có tài khoản? "}
              <button
                type="button"
                disabled={busy}
                className="font-semibold underline"
                onClick={() =>
                  changeMode(mode === "login" ? "register" : "login")
                }
              >
                {mode === "login" ? "Đăng ký" : "Đăng nhập"}
              </button>
            </p>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default LoginDialog;
