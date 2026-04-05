import { useEffect, useState } from 'react';
import { 
  Package, 
  ShoppingBag, 
  CreditCard, 
  TrendingUp,
  Clock,
  ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useOrders } from '@/hooks/useOrders';
import type { User, Order } from '@/types';

interface DashboardProps {
  user: User;
  onNavigate: (page: 'orders' | 'home') => void;
}

export function Dashboard({ user, onNavigate }: DashboardProps) {
  const { getCustomerOrders } = useOrders();
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalSpent: 0,
    pendingOrders: 0,
    completedOrders: 0,
  });

  useEffect(() => {
    const customerOrders = getCustomerOrders(user.id);
    setOrders(customerOrders.slice(0, 5));

    const totalSpent = customerOrders
      .filter(o => o.status === 'completed')
      .reduce((sum, o) => sum + o.totalAmount, 0);

    setStats({
      totalOrders: customerOrders.length,
      totalSpent,
      pendingOrders: customerOrders.filter(o => o.status === 'pending').length,
      completedOrders: customerOrders.filter(o => o.status === 'completed').length,
    });
  }, [user.id, getCustomerOrders]);

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-gaming text-3xl font-bold mb-2">My Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {user.name}</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={ShoppingBag}
            title="Total Orders"
            value={stats.totalOrders.toString()}
            color="primary"
          />
          <StatCard
            icon={CreditCard}
            title="Total Spent"
            value={`$${stats.totalSpent.toFixed(2)}`}
            color="accent"
          />
          <StatCard
            icon={Clock}
            title="Pending"
            value={stats.pendingOrders.toString()}
            color="amber"
          />
          <StatCard
            icon={TrendingUp}
            title="Completed"
            value={stats.completedOrders.toString()}
            color="emerald"
          />
        </div>

        {/* Recent Orders */}
        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="font-gaming">Recent Orders</CardTitle>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => onNavigate('orders')}
            >
              View All
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            {orders.length > 0 ? (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div 
                    key={order.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-secondary/50"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Package className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">Order #{order.id.slice(-6).toUpperCase()}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString()} • {order.items.length} items
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-gaming font-bold">${order.totalAmount.toFixed(2)}</p>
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
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">No orders yet</p>
                <Button onClick={() => onNavigate('home')} className="bg-primary">
                  Start Shopping
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

interface StatCardProps {
  icon: React.ElementType;
  title: string;
  value: string;
  color: string;
}

function StatCard({ icon: Icon, title, value, color }: StatCardProps) {
  const colorClasses: Record<string, string> = {
    primary: 'bg-primary/10 text-primary',
    accent: 'bg-blue-500/10 text-blue-400',
    amber: 'bg-amber-500/10 text-amber-400',
    emerald: 'bg-emerald-500/10 text-emerald-400',
  };

  return (
    <Card className="glass-card">
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorClasses[color]}`}>
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">{title}</p>
            <p className="font-gaming text-xl font-bold">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
