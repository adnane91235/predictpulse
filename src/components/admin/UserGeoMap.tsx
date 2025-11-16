import { useEffect, useState } from 'react';
import { ComposableMap, Geographies, Geography, Marker, ZoomableGroup } from 'react-simple-maps';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin, Users, DollarSign, Globe } from 'lucide-react';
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

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Countries</CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCountries}</div>
            <p className="text-xs text-muted-foreground">Active regions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Country</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{geoData[0]?.country || 'N/A'}</div>
            <p className="text-xs text-muted-foreground">{geoData[0]?.userCount || 0} users</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Volume</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${geoData.reduce((sum, d) => sum + d.volume, 0).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Across all regions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Volume/Country</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${totalCountries > 0 ? Math.round(geoData.reduce((sum, d) => sum + d.volume, 0) / totalCountries) : 0}
            </div>
            <p className="text-xs text-muted-foreground">Average trading volume</p>
          </CardContent>
        </Card>
      </div>

      {/* Map */}
      <Card>
        <CardHeader>
          <CardTitle>User Distribution Map</CardTitle>
          <CardDescription>
            Geographic distribution of users and their trading activity
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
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
                    />
                  </Marker>
                ))}
              </ZoomableGroup>
            </ComposableMap>

            {/* Hover tooltip */}
            {selectedCountry && (
              <div className="absolute top-4 right-4 bg-card border rounded-lg p-4 shadow-lg min-w-[200px]">
                <h4 className="font-semibold mb-2">{selectedCountry.country}</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Users:</span>
                    <Badge variant="secondary">{selectedCountry.userCount}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Volume:</span>
                    <Badge variant="secondary">${selectedCountry.volume.toLocaleString()}</Badge>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Legend */}
          <div className="mt-4 flex items-center justify-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded" style={{ backgroundColor: 'hsl(var(--chart-1))' }} />
              <span>High Volume</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded" style={{ backgroundColor: 'hsl(var(--chart-2))' }} />
              <span>Medium</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded" style={{ backgroundColor: 'hsl(var(--chart-3))' }} />
              <span>Low</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded" style={{ backgroundColor: 'hsl(var(--muted))' }} />
              <span>No Activity</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Top Countries Table */}
      <Card>
        <CardHeader>
          <CardTitle>Top Countries by Volume</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {geoData.slice(0, 10).map((data, index) => (
              <div key={data.countryCode} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <div className="text-lg font-bold text-muted-foreground w-6">#{index + 1}</div>
                  <div>
                    <div className="font-medium">{data.country}</div>
                    <div className="text-sm text-muted-foreground">{data.userCount} users</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-lg">${data.volume.toLocaleString()}</div>
                  <div className="text-sm text-muted-foreground">trading volume</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
