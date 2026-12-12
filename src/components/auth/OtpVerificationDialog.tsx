'use client';

import Loading from '@/loading';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';

interface OtpVerificationDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    email: string;
    onSuccess: (otp: string) => void;
    onResend: () => Promise<boolean>;
}

export function OtpVerificationDialog({
    open,
    onOpenChange,
    email,
    onSuccess,
    onResend,
}: OtpVerificationDialogProps) {
    const [otp, setOtp] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isResending, setIsResending] = useState(false);
    const [countdown, setCountdown] = useState(30);

    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (open && countdown > 0) {
            timer = setTimeout(() => setCountdown(countdown - 1), 1000);
        }
        return () => clearTimeout(timer);
    }, [countdown, open]);

    const handleVerify = async () => {
        if (otp.length !== 6) {
            toast.error('Please enter a valid 6-digit OTP');
            return;
        }

        setIsLoading(true);
        try {
            const response = await fetch('/api/otp/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, otp }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to verify OTP');
            }

            toast.success('Email verified successfully!');
            onSuccess(otp);
            onOpenChange(false);
        } catch (error) {
            console.error('OTP verification error:', error);
            toast.error(error instanceof Error ? error.message : 'Failed to verify OTP');
        } finally {
            setIsLoading(false);
        }
    };

    const handleResendOtp = async () => {
        if (countdown > 0) return;

        setIsResending(true);
        try {
            const success = await onResend();
            if (success) {
                setCountdown(30);
                toast.success('New OTP sent to your email');
            }
        } catch (error) {
            console.error('Resend OTP error:', error);
            toast.error('Failed to resend OTP. Please try again.');
        } finally {
            setIsResending(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle className="text-center text-2xl font-bold">Verify Your Email</DialogTitle>
                    <p className="text-center text-muted-foreground text-sm">
                        We&apos;ve sent a 6-digit code to <span className="font-medium">{email}</span>
                    </p>
                </DialogHeader>

                <div className="flex flex-col space-y-6 py-4">
                    <div className="flex justify-center">
                        <InputOTP
                            maxLength={6}
                            value={otp}
                            onChange={(value) => setOtp(value)}
                        >
                            <InputOTPGroup className="flex gap-2">
                                {Array(6).fill(0).map((_, index) => (
                                    <InputOTPSlot
                                        key={index}
                                        index={index}
                                        className="h-12 w-12 text-lg border-2 rounded-lg"
                                    />
                                ))}
                            </InputOTPGroup>

                        </InputOTP>
                    </div>

                    <div className="text-center text-sm">
                        <p className="text-muted-foreground">
                            Didn&apos;t receive a code?{' '}
                            <button
                                type="button"
                                onClick={handleResendOtp}
                                disabled={isResending || countdown > 0}
                                className={`font-medium ${countdown > 0 || isResending ? 'text-muted-foreground' : 'text-primary hover:underline'}`}
                            >
                                {isResending ? (
                                    <span className="inline-flex items-center">
                                        <Loading inline sizeFactor={0.13} tone="inherit" decorative /> Sending...
                                    </span>
                                ) : countdown > 0 ? (
                                    `Resend in ${countdown}s`
                                ) : (
                                    'Resend code'
                                )}
                            </button>
                        </p>
                    </div>

                    <Button
                        type="button"
                        onClick={handleVerify}
                        disabled={isLoading || otp.length !== 6}
                        className="w-full"
                    >
                        {isLoading ? (
                            <>
                                <Loading inline sizeFactor={0.13} tone="inherit" decorative />
                                Verifying...
                            </>
                        ) : (
                            'Verify Email'
                        )}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
