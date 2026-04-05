import { useState, useEffect } from 'react';
import { 
  Gamepad2, 
  Music, 
  Key, 
  Monitor, 
  Sparkles,
  ChevronRight,
  Star,
  ShoppingCart,
  TrendingUp,
  Shield,
  Zap
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { useProducts } from '@/hooks/useProducts';
import type { Product, ProductCategory } from '@/types';

interface StoreFrontProps {
  onProductClick: (productId: string) => void;
  onAddToCart: (productId: string, variantId?: string) => void;
}

const categories: { id: ProductCategory; name: string; icon: React.ElementType }[] = [
  { id: 'gaming', name: 'Gaming', icon: Gamepad2 },
  { id: 'subscription', name: 'Subscriptions', icon: Music },
  { id: 'software', name: 'Software', icon: Monitor },
  { id: 'keys', name: 'Game Keys', icon: Key },
];

export function StoreFront({ onProductClick, onAddToCart }: StoreFrontProps) {
  const { products, getFeaturedProducts, getProductsByCategory, isLoading } = useProducts();
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'all'>('all');
  const [displayedProducts, setDisplayedProducts] = useState<Product[]>([]);

  useEffect(() => {
    if (selectedCategory === 'all') {
      setDisplayedProducts(products.filter(p => p.isActive));
    } else {
      setDisplayedProducts(getProductsByCategory(selectedCategory));
    }
  }, [selectedCategory, products, getProductsByCategory]);

  const featuredProducts = getFeaturedProducts();

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
        
        <div className="container mx-auto px-4 py-16 md:py-24 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Hero Content */}
            <div className="space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
                <Sparkles className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-primary">Trusted by 10,000+ customers</span>
              </div>
              
              <h1 className="font-gaming text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                Your Ultimate{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
                  Digital Assets
                </span>{' '}
                Marketplace
              </h1>
              
              <p className="text-lg text-muted-foreground max-w-xl mx-auto lg:mx-0">
                Get instant access to premium gaming accounts, subscriptions, and software keys 
                at unbeatable prices. Secure, fast, and reliable.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Button 
                  size="lg" 
                  className="bg-primary hover:bg-primary/90 glow-button"
                  onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  Shop Now
                </Button>
                <Button 
                  variant="outline" 
                  size="lg"
                  onClick={() => document.getElementById('featured')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  View Featured
                  <ChevronRight className="ml-2 h-5 w-5" />
                </Button>
              </div>
              
              {/* Stats */}
              <div className="flex items-center justify-center lg:justify-start gap-8 pt-4">
                <div className="text-center">
                  <p className="font-gaming text-2xl font-bold text-primary">50K+</p>
                  <p className="text-xs text-muted-foreground">Products Sold</p>
                </div>
                <div className="w-px h-10 bg-border" />
                <div className="text-center">
                  <p className="font-gaming text-2xl font-bold text-primary">4.9</p>
                  <p className="text-xs text-muted-foreground">Rating</p>
                </div>
                <div className="w-px h-10 bg-border" />
                <div className="text-center">
                  <p className="font-gaming text-2xl font-bold text-primary">24/7</p>
                  <p className="text-xs text-muted-foreground">Support</p>
                </div>
              </div>
            </div>
            
            {/* Hero Visual */}
            <div className="relative hidden lg:block">
              <div className="relative z-10 grid grid-cols-2 gap-4">
                {featuredProducts.slice(0, 4).map((product, index) => (
                  <div 
                    key={product.id}
                    className={`glass-card rounded-xl overflow-hidden hover-lift cursor-pointer ${
                      index === 1 || index === 2 ? 'translate-y-8' : ''
                    }`}
                    onClick={() => onProductClick(product.id)}
                  >
                    <div className="aspect-square relative">
                      <img 
                        src={product.image} 
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
                      <div className="absolute bottom-2 left-2 right-2">
                        <p className="text-xs font-medium truncate">{product.name}</p>
                        <p className="text-sm font-bold text-primary">${product.price}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Decorative Elements */}
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-primary/20 rounded-full blur-2xl" />
              <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-accent/20 rounded-full blur-2xl" />
            </div>
          </div>
        </div>
      </section>

      {/* Features Bar */}
      <section className="border-y border-border bg-secondary/30">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: Zap, title: 'Instant Delivery', desc: 'Get your products immediately' },
              { icon: Shield, title: 'Secure Payment', desc: '100% secure checkout' },
              { icon: TrendingUp, title: 'Best Prices', desc: 'Competitive pricing' },
              { icon: Star, title: 'Premium Quality', desc: 'Verified products only' },
            ].map((feature, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <feature.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold">{feature.title}</h4>
                  <p className="text-xs text-muted-foreground">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section id="featured" className="py-16">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="font-gaming text-2xl md:text-3xl font-bold">Featured Products</h2>
                <p className="text-muted-foreground">Handpicked premium digital assets</p>
              </div>
              <Button 
                variant="ghost" 
                onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}
              >
                View All
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {featuredProducts.map(product => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  onClick={() => onProductClick(product.id)}
                  onAddToCart={(e) => {
                    e.stopPropagation();
                    onAddToCart(product.id);
                  }}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Products Section */}
      <section id="products" className="py-16">
        <div className="container mx-auto px-4">
          {/* Section Header */}
          <div className="text-center mb-12">
            <h2 className="font-gaming text-2xl md:text-3xl font-bold mb-4">Browse Our Collection</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Explore our wide range of digital assets. From gaming accounts to premium subscriptions, 
              we have everything you need.
            </p>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            <Button
              variant={selectedCategory === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory('all')}
              className={selectedCategory === 'all' ? 'bg-primary' : ''}
            >
              All Products
            </Button>
            {categories.map(category => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory(category.id)}
                className={selectedCategory === category.id ? 'bg-primary' : ''}
              >
                <category.icon className="mr-2 h-4 w-4" />
                {category.name}
              </Button>
            ))}
          </div>

          {/* Products Grid */}
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="glass-card rounded-xl overflow-hidden animate-pulse">
                  <div className="aspect-square bg-secondary" />
                  <div className="p-4 space-y-2">
                    <div className="h-4 bg-secondary rounded w-3/4" />
                    <div className="h-4 bg-secondary rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : displayedProducts.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {displayedProducts.map(product => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  onClick={() => onProductClick(product.id)}
                  onAddToCart={(e) => {
                    e.stopPropagation();
                    onAddToCart(product.id);
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-muted-foreground">No products found in this category.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

// Product Card Component
interface ProductCardProps {
  product: Product;
  onClick: () => void;
  onAddToCart: (e: React.MouseEvent) => void;
}

function ProductCard({ product, onClick, onAddToCart }: ProductCardProps) {
  return (
    <Card 
      className="glass-card overflow-hidden cursor-pointer hover-lift group"
      onClick={onClick}
    >
      <div className="aspect-square relative overflow-hidden">
        <img 
          src={product.image} 
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        
        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {product.isFeatured && (
            <Badge className="bg-primary text-primary-foreground">
              <Sparkles className="h-3 w-3 mr-1" />
              Featured
            </Badge>
          )}
          {product.originalPrice && (
            <Badge variant="destructive" className="bg-red-500/80">
              Sale
            </Badge>
          )}
        </div>
        
        {/* Stock Badge */}
        {product.stock < 10 && (
          <div className="absolute top-2 right-2">
            <Badge variant="outline" className="border-amber-500 text-amber-400">
              Low Stock
            </Badge>
          </div>
        )}
        
        {/* Quick Add Button */}
        <Button
          size="icon"
          className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-primary hover:bg-primary/90"
          onClick={onAddToCart}
        >
          <ShoppingCart className="h-4 w-4" />
        </Button>
      </div>
      
      <CardContent className="p-4">
        <h3 className="font-semibold text-sm truncate mb-1">{product.name}</h3>
        <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{product.shortDescription}</p>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-primary">${product.price}</span>
            {product.originalPrice && (
              <span className="text-xs text-muted-foreground line-through">
                ${product.originalPrice}
              </span>
            )}
          </div>
          
          <div className="flex items-center gap-1">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
            <span className="text-xs">{product.rating}</span>
          </div>
        </div>
        
        {product.variants && product.variants.length > 0 && (
          <p className="text-xs text-muted-foreground mt-2">
            {product.variants.length} variants available
          </p>
        )}
      </CardContent>
    </Card>
  );
}
