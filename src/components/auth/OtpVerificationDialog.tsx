'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Loader2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';

interface OtpVerificationDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    email: string;
    onSuccess: () => void;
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
    const router = useRouter();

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
            onSuccess();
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
                        We've sent a 6-digit code to <span className="font-medium">{email}</span>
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
                            Didn't receive a code?{' '}
                            <button
                                type="button"
                                onClick={handleResendOtp}
                                disabled={isResending || countdown > 0}
                                className={`font-medium ${countdown > 0 || isResending ? 'text-muted-foreground' : 'text-primary hover:underline'}`}
                            >
                                {isResending ? (
                                    <span className="inline-flex items-center">
                                        <Loader2 className="mr-1 h-3 w-3 animate-spin" /> Sending...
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
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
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
