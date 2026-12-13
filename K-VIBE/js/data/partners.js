// Affiliate links. Replace YOUR_AFFILIATE_ID after joining each program.
// These are booking sites travellers already use; K-VIBE earns a commission only after you sign up.
export const PARTNERS = [
  { id: 'stay', category: 'stay', label: { en: 'Find a hotel', ko: '숙소 찾기' }, desc: { en: 'Compare hotels & guesthouses', ko: '호텔·게스트하우스 비교' }, url: 'https://www.agoda.com/?cid=YOUR_AFFILIATE_ID', cities: '*' },
  { id: 'tours', category: 'tours', label: { en: 'Tours & tickets', ko: '투어·입장권' }, desc: { en: 'Skip-the-line tickets and day tours', ko: '입장권과 당일 투어' }, url: 'https://www.klook.com/?aid=YOUR_AFFILIATE_ID', cities: '*' },
  { id: 'esim', category: 'connect', label: { en: 'Korea eSIM', ko: '한국 eSIM' }, desc: { en: 'Data from the moment you land', ko: '도착 즉시 데이터 사용' }, url: 'https://www.kkday.com/?cid=YOUR_AFFILIATE_ID', cities: '*' },
  { id: 'ktx', category: 'transport', label: { en: 'KTX rail pass', ko: 'KTX 철도 패스' }, desc: { en: 'Fast trains between cities', ko: '도시 간 고속열차' }, url: 'https://www.klook.com/?aid=YOUR_AFFILIATE_ID', cities: ['seoul', 'busan', 'gyeongju', 'jeonju'] },
  { id: 'car', category: 'transport', label: { en: 'Rent a car', ko: '렌터카' }, desc: { en: 'The easiest way around the island', ko: '섬 여행의 필수품' }, url: 'https://www.trip.com/?Allianceid=YOUR_AFFILIATE_ID', cities: ['jeju'] },
];
