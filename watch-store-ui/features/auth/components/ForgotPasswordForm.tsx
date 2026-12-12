'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { authService } from '@/features/auth/services/auth.service';

const steps = ['Email', 'Xác minh OTP', 'Mật khẩu mới'];
const titles = ['Quên mật khẩu', 'Nhập mã xác minh', 'Đặt mật khẩu mới'];
const inputClass = 'mt-2 w-full rounded-lg border border-stone-200 px-4 py-3 text-sm outline-none focus:border-[#9a7b3c] focus:ring-1 focus:ring-[#9a7b3c]';

export default function ForgotPasswordForm() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [otpVersion, setOtpVersion] = useState(0);

  async function run(action: () => Promise<void>) {
    if (pending) return;
    setPending(true);
    setError('');
    setNotice('');
    try {
      await action();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Yêu cầu thất bại. Vui lòng thử lại.');
    } finally {
      setPending(false);
    }
  }

  async function sendOtp(address: string) {
    await authService.sendPasswordResetOtp({ email: address });
    setEmail(address);
    setOtpVersion((current) => current + 1);
    setStep(1);
    setNotice('Nếu email đã đăng ký, bạn sẽ nhận được mã xác minh gồm 6 chữ số.');
  }

  function changeEmail() {
    setResetToken('');
    setError('');
    setNotice('');
    setStep(0);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    void run(async () => {
      if (step === 0) {
        await sendOtp(String(fields.get('email') ?? '').trim());
      } else if (step === 1) {
        const otpCode = String(fields.get('otpCode') ?? '').trim();
        if (!/^[0-9]{6}$/.test(otpCode)) {
          setError('Vui lòng nhập đúng 6 chữ số.');
          return;
        }
        const verified = await authService.verifyPasswordResetOtp({ email, otpCode });
        if (!verified.resetToken) throw new Error('Không nhận được mã đặt lại mật khẩu. Vui lòng yêu cầu mã mới.');
        setResetToken(verified.resetToken);
        setStep(2);
      } else {
        const newPassword = String(fields.get('newPassword') ?? '');
        if (newPassword !== fields.get('confirmPassword')) {
          setError('Hai mật khẩu chưa khớp.');
          return;
        }
        await authService.resetPassword({ resetToken, newPassword });
        setResetToken('');
        router.replace('/login?passwordReset=1');
      }
    });
  }

  return (
    <section className="min-w-0 p-6 text-[#0f1f3d] sm:p-10 lg:p-12">
      <Link href="/login" className="text-sm font-semibold text-[#8a6a2d] hover:underline">← Về trang đăng nhập</Link>
      <ol aria-label="Các bước đặt lại mật khẩu" className="mt-7 grid grid-cols-3 gap-2 text-xs sm:text-sm">
        {steps.map((label, index) => (
          <li key={label} aria-current={index === step ? 'step' : undefined}
            className={`border-t-2 pt-2 ${index <= step ? 'border-[#9a7b3c] font-semibold' : 'border-stone-200 text-stone-500'}`}>
            {label}
          </li>
        ))}
      </ol>
      <h1 className="mt-6 font-display text-3xl sm:text-4xl">{titles[step]}</h1>
      <p className="mt-3 break-words text-sm text-stone-600">
        {step === 0 && 'Nhập địa chỉ email bạn đã dùng để đăng ký tài khoản.'}
        {step === 1 && <>Kiểm tra hộp thư của <strong>{email}</strong>. Mã có hiệu lực trong 5 phút.</>}
        {step === 2 && 'Nhập mật khẩu mới và xác nhận để hoàn tất.'}
      </p>
      <form key={step} onSubmit={submit} className="mt-6 space-y-4">
        <fieldset disabled={pending} className="space-y-4">
          {step === 0 && <label className="block text-sm font-semibold">
            Email đăng ký
            <input className={inputClass} type="email" name="email" autoComplete="email" defaultValue={email} required />
          </label>}
          {step === 1 && <label className="block text-sm font-semibold">
            Mã OTP
            <input key={otpVersion} className={`${inputClass} font-mono tracking-[0.35em]`} name="otpCode" inputMode="numeric"
              autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required />
          </label>}
          {step === 2 && (
            <>
              <label className="block text-sm font-semibold">
                Mật khẩu mới
                <input className={inputClass} name="newPassword" type="password" autoComplete="new-password"
                  minLength={6} required aria-describedby="reset-password-hint" />
                <span id="reset-password-hint" className="mt-1 block text-xs font-normal text-stone-600">Tối thiểu 6 ký tự.</span>
              </label>
              <label className="block text-sm font-semibold">
                Nhập lại mật khẩu mới
                <input className={inputClass} name="confirmPassword" type="password" autoComplete="new-password" required />
              </label>
            </>
          )}
        </fieldset>
        {notice && <p role="status" className="rounded-lg bg-stone-50 p-3 text-sm text-stone-700">{notice}</p>}
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button type="submit" disabled={pending}
          className="w-full rounded-full bg-[#0f1f3d] px-5 py-3 text-sm font-semibold text-white hover:bg-[#16305c] disabled:opacity-60">
          {pending ? 'Đang xử lý…' : ['Gửi mã xác minh', 'Xác nhận mã', 'Lưu mật khẩu mới'][step]}
        </button>
      </form>
      {step > 0 && <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-[#8a6a2d]">
        <button type="button" disabled={pending} className="hover:underline disabled:opacity-60"
          onClick={() => void run(async () => {
            await sendOtp(email);
            setResetToken('');
          })}>
          {step === 1 ? 'Gửi lại mã' : 'Yêu cầu mã mới'}
        </button>
        <button type="button" disabled={pending} className="hover:underline disabled:opacity-60" onClick={changeEmail}>Đổi email</button>
      </div>}
    </section>
  );
}
