/**
 * OmniTools - Multi-Method Step Generator Engine
 * Generates detailed step-by-step mathematical breakdowns & visual structures.
 */

import { convertBase } from './converter.js';
import { getBaseName } from '../../core/utils.js';

const DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/**
 * Main Step Dispatcher
 * @param {string} value 
 * @param {number} sourceBase 
 * @param {number} targetBase 
 * @param {string} methodId 
 */
export function generateMethodSteps(value, sourceBase, targetBase, methodId) {
  if (!value) return null;
  const cleanVal = value.trim().toUpperCase();

  switch (methodId) {
    case 'division':
      return generateDivisionSteps(cleanVal, sourceBase, targetBase);
    case 'weighting_8421':
      return generateWeightingSteps(cleanVal, sourceBase, targetBase);
    case 'polynomial':
      return generatePolynomialSteps(cleanVal, sourceBase, targetBase);
    case 'horner':
      return generateHornerSteps(cleanVal, sourceBase, targetBase);
    case 'indirect':
      return generateIndirectSteps(cleanVal, sourceBase, targetBase);
    default:
      return generateDivisionSteps(cleanVal, sourceBase, targetBase);
  }
}

/**
 * 1. METODE PEMBAGIAN BERULANG & SISA BAGI (DIVISION / REMAINDER METHOD)
 */
function generateDivisionSteps(val, srcBase, tgtBase) {
  const finalResult = convertBase(val, srcBase, tgtBase);
  
  // If source is not decimal, we first convert source to decimal
  let decVal = val;
  let preStep = null;
  if (srcBase !== 10) {
    decVal = convertBase(val, srcBase, 10);
    preStep = {
      title: `Konversi Awal ke Desimal (Basis 10)`,
      description: `Sebelum membagi dengan basis tujuan (${tgtBase}), ubah terlebih dahulu ${val}₍${srcBase}₎ ke sistem Desimal:`,
      resultDec: decVal
    };
  }

  const numVal = parseInt(decVal, 10);
  if (isNaN(numVal)) {
    return { title: 'Pembagian Berulang', steps: [], result: finalResult };
  }

  const rows = [];
  let current = numVal;

  if (current === 0) {
    rows.push({ dividend: 0, divisor: tgtBase, quotient: 0, remainder: 0, remChar: '0' });
  } else {
    while (current > 0) {
      const quotient = Math.floor(current / tgtBase);
      const remainder = current % tgtBase;
      const remChar = DIGITS[remainder];
      rows.push({
        dividend: current,
        divisor: tgtBase,
        quotient: quotient,
        remainder: remainder,
        remChar: remChar
      });
      current = quotient;
    }
  }

  return {
    type: 'division',
    title: `Metode Pembagian Berulang (Sisa Bagi)`,
    sourceBase: srcBase,
    targetBase: tgtBase,
    preStep,
    rows,
    finalResult,
    explanation: `Bagi bilangan desimal (${decVal}) dengan basis tujuan (${tgtBase}) secara berulang hingga hasil bagi menjadi 0. Susun sisa pembagian dari **bawah ke atas** (sisa terakhir sebagai Most Significant Bit / MSB).`
  };
}

/**
 * 2. METODE DERET BOBOT & PENGELOMPOKAN BIT (8421 / 421 / WEIGHTING METHOD)
 */
function generateWeightingSteps(val, srcBase, tgtBase) {
  const finalResult = convertBase(val, srcBase, tgtBase);

  // Case A: Binary <-> Hexadecimal (Bit Grouping 4-bit / Deret 8421)
  if ((srcBase === 2 && tgtBase === 16) || (srcBase === 16 && tgtBase === 2)) {
    return generateBitGrouping8421(val, srcBase, tgtBase, finalResult);
  }

  // Case B: Binary <-> Octal (Bit Grouping 3-bit / Deret 421)
  if ((srcBase === 2 && tgtBase === 8) || (srcBase === 8 && tgtBase === 2)) {
    return generateBitGrouping421(val, srcBase, tgtBase, finalResult);
  }

  // Case C: Decimal <-> Binary via Positional Weighting (128, 64, 32, 16, 8, 4, 2, 1)
  if (srcBase === 10 && tgtBase === 2) {
    return generateDecToBinWeights(val, finalResult);
  }

  // Fallback to polynomial weighting
  return generatePolynomialSteps(val, srcBase, tgtBase);
}

