/**
 * OmniTools - Core Number Base Converter Engine
 * High-precision base conversion calculations.
 */

const DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/**
 * Convert string value from sourceBase to targetBase
 * @param {string} value 
 * @param {number} sourceBase 
 * @param {number} targetBase 
 * @returns {string} Converted result
 */
export function convertBase(value, sourceBase, targetBase) {
  if (!value) return '';
  const cleanVal = value.trim().toUpperCase();
  if (!cleanVal) return '';

  const isNegative = cleanVal.startsWith('-');
  const rawStr = isNegative ? cleanVal.slice(1) : cleanVal;
  
  const parts = rawStr.split('.');
  const intPart = parts[0] || '0';
  const fracPart = parts[1] || null;

  // Convert Integer Part to BigInt / Decimal BigInt representation
  let decimalInt = 0n;
  const srcBaseBig = BigInt(sourceBase);

  for (let i = 0; i < intPart.length; i++) {
    const digitChar = intPart[i];
    const val = DIGITS.indexOf(digitChar);
    if (val < 0 || val >= sourceBase) {
      throw new Error(`Karakter '${digitChar}' tidak valid untuk basis ${sourceBase}`);
    }
    decimalInt = decimalInt * srcBaseBig + BigInt(val);
  }

  // Convert Integer Part from Decimal to Target Base
  let targetIntStr = '';
  if (decimalInt === 0n) {
    targetIntStr = '0';
  } else {
    let temp = decimalInt;
    const tgtBaseBig = BigInt(targetBase);
    const resultArr = [];
    while (temp > 0n) {
      const rem = temp % tgtBaseBig;
      resultArr.push(DIGITS[Number(rem)]);
      temp = temp / tgtBaseBig;
    }
    targetIntStr = resultArr.reverse().join('');
  }

  // Handle Fractional Part if present
  let targetFracStr = '';
  if (fracPart) {
    // Convert fraction to decimal float
    let decimalFrac = 0;
    for (let i = 0; i < fracPart.length; i++) {
      const val = DIGITS.indexOf(fracPart[i]);
      decimalFrac += val / Math.pow(sourceBase, i + 1);
    }

    // Convert decimal float to target base fraction (up to 8 precision digits)
    const fracArr = [];
    let rem = decimalFrac;
    for (let i = 0; i < 8 && rem > 1e-10; i++) {
      rem *= targetBase;
      const digit = Math.floor(rem);
      fracArr.push(DIGITS[digit]);
      rem -= digit;
    }
    if (fracArr.length > 0) {
      targetFracStr = '.' + fracArr.join('');
    }
  }

  return (isNegative ? '-' : '') + targetIntStr + targetFracStr;
}

/**
 * Helper to get available calculation methods for a specific base pair
 * @param {number} sourceBase 
 * @param {number} targetBase 
 * @returns {Array<{id: string, name: string, description: string}>}
 */
export function getAvailableMethods(sourceBase, targetBase) {
  const methods = [];

  // 1. Division / Remainder Method (Metode Sisa Bagi)
  // Best suited when converting FROM Decimal TO any base N, or general conversions
  methods.push({
    id: 'division',
    name: 'Pembagian Berulang / Sisa Bagi',
    description: 'Membagi bilangan secara berulang dengan basis tujuan dan mencatat sisa bagi.'
  });

  // 2. Weighting / Positional Notation (Deret Bobot 8421 / 421)
  // Highly relevant for Binary <-> Hex (8421), Binary <-> Octal (421), or Decimal <-> Binary
  if ((sourceBase === 2 && targetBase === 16) || (sourceBase === 16 && targetBase === 2) ||
      (sourceBase === 2 && targetBase === 8) || (sourceBase === 8 && targetBase === 2) ||
      (sourceBase === 10 && targetBase === 2) || (sourceBase === 2 && targetBase === 10)) {
    let label = 'Deret Bobot (Posisional)';
    if (targetBase === 16 || sourceBase === 16) label = 'Pengelompokan Bit (Deret 8421)';
    else if (targetBase === 8 || sourceBase === 8) label = 'Pengelompokan Bit (Deret 421)';
    else if (sourceBase === 10 || targetBase === 10) label = 'Deret Bobot Biner (128,64,32,16,8,4,2,1)';
    
    methods.push({
      id: 'weighting_8421',
      name: label,
      description: 'Menggunakan pengelompokan bit dan penjumlahan bobot posisi deret (8-4-2-1 / 4-2-1).'
    });
  }

  // 3. Polynomial Expansion (Ekspansi Polinomial)
  // Best suited when converting FROM Base N TO Decimal
  methods.push({
    id: 'polynomial',
    name: 'Ekspansi Polinomial (Nilai Tempat)',
    description: 'Mengalikan setiap digit dengan bobot pangkat basis (dn × bⁿ + ... + d₀ × b⁰).'
  });

  // 4. Horner's Method (Skema Horner)
  methods.push({
    id: 'horner',
    name: 'Skema Horner (Perkalian Akselerasi)',
    description: 'Metode perkalian dan penjumlahan bertingkat yang efisien tanpa perpangkatan langsung.'
  });

  // 5. Indirect Conversion (Via Biner / Via Desimal)
  if ((sourceBase === 16 && targetBase === 8) || (sourceBase === 8 && targetBase === 16)) {
    methods.push({
      id: 'indirect',
      name: 'Konversi Perantara Via Biner',
      description: 'Konversi Heksadesimal ke Oktal atau sebaliknya melalui pengelompokan bit Biner perantara.'
    });
  }

  return methods;
}
