export interface UpiUriOptions {
  /** Payee VPA (pa), e.g. 'chai@okhdfc'. Required. */
  vpa: string;
  /** Payee name (pn) shown in the payer's app. Required. */
  name: string;
  /** Amount (am) in rupees; > 0, max 2 decimals. Omit for static QRs. */
  amount?: number;
  /** Transaction note (tn). */
  note?: string;
  /** Transaction reference (tr), max 35 chars. */
  txnRef?: string;
  /** Transaction ID (tid), max 35 chars. */
  txnId?: string;
  /** Merchant category code (mc). */
  merchantCode?: string;
  /** Minimum amount (mam); must not exceed amount. */
  minAmount?: number;
  /** Currency code (cu). Defaults to 'INR'. */
  currency?: string;
  /** Reference URL (url); must be http(s). */
  url?: string;
}

export interface ParsedUpiUri {
  vpa: string;
  name: string | null;
  amount: number | null;
  minAmount: number | null;
  note: string | null;
  txnRef: string | null;
  txnId: string | null;
  merchantCode: string | null;
  currency: string;
  url: string | null;
}

/**
 * Validate a UPI Virtual Payment Address.
 * @example isValidVPA('9876543210@paytm') // true
 */
export declare function isValidVPA(s: string): boolean;

/**
 * Build a UPI payment URI per the NPCI UPI Linking Specification
 * (parameter order: pa, pn, mc, tid, tr, tn, am, mam, cu, url).
 * @example buildUpiUri({ vpa: 'chai@okhdfc', name: 'Chai Point', amount: 49 })
 * // 'upi://pay?pa=chai%40okhdfc&pn=Chai%20Point&am=49&cu=INR'
 */
export declare function buildUpiUri(options: UpiUriOptions): string;

/**
 * Parse a UPI payment URI into its fields.
 * @throws TypeError if the URI is not a upi://pay URI or has no valid pa.
 */
export declare function parseUpiUri(uri: string): ParsedUpiUri;