function generateBitGrouping8421(val, srcBase, tgtBase, finalResult) {
  if (srcBase === 2 && tgtBase === 16) {
    // Binary -> Hex: Group 4 bits from right to left
    let binStr = val.replace(/\s+/g, '');
    // Pad left with zeros to make length multiple of 4
    const padLength = (4 - (binStr.length % 4)) % 4;
    const paddedBin = '0'.repeat(padLength) + binStr;

    const groups = [];
    for (let i = 0; i < paddedBin.length; i += 4) {
      const groupBits = paddedBin.slice(i, i + 4);
      const b3 = parseInt(groupBits[0]) * 8;
      const b2 = parseInt(groupBits[1]) * 4;
      const b1 = parseInt(groupBits[2]) * 2;
      const b0 = parseInt(groupBits[3]) * 1;
      const sum = b3 + b2 + b1 + b0;
      const hexDigit = DIGITS[sum];
      groups.push({
        bits: groupBits,
        weights: [8, 4, 2, 1],
        calculation: `${groupBits[0]}×8 + ${groupBits[1]}×4 + ${groupBits[2]}×2 + ${groupBits[3]}×1 = ${sum}`,
        digit: hexDigit
      });
    }

    return {
      type: 'bit_grouping',
      title: 'Metode Pengelompokan 4-Bit (Deret 8421)',
      groupSize: 4,
      weights: [8, 4, 2, 1],
      paddedBin,
      groups,
      finalResult,
      explanation: 'Bagi digit Biner menjadi kelompok-kelompok berisi 4 bit (mulai dari kanan). Hitung nilai setiap kelompok menggunakan deret bobot 8-4-2-1, lalu konversikan nilainya ke karakter Heksadesimal.'
    };
  } else {
    // Hex -> Binary: Expand each hex digit into 4 bits using 8421
    const groups = [];
    for (let i = 0; i < val.length; i++) {
      const char = val[i];
      const decVal = DIGITS.indexOf(char);
      const bin4 = decVal.toString(2).padStart(4, '0');
      groups.push({
        digit: char,
        decVal,
        bits: bin4,
        breakdown: `8421 Breakdown: ${decVal} = ${bin4[0]}×8 + ${bin4[1]}×4 + ${bin4[2]}×2 + ${bin4[3]}×1`
      });
    }
    return {
      type: 'hex_to_bin_8421',
      title: 'Metode Ekspansi Heksadesimal ke Biner (Deret 8421)',
      groups,
      finalResult,
      explanation: 'Ubah setiap 1 digit Heksadesimal menjadi 4 bit Biner berdasarkan kombinasi penjumlahan deret 8-4-2-1.'
    };
  }
}

