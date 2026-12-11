import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import useGeocode from './hooks/useGeocode';
import { KAKAO_JS_KEY } from '@/config';
import MapDrawer from './component/MapDrawer';

const KAKAO_MAPS_URL = 'https://dapi.kakao.com/v2/maps/sdk.js';

export default function MapsPage() {
  const [params] = useSearchParams();

  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const [mapObj, setMapObj] = useState(null);

  const address = params.get('address');

  // 주소(address)로 위도(latitude) 경도(longitude) 불러오기
  const { data: geocode } = useGeocode(address);

  useEffect(() => {
    if (geocode && geocode.status === 200 && geocode.data.documents.length > 0) {
      if (!mapRef.current) return;

      const script = document.createElement('script');
      script.type = 'text/javascript';
      script.src = `${KAKAO_MAPS_URL}?appkey=${KAKAO_JS_KEY}&autoload=false`;
      script.async = true;

      document.head.appendChild(script);

      script.onload = () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { kakao } = window as any;

        if (!kakao) return;

        kakao.maps.load(() => {
          const geoLat = geocode.data.documents[0].y;
          const geoLng = geocode.data.documents[0].x;
          const centerPosition = new kakao.maps.LatLng(geoLat, geoLng);

          const map = new kakao.maps.Map(mapRef.current, {
            center: centerPosition,
            level: 3,
          });

          new kakao.maps.Marker({
            position: centerPosition,
            map,
          });

          setMapObj(map);
        });
      };
    }
  }, [geocode]);

  return (
    <div ref={containerRef} style={{ position: 'relative', height: '100%', overflow: 'hidden' }}>
      <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
      <MapDrawer containerRef={containerRef} address={address} map={mapObj} geocode={geocode} />
    </div>
  );
}
