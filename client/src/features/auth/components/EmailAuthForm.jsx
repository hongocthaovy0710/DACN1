import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

export default function EmailAuthForm({
  mode,
  form,
  busy,
  changeField,
  submit,
}) {
  return (
    <form onSubmit={submit} className="grid gap-4">
      <fieldset disabled={busy} className="grid gap-4">
        {mode === "register" && (
          <div className="grid gap-2">
            <Label htmlFor="auth-name">Họ tên</Label>
            <Input
              id="auth-name"
              autoComplete="name"
              maxLength={100}
              value={form.name}
              onChange={(event) => changeField("name", event.target.value)}
              required
            />
          </div>
        )}
        <div className="grid gap-2">
          <Label htmlFor="auth-email">Email</Label>
          <Input
            id="auth-email"
            type="email"
            autoComplete="email"
            placeholder="ban@example.com"
            value={form.email}
            onChange={(event) => changeField("email", event.target.value)}
            required
          />
        </div>
        {mode !== "reset" && (
          <div className="grid gap-2">
            <Label htmlFor="auth-password">Mật khẩu</Label>
            <Input
              id="auth-password"
              type="password"
              autoComplete={
                mode === "register" ? "new-password" : "current-password"
              }
              minLength={mode === "register" ? 8 : undefined}
              value={form.password}
              onChange={(event) => changeField("password", event.target.value)}
              required
            />
            {mode === "register" && (
              <p className="text-xs text-muted-foreground">
                Dùng ít nhất 8 ký tự.
              </p>
            )}
          </div>
        )}
        {mode === "register" && (
          <div className="grid gap-2">
            <Label htmlFor="auth-confirm">Nhập lại mật khẩu</Label>
            <Input
              id="auth-confirm"
              type="password"
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={(event) =>
                changeField("confirmPassword", event.target.value)
              }
              required
            />
          </div>
        )}
        <Button type="submit" className="w-full">
          {busy
            ? "Đang xử lý…"
            : mode === "register"
              ? "Đăng ký"
              : mode === "reset"
                ? "Gửi liên kết đặt lại mật khẩu"
                : "Đăng nhập"}
        </Button>
      </fieldset>
    </form>
  );
}
