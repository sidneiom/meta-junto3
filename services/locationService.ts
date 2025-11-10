// Serviço para verificação de localização GPS

import { Location } from '../types';

export interface LocationVerificationResult {
  isWithinRange: boolean;
  distance: number; // em metros
  error?: string;
}

// Calcular distância entre duas coordenadas (fórmula de Haversine)
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371000; // Raio da Terra em metros
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const toRad = (degrees: number): number => {
  return degrees * (Math.PI / 180);
};

export const locationService = {
  // Obter localização atual do usuário
  getCurrentLocation: (): Promise<Location> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocalização não suportada pelo navegador'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            name: 'Localização Atual',
          });
        },
        (error) => {
          let errorMessage = 'Erro ao obter localização';
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = 'Permissão de localização negada';
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = 'Localização indisponível';
              break;
            case error.TIMEOUT:
              errorMessage = 'Tempo limite excedido';
              break;
          }
          reject(new Error(errorMessage));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    });
  },

  // Verificar se o usuário está dentro do raio permitido
  verifyLocation: (
    targetLocation: Location,
    currentLocation: Location,
    radiusMeters: number = 100
  ): LocationVerificationResult => {
    try {
      const distance = calculateDistance(
        targetLocation.latitude,
        targetLocation.longitude,
        currentLocation.latitude,
        currentLocation.longitude
      );

      return {
        isWithinRange: distance <= radiusMeters,
        distance: Math.round(distance),
      };
    } catch (error) {
      console.error('Erro ao verificar localização:', error);
      return {
        isWithinRange: false,
        distance: Infinity,
        error: 'Erro ao verificar localização',
      };
    }
  },

  // Verificar localização do usuário em relação à meta
  verifyGoalLocation: async (
    goalLocation: Location,
    radiusMeters: number = 100
  ): Promise<LocationVerificationResult> => {
    try {
      const currentLocation = await locationService.getCurrentLocation();
      return locationService.verifyLocation(goalLocation, currentLocation, radiusMeters);
    } catch (error) {
      return {
        isWithinRange: false,
        distance: Infinity,
        error: error instanceof Error ? error.message : 'Erro ao verificar localização',
      };
    }
  },

  // Formatar distância para exibição
  formatDistance: (distanceMeters: number): string => {
    if (distanceMeters < 1000) {
      return `${Math.round(distanceMeters)}m`;
    }
    return `${(distanceMeters / 1000).toFixed(2)}km`;
  },
};

