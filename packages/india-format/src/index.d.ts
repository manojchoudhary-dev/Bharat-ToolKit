/**
 * Format a number with Indian digit grouping (lakh/crore style).
 * @example formatIndianNumber(1234567) // '12,34,567'
 */
export declare function formatIndianNumber(
  n: number,
  options?: { decimals?: number }
): string;

/**
 * Format a number as Indian Rupees.
 * @example formatINR(1234567.5) // '₹12,34,567.50'
 */
export declare function formatINR(
  n: number,
  options?: { decimals?: number; symbol?: boolean }
): string;

/**
 * Parse an Indian-formatted number string back to a number.
 * Returns NaN if the string is not numeric.
 * @example parseIndianNumber('₹12,34,567.50') // 1234567.5
 */
export declare function parseIndianNumber(str: string): number;

/**
 * Convert an amount to words using the Indian numbering system
 * (thousand → lakh → crore). Fractional part is spoken as paise.
 * Supported range: 0 to 99,99,99,999.
 * @example amountToWords(123456) // 'One Lakh Twenty Three Thousand Four Hundred Fifty Six'
 * @example amountToWords(123456, 'hi') // 'एक लाख तेईस हज़ार चार सौ छप्पन'
 */
export declare function amountToWords(n: number, lang?: 'en' | 'hi'): string;

/**
 * Compact Indian representation.
 * @example compactIndian(120000) // '1.2 Lakh'
 */
export declare function compactIndian(n: number): string;
