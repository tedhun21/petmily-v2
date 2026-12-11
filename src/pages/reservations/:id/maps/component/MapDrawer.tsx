import { useState, type RefObject } from 'react';

import useMeasure from '@/hooks/useMeasure';
import useCoords from '@/hooks/useCoords';
import Button from '@/components/ui/atoms/Button/Button';
import Box from '@/components/ui/Box';
import Flex from '@/components/ui/Flex';
import type { GeocodeResponse } from '../hooks/useGeocode';
import Header from '@/components/headers/Header';
import Text from '@/components/ui/atoms/Text/Text';
import { LocateFixed, Map, MapPin, X } from 'lucide-react';

// TODO
interface MapsDrawerProps {
  containerRef: RefObject<HTMLElement | null>;
  address?: string | null;
  map: any;
  geocode?: GeocodeResponse | null;
}

export default function MapDrawer({ containerRef, address, map, geocode }: MapsDrawerProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [contentRef, contentBounds] = useMeasure();
  const headerHeight = 52;

  const { latitude, longitude } = useCoords();

  // const expandedHeight = useMemo(
  //   () => Math.min((contentBounds?.height ?? 0) + headerHeight, window.innerHeight - headerHeight),
  //   [contentBounds?.height],
  // );

  // const onDragEnd = (event: any, info: any) => {
  //   // info : {point, offset, velocity}
  //   // offset: 드래그 시작점에서 종료 지점까지 이동한 거리,

  //   // 드래그의 Y 좌표 이동량을 기준으로 드로어 상태 결정
  //   const dragDistance = info.offset.y;

  //   if (dragDistance > 80) {
  //     setIsOpen(false);
  //   } else if (dragDistance < -80) {
  //     setIsOpen(true);
  //   }
  // };

  // const handleMarkerCenter = () => {
  //   const { naver } = window as any;

  //   const centerPosition = new naver.maps.LatLng(geocode.addresses[0].y - 0.005, geocode.addresses[0].x);

  //   // 지도 중심 변경
  //   map.setCenter(centerPosition);
  //   map.setZoom(15);
  // };

  const handleMyLocation = () => {
    const { kakao } = window as any;

    const myPosition = new kakao.maps.LatLng(latitude, longitude);

    //   <div style="width: 20px; height: 20px; border-radius: 50%; background-color: #237EFF" />
    // <span>📍</span>

    const customOverlay = new kakao.maps.CustomOverlay({
      position: myPosition,
      content: `<div style="width: 20px; height: 20px; border-radius: 50%; background-color: #237EFF" />`,
    });

    // 새 마커 추가
    customOverlay.setMap(map);

    // 지도 중심 이동
    map.setCenter(myPosition);
    map.setZoom(15);
  };

  // const handleRouteSearch = () => {
  //   if (geocode && address) {
  //     const startLng = longitude; // 현재 위치 경도
  //     const startLat = latitude; // 현재 위치 위도

  //     // 목적지 경도 및 위도 가져오기
  //     const endLng = geocode.addresses[0]?.x;
  //     const endLat = geocode.addresses[0]?.y;

  //     if (!startLng || !startLat || !endLng || !endLat) {
  //       console.error('경로를 계산할 수 없습니다. 필요한 좌표가 없습니다.');
  //       return;
  //     }

  //     // 출발지와 도착지 이름 설정 (주소 또는 임의 문자열)
  //     const startPlace = '내위치'; // 출발지명
  //     const endPlace = address || '도착지'; // 도착지명

  //     // URL 생성
  //     const url = `https://map.naver.com/v5/directions/${startLng},${startLat},${startPlace},,/${endLng},${endLat},${endPlace},,/-/transit`;

  //     // 새 탭에서 열기
  //     window.open(url, '_blank');
  //   } else {
  //     console.error('Geocode 또는 Address 데이터가 부족합니다.');
  //   }
  // };

  // TODO: Drawer?
  return (
    <span>hi</span>
    // <Drawer
    //   containerRef={containerRef}
    //   defaultOpen
    //   placement="bottom"
    //   peekSize={50}
    //   withBackdrop={false}
    //   dimmed={false}
    // >
    //   <Drawer.Content asChild>
    //     <Box $p="md">
    //       <Header>
    //         <Header.Center>
    //           <Drawer.Trigger asChild>
    //             <Button type="button" variant="transparent">
    //               open
    //             </Button>
    //           </Drawer.Trigger>
    //         </Header.Center>

    //         <Header.Right>
    //           <Drawer.Close>
    //             <Button type="button" variant="secondary" size="icon" rounded="full">
    //               <X />
    //             </Button>
    //           </Drawer.Close>
    //         </Header.Right>
    //       </Header>

    //       <Text>{address}</Text>
    //       <Flex $gap="sm">
    //         <Button css={{ flex: 1 }}>
    //           <Flex $dir="col" $align="center" $gap="md">
    //             <MapPin />
    //             <Text>주소 위치</Text>
    //           </Flex>
    //         </Button>
    //         <Button type="button" onClick={handleMyLocation} css={{ flex: 1 }}>
    //           <Flex $dir="col" $align="center" $gap="md">
    //             <LocateFixed />
    //             <Text>내 위치</Text>
    //           </Flex>
    //         </Button>
    //         <Button css={{ flex: 1 }}>
    //           <Map />
    //           <Text>길 찾기</Text>
    //         </Button>
    //       </Flex>
    //     </Box>
    //   </Drawer.Content>
    // </Drawer>
  );
}
