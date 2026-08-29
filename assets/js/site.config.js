/* ============================================================
   안느루 — 사이트 공통 설정
   이 파일의 값만 바꾸면 전화번호 · 예약링크 · 지도키가 전부 반영됩니다.
   ============================================================ */
window.SITE = {
  name: '안느루',
  nameEn: 'AN NRU',
  tagline: '安, 느루 — 편안함이 오래도록',

  /* 연락처 */
  phone:  '010-4550-1339',
  phone2: '0507-0380-7176',

  /* 주소 · 좌표 */
  address:      '전북특별자치도 군산시 대야면 서악길 57',
  addressJibun: '전북특별자치도 군산시 대야면 산월리 905-3',
  lat: 35.9519704,
  lng: 126.8121397,

  /* 외부 링크 */
  booking:    'https://booking.naver.com/booking/3/bizes/674569/items/4370586',
  naverPlace: 'https://map.naver.com/p/entry/place/1567404812',
  instagram:  'https://www.instagram.com/an_nru',
  kakao:      'http://pf.kakao.com/_Agxieb',
  blog:       'https://blog.naver.com/gkdisemffp',

  /* 네이버 지도 JS API
     ─ https://console.ncloud.com > Maps > Application 등록 후
       발급받은 Key ID 를 keyId 에 넣으면 실제 지도가 표시됩니다.
     ─ 비워두면 주소 + 바로가기 버튼 형태의 대체 화면이 나옵니다. */
  naverMap: { keyId: '', keyParam: 'ncpKeyId' }
};
