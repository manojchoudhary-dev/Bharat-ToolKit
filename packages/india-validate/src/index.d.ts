/**
 * Validate a PAN. The 4th letter must be a valid holder-type code.
 * @example isValidPAN('AAAPL1234C') // true
 */
export declare function isValidPAN(s: string): boolean;

/**
 * Compute the GSTIN check character for the first 14 characters
 * (official mod-36 algorithm).
 * @example computeGSTINCheckChar('27AAPFU0939F1Z') // 'V'
 */
export declare function computeGSTINCheckChar(base14: string): string;

/**
 * Validate a GSTIN in detail: format, state code 01–38, embedded PAN,
 * and mod-36 checksum.
 */
export declare function validateGSTIN(s: string): { valid: boolean; reason: string | null };

/**
 * Validate a GSTIN, including its mod-36 checksum.
 * @example isValidGSTIN('27AAPFU0939F1ZV') // true
 */
export declare function isValidGSTIN(s: string): boolean;

/**
 * Get the state name from a GSTIN's state code, or null.
 * @example getGSTINState('27AAPFU0939F1ZV') // 'Maharashtra'
 */
export declare function getGSTINState(s: string): string | null;

/**
 * Validate an IFSC (4-letter bank code, '0', 6 branch characters).
 * @example isValidIFSC('HDFC0001234') // true
 */
export declare function isValidIFSC(s: string): boolean;

/**
 * Validate an Indian PIN code (6 digits, first digit 1–9).
 * @example isValidPIN('110001') // true
 */
export declare function isValidPIN(s: string): boolean;

/**
 * Normalise an Indian mobile number to +91XXXXXXXXXX, or null.
 * @example normalizeIndianMobile('098765 43210') // '+919876543210'
 */
export declare function normalizeIndianMobile(s: string): string | null;

/**
 * Validate an Indian mobile number (10 digits starting 6–9,
 * optional +91 / 91 / 0 prefix).
 * @example isValidIndianMobile('+91 98765 43210') // true
 */
export declare function isValidIndianMobile(s: string): boolean;

/**
 * Validate an Aadhaar number's format and Verhoeff checksum
 * (12 digits, first digit 2–9). Format/checksum only — this does not
 * verify the number was issued or belongs to any person.
 * @example isValidAadhaar('234567890124') // true
 */
export declare function isValidAadhaar(s: string): boolean;

/**
 * Validate a UPI Virtual Payment Address.
 * @example isValidVPA('9876543210@paytm') // true
 */
export declare function isValidVPA(s: string): boolean;
