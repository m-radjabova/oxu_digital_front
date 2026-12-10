import { useEffect, useRef, useState } from "react";
import { Navigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import MailOutlineRoundedIcon from "@mui/icons-material/MailOutlineRounded";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import { CampusSkyline, LoginFeatureIcon, OxuLogo } from "./LoginArtwork";
import LoginRoundedIcon from "@mui/icons-material/LoginRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import campus from "../../assets/oxu-login.jpg";
import useAuth from "../../hooks/useAuth";
import useToast from "../../hooks/useToast";
import { api } from "../../lib/api";
import PageLoader from "../../components/PageLoader";
import "./login-page.css";

type LoginValues = { email: string; password: string };
const features = [
  { icon: <LoginFeatureIcon kind="learning" />, text: "O‘quv jarayoni" },
  { icon: <LoginFeatureIcon kind="reports" />, text: "Hisobotlar" },
  { icon: <LoginFeatureIcon kind="documents" />, text: "Elektron hujjatlar" },
];

export default function LoginPage() {
  const { user, isLoading, authError, login } = useAuth();
  const toast = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [forgot, setForgot] = useState(false);
  const [sent, setSent] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [sending, setSending] = useState(false);
  const loginPending = useRef(false);
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>();
  const [resetEmail, setResetEmail] = useState("");
  useEffect(() => {
    if (authError) toast.error(authError, "Tizimga ulanish imkoni bo‘lmadi");
  }, [authError, toast]);
  if (isLoading) return <PageLoader label="Tizimga ulanmoqda..." />;
  if (user) return <Navigate to={`/${user.role}/dashboard`} replace />;
  async function onSubmit(values: LoginValues) {
    if (loginPending.current) return;
    loginPending.current = true;
    try {
      await login(values.email.trim(), values.password, remember);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Tizimga kirib bo‘lmadi.",
      );
    } finally {
      loginPending.current = false;
    }
  }
  async function requestReset(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    setRequestError("");
    try {
      await api("/auth/forgot-password", {
        method: "POST",
        auth: false,
        body: JSON.stringify({ email: resetEmail.trim() }),
      });
      setSent(true);
    } catch (error) {
      setRequestError(
        error instanceof Error ? error.message : "So‘rovni yuborib bo‘lmadi.",
      );
    } finally {
      setSending(false);
    }
  }
  function openForgot() {
    setResetEmail(getValues("email") || "");
    setSent(false);
    setRequestError("");
    setForgot(true);
  }
  const inputWrapClass =
    "oxu-login-field flex min-h-12 items-center gap-3 rounded-dialog border border-slate-300 px-4 sm:min-h-14 transition-colors duration-150 hover:border-slate-400 focus-within:border-focus-ring focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-focus-ring has-[[aria-invalid=true]]:border-action-danger";
  const fieldIconClass =
    "grid size-7 shrink-0 place-items-center text-slate-500 [&_svg]:size-5";
  const fieldInputClass =
    "oxu-login-input block min-h-11 w-full min-w-0 border-0 bg-transparent py-2 text-base leading-normal text-slate-900 caret-focus-ring outline-none placeholder:text-slate-500";
  const primaryBtnClass =
    "oxu-login-submit flex min-h-12 w-full items-center justify-center gap-2.5 rounded-dialog bg-action-primary px-4 py-3 text-base font-semibold text-white transition-colors duration-150 hover:enabled:bg-action-primary-hover disabled:cursor-wait disabled:opacity-65 [&_svg]:size-5";

  return (
    <main className="oxu-login font-sans text-slate-900">
      <section aria-label="OXU Digital haqida" className="oxu-login-campus theme-fixed">
        <div className="oxu-login-photo">
          <img
            src={campus}
            alt="Osiyo xalqaro universitetining asosiy binosi"
            width={1800}
            height={1010}
            decoding="async"
          />
        </div>
        <div className="oxu-login-brand">
          <div className="oxu-login-brand-heading">
            <OxuLogo className="oxu-login-brand-logo" />
            <div>
              <p className="oxu-login-brand-name">OXU <span>DIGITAL</span></p>
              <p className="oxu-login-brand-description">Oliy ta’lim jarayonlarini raqamli boshqarish platformasi</p>
            </div>
          </div>
          <ul className="oxu-login-features">
            {features.map(({ icon, text }) => (
              <li key={text}>{icon}<span>{text}</span></li>
            ))}
          </ul>
        </div>
      </section>

      <div className="oxu-login-form-area">
          <section aria-label={forgot ? "Parolni tiklash" : "Tizimga kirish"} className="oxu-login-card">
            <div className="oxu-login-card-brand">
              <OxuLogo className="w-10 sm:w-12" />
              <span>OXU <b className="text-accent-ink">Digital</b></span>
            </div>
            <div className="m-auto w-full">
              {!forgot ? (
                <form
                  onSubmit={(event) => void handleSubmit(onSubmit)(event)}
                  aria-busy={isSubmitting}
                  noValidate
                >
                  <header className="mb-7 text-center">
                    <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                      Tizimga kirish
                    </h1>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">Akademik va boshqaruv jarayonlari uchun yagona portal</p>
                  </header>
                  <div className="grid gap-[17px] min-[701px]:gap-[19px]">
                    <div>
                      <label
                        className="mb-2 block text-sm font-semibold text-slate-700"
                        htmlFor="login-email"
                      >
                        Elektron pochta
                      </label>
                      <div className={inputWrapClass}>
                        <span className={fieldIconClass} aria-hidden="true">
                          <PersonOutlineRoundedIcon />
                        </span>
                        <input
                          id="login-email"
                          className={fieldInputClass}
                          type="email"
                          autoComplete="username"
                          placeholder="Elektron pochta manzili"
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={
                            errors.email ? "login-email-error" : undefined
                          }
                          {...register("email", {
                            required: "Elektron pochta manzilini kiriting.",
                            pattern: {
                              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                              message: "To‘g‘ri elektron pochta manzilini kiriting, masalan: ism@example.com.",
                            },
                          })}
                        />
                      </div>
                      {errors.email && (
                        <p
                          id="login-email-error"
                          className="mx-0.5 mt-[7px] text-xs leading-relaxed text-rose-700"
                          role="alert"
                        >
                          {errors.email.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <label
                        className="mb-2 block text-sm font-semibold text-slate-700"
                        htmlFor="login-password"
                      >
                        Parol
                      </label>
                      <div className={inputWrapClass}>
                        <span className={fieldIconClass} aria-hidden="true">
                          <LockOutlinedIcon />
                        </span>
                        <input
                          id="login-password"
                          className={fieldInputClass}
                          type={showPassword ? "text" : "password"}
                          autoComplete="current-password"
                          placeholder="Parol"
                          aria-invalid={Boolean(errors.password)}
                          aria-describedby={
                            errors.password ? "login-password-error" : undefined
                          }
                          {...register("password", {
                            required: "Parolni kiriting.",
                          })}
                        />
                        <button
                          type="button"
                          className="grid size-9 shrink-0 place-items-center rounded-control text-slate-500 hover:bg-accent-soft hover:text-accent-ink [&_svg]:size-5"
                          onClick={() => setShowPassword(!showPassword)}
                          aria-label={
                            showPassword
                              ? "Parolni yashirish"
                              : "Parolni ko‘rsatish"
                          }
                          aria-pressed={showPassword}
                        >
                          {showPassword ? (
                            <VisibilityOffOutlinedIcon />
                          ) : (
                            <VisibilityOutlinedIcon />
                          )}
                        </button>
                      </div>
                      {errors.password && (
                        <p
                          id="login-password-error"
                          className="mx-0.5 mt-[7px] text-xs leading-relaxed text-rose-700"
                          role="alert"
                        >
                          {errors.password.message}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="my-6 flex flex-wrap items-center justify-between gap-3 text-sm">
                    <label className="flex min-h-8 cursor-pointer items-center gap-2.5 font-medium text-slate-700">
                      <input
                        type="checkbox"
                        className="size-[18px] shrink-0 cursor-pointer accent-action-primary"
                        checked={remember}
                        onChange={(event) => setRemember(event.target.checked)}
                      />
                      Meni eslab qolish
                    </label>
                    <button
                      type="button"
                      className="text-sm font-semibold text-accent-ink underline-offset-4 hover:underline"
                      onClick={openForgot}
                    >
                      Parolni unutdingizmi?
                    </button>
                  </div>
                  <button
                    className={primaryBtnClass}
                    type="submit"
                    disabled={isSubmitting}
                    aria-busy={isSubmitting}
                  >
                    <span>{isSubmitting ? "Tekshirilmoqda..." : "Kirish"}</span>
                    {isSubmitting ? (
                      <span
                        className="block size-[19px] shrink-0 animate-spin rounded-full border-2 border-[#ffffff55] border-t-white"
                        aria-hidden="true"
                      />
                    ) : (
                      <LoginRoundedIcon aria-hidden="true" />
                    )}
                  </button>
                </form>
              ) : (
                <div>
                  <button
                    type="button"
                    onClick={() => setForgot(false)}
                    className="my-[12px_26px] inline-flex items-center gap-[7px] text-[13px] font-semibold text-accent-ink [&_svg]:text-[19px]"
                  >
                    <ArrowBackRoundedIcon />
                    Kirishga qaytish
                  </button>
                  <header className="mb-6">
                    <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                      Parolni tiklash
                    </h1>
                    <p className="mt-2.5 max-w-[370px] text-[13px] leading-[1.8] text-slate-500">
                      Hisobingiz emailini kiriting. Tiklash havolasi ulangan
                      Telegram hisobingizga yuboriladi.
                    </p>
                  </header>
                  {sent ? (
                    <div
                      role="status"
                      className="rounded-[14px] border border-emerald-200 bg-emerald-50 p-[18px] text-[13px] leading-[1.85] text-emerald-700"
                    >
                      Agar faol hisobingiz Telegramga ulangan bo‘lsa, tiklash
                      havolasi yuborildi. Telegramingizni tekshiring. Havola 20
                      daqiqa amal qiladi.
                      <p className="mt-2.5">
                        Telegram ulanmagan bo‘lsa, administratorga murojaat
                        qiling.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={requestReset}>
                      <label
                        className="mb-2 ml-0.5 block text-xs font-semibold leading-[1.6] text-slate-700"
                        htmlFor="reset-email"
                      >
                        Email manzil
                      </label>
                      <div className={inputWrapClass}>
                        <span className={fieldIconClass} aria-hidden="true">
                          <MailOutlineRoundedIcon />
                        </span>
                        <input
                          id="reset-email"
                          className={fieldInputClass}
                          required
                          type="email"
                          autoComplete="email"
                          placeholder="Email manzilingiz"
                          value={resetEmail}
                          onChange={(event) =>
                            setResetEmail(event.target.value)
                          }
                        />
                      </div>
                      {requestError && (
                        <p
                          role="alert"
                          className="mx-0.5 mt-[7px] text-[11px] leading-[1.7] text-rose-700"
                        >
                          {requestError}
                        </p>
                      )}
                      <button
                        disabled={sending}
                        className={`${primaryBtnClass} mt-6`}
                      >
                        {sending
                          ? "Yuborilmoqda..."
                          : "Telegramga havola yuborish"}
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          </section>
          <div className="oxu-login-skyline"><CampusSkyline /></div>
      </div>
    </main>
  );
}
