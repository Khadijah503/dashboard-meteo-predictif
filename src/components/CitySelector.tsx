
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin } from 'lucide-react';

interface WeatherData {
  city: string;
  temp_celsius: number;
  humidity_pct: number;
  wind_speed_ms: number;
  pressure: number;
  datetime: string;
  weather_description: string;
}

interface CitySelectorProps {
  data: WeatherData[] | null;
  selectedCity: string;
  onCityChange: (city: string) => void;
}

export const CitySelector = ({ data, selectedCity, onCityChange }: CitySelectorProps) => {
  if (!data || data.length === 0) {
    return null;
  }

  // Extraire les villes uniques
  const cities = Array.from(new Set(data.map(item => item.city))).sort();

  return (
    <div className="flex items-center gap-3 mb-6">
      <div className="flex items-center gap-2">
        <MapPin className="w-5 h-5 text-blue-600" />
        <span className="font-medium text-gray-700">Ville sélectionnée:</span>
      </div>
      <Select value={selectedCity} onValueChange={onCityChange}>
        <SelectTrigger className="w-48">
          <SelectValue placeholder="Choisir une ville" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Toutes les villes</SelectItem>
          {cities.map((city) => (
            <SelectItem key={city} value={city}>
              {city}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
