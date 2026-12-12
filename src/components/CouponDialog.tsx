'use client';

import Loading from '@/loading';
import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Ticket, Check, X } from 'lucide-react';
import { toast } from 'sonner';

interface CouponDialogProps {
  cartItems?: any[];
  totalAmount?: number;
  onCouponApplied?: (couponData: any) => void;
  trigger?: React.ReactNode;
}

export default function CouponDialog({ 
  cartItems = [], 
  totalAmount = 0, 
  onCouponApplied,
  trigger 
}: CouponDialogProps) {
  const [open, setOpen] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [validating, setValidating] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);

  const validateCoupon = async () => {
    if (!couponCode.trim()) {
      toast.error('Please enter a coupon code');
      return;
    }

    setValidating(true);
    try {
      const response = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: couponCode.toUpperCase(),
          cartItems,
          totalAmount
        })
      });

      const data = await response.json();

      if (data.success) {
        setAppliedCoupon(data.data);
        toast.success(data.data.message);
        onCouponApplied?.(data.data);
      } else {
        toast.error(data.error || 'Invalid coupon code');
        setAppliedCoupon(null);
      }
    } catch (error) {
      console.error('Coupon validation error:', error);
      toast.error('Failed to validate coupon');
      setAppliedCoupon(null);
    } finally {
      setValidating(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    onCouponApplied?.(null);
    toast.success('Coupon removed');
  };

  const handleClose = () => {
    setOpen(false);
    // Don't reset coupon state when closing dialog
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" className="flex items-center gap-2">
            <Ticket className="w-4 h-4" />
            Apply Coupon
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Ticket className="w-5 h-5 text-[var(--color-logo)]" />
            Apply Coupon Code
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {!appliedCoupon ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="coupon">Enter Coupon Code</Label>
                <div className="flex gap-2">
                  <Input
                    id="coupon"
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="e.g., SAVE20"
                    className="uppercase"
                    maxLength={20}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        validateCoupon();
                      }
                    }}
                  />
                  <Button 
                    onClick={validateCoupon} 
                    disabled={validating || !couponCode.trim()}
                    className="bg-[var(--color-logo)] hover:bg-[var(--color-logo)]/90"
                  >
                    {validating ? (
                      <><Loading inline sizeFactor={0.13} tone="inherit" decorative /> Applying…</>
                    ) : (
                      'Apply'
                    )}
                  </Button>
                </div>
              </div>

              <div className="text-sm text-gray-600">
                <p>Enter a valid coupon code to get discount on your purchase.</p>
              </div>
            </>
          ) : (
            <Card className="border-green-200 bg-green-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <Check className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-green-800">
                          {appliedCoupon.coupon.code}
                        </span>
                        <Badge variant="secondary" className="bg-green-100 text-green-800">
                          {appliedCoupon.coupon.discountPercent}% OFF
                        </Badge>
                      </div>
                      <p className="text-sm text-green-700">
                        You saved Rs. {appliedCoupon.discountAmount.toLocaleString()}
                      </p>
                      {appliedCoupon.coupon.applicationType !== 'all' && (
                        <p className="text-xs text-green-600">
                          Applied to {appliedCoupon.applicableItems} item(s)
                        </p>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={removeCoupon}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={handleClose}>
              {appliedCoupon ? 'Done' : 'Cancel'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}