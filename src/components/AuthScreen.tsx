import React, { useState, useEffect, useRef } from "react";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithPopup,
  sendPasswordResetEmail,
  verifyPasswordResetCode,
  confirmPasswordReset,
} from "firebase/auth";
import {
  AlertTriangle,
  Loader2,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  Check,
  ShieldCheck,
} from "lucide-react";
import { auth, googleProvider } from "../firebase";

async function sendResetSafely(targetEmail: string) {
  try {
    await sendPasswordResetEmail(auth, targetEmail, {
      url: window.location.origin,
    });
  } catch (err: unknown) {
    const code =
      typeof err === "object" && err !== null && "code" in err
        ? String((err as { code?: string }).code)
        : "";
    if (code === "auth/unauthorized-continue-uri") {
      await sendPasswordResetEmail(auth, targetEmail);
    } else {
      throw err;
    }
  }
}

export const AuthScreen: React.FC = () => {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [showEmailConsoleTip, setShowEmailConsoleTip] = useState(false);

  const lastResetRef = useRef<{ email: string; ts: number } | null>(null);

  // In-app "Set New Password" flow
  const [oobCode, setOobCode] = useState<string | null>(null);
  const [oobEmail, setOobEmail] = useState<string | null>(null);
  const [oobChecking, setOobChecking] = useState(false);
  const [oobStep, setOobStep] = useState<"confirm_me" | "set_password">(
    "set_password"
  );
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const actionMode = params.get("mode");
    const code = params.get("oobCode");

    if (actionMode === "resetPassword" && code) {
      setOobCode(code);
      setOobChecking(true);
      verifyPasswordResetCode(auth, code)
        .then((verifiedEmail) => {
          setOobEmail(verifiedEmail);
          setOobStep("set_password");
        })
        .catch(() => {
          setError(
            "This verification request has expired or was already used. Please request a new one by signing in."
          );
          setOobCode(null);
          window.history.replaceState({}, document.title, window.location.pathname);
        })
        .finally(() => {
          setOobChecking(false);
        });
    }
  }, []);

  const handleConfirmNewPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!oobCode || !oobEmail) return;

    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError("Passwords do not match. Please enter the same new password.");
      return;
    }

    setLoading(true);
    try {
      await confirmPasswordReset(auth, oobCode, newPassword);
      window.history.replaceState({}, document.title, window.location.pathname);
      await signInWithEmailAndPassword(auth, oobEmail, newPassword);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not save your new password. Please request a new verification email."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setPasswordError(false);
    setResetMessage(null);
    setShowEmailConsoleTip(false);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (mode === "signup" && password.length < 6) {
      setPasswordError(true);
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "signup") {
        const cred = await createUserWithEmailAndPassword(
          auth,
          trimmedEmail,
          password
        );
        const cleanName = fullName.trim() || trimmedEmail.split("@")[0];
        await updateProfile(cred.user, { displayName: cleanName });
      } else {
        await signInWithEmailAndPassword(auth, trimmedEmail, password);
      }
    } catch (err: unknown) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code?: string }).code)
          : "";
      if (
        code === "auth/operation-not-allowed" ||
        code === "auth/configuration-not-found"
      ) {
        setShowEmailConsoleTip(true);
        setError(
          "Email/Password sign-in is not enabled in your Firebase project yet. Enable it in Firebase Console or use Continue with Google below."
        );
      } else if (code === "auth/email-already-in-use") {
        setError("An account with this email already exists. Try signing in.");
      } else if (
        code === "auth/invalid-credential" ||
        code === "auth/wrong-password" ||
        code === "auth/user-not-found"
      ) {
        setPasswordError(true);
        setError(
          "Incorrect email or password. Open the latest email sent to your inbox to set a new password."
        );
        if (mode === "signin" && trimmedEmail) {
          const now = Date.now();
          const prev = lastResetRef.current;
          const recentlySent =
            prev && prev.email === trimmedEmail && now - prev.ts < 60000;
          if (!recentlySent) {
            try {
              await sendResetSafely(trimmedEmail);
              lastResetRef.current = { email: trimmedEmail, ts: now };
              setResetMessage(
                `Email sent to ${trimmedEmail}. Open this latest email to set your new password.`
              );
            } catch {
              // Ignore secondary reset email failure
            }
          } else {
            setResetMessage(
              `Verification email already sent to ${trimmedEmail}. Please open that latest email.`
            );
          }
        }
      } else if (code === "auth/too-many-requests") {
        setPasswordError(true);
        setError(
          "Too many incorrect password attempts. Please wait a moment or reset your password."
        );
      } else if (code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else {
        setError(
          err instanceof Error ? err.message : "Authentication failed."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError(null);
    setPasswordError(false);
    setResetMessage(null);
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Enter your email address first so we can verify your inbox.");
      return;
    }
    setResetLoading(true);
    try {
      await sendResetSafely(trimmedEmail);
      lastResetRef.current = { email: trimmedEmail, ts: Date.now() };
      setResetMessage(
        `Email sent to ${trimmedEmail}. Open this latest email to set your new password.`
      );
    } catch (err: unknown) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code?: string }).code)
          : "";
      if (code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else {
        setError(
          err instanceof Error ? err.message : "Failed to send verification email."
        );
      }
    } finally {
      setResetLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setPasswordError(false);
    setResetMessage(null);
    setShowEmailConsoleTip(false);
    setGoogleLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code?: string }).code)
          : "";
      if (code === "auth/popup-closed-by-user") {
        setError("Sign-in popup was closed before completing.");
      } else {
        setError(
          err instanceof Error ? err.message : "Google sign-in failed."
        );
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  if (oobChecking) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center p-4">
        <div className="w-full max-w-[420px] bg-white border border-[#EAECF0] rounded-2xl p-8 text-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#0066FF] mx-auto" />
          <p className="text-[13.5px] text-[#475467] mt-3">
            Verifying your email confirmation...
          </p>
        </div>
      </div>
    );
  }

  if (oobCode && oobEmail) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center p-4">
        <div className="w-full max-w-[420px] bg-white border border-[#EAECF0] rounded-2xl shadow-[0_1px_3px_rgba(16,24,40,0.06)] p-7">
          <div className="text-center mb-6">
            <p className="font-brand text-[32px] font-extrabold tracking-[-0.03em] text-[#101828] leading-none">
              miakito
            </p>
            <div className="w-11 h-11 rounded-full bg-[#EFF6FF] text-[#0066FF] flex items-center justify-center mx-auto mt-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="text-[19px] font-semibold text-[#101828] mt-3">
              {oobStep === "confirm_me"
                ? "Confirm it's you"
                : "Set new password"}
            </h1>
            <p className="text-[13px] text-[#667085] mt-1">
              {oobStep === "confirm_me"
                ? `Tap below to confirm password change for ${oobEmail}`
                : `Enter your new password for ${oobEmail}`}
            </p>
          </div>

          {oobStep === "confirm_me" ? (
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => setOobStep("set_password")}
                className="w-full h-[44px] rounded-lg bg-[#0066FF] hover:bg-[#0052CC] text-white text-[14px] font-semibold transition-colors cursor-pointer"
              >
                Yes, it&apos;s me
              </button>
              <button
                type="button"
                onClick={() => {
                  setOobCode(null);
                  setOobEmail(null);
                  window.history.replaceState(
                    {},
                    document.title,
                    window.location.pathname
                  );
                }}
                className="w-full h-[40px] rounded-lg bg-white border border-[#D0D5DD] hover:bg-[#F9FAFB] text-[#344054] text-[13px] font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleConfirmNewPassword}
              className="flex flex-col gap-3.5"
            >
              <div>
                <label className="block text-[12.5px] font-medium text-[#344054] mb-1">
                  New password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#667085] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showNewPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full h-[40px] pl-9 pr-10 text-[13.5px] border border-[#D0D5DD] rounded-lg focus:outline-none focus:border-[#0066FF] focus:ring-2 focus:ring-[#0066FF]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((v) => !v)}
                    aria-label={showNewPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#667085] hover:text-[#101828] cursor-pointer"
                  >
                    {showNewPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[12.5px] font-medium text-[#344054] mb-1">
                  Confirm new password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#667085] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showNewPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full h-[40px] pl-9 pr-3 text-[13.5px] border border-[#D0D5DD] rounded-lg focus:outline-none focus:border-[#0066FF] focus:ring-2 focus:ring-[#0066FF]/15"
                  />
                </div>
              </div>

              {error && (
                <div className="bg-[#FEF3F2] border border-[#FECDCA] rounded-xl p-3 text-[12.5px] text-[#B42318] flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-1 w-full h-[42px] rounded-lg bg-[#0066FF] hover:bg-[#0052CC] disabled:opacity-60 text-white text-[13.5px] font-semibold transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Save new password &amp; Sign in</span>
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center p-4">
      <div className="w-full max-w-[420px] bg-white border border-[#EAECF0] rounded-2xl shadow-[0_1px_3px_rgba(16,24,40,0.06)] p-7">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <p className="font-brand text-[32px] font-extrabold tracking-[-0.03em] text-[#101828] leading-none">
            miakito
          </p>
          <h1 className="text-[19px] font-semibold text-[#101828] mt-4">
            {mode === "signin"
              ? "Sign in to your workspace"
              : "Create your miakito account"}
          </h1>
          <p className="text-[13px] text-[#667085] mt-1">
            {mode === "signin"
              ? "Manage your AI agents and conversation metrics."
              : "Start deploying and saving your custom AI agents."}
          </p>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#F2F4F7] rounded-xl mb-5">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setError(null);
              setPasswordError(false);
              setResetMessage(null);
            }}
            className={`py-2 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer ${
              mode === "signin"
                ? "bg-white text-[#101828] shadow-xs"
                : "text-[#667085] hover:text-[#101828]"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError(null);
              setPasswordError(false);
              setResetMessage(null);
            }}
            className={`py-2 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer ${
              mode === "signup"
                ? "bg-white text-[#101828] shadow-xs"
                : "text-[#667085] hover:text-[#101828]"
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Email / Password Form */}
        <form onSubmit={handleEmailAuth} className="flex flex-col gap-3.5">
          {mode === "signup" && (
            <div>
              <label className="block text-[12.5px] font-medium text-[#344054] mb-1">
                Full name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#667085] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Olivia Rhye"
                  className="w-full h-[40px] pl-9 pr-3 text-[13.5px] border border-[#D0D5DD] rounded-lg focus:outline-none focus:border-[#0066FF] focus:ring-2 focus:ring-[#0066FF]/15"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[12.5px] font-medium text-[#344054] mb-1">
              Email address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#667085] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setPasswordError(false);
                }}
                placeholder="you@company.com"
                className="w-full h-[40px] pl-9 pr-3 text-[13.5px] border border-[#D0D5DD] rounded-lg focus:outline-none focus:border-[#0066FF] focus:ring-2 focus:ring-[#0066FF]/15"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-[12.5px] font-medium text-[#344054]">
                Password
              </label>
              {mode === "signin" && (
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={resetLoading}
                  className="text-[12px] font-semibold text-[#0066FF] hover:underline cursor-pointer disabled:opacity-60"
                >
                  {resetLoading ? "Sending..." : "Forgot password?"}
                </button>
              )}
            </div>
            <div className="relative">
              <Lock
                className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none ${
                  passwordError ? "text-[#F04438]" : "text-[#667085]"
                }`}
              />
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setPasswordError(false);
                }}
                placeholder="••••••••"
                className={`w-full h-[40px] pl-9 pr-10 text-[13.5px] border rounded-lg focus:outline-none focus:ring-2 ${
                  passwordError
                    ? "border-[#F04438] focus:border-[#F04438] focus:ring-[#F04438]/15"
                    : "border-[#D0D5DD] focus:border-[#0066FF] focus:ring-[#0066FF]/15"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#667085] hover:text-[#101828] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-[#FEF3F2] border border-[#FECDCA] rounded-xl p-3 text-[12.5px] text-[#B42318] flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p>{error}</p>
                {showEmailConsoleTip && (
                  <p className="mt-1.5 text-[11.5px] text-[#7A271A]">
                    Firebase Console → Project <strong>jaunty-emitter-g6t0w</strong> → Authentication → Sign-in method → Enable <strong>Email/Password</strong>.
                  </p>
                )}
              </div>
            </div>
          )}

          {resetMessage && (
            <div className="bg-[#ECFDF3] border border-[#ABEFC6] rounded-xl p-3 text-[12.5px] text-[#027A48] flex items-start gap-2">
              <Check className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{resetMessage}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || googleLoading}
            className="mt-1 w-full h-[42px] rounded-lg bg-[#0066FF] hover:bg-[#0052CC] disabled:opacity-60 text-white text-[13.5px] font-semibold transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{mode === "signin" ? "Sign in" : "Create account"}</span>
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px bg-[#EAECF0]" />
          <span className="text-[12px] font-medium text-[#667085]">or</span>
          <div className="flex-1 h-px bg-[#EAECF0]" />
        </div>

        {/* Google Auth Button */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading || googleLoading}
          className="w-full h-[42px] rounded-lg bg-white border border-[#D0D5DD] hover:bg-[#F9FAFB] disabled:opacity-60 text-[#344054] text-[13.5px] font-semibold transition-colors cursor-pointer inline-flex items-center justify-center gap-2.5 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
        >
          {googleLoading ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#0066FF]" />
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.3 0 6.08-1.09 8.105-2.96l-3.88-3.05c-1.1.74-2.5 1.18-4.225 1.18-3.25 0-6.01-2.19-7-5.14H1.01v3.15C3.03 21.19 7.21 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5 14.03c-.25-.74-.39-1.54-.39-2.36 0-.82.14-1.62.39-2.36V6.16H1.01C.37 7.44 0 8.88 0 10.67c0 1.79.37 3.23 1.01 4.51L5 14.03z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.79 0 3.4.62 4.67 1.82l3.5-3.5C18.07 1.19 15.3 0 12 0 7.21 0 3.03 2.81 1.01 6.84l3.99 3.15c.99-2.95 3.75-5.24 7-5.24z"
              />
            </svg>
          )}
          <span>Continue with Google</span>
        </button>
      </div>
    </div>
  );
};
