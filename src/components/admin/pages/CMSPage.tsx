import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Edit, Trash2, Eye } from 'lucide-react';

const mockBanners = [
  { id: '1', title: 'Welcome Bonus', content: 'Get $10 free on signup!', active: true, slot: 'top', starts: '2024-01-01', ends: '2024-12-31' },
  { id: '2', title: 'Maintenance Notice', content: 'System upgrade tonight', active: false, slot: 'modal', starts: '2024-01-15', ends: '2024-01-16' },
];

export function CMSPage() {
  const [activeTab, setActiveTab] = useState('banners');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">CMS</h1>
          <p className="text-muted-foreground">Manage content and announcements</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="banners">Banners</TabsTrigger>
          <TabsTrigger value="pages">Static Pages</TabsTrigger>
          <TabsTrigger value="announcements">Announcements</TabsTrigger>
        </TabsList>

        <TabsContent value="banners" className="space-y-4">
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Create Banner</CardTitle>
                <Button size="sm" className="gap-2">
                  <Plus className="w-4 h-4" />
                  New Banner
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bannerTitle">Title</Label>
                  <Input id="bannerTitle" placeholder="Banner title" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bannerSlot">Slot</Label>
                  <Input id="bannerSlot" placeholder="top, modal, bottom" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="bannerContent">Content</Label>
                <Textarea id="bannerContent" placeholder="Banner message" rows={3} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bannerStart">Start Date</Label>
                  <Input id="bannerStart" type="datetime-local" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bannerEnd">End Date</Label>
                  <Input id="bannerEnd" type="datetime-local" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg">Active Banners</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {mockBanners.map((banner) => (
                <div key={banner.id} className="flex items-center justify-between p-4 rounded-lg border border-border/50 bg-muted/20">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">{banner.title}</h3>
                      <Badge variant={banner.active ? 'default' : 'secondary'}>
                        {banner.active ? 'Active' : 'Inactive'}
                      </Badge>
                      <Badge variant="outline">{banner.slot}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{banner.content}</p>
                    <p className="text-xs text-muted-foreground">
                      {banner.starts} → {banner.ends}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pages">
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg">Static Pages</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-sm text-muted-foreground text-center py-8">
                Static page editor coming soon
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="announcements">
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg">Announcements</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-sm text-muted-foreground text-center py-8">
                Announcements manager coming soon
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
