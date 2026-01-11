'use client';
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { TopBar } from '@/components/layout/TopBar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';
import { useSWRConfig } from 'swr';

export default function SettingsPage() {
  const { user } = useAuth();
  const { mutate } = useSWRConfig();
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error'>(
    'success'
  );

  const [formData, setFormData] = useState({
    businessName: user?.businessName || '',
    ownerName: user?.ownerName || '',
    phone: user?.phone || '',
    address: user?.address || '',
    gstin: user?.gstin || '',
    upiId: user?.upiId || '',
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    try {
      const response = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setMessage('Profile updated successfully!');
        setMessageType('success');
        // Update the auth context
        mutate('/api/auth/me');
      } else {
        const error = await response.json();
        setMessage(error.error || 'Failed to update profile');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('Something went wrong. Please try again.');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Spinner className="h-7 w-7" />
      </div>
    );
  }

  return (
    <div>
      <TopBar title="Account Information" />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-5 space-y-4">
        <Card>
          <div className="p-4 sm:p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Business Information
            </h2>

            {message && (
              <div
                className={`mb-4 p-3 rounded-xl text-sm ${
                  messageType === 'success'
                    ? 'bg-green-50 text-green-700 border border-green-100'
                    : 'bg-red-50 text-red-700 border border-red-100'
                }`}
              >
                {message}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Business Name"
                  value={formData.businessName}
                  onChange={(e) =>
                    handleInputChange('businessName', e.target.value)
                  }
                  required
                />
                <Input
                  label="Owner Name"
                  value={formData.ownerName}
                  onChange={(e) =>
                    handleInputChange('ownerName', e.target.value)
                  }
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Phone Number"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder="+91 98765 43210"
                />
                <Input
                  label="GSTIN"
                  value={formData.gstin}
                  onChange={(e) => handleInputChange('gstin', e.target.value)}
                  placeholder="29ABCDE1234C1ZV"
                />
              </div>

              <Input
                label="Business Address"
                value={formData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                placeholder="123 Main St, City, State - 123456"
              />

              <div className="border-t border-gray-100 pt-4">
                <h3 className="text-md font-semibold text-gray-900 mb-3">
                  UPI Payment Settings
                </h3>
                <p className="text-sm text-gray-500 mb-4">
                  Configure your UPI ID to enable UPI payments on invoices
                </p>

                <Input
                  label="UPI ID"
                  value={formData.upiId}
                  onChange={(e) => handleInputChange('upiId', e.target.value)}
                  placeholder="yourname@ybl"
                  hint="Enter your UPI ID (e.g., yourname@ybl, yourname@okicici, etc.)"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="submit"
                  loading={isLoading}
                  disabled={!formData.businessName || !formData.ownerName}
                  className="flex-1"
                >
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </Card>

        <Card>
          <div className="p-4 sm:p-6">
            <h3 className="text-md font-semibold text-gray-900 mb-3">
              Account Information
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Email</span>
                <span className="text-gray-900">{user.email}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Member Since</span>
                <span className="text-gray-900">
                  {new Date(user.createdAt).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
