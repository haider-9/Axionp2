'use client';

import Loading from '@/loading';
import { useEffect, useState } from 'react';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { sendSignupCode } from '@/lib/sendSignupCode';

interface OtpVerificationDialogProps {
  onOpenChange: (open: boolean) => void;
  email: string;
  onSuccess: (otp: string) => Promise<boolean>;
}

export function OtpVerificationDialog({ onOpenChange, email, onSuccess }: OtpVerificationDialogProps) {
  const [otp, setOtp] = useState('');
  const [verified, setVerified] = useState(false);
  const [pending, setPending] = useState<'verify' | 'resend' | null>(null);
  const [countdown, setCountdown] = useState(30);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleVerify = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending || !/^\d{6}$/.test(otp)) return;

    setPending('verify');
    try {
      if (!verified) {
        const response = await fetch('/api/otp/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, otp }),
        });
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.error || 'Could not verify the code.');
        setVerified(true);
      }

      if (await onSuccess(otp)) onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not verify the code.');
    } finally {
      setPending(null);
    }
  };

  const resend = async () => {
    if (pending || countdown > 0) return;
    setPending('resend');
    try {
      await sendSignupCode(email);
      setOtp('');
      setVerified(false);
      setCountdown(30);
      toast.success('We sent a new code to your email.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not resend the code.');
    } finally {
      setPending(null);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!pending) onOpenChange(open); }}>
      <DialogContent
        className="sm:max-w-[425px]"
        showCloseButton={!pending}
        onPointerDownOutside={(event) => event.preventDefault()}
        onEscapeKeyDown={(event) => event.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>Verify your email</DialogTitle>
          <DialogDescription>
            Enter the six-digit code sent to <strong className="wrap-anywhere">{email}</strong>.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleVerify} className="space-y-5">
          <div className="flex justify-center">
            <InputOTP
              maxLength={6}
              pattern={REGEXP_ONLY_DIGITS}
              inputMode="numeric"
              autoComplete="one-time-code"
              aria-label="Six-digit email verification code"
              value={otp}
              onChange={setOtp}
              disabled={Boolean(pending) || verified}
            >
              <InputOTPGroup>
                {Array.from({ length: 6 }, (_, index) => (
                  <InputOTPSlot key={index} index={index} className="size-9 text-lg sm:size-11" />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </div>

          <p className="text-center text-sm text-muted-foreground">
            Didn&apos;t receive a code?{' '}
            <button
              type="button"
              onClick={resend}
              disabled={Boolean(pending) || countdown > 0}
              className="font-medium text-brand hover:underline disabled:text-muted-foreground disabled:no-underline"
            >
              {pending === 'resend' ? 'Sending…' : countdown > 0 ? `Resend in ${countdown}s` : 'Resend code'}
            </button>
          </p>

          <Button type="submit" variant="brand" disabled={Boolean(pending) || otp.length !== 6} className="w-full">
            {pending === 'verify' && <Loading inline sizeFactor={0.13} tone="inherit" decorative />}
            {pending === 'verify' ? 'Verifying…' : verified ? 'Finish registration' : 'Verify and create account'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
