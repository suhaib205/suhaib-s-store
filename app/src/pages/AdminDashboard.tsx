import { useState } from 'react';
import { 
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Database as DatabaseIcon,
  DollarSign,
  Activity,
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  LogOut,
  Key,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useProducts } from '@/hooks/useProducts';
import { useOrders } from '@/hooks/useOrders';
import { useAssets } from '@/hooks/useAssets';
import { toast } from 'sonner';
import type { Product, ProductCategory, DigitalAsset, Order } from '@/types';
import Database from '@/lib/db';

interface AdminDashboardProps {
  onNavigate: (page: 'home' | 'orders') => void;
}

type AdminTab = 'dashboard' | 'products' | 'orders' | 'inventory' | 'customers';

export function AdminDashboard({ onNavigate }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const { products, createProduct, updateProduct, deleteProduct } = useProducts();
  const { orders, getOrderStats } = useOrders();
  const { assets, createAsset, deleteAsset } = useAssets();

  const stats = {
    products: products.length,
    orders: orders.length,
    customers: Database.getUsers().filter(u => u.role === 'customer').length,
    assets: assets.length,
    revenue: getOrderStats().totalRevenue,
    pendingOrders: orders.filter(o => o.status === 'pending').length,
  };

  return (
    <div className="min-h-screen">
      {/* Admin Header */}
      <div className="border-b border-border bg-secondary/50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                <LayoutDashboard className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="font-gaming text-xl font-bold">Admin Dashboard</h1>
                <p className="text-xs text-muted-foreground">Manage your store</p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => onNavigate('home')}>
              <LogOut className="mr-2 h-4 w-4" />
              Exit Admin
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-5 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <nav className="space-y-1">
              {[
                { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
                { id: 'products', label: 'Products', icon: Package },
                { id: 'orders', label: 'Orders', icon: ShoppingCart },
                { id: 'inventory', label: 'Inventory', icon: Database },
                { id: 'customers', label: 'Customers', icon: Users },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as AdminTab)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    activeTab === item.id
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-secondary'
                  }`}
                >
                  <item.icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-4">
            {activeTab === 'dashboard' && <DashboardTab stats={stats} />}
            {activeTab === 'products' && <ProductsTab products={products} onCreate={createProduct} onUpdate={updateProduct} onDelete={deleteProduct} />}
            {activeTab === 'orders' && <OrdersTab orders={orders} />}
            {activeTab === 'inventory' && <InventoryTab assets={assets} products={products} onCreate={createAsset} onDelete={deleteAsset} />}
            {activeTab === 'customers' && <CustomersTab />}
          </div>
        </div>
      </div>
    </div>
  );
}

// Dashboard Tab
function DashboardTab({ stats }: { stats: any }) {
  const recentOrders = Database.getOrders().slice(0, 5);
  const lowStockProducts = Database.getProducts().filter(p => p.stock < 10);

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <StatCard icon={DollarSign} title="Total Revenue" value={`$${stats.revenue.toFixed(2)}`} color="emerald" />
        <StatCard icon={ShoppingCart} title="Total Orders" value={stats.orders.toString()} color="primary" />
        <StatCard icon={Package} title="Products" value={stats.products.toString()} color="blue" />
        <StatCard icon={Users} title="Customers" value={stats.customers.toString()} color="purple" />
        <StatCard icon={Database} title="Assets" value={stats.assets.toString()} color="amber" />
        <StatCard icon={Activity} title="Pending" value={stats.pendingOrders.toString()} color="red" />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="font-gaming text-lg">Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            {recentOrders.length > 0 ? (
              <div className="space-y-3">
                {recentOrders.map((order) => (
                  <div key={order.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                    <div>
                      <p className="font-medium text-sm">#{order.id.slice(-6).toUpperCase()}</p>
                      <p className="text-xs text-muted-foreground">{order.customerName}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-sm">${order.totalAmount.toFixed(2)}</p>
                      <Badge variant="outline" className="text-xs">
                        {order.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">No orders yet</p>
            )}
          </CardContent>
        </Card>

        {/* Low Stock Alert */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="font-gaming text-lg flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-amber-400" />
              Low Stock Alert
            </CardTitle>
          </CardHeader>
          <CardContent>
            {lowStockProducts.length > 0 ? (
              <div className="space-y-3">
                {lowStockProducts.map((product) => (
                  <div key={product.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                    <div className="flex items-center gap-3">
                      <img src={product.image} alt={product.name} className="w-10 h-10 rounded object-cover" />
                      <div>
                        <p className="font-medium text-sm">{product.name}</p>
                        <p className="text-xs text-muted-foreground">Stock: {product.stock}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="border-amber-500 text-amber-400">
                      Low Stock
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">All products well stocked</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Products Tab
function ProductsTab({ 
  products, 
  onCreate, 
  onUpdate, 
  onDelete 
}: { 
  products: Product[]; 
  onCreate: (data: any) => Product;
  onUpdate: (id: string, data: any) => Product | null;
  onDelete: (id: string) => boolean;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    shortDescription: '',
    price: '',
    category: 'gaming' as ProductCategory,
    stock: '',
    image: '',
    features: '',
  });

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmit = () => {
    const data = {
      name: formData.name,
      description: formData.description,
      shortDescription: formData.shortDescription,
      price: parseFloat(formData.price),
      category: formData.category,
      stock: parseInt(formData.stock),
      image: formData.image || 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=500&h=500&fit=crop',
      features: formData.features.split('\n').filter(f => f.trim()),
      isActive: true,
      isFeatured: false,
      rating: 4.5,
      reviewsCount: 0,
    };

    if (editingProduct) {
      onUpdate(editingProduct.id, data);
      toast.success('Product updated');
    } else {
      onCreate(data);
      toast.success('Product created');
    }

    setIsAddDialogOpen(false);
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      shortDescription: '',
      price: '',
      category: 'gaming',
      stock: '',
      image: '',
      features: '',
    });
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      shortDescription: product.shortDescription,
      price: product.price.toString(),
      category: product.category,
      stock: product.stock.toString(),
      image: product.image,
      features: product.features.join('\n'),
    });
    setIsAddDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)} className="bg-primary">
          <Plus className="mr-2 h-4 w-4" />
          Add Product
        </Button>
      </div>

      <div className="grid gap-4">
        {filteredProducts.map((product) => (
          <Card key={product.id} className="glass-card">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <img src={product.image} alt={product.name} className="w-16 h-16 rounded-lg object-cover" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold truncate">{product.name}</h3>
                    <Badge variant="outline" className="capitalize text-xs">{product.category}</Badge>
                    {product.stock < 10 && (
                      <Badge variant="outline" className="border-amber-500 text-amber-400 text-xs">Low Stock</Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground truncate">{product.shortDescription}</p>
                  <div className="flex items-center gap-4 mt-1">
                    <span className="font-bold text-primary">${product.price}</span>
                    <span className="text-sm text-muted-foreground">Stock: {product.stock}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(product)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-destructive"
                    onClick={() => {
                      onDelete(product.id);
                      toast.success('Product deleted');
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-gaming">
              {editingProduct ? 'Edit Product' : 'Add New Product'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Name</Label>
              <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
            </div>
            <div>
              <Label>Short Description</Label>
              <Input value={formData.shortDescription} onChange={(e) => setFormData({...formData, shortDescription: e.target.value})} />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Price</Label>
                <Input type="number" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} />
              </div>
              <div>
                <Label>Stock</Label>
                <Input type="number" value={formData.stock} onChange={(e) => setFormData({...formData, stock: e.target.value})} />
              </div>
            </div>
            <div>
              <Label>Category</Label>
              <Select value={formData.category} onValueChange={(v) => setFormData({...formData, category: v as ProductCategory})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gaming">Gaming</SelectItem>
                  <SelectItem value="subscription">Subscription</SelectItem>
                  <SelectItem value="software">Software</SelectItem>
                  <SelectItem value="keys">Keys</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Image URL</Label>
              <Input value={formData.image} onChange={(e) => setFormData({...formData, image: e.target.value})} placeholder="https://..." />
            </div>
            <div>
              <Label>Features (one per line)</Label>
              <Textarea value={formData.features} onChange={(e) => setFormData({...formData, features: e.target.value})} />
            </div>
            <Button onClick={handleSubmit} className="w-full bg-primary">
              {editingProduct ? 'Update Product' : 'Create Product'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Orders Tab
function OrdersTab({ orders }: { orders: Order[] }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filteredOrders = orders.filter(o => 
    o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    o.customerName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search orders..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="grid gap-4">
        {filteredOrders.map((order) => (
          <Card key={order.id} className="glass-card">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">#{order.id.slice(-6).toUpperCase()}</p>
                    <Badge 
                      variant="outline"
                      className={`
                        ${order.status === 'completed' ? 'status-completed' : ''}
                        ${order.status === 'pending' ? 'status-pending' : ''}
                      `}
                    >
                      {order.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{order.customerName} • {order.customerEmail}</p>
                  <p className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="font-gaming font-bold text-lg text-primary">${order.totalAmount.toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground">{order.items.length} items</p>
                  <Button variant="ghost" size="sm" onClick={() => setSelectedOrder(order)}>
                    <Eye className="h-4 w-4 mr-1" />
                    View
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Order Details Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-gaming">Order #{selectedOrder?.id.slice(-6).toUpperCase()}</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Customer</p>
                  <p className="font-medium">{selectedOrder.customerName}</p>
                  <p className="text-sm">{selectedOrder.customerEmail}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge variant="outline" className={selectedOrder.status === 'completed' ? 'status-completed' : 'status-pending'}>
                    {selectedOrder.status}
                  </Badge>
                </div>
              </div>
              <div>
                <p className="font-semibold mb-2">Items</p>
                <div className="space-y-2">
                  {selectedOrder.items.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 p-2 rounded bg-secondary/50">
                      <img src={item.productImage} alt={item.productName} className="w-10 h-10 rounded object-cover" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">{item.productName}</p>
                        {item.variantName && <p className="text-xs text-muted-foreground">{item.variantName}</p>}
                      </div>
                      <p className="font-medium">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-between pt-4 border-t border-border">
                <p className="font-semibold">Total</p>
                <p className="font-gaming text-xl font-bold text-primary">${selectedOrder.totalAmount.toFixed(2)}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Inventory Tab
function InventoryTab({ 
  assets, 
  products, 
  onCreate, 
  onDelete 
}: { 
  assets: DigitalAsset[]; 
  products: Product[];
  onCreate: (data: any) => DigitalAsset;
  onDelete: (id: string) => boolean;
}) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [credentials, setCredentials] = useState({
    email: '',
    password: '',
    username: '',
    key: '',
    link: '',
    instructions: '',
  });

  const handleAddAsset = () => {
    if (!selectedProduct) {
      toast.error('Please select a product');
      return;
    }

    onCreate({
      productId: selectedProduct,
      credentials,
    });

    toast.success('Asset added successfully');
    setIsAddDialogOpen(false);
    setSelectedProduct('');
    setCredentials({
      email: '',
      password: '',
      username: '',
      key: '',
      link: '',
      instructions: '',
    });
  };

  const availableAssets = assets.filter(a => a.status === 'available');
  const soldAssets = assets.filter(a => a.status === 'sold');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Available: {availableAssets.length} | Sold: {soldAssets.length}</p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)} className="bg-primary">
          <Plus className="mr-2 h-4 w-4" />
          Add Asset
        </Button>
      </div>

      <div className="grid gap-4">
        {assets.map((asset) => {
          const product = products.find(p => p.id === asset.productId);
          return (
            <Card key={asset.id} className="glass-card">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Key className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{product?.name || 'Unknown Product'}</p>
                      <p className="text-xs text-muted-foreground">
                        {asset.credentials.email && `Email: ${asset.credentials.email}`}
                        {asset.credentials.key && `Key: ${asset.credentials.key.slice(0, 20)}...`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge 
                      variant="outline"
                      className={`
                        ${asset.status === 'available' ? 'status-completed' : ''}
                        ${asset.status === 'sold' ? 'status-pending' : ''}
                      `}
                    >
                      {asset.status}
                    </Badge>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      className="text-destructive"
                      onClick={() => {
                        onDelete(asset.id);
                        toast.success('Asset deleted');
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Add Asset Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-gaming">Add New Asset</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Product</Label>
              <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                <SelectTrigger>
                  <SelectValue placeholder="Select product" />
                </SelectTrigger>
                <SelectContent>
                  {products.map((product) => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Email (optional)</Label>
              <Input value={credentials.email} onChange={(e) => setCredentials({...credentials, email: e.target.value})} />
            </div>
            <div>
              <Label>Password (optional)</Label>
              <Input value={credentials.password} onChange={(e) => setCredentials({...credentials, password: e.target.value})} />
            </div>
            <div>
              <Label>Key (optional)</Label>
              <Input value={credentials.key} onChange={(e) => setCredentials({...credentials, key: e.target.value})} />
            </div>
            <div>
              <Label>Instructions (optional)</Label>
              <Textarea value={credentials.instructions} onChange={(e) => setCredentials({...credentials, instructions: e.target.value})} />
            </div>
            <Button onClick={handleAddAsset} className="w-full bg-primary">
              Add Asset
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Customers Tab
function CustomersTab() {
  const customers = Database.getUsers().filter(u => u.role === 'customer');

  return (
    <div className="space-y-6">
      <div className="grid gap-4">
        {customers.map((customer) => (
          <Card key={customer.id} className="glass-card">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold">{customer.name}</p>
                  <p className="text-sm text-muted-foreground">{customer.email}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Joined</p>
                  <p className="text-sm">{new Date(customer.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// Stat Card Component
function StatCard({ icon: Icon, title, value, color }: { icon: any; title: string; value: string; color: string }) {
  const colorClasses: Record<string, string> = {
    primary: 'bg-primary/10 text-primary',
    emerald: 'bg-emerald-500/10 text-emerald-400',
    blue: 'bg-blue-500/10 text-blue-400',
    purple: 'bg-purple-500/10 text-purple-400',
    amber: 'bg-amber-500/10 text-amber-400',
    red: 'bg-red-500/10 text-red-400',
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
