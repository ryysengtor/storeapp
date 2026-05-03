/**
 * QRIS Dynamic Generation Library
 * 
 * Generates dynamic QRIS codes from EMV QR payload strings.
 * Supports injecting transaction amounts into static QRIS strings
 * and recalculating CRC16 checksums.
 * 
 * EMV QR Code format (ISO 18004):
 * - Tag 00: Payload Format Indicator
 * - Tag 01: Point of Initiation Method (11=static, 12=dynamic)
 * - Tag 26-51: Merchant Account Information
 * - Tag 52: Merchant Category Code
 * - Tag 53: Transaction Currency (360=IDR)
 * - Tag 54: Transaction Amount
 * - Tag 58: Country Code
 * - Tag 59: Merchant Name
 * - Tag 60: Merchant City
 * - Tag 62: Additional Data Field Template
 * - Tag 63: CRC
 */

/**
 * Parse EMV QR string into tag-value pairs
 */
function parseEMV(qrString: string): Map<string, string> {
  const tags = new Map<string, string>()
  let i = 0
  
  while (i < qrString.length) {
    if (i + 4 > qrString.length) break
    
    const tag = qrString.substring(i, i + 2)
    const length = parseInt(qrString.substring(i + 2, i + 4), 10)
    
    if (isNaN(length) || i + 4 + length > qrString.length) break
    
    const value = qrString.substring(i + 4, i + 4 + length)
    tags.set(tag, value)
    
    i += 4 + length
  }
  
  return tags
}

/**
 * Build EMV QR string from tag-value pairs
 */
function buildEMV(tags: Map<string, string>): string {
  let result = ''
  
  // Build in tag order, but CRC (63) must be last
  const sortedTags = Array.from(tags.entries())
    .sort((a, b) => {
      if (a[0] === '63') return 1
      if (b[0] === '63') return -1
      return a[0].localeCompare(b[0])
    })
  
  for (const [tag, value] of sortedTags) {
    const length = value.length.toString().padStart(2, '0')
    result += tag + length + value
  }
  
  return result
}

/**
 * Calculate CRC16-CCITT for QRIS
 * Polynomial: 0x1021
 * Initial value: 0xFFFF
 */
function crc16(str: string): string {
  let crc = 0xFFFF
  
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8
    
    for (let j = 0; j < 8; j++) {
      if (crc & 0x8000) {
        crc = (crc << 1) ^ 0x1021
      } else {
        crc = crc << 1
      }
    }
    
    crc &= 0xFFFF
  }
  
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

/**
 * Generate a dynamic QRIS string from a base QRIS string with a specific amount.
 * 
 * @param baseQrisString - The base QRIS EMV payload string (can be static or dynamic)
 * @param amount - The transaction amount in IDR
 * @returns Modified QRIS string with the amount injected and CRC recalculated
 */
export function generateDynamicQris(baseQrisString: string, amount: number): string {
  // Clean the input
  const cleanQris = baseQrisString.trim()
  
  // Parse the existing QRIS string
  const tags = parseEMV(cleanQris)
  
  // Change Point of Initiation Method to Dynamic (12)
  tags.set('01', '12')
  
  // Set transaction amount (Tag 54)
  // Amount format: no thousands separator, 2 decimal places for QRIS standard
  // But for IDR (no decimals), we use the whole number
  const amountStr = amount.toString()
  tags.set('54', amountStr)
  
  // Remove existing CRC (will be recalculated)
  tags.delete('63')
  
  // Build the QR string without CRC
  let qrWithoutCrc = buildEMV(tags)
  
  // Append CRC tag with placeholder "0000"
  const crcInput = qrWithoutCrc + '6304'
  const crcValue = crc16(crcInput)
  
  // Final QR string with CRC
  const finalQr = crcInput + crcValue
  
  return finalQr
}

/**
 * Validate a QRIS string by checking its CRC
 */
export function validateQris(qrString: string): boolean {
  const cleanQris = qrString.trim()
  
  // Find CRC tag (63)
  const crcTagIndex = cleanQris.lastIndexOf('6304')
  if (crcTagIndex === -1) return false
  
  const dataWithoutCrc = cleanQris.substring(0, crcTagIndex + 4)
  const expectedCrc = cleanQris.substring(crcTagIndex + 4)
  
  const calculatedCrc = crc16(dataWithoutCrc)
  
  return calculatedCrc.toUpperCase() === expectedCrc.toUpperCase()
}

/**
 * Extract merchant info from QRIS string for display purposes
 */
export function extractQrisInfo(qrString: string): {
  merchantName: string | null
  merchantCity: string | null
  merchantAccount: string | null
  isStatic: boolean
} {
  const tags = parseEMV(qrString.trim())
  
  // Merchant name is in tag 59
  const merchantName = tags.get('59') || null
  
  // Merchant city is in tag 60
  const merchantCity = tags.get('60') || null
  
  // Merchant account info is in tag 26 (sub-tags)
  const merchantAccount = tags.get('26') || tags.get('51') || null
  
  // Point of initiation method: 11=static, 12=dynamic
  const initiationMethod = tags.get('01')
  const isStatic = initiationMethod === '11'
  
  return { merchantName, merchantCity, merchantAccount, isStatic }
}

/**
 * Generate a QR code as a data URL (base64 PNG) from a QRIS string
 * This function runs server-side only
 */
export async function generateQrisQrCode(qrisString: string, size: number = 300): Promise<string> {
  const QRCode = await import('qrcode')
  
  const dataUrl = await QRCode.toDataURL(qrisString, {
    width: size,
    margin: 2,
    color: {
      dark: '#000000',
      light: '#FFFFFF',
    },
    errorCorrectionLevel: 'M',
  })
  
  return dataUrl
}