function generateBitGrouping421(val, srcBase, tgtBase, finalResult) {
  if (srcBase === 2 && tgtBase === 8) {
    // Binary -> Octal: Group 3 bits from right to left
    let binStr = val.replace(/\s+/g, '');
    const padLength = (3 - (binStr.length % 3)) % 3;
    const paddedBin = '0'.repeat(padLength) + binStr;

    const groups = [];
    for (let i = 0; i < paddedBin.length; i += 3) {
      const groupBits = paddedBin.slice(i, i + 3);
      const b2 = parseInt(groupBits[0]) * 4;
      const b1 = parseInt(groupBits[1]) * 2;
      const b0 = parseInt(groupBits[2]) * 1;
      const sum = b2 + b1 + b0;
      groups.push({
        bits: groupBits,
        weights: [4, 2, 1],
        calculation: `${groupBits[0]}×4 + ${groupBits[1]}×2 + ${groupBits[2]}×1 = ${sum}`,
        digit: sum.toString()
      });
    }

    return {
      type: 'bit_grouping',
      title: 'Metode Pengelompokan 3-Bit (Deret 421)',
      groupSize: 3,
      weights: [4, 2, 1],
      paddedBin,
      groups,
      finalResult,
      explanation: 'Bagi digit Biner menjadi kelompok 3 bit (dari kanan). Hitung nilai tiap kelompok dengan deret bobot 4-2-1 untuk mendapatkan digit Oktal.'
    };
  } else {
    // Octal -> Binary: Expand each octal digit into 3 bits using 421
    const groups = [];
    for (let i = 0; i < val.length; i++) {
      const char = val[i];
      const decVal = parseInt(char, 10);
      const bin3 = decVal.toString(2).padStart(3, '0');
      groups.push({
        digit: char,
        decVal,
        bits: bin3,
        breakdown: `421 Breakdown: ${decVal} = ${bin3[0]}×4 + ${bin3[1]}×2 + ${bin3[2]}×1`
      });
    }
    return {
      type: 'oct_to_bin_421',
      title: 'Metode Ekspansi Oktal ke Biner (Deret 421)',
      groups,
      finalResult,
      explanation: 'Ubah setiap 1 digit Oktal menjadi 3 bit Biner berdasarkan kombinasi deret 4-2-1.'
    };
  }
}

function generateDecToBinWeights(val, finalResult) {
  const dec = parseInt(val, 10);
  if (isNaN(dec)) return null;

  // Find power of 2 list up to next power
  const powers = [128, 64, 32, 16, 8, 4, 2, 1];
  let startPow = 128;
  while (startPow < dec) {
    startPow *= 2;
    powers.unshift(startPow);
  }

  let rem = dec;
  const breakdown = [];
  const bitArr = [];

  for (let p of powers) {
    if (rem >= p) {
      bitArr.push('1');
      breakdown.push({ power: p, active: true, take: p, remAfter: rem - p });
      rem -= p;
    } else {
      if (bitArr.length > 0) { // skip leading zeros
        bitArr.push('0');
        breakdown.push({ power: p, active: false, take: 0, remAfter: rem });
      }
    }
  }

  return {
    type: 'dec_bin_weighting',
    title: 'Metode Tabel Deret Nilai Tempat (128, 64, 32, 16, 8, 4, 2, 1)',
    decVal: dec,
    breakdown,
    finalResult: bitArr.join(''),
    explanation: 'Kurangi nilai Desimal secara berurutan dari bobot 2ⁿ terbesar yang muat. Jika muat, beri bit **1** dan kurangkan. Jika tidak, beri bit **0**.'
  };
}

/**
 * 3. METODE EKSPANSI POLINOMIAL (POLYNOMIAL EXPANSION METHOD)
 */
function generatePolynomialSteps(val, srcBase, tgtBase) {
  const finalResult = convertBase(val, srcBase, tgtBase);

  // Polynomial expansion expands d_n * b^n + ... + d_0 * b^0
  const digits = val.split('');
  const len = digits.length;
  
  const terms = [];
  let totalSum = 0;

  for (let i = 0; i < len; i++) {
    const char = digits[i];
    const power = len - 1 - i;
    const digitVal = DIGITS.indexOf(char);
    const weight = Math.pow(srcBase, power);
    const termVal = digitVal * weight;
    totalSum += termVal;

    terms.push({
      digit: char,
      digitVal,
      power,
      base: srcBase,
      weight,
      termVal,
      expr: `(${char} × ${srcBase}<sup>${power}</sup>)`
    });
  }

  const formulaLine1 = terms.map(t => `${t.digit} × ${srcBase}<sup>${t.power}</sup>`).join(' + ');
  const formulaLine2 = terms.map(t => `${t.digitVal} × ${t.weight}`).join(' + ');
  const formulaLine3 = terms.map(t => `${t.termVal}`).join(' + ');

  return {
    type: 'polynomial',
    title: `Metode Ekspansi Polinomial (Nilai Tempat Basis ${srcBase})`,
    sourceBase: srcBase,
    targetBase: tgtBase,
    val,
    terms,
    totalSum,
    formulaLine1,
    formulaLine2,
    formulaLine3,
    finalResult,
    explanation: `Kalikan setiap digit dari kiri ke kanan dengan **${srcBase}ⁿ** di mana **n** adalah posisi nilai tempat digit tersebut (dimulai dari 0 di posisi paling kanan). Jumlahkan seluruh hasilnya.`
  };
}

