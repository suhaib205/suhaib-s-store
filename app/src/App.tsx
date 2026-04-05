import { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { StoreFront } from '@/pages/StoreFront';
import { ProductDetails } from '@/pages/ProductDetails';
import { Cart } from '@/pages/Cart';
import { Checkout } from '@/pages/Checkout';
import { Login } from '@/pages/Login';
import { Register } from '@/pages/Register';
import { Dashboard } from '@/pages/Dashboard';
import { AdminDashboard } from '@/pages/AdminDashboard';
import { Orders } from '@/pages/Orders';
import { Profile } from '@/pages/Profile';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import Database from '@/lib/db';

type Page = 
  | 'home' 
  | 'product' 
  | 'cart' 
  | 'checkout' 
  | 'login' 
  | 'register' 
  | 'dashboard' 
  | 'admin' 
  | 'orders' 
  | 'profile';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const { user, isAuthenticated, isAdmin, login, logout, register } = useAuth();
  const { cart, itemCount, addToCart, removeFromCart, updateQuantity, clearCart, isInCart, getCartItem } = useCart();
  const cartActions = { cart, itemCount, addToCart, removeFromCart, updateQuantity, clearCart, isInCart, getCartItem };

  // Initialize database
  useEffect(() => {
    Database.initialize();
  }, []);

  // Navigation handlers
  const navigateTo = (page: Page, productId?: string) => {
    setCurrentPage(page);
    if (productId) {
      setSelectedProductId(productId);
    }
    window.scrollTo(0, 0);
  };

  // Handle add to cart
  const handleAddToCart = (productId: string, variantId?: string) => {
    const product = Database.getProductById(productId);
    if (!product) return;

    const variant = product.variants?.find(v => v.id === variantId);
    addToCart(product, variant);
    toast.success('Added to cart!', {
      description: `${product.name} ${variant ? `(${variant.name})` : ''}`,
    });
  };

  // Handle login
  const handleLogin = async (email: string, password: string) => {
    const result = await login(email, password);
    if (result.success) {
      toast.success('Welcome back!');
      navigateTo('home');
    } else {
      toast.error(result.message || 'Login failed');
    }
    return result;
  };

  // Handle register
  const handleRegister = async (email: string, password: string, name: string) => {
    const result = await register(email, password, name);
    if (result.success) {
      toast.success('Account created successfully!');
      navigateTo('home');
    } else {
      toast.error(result.message || 'Registration failed');
    }
    return result;
  };

  // Handle logout
  const handleLogout = () => {
    logout();
    clearCart();
    toast.success('Logged out successfully');
    navigateTo('home');
  };

  // Render current page
  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return (
          <StoreFront 
            onProductClick={(id) => navigateTo('product', id)} 
            onAddToCart={handleAddToCart}
          />
        );
      
      case 'product':
        return selectedProductId ? (
          <ProductDetails 
            productId={selectedProductId}
            onBack={() => navigateTo('home')}
            onAddToCart={handleAddToCart}
          />
        ) : null;
      
      case 'cart':
        return (
          <Cart 
            cart={cartActions}
            onContinueShopping={() => navigateTo('home')}
            onCheckout={() => navigateTo('checkout')}
          />
        );
      
      case 'checkout':
        return isAuthenticated ? (
          <Checkout 
            cart={cart}
            user={user!}
            onOrderComplete={() => {
              clearCart();
              navigateTo('orders');
            }}
          />
        ) : (
          <Login 
            onLogin={handleLogin}
            onNavigateToRegister={() => navigateTo('register')}
            onBack={() => navigateTo('cart')}
          />
        );
      
      case 'login':
        return (
          <Login 
            onLogin={handleLogin}
            onNavigateToRegister={() => navigateTo('register')}
            onBack={() => navigateTo('home')}
          />
        );
      
      case 'register':
        return (
          <Register 
            onRegister={handleRegister}
            onNavigateToLogin={() => navigateTo('login')}
            onBack={() => navigateTo('home')}
          />
        );
      
      case 'dashboard':
        return isAdmin ? (
          <AdminDashboard onNavigate={navigateTo} />
        ) : (
          <Dashboard 
            user={user!}
            onNavigate={navigateTo}
          />
        );
      
      case 'admin':
        return isAdmin ? (
          <AdminDashboard onNavigate={navigateTo} />
        ) : (
          <StoreFront 
            onProductClick={(id) => navigateTo('product', id)} 
            onAddToCart={handleAddToCart}
          />
        );
      
      case 'orders':
        return isAuthenticated ? (
          <Orders 
            user={user!}
            isAdmin={isAdmin}
          />
        ) : (
          <Login 
            onLogin={handleLogin}
            onNavigateToRegister={() => navigateTo('register')}
            onBack={() => navigateTo('home')}
          />
        );
      
      case 'profile':
        return isAuthenticated ? (
          <Profile 
            user={user!}
            onUpdateProfile={(updates) => {
              // Handle profile update
              toast.success('Profile updated');
            }}
          />
        ) : (
          <Login 
            onLogin={handleLogin}
            onNavigateToRegister={() => navigateTo('register')}
            onBack={() => navigateTo('home')}
          />
        );
      
      default:
        return (
          <StoreFront 
            onProductClick={(id) => navigateTo('product', id)} 
            onAddToCart={handleAddToCart}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header 
        isAuthenticated={isAuthenticated}
        isAdmin={isAdmin}
        user={user}
        cartItemCount={cart.itemCount}
        onNavigate={navigateTo}
        onLogout={handleLogout}
      />
      
      <main className="min-h-[calc(100vh-200px)]">
        {renderPage()}
      </main>
      
      <Footer onNavigate={navigateTo} />
      <Toaster 
        position="top-right"
        toastOptions={{
          style: {
            background: 'hsl(220 15% 8%)',
            border: '1px solid hsl(220 15% 20%)',
            color: 'hsl(0 0% 98%)',
          },
        }}
      />
    </div>
  );
}

export default App;
