import { useCallback, useState } from 'react';
import { buildGoogleMapsUrl } from '../utils/whatsapp.js';

export function useGeolocation() {
  const [location, setLocation] = useState(null);
  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('');

  const requestLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setStatus('error');
      setErrorMessage(
        'Tu navegador no permite obtener ubicación GPS. Escribe tu referencia o pega tu enlace de Google Maps abajo.'
      );
      return;
    }

    setStatus('loading');
    setErrorMessage('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        const url = buildGoogleMapsUrl(lat, lng);
        setLocation({
          lat: Number(lat.toFixed(6)),
          lng: Number(lng.toFixed(6)),
          accuracy: Math.round(position.coords.accuracy || 0),
          url,
        });
        setStatus('success');
      },
      (err) => {
        setStatus('error');
        if (err.code === 1) {
          setErrorMessage(
            'Permiso de ubicación denegado. Puedes activarlo en tu navegador o escribir tu referencia/link manualmente.'
          );
        } else if (err.code === 3) {
          setErrorMessage(
            'Tardó demasiado en obtener el GPS. Intenta de nuevo o escribe tu referencia abajo.'
          );
        } else {
          setErrorMessage(
            'No pudimos detectar tu ubicación. Por favor escribe una referencia o pega tu link de Maps.'
          );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 60000,
      }
    );
  }, []);

  const clearLocation = useCallback(() => {
    setLocation(null);
    setStatus('idle');
    setErrorMessage('');
  }, []);

  return {
    location,
    status,
    errorMessage,
    requestLocation,
    clearLocation,
  };
}
