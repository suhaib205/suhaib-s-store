import { useState } from 'react';
import { 
  CreditCard, 
  Lock, 
  Check, 
  ArrowLeft,
  Wallet,
  Building2,
  Bitcoin
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { useOrders } from '@/hooks/useOrders';
import type { CartState, User, OrderItem } from '@/types';
import Database from '@/lib/db';

interface CheckoutProps {
  cart: CartState;
  user: User;
  onOrderComplete: () => void;
}

type PaymentMethod = 'card' | 'paypal' | 'crypto' | 'bank';

export function Checkout({ cart, user, onOrderComplete }: CheckoutProps) {
  const { createOrder } = useOrders();
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [step, setStep] = useState<'details' | 'payment' | 'processing' | 'success'>('details');

  // Form states
  const [email, setEmail] = useState(user.email);
  const [fullName, setFullName] = useState(user.name);

  const handlePlaceOrder = async () => {
    if (!email || !fullName) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsProcessing(true);
    setStep('processing');

    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Create order items
    const orderItems: OrderItem[] = cart.items.map(item => ({
      id: Math.random().toString(36).substring(2, 15),
      productId: item.productId,
      productName: item.product.name,
      productImage: item.product.image,
      variantName: item.selectedVariant?.name,
      price: item.selectedVariant?.price || item.product.price,
      quantity: item.quantity,
    }));

    // Create order
    const order = createOrder({
      customerId: user.id,
      customerName: fullName,
      customerEmail: email,
      items: orderItems,
      paymentMethod: paymentMethod === 'card' ? 'Credit Card' : 
                    paymentMethod === 'paypal' ? 'PayPal' : 
                    paymentMethod === 'crypto' ? 'Cryptocurrency' : 'Bank Transfer',
    });

    // Simulate delivery
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Update order to paid and deliver
    Database.updateOrder(order.id, {
      paymentStatus: 'paid',
      status: 'completed',
      deliveryStatus: 'delivered',
      deliveredAt: new Date().toISOString(),
    });

    // Reserve and deliver assets
    for (const item of orderItems) {
      for (let i = 0; i < item.quantity; i++) {
        const asset = Database.reserveAsset(item.productId, undefined, order.id);
        if (asset) {
          Database.deliverAsset(asset.id, order.id);
        }
      }
    }

    setStep('success');
    setIsProcessing(false);
    
    toast.success('Order placed successfully!', {
      description: `Order #${order.id.slice(-6).toUpperCase()} has been confirmed.`,
    });

    // Delay before redirect
    setTimeout(() => {
      onOrderComplete();
    }, 2000);
  };

  if (step === 'success') {
    return (
      <div className="min-h-screen py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-md mx-auto text-center">
            <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6">
              <Check className="h-12 w-12 text-primary" />
            </div>
            <h1 className="font-gaming text-2xl font-bold mb-2">Order Confirmed!</h1>
            <p className="text-muted-foreground mb-6">
              Your order has been placed successfully. Check your email for the delivery details.
            </p>
            <Button onClick={onOrderComplete} className="bg-primary">
              View My Orders
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'processing') {
    return (
      <div className="min-h-screen py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-md mx-auto text-center">
            <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6 animate-pulse">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
            <h1 className="font-gaming text-2xl font-bold mb-2">Processing Payment...</h1>
            <p className="text-muted-foreground">
              Please wait while we process your payment and prepare your order.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <Button 
          variant="ghost" 
          onClick={() => window.history.back()}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Cart
        </Button>

        <h1 className="font-gaming text-3xl font-bold mb-8">Checkout</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Contact Information */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="font-gaming text-lg">Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4">
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your@email.com"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="fullName">Full Name *</Label>
                    <Input
                      id="fullName"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="John Doe"
                      className="mt-1"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="font-gaming text-lg">Payment Method</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: 'card', name: 'Credit Card', icon: CreditCard },
                    { id: 'paypal', name: 'PayPal', icon: Wallet },
                    { id: 'crypto', name: 'Crypto', icon: Bitcoin },
                    { id: 'bank', name: 'Bank Transfer', icon: Building2 },
                  ].map((method) => (
                    <button
                      key={method.id}
                      onClick={() => setPaymentMethod(method.id as PaymentMethod)}
                      className={`flex items-center gap-3 p-4 rounded-lg border transition-all ${
                        paymentMethod === method.id
                          ? 'border-primary bg-primary/10'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      <method.icon className="h-5 w-5" />
                      <span className="text-sm font-medium">{method.name}</span>
                    </button>
                  ))}
                </div>

                {paymentMethod === 'card' && (
                  <div className="mt-4 space-y-4">
                    <div>
                      <Label htmlFor="cardNumber">Card Number</Label>
                      <Input
                        id="cardNumber"
                        placeholder="1234 5678 9012 3456"
                        className="mt-1"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="expiry">Expiry Date</Label>
                        <Input
                          id="expiry"
                          placeholder="MM/YY"
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="cvv">CVV</Label>
                        <Input
                          id="cvv"
                          placeholder="123"
                          className="mt-1"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div>
            <Card className="glass-card sticky top-24">
              <CardHeader>
                <CardTitle className="font-gaming">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Items */}
                <div className="space-y-3 max-h-48 overflow-y-auto">
                  {cart.items.map((item) => (
                    <div key={`${item.productId}-${item.variantId}`} className="flex gap-3">
                      <div className="w-12 h-12 rounded overflow-hidden flex-shrink-0">
                        <img 
                          src={item.product.image} 
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{item.product.name}</p>
                        {item.selectedVariant && (
                          <p className="text-xs text-muted-foreground">{item.selectedVariant.name}</p>
                        )}
                        <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          ${((item.selectedVariant?.price || item.product.price) * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <Separator />

                {/* Totals */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>${cart.total.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Tax</span>
                    <span>$0.00</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Total</span>
                    <span className="font-gaming text-2xl font-bold text-primary">
                      ${cart.total.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Place Order Button */}
                <Button 
                  className="w-full bg-primary hover:bg-primary/90 glow-button"
                  size="lg"
                  onClick={handlePlaceOrder}
                  disabled={isProcessing}
                >
                  <Lock className="mr-2 h-4 w-4" />
                  {isProcessing ? 'Processing...' : 'Place Order'}
                </Button>

                <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                  <Lock className="h-3 w-3" />
                  <span>Secure SSL Encryption</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
