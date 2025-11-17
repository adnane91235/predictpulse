import { useEffect, useState } from 'react';
import { ComposableMap, Geographies, Geography, Marker, ZoomableGroup } from 'react-simple-maps';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin, Users, DollarSign, Globe, TrendingUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const geoUrl = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

interface GeoData {
  countryCode: string;
  country: string;
  userCount: number;
  volume: number;
  coordinates: [number, number];
}

export const UserGeoMap = () => {
  const [geoData, setGeoData] = useState<GeoData[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCountries, setTotalCountries] = useState(0);
  const [selectedCountry, setSelectedCountry] = useState<GeoData | null>(null);

  useEffect(() => {
    fetchGeoData();
  }, []);

  const fetchGeoData = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('admin-user-geo');

      if (error) throw error;

      setGeoData(data.geoDistribution || []);
      setTotalCountries(data.totalCountries || 0);
    } catch (error) {
      console.error('Error fetching geo data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCountryColor = (volume: number) => {
    const maxVolume = Math.max(...geoData.map(d => d.volume));
    const intensity = volume / maxVolume;
    
    if (intensity > 0.7) return 'hsl(var(--chart-1))';
    if (intensity > 0.4) return 'hsl(var(--chart-2))';
    if (intensity > 0.2) return 'hsl(var(--chart-3))';
    return 'hsl(var(--chart-4))';
  };

  const getMarkerSize = (userCount: number) => {
    const maxUsers = Math.max(...geoData.map(d => d.userCount));
    return 3 + (userCount / maxUsers) * 12;
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-[500px] w-full" />
      </div>
    );
  }

  const totalVolume = geoData.reduce((sum, d) => sum + d.volume, 0);
  const avgVolumePerCountry = totalCountries > 0 ? Math.round(totalVolume / totalCountries) : 0;

  return (
    <div className="space-y-8">
      {/* Premium Stats Overview */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card className="relative overflow-hidden border-border/40 bg-gradient-to-br from-card via-card to-blue-500/5 backdrop-blur shadow-lg hover:shadow-xl transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl group-hover:bg-blue-500/20 transition-all duration-500" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 relative">
            <CardTitle className="text-sm font-medium text-muted-foreground">Countries</CardTitle>
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-600/10 flex items-center justify-center">
              <Globe className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-3xl font-bold tracking-tight">{totalCountries}</div>
            <p className="text-xs text-muted-foreground mt-1.5">Active regions</p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-border/40 bg-gradient-to-br from-card via-card to-green-500/5 backdrop-blur shadow-lg hover:shadow-xl transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full blur-3xl group-hover:bg-green-500/20 transition-all duration-500" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 relative">
            <CardTitle className="text-sm font-medium text-muted-foreground">Top Country</CardTitle>
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-green-500/20 to-green-600/10 flex items-center justify-center">
              <MapPin className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-2xl font-bold tracking-tight truncate">{geoData[0]?.country || 'N/A'}</div>
            <p className="text-xs text-muted-foreground mt-1.5">{geoData[0]?.userCount || 0} users</p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-border/40 bg-gradient-to-br from-card via-card to-orange-500/5 backdrop-blur shadow-lg hover:shadow-xl transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl group-hover:bg-orange-500/20 transition-all duration-500" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 relative">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Volume</CardTitle>
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-orange-500/20 to-orange-600/10 flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            </div>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-3xl font-bold tracking-tight">
              ${totalVolume.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground mt-1.5">Across all regions</p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-border/40 bg-gradient-to-br from-card via-card to-purple-500/5 backdrop-blur shadow-lg hover:shadow-xl transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl group-hover:bg-purple-500/20 transition-all duration-500" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 relative">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg Volume/Country</CardTitle>
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-purple-600/10 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-3xl font-bold tracking-tight">
              ${avgVolumePerCountry}
            </div>
            <p className="text-xs text-muted-foreground mt-1.5">Average trading volume</p>
          </CardContent>
        </Card>
      </div>

      {/* Premium Map Card */}
      <Card className="border-border/40 shadow-xl bg-gradient-to-br from-card to-card/50 backdrop-blur overflow-hidden">
        <CardHeader className="border-b border-border/30 bg-muted/20">
          <CardTitle className="text-xl font-semibold">User Distribution Map</CardTitle>
          <CardDescription className="text-sm">
            Geographic distribution of users and their trading activity
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <div className="relative rounded-xl overflow-hidden border border-border/40 bg-muted/20 p-4">
            <ComposableMap
              projection="geoMercator"
              projectionConfig={{
                scale: 140,
              }}
              style={{ width: '100%', height: 'auto' }}
            >
              <ZoomableGroup>
                <Geographies geography={geoUrl}>
                  {({ geographies }) =>
                    geographies.map((geo) => {
                      const countryData = geoData.find(
                        d => d.countryCode === geo.properties.ISO_A2
                      );
                      return (
                        <Geography
                          key={geo.rsmKey}
                          geography={geo}
                          fill={
                            countryData
                              ? getCountryColor(countryData.volume)
                              : 'hsl(var(--muted))'
                          }
                          stroke="hsl(var(--border))"
                          strokeWidth={0.5}
                          style={{
                            default: { outline: 'none' },
                            hover: {
                              fill: 'hsl(var(--primary))',
                              outline: 'none',
                              cursor: 'pointer',
                            },
                            pressed: { outline: 'none' },
                          }}
                          onMouseEnter={() => {
                            if (countryData) setSelectedCountry(countryData);
                          }}
                          onMouseLeave={() => setSelectedCountry(null)}
                        />
                      );
                    })
                  }
                </Geographies>

                {/* Markers for countries with data */}
                {geoData.map((data) => (
                  <Marker key={data.countryCode} coordinates={data.coordinates}>
                    <circle
                      r={getMarkerSize(data.userCount)}
                      fill="hsl(var(--primary))"
                      fillOpacity={0.6}
                      stroke="hsl(var(--primary-foreground))"
                      strokeWidth={1}
                      className="animate-pulse"
                    />
                  </Marker>
                ))}
              </ZoomableGroup>
            </ComposableMap>

            {/* Premium Hover Tooltip */}
            {selectedCountry && (
              <div className="absolute top-6 right-6 bg-gradient-to-br from-card to-card/95 backdrop-blur-xl border border-border/40 rounded-xl p-5 shadow-2xl min-w-[220px] animate-fade-in">
                <div className="flex items-center gap-2 mb-3">
                  <MapPin className="h-4 w-4 text-primary" />
                  <h4 className="font-semibold text-lg">{selectedCountry.country}</h4>
                </div>
                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between items-center p-2 rounded-lg bg-muted/30">
                    <span className="text-muted-foreground flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5" />
                      Users:
                    </span>
                    <Badge variant="secondary" className="font-semibold">{selectedCountry.userCount}</Badge>
                  </div>
                  <div className="flex justify-between items-center p-2 rounded-lg bg-muted/30">
                    <span className="text-muted-foreground flex items-center gap-1.5">
                      <DollarSign className="h-3.5 w-3.5" />
                      Volume:
                    </span>
                    <Badge variant="secondary" className="font-semibold">${selectedCountry.volume.toLocaleString()}</Badge>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Premium Legend */}
          <div className="mt-6 flex items-center justify-center gap-6 text-sm bg-muted/20 p-4 rounded-xl border border-border/30">
            <div className="flex items-center gap-2.5">
              <div className="w-5 h-5 rounded-md shadow-sm" style={{ backgroundColor: 'hsl(var(--chart-1))' }} />
              <span className="font-medium">High Volume</span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-5 h-5 rounded-md shadow-sm" style={{ backgroundColor: 'hsl(var(--chart-2))' }} />
              <span className="font-medium">Medium</span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-5 h-5 rounded-md shadow-sm" style={{ backgroundColor: 'hsl(var(--chart-3))' }} />
              <span className="font-medium">Low</span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-5 h-5 rounded-md shadow-sm" style={{ backgroundColor: 'hsl(var(--muted))' }} />
              <span className="font-medium text-muted-foreground">No Activity</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Premium Top Countries List */}
      <Card className="border-border/40 shadow-lg bg-gradient-to-br from-card to-card/50 backdrop-blur overflow-hidden">
        <CardHeader className="border-b border-border/30 bg-muted/20">
          <CardTitle className="text-xl font-semibold">Top Countries by Volume</CardTitle>
          <CardDescription className="text-sm">Leading regions by trading activity</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-3">
            {geoData.slice(0, 10).map((data, index) => {
              const isTop3 = index < 3;
              const gradientColors = [
                'from-yellow-500/10 to-yellow-500/5 border-yellow-500/20',
                'from-gray-400/10 to-gray-400/5 border-gray-400/20',
                'from-orange-600/10 to-orange-600/5 border-orange-600/20',
              ];
              
              return (
                <div 
                  key={data.countryCode} 
                  className={`flex items-center justify-between p-4 rounded-xl border backdrop-blur transition-all duration-300 hover:scale-[1.02] hover:shadow-md ${
                    isTop3 
                      ? `bg-gradient-to-r ${gradientColors[index]}` 
                      : 'bg-muted/20 border-border/30 hover:bg-muted/40'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`flex items-center justify-center w-10 h-10 rounded-xl font-bold text-lg ${
                      isTop3 
                        ? 'bg-gradient-to-br from-primary/20 to-primary/10 text-primary' 
                        : 'bg-muted text-muted-foreground'
                    }`}>
                      #{index + 1}
                    </div>
                    <div className="flex items-center gap-3">
                      <MapPin className={`h-5 w-5 ${isTop3 ? 'text-primary' : 'text-muted-foreground'}`} />
                      <div>
                        <div className="font-semibold text-base">{data.country}</div>
                        <div className="text-sm text-muted-foreground flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5" />
                          {data.userCount} users
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-xl tracking-tight">${data.volume.toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">trading volume</div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
