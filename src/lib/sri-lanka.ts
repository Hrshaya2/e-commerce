export interface DistrictShippingRule {
  district: string;
  isSameDayAvailable: boolean;
  etaLabel: string;
  baseFee: number;
  popularCities: string[];
}

export const FREE_SHIPPING_THRESHOLD = 25000;
export const COD_SURCHARGE = 150;

export const SRI_LANKA_DISTRICTS: DistrictShippingRule[] = [
  {
    district: 'Colombo',
    isSameDayAvailable: true,
    etaLabel: 'Same-Day Express (Order before 2 PM) / Next Day',
    baseFee: 350,
    popularCities: ['Colombo 01-15', 'Mount Lavinia', 'Dehiwala', 'Nugegoda', 'Maharagama', 'Battaramulla', 'Malabe', 'Moratuwa', 'Kottawa'],
  },
  {
    district: 'Gampaha',
    isSameDayAvailable: false,
    etaLabel: '1–2 Working Days',
    baseFee: 400,
    popularCities: ['Negombo', 'Wattala', 'Kadawatha', 'Kiribathgoda', 'Ja-Ela', 'Gampaha', 'Minuwangoda'],
  },
  {
    district: 'Kalutara',
    isSameDayAvailable: false,
    etaLabel: '1–2 Working Days',
    baseFee: 400,
    popularCities: ['Panadura', 'Kalutara', 'Horana', 'Wadduwa', 'Beruwala'],
  },
  {
    district: 'Kandy',
    isSameDayAvailable: false,
    etaLabel: '1–3 Working Days',
    baseFee: 450,
    popularCities: ['Kandy', 'Peradeniya', 'Katugastota', 'Gampola', 'Kundasale'],
  },
  {
    district: 'Galle',
    isSameDayAvailable: false,
    etaLabel: '1–3 Working Days',
    baseFee: 450,
    popularCities: ['Galle', 'Hikkaduwa', 'Ambalangoda', 'Karapitiya', 'Elpitiya'],
  },
  {
    district: 'Kurunegala',
    isSameDayAvailable: false,
    etaLabel: '1–3 Working Days',
    baseFee: 450,
    popularCities: ['Kurunegala', 'Kuliyapitiya', 'Narammala', 'Pannala'],
  },
  {
    district: 'Matara',
    isSameDayAvailable: false,
    etaLabel: '2–3 Working Days',
    baseFee: 450,
    popularCities: ['Matara', 'Weligama', 'Akuressa', 'Dikwella'],
  },
  {
    district: 'Ratnapura',
    isSameDayAvailable: false,
    etaLabel: '2–3 Working Days',
    baseFee: 450,
    popularCities: ['Ratnapura', 'Embilipitiya', 'Balangoda', 'Pelmadulla'],
  },
  {
    district: 'Anuradhapura',
    isSameDayAvailable: false,
    etaLabel: '2–3 Working Days',
    baseFee: 500,
    popularCities: ['Anuradhapura', 'Kekirawa', 'Tambuttegama'],
  },
  {
    district: 'Badulla',
    isSameDayAvailable: false,
    etaLabel: '2–3 Working Days',
    baseFee: 500,
    popularCities: ['Badulla', 'Bandarawela', 'Welimada', 'Mahiyanganaya'],
  },
  {
    district: 'Jaffna',
    isSameDayAvailable: false,
    etaLabel: '2–3 Working Days',
    baseFee: 550,
    popularCities: ['Jaffna', 'Nallur', 'Chavakachcheri', 'Point Pedro'],
  },
  {
    district: 'Batticaloa',
    isSameDayAvailable: false,
    etaLabel: '2–3 Working Days',
    baseFee: 550,
    popularCities: ['Batticaloa', 'Kattankudy', 'Eravur'],
  },
  {
    district: 'Trincomalee',
    isSameDayAvailable: false,
    etaLabel: '2–3 Working Days',
    baseFee: 550,
    popularCities: ['Trincomalee', 'Kinniya', 'Kantale'],
  },
  {
    district: 'Other Island-Wide District',
    isSameDayAvailable: false,
    etaLabel: '2–3 Working Days',
    baseFee: 500,
    popularCities: ['Puttalam', 'Kegalle', 'Nuwara Eliya', 'Polonnaruwa', 'Hambantota', 'Ampara', 'Matale', 'Vavuniya', 'Mannar', 'Monaragala'],
  },
];

export function calculateShippingFee(districtName: string, subtotal: number): {
  fee: number;
  etaLabel: string;
  isFree: boolean;
} {
  const rule =
    SRI_LANKA_DISTRICTS.find((d) => d.district === districtName) || SRI_LANKA_DISTRICTS[0];
  if (subtotal >= FREE_SHIPPING_THRESHOLD) {
    return { fee: 0, etaLabel: rule.etaLabel, isFree: true };
  }
  return { fee: rule.baseFee, etaLabel: rule.etaLabel, isFree: false };
}
