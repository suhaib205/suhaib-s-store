import { useState } from 'react';
import { 
  User, 
  Mail, 
  Save,
  Camera
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { User as UserType } from '@/types';

interface ProfileProps {
  user: UserType;
  onUpdateProfile: (updates: Partial<UserType>) => void;
}

export function Profile({ user, onUpdateProfile }: ProfileProps) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async () => {
    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    
    onUpdateProfile({ name, email });
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto">
          <h1 className="font-gaming text-3xl font-bold mb-8">My Profile</h1>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="font-gaming">Profile Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Avatar */}
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-10 w-10 text-primary" />
                  </div>
                  <button className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                    <Camera className="h-4 w-4 text-primary-foreground" />
                  </button>
                </div>
                <div>
                  <p className="font-semibold">{user.name}</p>
                  <p className="text-sm text-muted- capitalize">{user.role}</p>
                </div>
              </div>

              {/* Form */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Full Name</Label>
                  <div className="relative mt-1">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="email">Email</Label>
                  <div className="relative mt-1">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="role">Account Type</Label>
                  <Input
                    id="role"
                    value={user.role === 'admin' ? 'Administrator' : 'Customer'}
                    disabled
                    className="mt-1 bg-secondary/50"
                  />
                </div>

                <div>
                  <Label htmlFor="joined">Member Since</Label>
                  <Input
                    id="joined"
                    value={new Date(user.createdAt).toLocaleDateString()}
                    disabled
                    className="mt-1 bg-secondary/50"
                  />
                </div>
              </div>

              <Button 
                onClick={handleSave}
                disabled={isLoading || (name === user.name && email === user.email)}
                className="w-full bg-primary hover:bg-primary/90"
              >
                <Save className="mr-2 h-4 w-4" />
                {isLoading ? 'Saving...' : 'Save Changes'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