/**
 * 4. METODE SKEMA HORNER (HORNER'S METHOD)
 */
function generateHornerSteps(val, srcBase, tgtBase) {
  const finalResult = convertBase(val, srcBase, tgtBase);
  const digits = val.split('');

  const steps = [];
  let accum = 0;

  for (let i = 0; i < digits.length; i++) {
    const char = digits[i];
    const dVal = DIGITS.indexOf(char);
    const prevAccum = accum;
    const multiplied = prevAccum * srcBase;
    accum = multiplied + dVal;

    steps.push({
      stepNum: i + 1,
      digitChar: char,
      digitVal: dVal,
      prevAccum,
      base: srcBase,
      multiplied,
      accum,
      expr: i === 0 
        ? `Hasil awal = ${dVal}`
        : `(${prevAccum} × ${srcBase}) + ${dVal} = ${multiplied} + ${dVal} = ${accum}`
    });
  }

  return {
    type: 'horner',
    title: `Metode Skema Horner (Perkalian Akselerasi)`,
    sourceBase: srcBase,
    targetBase: tgtBase,
    val,
    steps,
    finalResult: accum.toString(),
    explanation: `Mulai dari digit paling kiri. Pada setiap langkah, kalikan akumulator dengan basis (${srcBase}) lalu tambahkan dengan digit berikutnya.`
  };
}

/**
 * 5. METODE JALUR PERANTARA (INDIRECT VIA BINARY / DECIMAL)
 */
function generateIndirectSteps(val, srcBase, tgtBase) {
  const finalResult = convertBase(val, srcBase, tgtBase);

  // Hex <-> Octal via Binary
  if (srcBase === 16 && tgtBase === 8) {
    const step1Bin = convertBase(val, 16, 2);
    const step1 = generateBitGrouping8421(val, 16, 2, step1Bin);
    const step2 = generateBitGrouping421(step1Bin, 2, 8, finalResult);

    return {
      type: 'indirect',
      title: 'Metode Konversi Perantara Heksadesimal → Biner → Oktal',
      val,
      intermediateBin: step1Bin,
      step1,
      step2,
      finalResult,
      explanation: 'Langkah 1: Konversikan setiap digit Heksadesimal ke 4 bit Biner (Deret 8421). Langkah 2: Kelompokkan ulang bit Biner tersebut menjadi kelompok 3 bit (Deret 421) untuk mendapatkan digit Oktal.'
    };
  }

  if (srcBase === 8 && tgtBase === 16) {
    const step1Bin = convertBase(val, 8, 2);
    const step1 = generateBitGrouping421(val, 8, 2, step1Bin);
    const step2 = generateBitGrouping8421(step1Bin, 2, 16, finalResult);

    return {
      type: 'indirect',
      title: 'Metode Konversi Perantara Oktal → Biner → Heksadesimal',
      val,
      intermediateBin: step1Bin,
      step1,
      step2,
      finalResult,
      explanation: 'Langkah 1: Konversikan setiap digit Oktal ke 3 bit Biner (Deret 421). Langkah 2: Kelompokkan ulang bit Biner tersebut menjadi kelompok 4 bit (Deret 8421) untuk mendapatkan digit Heksadesimal.'
    };
  }

  return generateDivisionSteps(val, srcBase, tgtBase);
}
