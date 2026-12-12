import Loading from '@/loading';
import { Suspense } from 'react';
import ResetPasswordForm from '@/components/auth/ResetPasswordForm';

export const metadata = {
  title: 'Reset Password',
  description: 'Set a new password',
};

function ResetPasswordContent() {
  return <ResetPasswordForm />;
}

export default function ResetPasswordPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md">
        <Suspense fallback={
          <div className="flex justify-center items-center p-8">
            <Loading sizeFactor={0.3} />
          </div>
        }>
          <ResetPasswordContent />
        </Suspense>
      </div>
    </main>
  );
}
