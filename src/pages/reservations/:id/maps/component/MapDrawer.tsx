import type { RefObject } from 'react';
import type { GeocodeResponse } from '../hooks/useGeocode';

interface MapsDrawerProps {
  containerRef: RefObject<HTMLElement | null>;
  address?: string | null;
  map: any;
  geocode?: GeocodeResponse | null;
}

export default function MapDrawer(_props: MapsDrawerProps) {
  return <span>hi</span>;
}
