import { useEffect, useState } from "react";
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
    try {
      await login(values.email.trim(), values.password, remember);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Tizimga kirib bo‘lmadi.",
      );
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
    "flex min-h-[54px] items-center gap-2 rounded-[14px] border border-[#d7e2f1] bg-[#fbfdff] px-2 py-1 shadow-[inset_0_1px_2px_#17386d03,0_2px_4px_#17386d02] transition duration-150 hover:border-[#b7cbea] focus-within:border-[#528bfa] focus-within:bg-white focus-within:shadow-[0_0_0_4px_#2563eb0d,0_3px_12px_#2563eb08] has-[[aria-invalid=true]]:border-[#f3a8a8] has-[[aria-invalid=true]]:bg-[#fffafa] has-[[aria-invalid=true]]:focus-within:shadow-[0_0_0_4px_#ef44440d] min-[701px]:min-h-[57px] min-[701px]:gap-[11px] min-[701px]:px-2.5 min-[701px]:py-[5px] min-[1700px]:min-h-[62px] [&:focus-within_.ol-field-icon]:border-[#c7dcff] [&:focus-within_.ol-field-icon]:bg-[#eaf2ff] [&:focus-within_.ol-field-icon]:text-[#2563eb]";
  const fieldIconClass =
    "ol-field-icon grid size-8 shrink-0 place-items-center rounded-[9px] border border-[#e1ebfa] bg-gradient-to-br from-[#eef5ff] to-[#f9fbff] text-[#5f7eae] min-[701px]:size-[34px] min-[701px]:rounded-[10px] [&_svg]:size-5";
  const fieldInputClass =
    "block h-[42px] w-full min-w-0 self-center rounded-[7px] border-0 bg-transparent py-2 text-sm leading-[1.5] tracking-[-0.1px] text-[#172b50] caret-[#2563eb] outline-none [color-scheme:light] placeholder:text-xs placeholder:tracking-normal placeholder:text-[#91a0b8] min-[701px]:h-[43px] min-[701px]:text-[15px] min-[701px]:placeholder:text-sm min-[1700px]:h-[60px] [&:-webkit-autofill]:shadow-[0_0_0_1000px_#fbfdff_inset] [&:-webkit-autofill]:[-webkit-text-fill-color:#172b50]";
  const primaryBtnClass =
    "relative isolate flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-3 rounded-[14px] border border-[#2563eb] bg-gradient-to-br from-[#3982f3] via-[#2563eb] to-[#1749ca] px-5 py-[13px] text-[15px] font-semibold tracking-[0.1px] text-white shadow-[inset_0_1px_0_#ffffff38,0_4px_9px_-4px_#2563eb59,0_10px_22px_-14px_#2563eb99] transition duration-150 hover:enabled:from-[#2c73e5] hover:enabled:to-[#1d4ed8] hover:enabled:shadow-[inset_0_1px_0_#ffffff30,0_7px_18px_-8px_#2563eb80] active:enabled:shadow-[inset_0_2px_5px_#17386d1a] disabled:cursor-wait disabled:opacity-65 min-[701px]:min-h-[54px] [&_svg]:size-[21px]";

  return (
    <main className="relative isolate min-h-[100svh] bg-[radial-gradient(ellipse_at_82%_44%,#cbdcff_0,transparent_58%),linear-gradient(125deg,#d2e4ff,#eef3ff_62%,#dce8ff)] font-sans text-[#08143f] [color-scheme:light] [&_:is(button,input[type=checkbox]):focus-visible]:outline-3 [&_:is(button,input[type=checkbox]):focus-visible]:outline-offset-4 [&_:is(button,input[type=checkbox]):focus-visible]:outline-[#60a5fa]">
      <div className="relative isolate mx-auto grid min-h-[100svh] w-full max-w-[2200px] grid-cols-1 min-[701px]:grid-cols-[51%_49%] min-[1201px]:grid-cols-[54%_46%]">
        <div
          className="absolute inset-x-0 top-0 -z-10 h-[390px] overflow-hidden rounded-br-[48%_20%] bg-gradient-to-br from-[#e4eeff] to-[#c7dcff] shadow-[0_12px_0_#bad3ff55,0_13px_0_#ffffffa0] min-[701px]:inset-y-0 min-[701px]:right-auto min-[701px]:h-auto min-[701px]:w-[53%] min-[701px]:rounded-r-[56%_49%] min-[701px]:rounded-br-[70%_51%] min-[701px]:shadow-[18px_0_0_#bad3ff66,19px_0_0_#ffffffb3] min-[1201px]:w-[54%]"
          aria-hidden="true"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[#94bffd] via-[#d4e5ff] to-[#bedbff]">
            <img
              src={campus}
              alt=""
              fetchPriority="high"
              className="absolute bottom-0 left-0 h-full w-full object-cover object-[center_50%] min-[701px]:h-[63%] min-[701px]:object-[47%_65%] min-[701px]:[mask-image:linear-gradient(to_bottom,transparent,#000_20%)]"
            />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,#c0dbfff5,#c1dbffca_55%,#c1dbff30)] min-[701px]:bg-[linear-gradient(180deg,#b5d4ff30_0,#c0daff80_20%,#c1dbffdd_37%,#c1dbff33_55%,transparent_73%)]" />
          </div>
        </div>
        <section
          className="relative flex min-h-[350px] min-w-0 flex-col items-start px-6 pb-[45px] pt-[30px] min-[701px]:min-h-0 min-[701px]:px-[28px] min-[701px]:pb-9 min-[701px]:pt-[100px] min-[1201px]:px-[clamp(30px,4.4vw,85px)] min-[1201px]:pb-[45px] min-[1201px]:pl-[clamp(42px,9.4vw,180px)] min-[1201px]:pt-[clamp(75px,13vh,160px)]"
          aria-label="OXU Digital haqida"
        >
          <div className="flex w-full items-start gap-[18px] min-[701px]:flex-col min-[701px]:gap-2 min-[901px]:flex-row min-[901px]:gap-5 min-[1201px]:gap-[clamp(20px,2.2vw,42px)]">
            <OxuLogo className="w-[62px] min-[701px]:w-[65px] min-[901px]:w-[77px] min-[1201px]:w-[clamp(75px,7vw,126px)]" />
            <div>
              <h1 className="pt-1.5 text-[40px] font-extrabold leading-[0.96] tracking-[-1px] text-[#071542] min-[701px]:pt-3 min-[701px]:text-[44px] min-[901px]:text-[50px] min-[1201px]:pt-5 min-[1201px]:text-[clamp(44px,4vw,78px)] min-[1201px]:tracking-[-2px]">
                OXU
                <br />
                <span className="text-[0.9em] text-[#0644c5]">DIGITAL</span>
              </h1>
              <p className="mt-3.5 max-w-[250px] text-xs font-medium leading-[1.45] tracking-[-0.3px] text-[#091738] min-[701px]:mt-[18px] min-[701px]:max-w-[260px] min-[701px]:text-[13px] min-[901px]:text-sm min-[1201px]:mt-6 min-[1201px]:max-w-[360px] min-[1201px]:text-[clamp(13px,1.25vw,21px)]">
                Oliy ta’lim jarayonlarini raqamli
                <br className="hidden min-[701px]:inline" /> boshqarish platformasi
              </p>
            </div>
          </div>
          <div className="mt-[22px] grid w-full max-w-[390px] grid-cols-3 gap-2.5 min-[701px]:mt-[30px] min-[701px]:max-w-[565px] min-[701px]:gap-2 min-[901px]:gap-3 min-[1201px]:mt-9 min-[1201px]:gap-[clamp(12px,2vw,34px)]">
            {features.map((feature) => (
              <div
                className="relative isolate flex min-h-[91px] min-w-0 flex-col items-center justify-center gap-2 overflow-hidden rounded-[15px] border border-[#ffffffa3] bg-gradient-to-br from-[#f3f8ff70] to-[#e3efff30] px-1.5 py-[11px] text-center shadow-[inset_0_1px_0_#ffffff90,0_10px_24px_-18px_#1e4c9d66] backdrop-blur-[7px] before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-inherit before:bg-[radial-gradient(ellipse_at_30%_0%,#ffffff70,transparent_70%)] min-[701px]:min-h-[118px] min-[701px]:gap-[13px] min-[701px]:rounded-[18px] min-[701px]:px-2 min-[701px]:py-3.5 min-[1201px]:min-h-[136px] min-[1201px]:rounded-[22px] min-[1201px]:py-[17px]"
                key={feature.text}
              >
                <span className="grid size-[45px] place-items-center rounded-[14px] border border-[#ffffffb3] bg-gradient-to-br from-[#ffffffa6] to-[#e6f1ff66] shadow-[inset_0_1px_0_#ffffff,0_7px_18px_-12px_#1744a866] min-[701px]:size-[54px] min-[701px]:rounded-[17px] min-[1201px]:size-[62px] min-[1201px]:rounded-[20px]">
                  {feature.icon}
                </span>
                <span className="text-[10px] font-medium leading-[1.4] tracking-[-0.15px] text-[#081637] min-[1201px]:text-[clamp(10px,0.95vw,15px)]">
                  {feature.text}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-auto hidden pt-[100px] text-[11px] text-[#12315f] min-[701px]:block">
            <span className="sr-only">Osiyo xalqaro universiteti</span>
            <div className="flex gap-3 pt-5" aria-hidden="true">
              <i className="block size-3.5 rounded-full border border-[#104acb] bg-[#104acb]" />
              <i className="block size-3.5 rounded-full border border-[#ffffff66] bg-[#153fb744]" />
              <i className="block size-3.5 rounded-full border border-[#ffffff66] bg-[#153fb744]" />
            </div>
          </div>
        </section>
        <div className="relative flex min-w-0 flex-col items-center justify-start px-[18px] pb-[100px] pt-0 min-[701px]:justify-center min-[701px]:px-5 min-[701px]:pb-[120px] min-[701px]:pl-3.5 min-[701px]:pt-[55px] min-[1201px]:px-[clamp(24px,4vw,75px)] min-[1201px]:pb-[125px] min-[1201px]:pl-[18px] min-[1201px]:pt-[clamp(40px,8vh,90px)]">
          <section
            className="relative isolate -mt-3 w-full max-w-[480px] rounded-[26px] border border-[#ffffffed] bg-[radial-gradient(ellipse_at_90%_0%,#e8f1ff88,transparent_55%),linear-gradient(150deg,#ffffffed,#f8fbffe6)] px-[23px] pb-[30px] pt-[26px] shadow-[inset_0_1px_0_#ffffff,0_2px_6px_#315eac05,0_20px_60px_-30px_#295db34d,0_40px_100px_-60px_#2563eb33] backdrop-blur-[18px] before:pointer-events-none before:absolute before:inset-x-[16%] before:top-0 before:h-0.5 before:rounded-full before:bg-gradient-to-r before:from-transparent before:via-[#92baff80] before:to-transparent min-[701px]:mt-0 min-[701px]:max-w-[610px] min-[701px]:rounded-[30px] min-[701px]:px-[25px] min-[701px]:pb-[34px] min-[701px]:pt-[30px] min-[1201px]:px-[clamp(26px,3.4vw,56px)] min-[1201px]:pb-10 min-[1201px]:pt-9 min-[1700px]:pb-[55px] min-[1700px]:pt-12"
            aria-label={forgot ? "Parolni tiklash" : "Tizimga kirish"}
          >
            <div className="mb-[22px] flex items-center justify-center gap-3.5 border-b border-[#dae6f280] pb-[18px] min-[701px]:mb-[21px] min-[701px]:pb-[19px] min-[1201px]:mb-6 min-[1201px]:gap-[18px] min-[1201px]:pb-[21px]">
              <OxuLogo className="w-[43px] min-[701px]:w-[46px] min-[1201px]:w-[51px]" />
              <span className="whitespace-nowrap text-2xl font-bold tracking-[-0.8px] min-[1201px]:text-[26px]">
                OXU <b className="font-bold text-[#0b40bd]">Digital</b>
              </span>
            </div>
            <div className="m-auto w-full">
              {!forgot ? (
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  aria-busy={isSubmitting}
                  noValidate
                >
                  <header className="mb-[25px] text-center min-[701px]:mb-7">
                    <h2 className="text-[28px] font-bold leading-[1.25] tracking-[-1px] text-[#060f35] min-[1201px]:text-[clamp(27px,2vw,34px)]">
                      Tizimga kirish
                    </h2>
                  </header>
                  <div className="grid gap-[17px] min-[701px]:gap-[19px]">
                    <div>
                      <label
                        className="mb-[7px] ml-0.5 block text-[11px] font-semibold leading-[1.6] text-[#344768] min-[701px]:mb-2 min-[701px]:text-xs"
                        htmlFor="login-email"
                      >
                        Login yoki elektron pochta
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
                          placeholder="Login yoki elektron pochta"
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={
                            errors.email ? "login-email-error" : undefined
                          }
                          {...register("email", {
                            required: "Email manzilni kiriting.",
                            pattern: {
                              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                              message: "Email manzil formati noto‘g‘ri.",
                            },
                          })}
                        />
                      </div>
                      {errors.email && (
                        <p
                          id="login-email-error"
                          className="mx-0.5 mt-[7px] text-[11px] leading-[1.7] text-[#b91c1c]"
                          role="alert"
                        >
                          {errors.email.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <label
                        className="mb-[7px] ml-0.5 block text-[11px] font-semibold leading-[1.6] text-[#344768] min-[701px]:mb-2 min-[701px]:text-xs"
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
                          className="grid size-9 shrink-0 place-items-center rounded-[10px] border border-transparent text-[#71839f] hover:border-[#e1ebfa] hover:bg-[#edf4ff] hover:text-[#2563eb] [&_svg]:size-5"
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
                          className="mx-0.5 mt-[7px] text-[11px] leading-[1.7] text-[#b91c1c]"
                          role="alert"
                        >
                          {errors.password.message}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="my-[21px_26px] flex flex-wrap items-center justify-between gap-3 text-[11px] leading-[1.5] min-[701px]:my-[23px_28px] min-[701px]:text-xs">
                    <label className="flex min-h-[25px] cursor-pointer items-center gap-[9px] text-[11px] font-medium text-[#4a5d7b] min-[701px]:text-xs">
                      <input
                        type="checkbox"
                        className="relative inline-block size-[18px] shrink-0 cursor-pointer appearance-none rounded-[5px] border-[1.5px] border-[#c7d5e9] bg-white shadow-[0_1px_2px_#17386d05] checked:border-[#2563eb] checked:bg-gradient-to-br checked:from-[#4287f9] checked:to-[#2563eb] checked:shadow-[0_2px_5px_#2563eb26] checked:after:absolute checked:after:left-[5px] checked:after:top-[2px] checked:after:h-[9px] checked:after:w-[5px] checked:after:rotate-45 checked:after:border-r-2 checked:after:border-b-2 checked:after:border-white checked:after:content-['']"
                        checked={remember}
                        onChange={(event) => setRemember(event.target.checked)}
                      />
                      Meni eslab qolish
                    </label>
                    <button
                      type="button"
                      className="text-[11px] font-semibold text-[#225bcc] underline-offset-4 hover:underline min-[701px]:text-xs"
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
                    className="my-[12px_26px] inline-flex items-center gap-[7px] text-[13px] font-semibold text-[#1245c8] [&_svg]:text-[19px]"
                  >
                    <ArrowBackRoundedIcon />
                    Kirishga qaytish
                  </button>
                  <header className="mb-7 text-center">
                    <h2 className="text-[29px] font-bold leading-[1.25] tracking-[-1px] text-[#060f35]">
                      Parolni tiklash
                    </h2>
                    <p className="mx-auto mt-2.5 max-w-[370px] text-[13px] leading-[1.8] text-[#687895]">
                      Hisobingiz emailini kiriting. Tiklash havolasi ulangan
                      Telegram hisobingizga yuboriladi.
                    </p>
                  </header>
                  {sent ? (
                    <div
                      role="status"
                      className="rounded-[14px] border border-[#bbf7d0] bg-[#f0fdf4] p-[18px] text-[13px] leading-[1.85] text-[#166534]"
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
                        className="mb-2 ml-0.5 block text-xs font-semibold leading-[1.6] text-[#344768]"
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
                          className="mx-0.5 mt-[7px] text-[11px] leading-[1.7] text-[#b91c1c]"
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
          <div className="pointer-events-none absolute inset-x-2.5 bottom-3 flex h-20 items-end justify-center text-[#7298d6] opacity-90 min-[701px]:inset-x-0 min-[701px]:right-3 min-[701px]:h-32">
            <CampusSkyline />
          </div>
        </div>
      </div>
    </main>
  );
}
