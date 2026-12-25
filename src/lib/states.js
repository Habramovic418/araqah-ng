export const NIGERIAN_STATES = [
  'Lagos',
  'FCT - Abuja',
  'Rivers',
  'Ogun',
  'Oyo',
  'Kano',
  'Kaduna',
  'Enugu',
  'Anambra',
  'Delta',
  'Edo',
  'Akwa Ibom',
  'Cross River',
  'Kwara',
  'Osun',
  'Ondo',
  'Ekiti',
  'Katsina',
  'Sokoto',
  'Borno',
  'Plateau',
  'Imo',
  'Abia',
  'Benue',
  'Bauchi',
  'Gombe',
  'Niger',
  'Adamawa',
  'Bayelsa',
  'Ebonyi',
  'Jigawa',
  'Kebbi',
  'Kogi',
  'Nasarawa',
  'Taraba',
  'Yobe',
  'Zamfara',
];

export const FREE_DELIVERY_THRESHOLD = 250000;

export function estimateShipping(state, method, subtotal) {
  const s = String(state || '').trim().toLowerCase();
  const isLagos = s === 'lagos';
  const isRegional = ['fct - abuja', 'abuja', 'fct', 'rivers', 'ogun', 'oyo'].includes(s);

  if (method === 'pickup') return 0;
  if (method !== 'express' && subtotal >= FREE_DELIVERY_THRESHOLD) return 0;

  if (method === 'express') {
    if (isLagos) return 8500;
    if (isRegional) return 12500;
    return 16500;
  }
  if (isLagos) return 4500;
  if (isRegional) return 7500;
  return 9500;
}
