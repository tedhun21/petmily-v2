import { KAKAO_REST_API } from '@/config';
import axios from 'axios';
import { useEffect, useState } from 'react';

export interface GeocodeResponse {
  data: { documents: { x: string; y: string }[] };
  status: number;
}

const GEOCODE_URL = 'https://dapi.kakao.com/v2/local/search/address.json';

// 주소로 좌표 가져오기
export default function useGeocode(address: string | null) {
  const [response, setResponse] = useState<GeocodeResponse | null>(null);

  useEffect(() => {
    if (!address) return;

    const fetchData = async () => {
      try {
        const response = await axios.get(`${GEOCODE_URL}`, {
          params: { query: address },
          headers: { Authorization: `KakaoAK ${KAKAO_REST_API}` },
        });

        setResponse(response);
      } catch (e) {
        console.error(e);
      }
    };

    fetchData();
  }, [address]);

  return { data: response };
}
