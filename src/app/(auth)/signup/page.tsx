'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
interface F {
  email: string;
  password: string;
  businessName: string;
  ownerName: string;
  phone: string;
}
interface E {
  email?: string;
  password?: string;
  businessName?: string;
  ownerName?: string;
  phone?: string;
}
function validate(f: F): E {
  const e: E = {};
  if (!f.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/))
    e.email = 'Enter a valid email';
  if (f.password.length < 8)
    e.password = 'Password must be at least 8 characters';
  if (f.businessName.trim().length < 2)
    e.businessName = 'Business name is too short';
  if (f.ownerName.trim().length < 2) e.ownerName = 'Owner name is too short';
  if (f.phone && !f.phone.match(/^[6-9]\d{9}$/))
    e.phone = 'Enter a valid 10-digit number';
  return e;
}
export default function SignupPage() {
  const { signup } = useAuth();
  const [form, setForm] = useState<F>({
    email: '',
    password: '',
    businessName: '',
    ownerName: '',
    phone: '',
  });
  const [errors, setErrors] = useState<E>({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const set = (k: keyof F) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((p) => ({ ...p, [k]: e.target.value }));
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }));
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError('');
    const ve = validate(form);
    if (Object.keys(ve).length > 0) {
      setErrors(ve);
      return;
    }
    setLoading(true);
    try {
      await signup(form);
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'Signup failed');
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-brand-600 shadow-lg mb-4">
            <span className="text-white text-2xl font-bold">B</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            Create your account
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Start billing smarter in 2 minutes
          </p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          {apiError && (
            <div className="bg-red-50 border border-red-100 rounded-xl p-3 mb-4 text-sm text-red-600">
              {apiError}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Business Details
              </p>
              <div className="space-y-3">
                <Input
                  label="Business / Shop Name"
                  placeholder="Sharma General Store"
                  value={form.businessName}
                  onChange={set('businessName')}
                  error={errors.businessName}
                  autoFocus
                />
                <Input
                  label="Your Name"
                  placeholder="Ramesh Sharma"
                  value={form.ownerName}
                  onChange={set('ownerName')}
                  error={errors.ownerName}
                />
                <Input
                  label="Mobile Number"
                  type="tel"
                  placeholder="9876543210"
                  value={form.phone}
                  onChange={set('phone')}
                  error={errors.phone}
                  hint="Optional – for WhatsApp alerts"
                  prefix="+91"
                  maxLength={10}
                />
              </div>
            </div>
            <hr className="border-gray-100" />
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Account Credentials
              </p>
              <div className="space-y-3">
                <Input
                  label="Email address"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={form.email}
                  onChange={set('email')}
                  error={errors.email}
                />
                <Input
                  label="Password"
                  type="password"
                  placeholder="Min. 8 characters"
                  autoComplete="new-password"
                  value={form.password}
                  onChange={set('password')}
                  error={errors.password}
                />
              </div>
            </div>
            <Button
              type="submit"
              fullWidth
              size="lg"
              loading={loading}
              className="mt-2"
            >
              Create Free Account
            </Button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-3">
            Already have an account?{' '}
            <Link
              href="/login"
              className="text-brand-600 font-medium hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
