import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Button } from "../ui/button";
import { FaGoogle } from "react-icons/fa6";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  getAuthErrorMessage,
  loginWithEmail,
  loginWithGoogle,
  registerWithEmail,
  sendPasswordReset,
} from "@/services/authApi";

const LoginDialog = ({ open, onClose, onLoginSuccess }) => {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const isRegistering = mode === "register";

  const completeAuth = (user, message) => {
    onClose();
    onLoginSuccess?.(user);
    toast.success(message);
  };

  const handleEmailAuth = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      const user = isRegistering
        ? await registerWithEmail({ name: name.trim(), email: email.trim(), password })
        : await loginWithEmail({ email: email.trim(), password });

      completeAuth(user, isRegistering ? "Account created successfully." : "Login successful.");
    } catch (error) {
      toast.error(getAuthErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setLoading(true);

    try {
      const user = await loginWithGoogle();
      completeAuth(user, "Login successful.");
    } catch (error) {
      toast.error(getAuthErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!email.trim()) {
      toast.error("Enter your email address first.");
      return;
    }

    try {
      await sendPasswordReset(email.trim());
      toast.success("Password reset email sent.");
    } catch (error) {
      toast.error(getAuthErrorMessage(error));
    }
  };

  const switchMode = () => {
    setMode(isRegistering ? "login" : "register");
    setPassword("");
  };

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
      <DialogContent className="sm:max-w-94">
        <DialogHeader>
          <DialogTitle>{isRegistering ? "Create your account" : "Login to your account"}</DialogTitle>
          <DialogDescription>
            {isRegistering
              ? "Create an account to save and sync your travel plans."
              : "Log in to create itineraries and access your saved plans."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleEmailAuth} className="flex flex-col gap-4">
          {isRegistering && (
            <div className="grid gap-2">
              <Label htmlFor="register-name">Name</Label>
              <Input
                id="register-name"
                type="text"
                autoComplete="name"
                placeholder="Your name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                maxLength={80}
              />
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="auth-email">Email</Label>
            <Input
              id="auth-email"
              type="email"
              autoComplete="email"
              placeholder="m@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="auth-password">Password</Label>
              {!isRegistering && (
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  className="text-sm underline-offset-4 hover:underline"
                >
                  Forgot password?
                </button>
              )}
            </div>
            <Input
              id="auth-password"
              type="password"
              autoComplete={isRegistering ? "new-password" : "current-password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={6}
              required
            />
            {isRegistering && (
              <p className="text-xs text-gray-500">Use at least 6 characters.</p>
            )}
          </div>

          <DialogFooter className="grid grid-cols-1 gap-3 mt-2">
            <Button type="submit" className="w-full rounded-md" disabled={loading}>
              {loading
                ? "Please wait..."
                : isRegistering
                  ? "Create account"
                  : "Login"}
            </Button>
            <Button
              type="button"
              onClick={handleGoogleAuth}
              className="w-full rounded-md"
              variant="outline"
              disabled={loading}
            >
              <FaGoogle /> Continue with Google
            </Button>
            <p className="text-center text-sm text-gray-600">
              {isRegistering ? "Already have an account?" : "New to TripBuddy?"}{" "}
              <button
                type="button"
                onClick={switchMode}
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                {isRegistering ? "Login" : "Create an account"}
              </button>
            </p>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default LoginDialog;
