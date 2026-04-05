import { useState, useEffect } from 'react';
import { 
  Package, 
  Search,
  Eye,
  Copy,
  Check
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useOrders } from '@/hooks/useOrders';
import { useAssets } from '@/hooks/useAssets';
import type { User, Order, DigitalAsset } from '@/types';

interface OrdersProps {
  user: User;
  isAdmin: boolean;
}

export function Orders({ user, isAdmin }: OrdersProps) {
  const { getCustomerOrders, getAllOrders } = useOrders();
  const { getAssetsByOrder } = useAssets();
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderAssets, setOrderAssets] = useState<DigitalAsset[]>([]);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    if (isAdmin) {
      setOrders(getAllOrders());
    } else {
      setOrders(getCustomerOrders(user.id));
    }
  }, [user.id, isAdmin, getCustomerOrders, getAllOrders]);

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
    const assets = getAssetsByOrder(order.id);
    setOrderAssets(assets);
  };

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const filteredOrders = orders.filter(order => 
    order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    order.items.some(item => item.productName.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-gaming text-3xl font-bold mb-2">
              {isAdmin ? 'All Orders' : 'My Orders'}
            </h1>
            <p className="text-muted-foreground">
              {isAdmin ? 'Manage all customer orders' : 'Track and manage your purchases'}
            </p>
          </div>
          
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search orders..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Orders List */}
        <Card className="glass-card">
          <CardContent className="p-0">
            {filteredOrders.length > 0 ? (
              <div className="divide-y divide-border">
                {filteredOrders.map((order) => (
                  <div 
                    key={order.id}
                    className="p-4 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-secondary/30 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Package className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">Order #{order.id.slice(-6).toUpperCase()}</p>
                          <Badge 
                            variant="outline"
                            className={`
                              ${order.status === 'completed' ? 'status-completed' : ''}
                              ${order.status === 'pending' ? 'status-pending' : ''}
                              ${order.status === 'cancelled' ? 'status-cancelled' : ''}
                            `}
                          >
                            {order.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString()} • {order.items.length} items • ${order.totalAmount.toFixed(2)}
                        </p>
                        {isAdmin && (
                          <p className="text-xs text-muted-foreground">
                            {order.customerName} ({order.customerEmail})
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewOrder(order)}
                      >
                        <Eye className="mr-2 h-4 w-4" />
                        View Details
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No orders found</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Order Details Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-gaming">
              Order Details #{selectedOrder?.id.slice(-6).toUpperCase()}
            </DialogTitle>
          </DialogHeader>
          
          {selectedOrder && (
            <div className="space-y-6">
              {/* Order Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Order Date</p>
                  <p className="font-medium">{new Date(selectedOrder.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge 
                    variant="outline"
                    className={`
                      ${selectedOrder.status === 'completed' ? 'status-completed' : ''}
                      ${selectedOrder.status === 'pending' ? 'status-pending' : ''}
                      ${selectedOrder.status === 'cancelled' ? 'status-cancelled' : ''}
                    `}
                  >
                    {selectedOrder.status}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Payment Status</p>
                  <p className="font-medium capitalize">{selectedOrder.paymentStatus}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Delivery Status</p>
                  <p className="font-medium capitalize">{selectedOrder.deliveryStatus}</p>
                </div>
              </div>

              {/* Order Items */}
              <div>
                <h4 className="font-semibold mb-3">Items</h4>
                <div className="space-y-3">
                  {selectedOrder.items.map((item) => (
                    <div 
                      key={item.id}
                      className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50"
                    >
                      <img 
                        src={item.productImage} 
                        alt={item.productName}
                        className="w-12 h-12 rounded object-cover"
                      />
                      <div className="flex-1">
                        <p className="font-medium">{item.productName}</p>
                        {item.variantName && (
                          <p className="text-sm text-muted-foreground">{item.variantName}</p>
                        )}
                        <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-bold">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Delivered Assets */}
              {orderAssets.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-3">Delivered Credentials</h4>
                  <div className="space-y-3">
                    {orderAssets.map((asset, index) => (
                      <Card key={asset.id} className="bg-secondary/50">
                        <CardContent className="p-4 space-y-2">
                          <p className="text-sm font-medium">Account {index + 1}</p>
                          
                          {asset.credentials.email && (
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex-1 min-w-0">
                                <p className="text-xs text-muted-foreground">Email</p>
                                <p className="text-sm font-mono truncate">{asset.credentials.email}</p>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleCopy(asset.credentials.email!, `email-${index}`)}
                              >
                                {copiedField === `email-${index}` ? (
                                  <Check className="h-4 w-4 text-emerald-400" />
                                ) : (
                                  <Copy className="h-4 w-4" />
                                )}
                              </Button>
                            </div>
                          )}
                          
                          {asset.credentials.password && (
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex-1 min-w-0">
                                <p className="text-xs text-muted-foreground">Password</p>
                                <p className="text-sm font-mono truncate">{asset.credentials.password}</p>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleCopy(asset.credentials.password!, `password-${index}`)}
                              >
                                {copiedField === `password-${index}` ? (
                                  <Check className="h-4 w-4 text-emerald-400" />
                                ) : (
                                  <Copy className="h-4 w-4" />
                                )}
                              </Button>
                            </div>
                          )}
                          
                          {asset.credentials.key && (
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex-1 min-w-0">
                                <p className="text-xs text-muted-foreground">Key</p>
                                <p className="text-sm font-mono truncate">{asset.credentials.key}</p>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleCopy(asset.credentials.key!, `key-${index}`)}
                              >
                                {copiedField === `key-${index}` ? (
                                  <Check className="h-4 w-4 text-emerald-400" />
                                ) : (
                                  <Copy className="h-4 w-4" />
                                )}
                              </Button>
                            </div>
                          )}
                          
                          {asset.credentials.instructions && (
                            <div>
                              <p className="text-xs text-muted-foreground">Instructions</p>
                              <p className="text-sm">{asset.credentials.instructions}</p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Total */}
              <div className="flex items-center justify-between pt-4 border-t border-border">
                <p className="font-semibold">Total</p>
                <p className="font-gaming text-xl font-bold text-primary">
                  ${selectedOrder.totalAmount.toFixed(2)}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
