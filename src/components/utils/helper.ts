import { ZodObject, ZodOptional } from 'zod'
import { IErrorResponse, IFetchError } from '../../app/types'
import moment from 'moment-timezone'

const { VITE_CLOUD_FRONT_URL } = import.meta.env
export function customEmailTruncateHandler(str = '', n = 15) {
  const myArray: any = str.split('@')
  return myArray[0]?.length > n
    ? myArray[0]?.slice(0, n) + '***@' + myArray[1]
    : str
}
export function customTruncateHandler(str = '', n = 15) {
  return str?.length > n ? str?.slice(0, n) + '...' : str
}
export const displayDate = (payload = '' as any) => {
  if (!payload) return 'N/A'
  const date = new Date(payload)
  return date?.toUTCString()
}

// Date and
export function formatDateTime(dateTimeString = '' as any) {
  if (!dateTimeString) return 'N/A'
  const dateObj = new Date(dateTimeString)

  // Options for formatting the date in UTC
  const options: Intl.DateTimeFormatOptions = {
    month: 'long', // Full month name (e.g., "March")
    day: 'numeric', // Day of the month
    year: 'numeric', // Full year
    hour: '2-digit', // Hour
    minute: '2-digit', // Minute
    hour12: true, // 24-hour time format
    timeZone: 'UTC', // Force UTC time zone
  }

  return dateObj.toLocaleString('en-US', options)
}

// new date display

export const displayDateNew = (payload = '' as any) => {
  if (!payload) return '-'
  const date = new Date(payload)
  const ye = new Intl.DateTimeFormat('en', { year: 'numeric' })?.format(date)
  const mo = new Intl.DateTimeFormat('en', { month: 'numeric' })?.format(date)
  const da = new Intl.DateTimeFormat('en', { day: '2-digit' })?.format(date)
  const formattedDate = `${mo}/${da}/${ye}`
  return formattedDate
}

// export const displayDateString = (payload = '' as any) => {
//   if (!payload) return 'N/A'
//   const date = new Date(payload)
//   return date?.toDateString()
// }
export const displayDateString = (payload: Date | string | undefined) => {
  if (!payload) return 'N/A'

  const date = new Date(payload)
  if (isNaN(date.getTime())) return '-' // Handle invalid date strings

  const options: Intl.DateTimeFormatOptions = {
    month: '2-digit', // Ensure the month is two digits
    day: '2-digit', // Ensure the day is two digits
    year: 'numeric', // Full year (e.g., 2024)
    hour: '2-digit', // Hours with two digits
    minute: '2-digit', // Minutes with two digits
    hour12: true, // 12-hour format with AM/PM
  }

  return date.toLocaleString('en-US', options).replace(',', '') // Remove the default comma
}

export const formatTime = (dateString: string) => {
  const date = new Date(dateString)

  // Extract hours, minutes, and seconds
  const hours = date.getUTCHours()
  const minutes = date.getUTCMinutes()
  const seconds = date.getUTCSeconds()

  // Format the time as "7h:51m:38s"
  return `${hours}h : ${minutes}m : ${seconds}s`
}

export function secondsToHMS(seconds: any) {
  // Convert seconds to an integer, discarding any decimals
  seconds = Math.floor(seconds)

  if (!seconds) return '00h : 00m : 00s'

  let hours: any = Math.floor(seconds / 3600)
  let minutes: any = Math.floor((seconds % 3600) / 60)
  let remainingSeconds: any = seconds % 60

  // Add leading zeros if needed
  hours = String(hours).padStart(2, '0')
  minutes = String(minutes).padStart(2, '0')
  remainingSeconds = String(remainingSeconds).padStart(2, '0')

  return `${hours}h : ${minutes}m : ${remainingSeconds}s`
}
export function isValidImageType(type: any) {
  const isImage = type?.includes('image/') && type !== 'image/gif'
  return isImage
}
export async function compressImage(fileImage: File, fileType = 'image/webp') {
  const bitmap = await createImageBitmap(fileImage)
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  canvas.width = bitmap.width
  canvas.height = bitmap.height
  ctx?.drawImage(bitmap, 0, 0)
  // Convert canvas content to a new Blob with reduced quality
  const reducedBlob: Blob = await new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob as Blob), fileType, 0.5)
  })

  // Create a new File object from the reduced Blob
  const reducedFile = new File([reducedBlob], fileImage.name, {
    type: fileType, // Adjust the type if needed
    lastModified: fileImage.lastModified,
  })

  return reducedFile
}

export function stringToBoolean(str: string) {
  if (str.toLowerCase() === 'true') {
    return true
  } else if (str.toLowerCase() === 'false') {
    return false
  } else {
    throw new Error('Invalid input: the string must be "true" or "false".')
  }
}

export const isValidDate = (dateString: string) => {
  const date = new Date(dateString)
  return date instanceof Date
}

export const dateToUSFormat = (date: Date | string | null | undefined) => {
  if (!date) return '-'

  // Convert string to Date if needed
  const parsedDate = typeof date === 'string' ? new Date(date) : date

  // Ensure the parsedDate is a valid Date object
  if (isNaN(parsedDate.getTime())) return '-'

  const day = String(parsedDate.getDate()).padStart(2, '0')
  const month = String(parsedDate.getMonth() + 1).padStart(2, '0') // Months are zero-based
  const year = parsedDate.getFullYear()

  const hours = parsedDate.getHours()
  const minutes = parsedDate.getMinutes()

  const formattedHours = hours % 12 || 12 // Convert to 12-hour format
  const amPm = hours >= 12 ? 'PM' : 'AM'
  const formattedMinutes = String(minutes).padStart(2, '0')

  return `${month}/${day}/${year} ${formattedHours}:${formattedMinutes} ${amPm}`
}

export function renderImage(nft: any) {
  return nft?.media_type === 'audio/mp3' || nft?.thumb === ''
    ? ''
    : `${VITE_CLOUD_FRONT_URL}/${nft?.thumb}`
}
export const getFileType = async (blob: any) => {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = function (event: any) {
      const arrayBuffer = event.target.result
      console.log({ arrayBuffer })
      const uint8Array = new Uint8Array(arrayBuffer.slice(0, 4)) // Read the first 4 bytes
      console.log({ uint8Array })
      let type = null

      // Check for magic numbers to determine file type
      if (uint8Array.length >= 2) {
        const hex = uint8Array[0].toString(16) + uint8Array[1].toString(16)
        console.log({ hex })
        switch (hex) {
          case '504B0304': // EPUB, KMZ, OTT, ODT, SXW, DOT, XPI, DOCX, PPTX, XLSX, CAB, CSH, JAR, OXPS, QZA, SXD, TAR, XAR, ZIP
            type = 'application/epub+zip'
            break
          case '504B0708': // ZIP
            type = 'application/zip'
            break
          case '52494646': // BMP, DIB, HDR, ICO, PCX, PSD, RAS, WEBP, AVI, WAV
            type = 'image/bmp'
            break
          case '89504E470D0A1A0A': // PNG
            type = 'image/png'
            break
          case '474946383961': // GIF
            type = 'image/gif'
            break
          case 'FFD8': // JPEG, JPG, JPE, JFIF
            type = 'image/jpeg'
            break
          case '25504446': // PDF
            type = 'application/pdf'
            break
          case '4D5A': // CPL, EXE, DLL
            type = 'application/octet-stream'
            break
          case '3C3F786D6C2076657273696F6E3D22312E30223F3E': // XUL
            type = 'application/vnd.mozilla.xul+xml'
            break
          case '060E2B34020501010D0102010102': // MXF
            type = 'application/mxf'
            break
          case '0D444F43': // DOC
          case 'CF11E0A1B11AE100':
          case 'D0CF11E0A1B11AE1':
          case 'DBA52D00':
          case 'ECA5C100':
            type = 'application/msword'
            break
          case '4F67675300020000000000000000': // OGG, OGV, OGA, OGX
            type = 'application/ogg'
            break
          case '474946383761': // 3GP
            type = 'video/3gpp'
            break
          case '0000002066747970336770': // 3GP, 3G2
            type = 'video/3gpp2'
            break
          case '000000146674797069736F6D': // MP4
          case '000000186674797033677035':
          case '0000001C667479704D534E56012900464D534E566D703432':
          case '6674797033677035':
          case '667479704D534E56':
          case '6674797069736F6D':
            type = 'video/mp4'
            break
          case '00000100': // MPEG, VCD, SPL
            type = 'video/mpeg'
            break
          case '2E7261FD00': // RA
          case '2E524D460000001200':
            type = 'audio/x-realaudio'
            break
          case '3c3f':
            type = 'text/xml'
            break
          case '3c68':
          case '3c21':
          case '7465':
            type = 'text/html'
            break
          case '7661':
            type = 'application/javascript'
            break

          default:
            type = null
        }
      }
      console.log({ type })

      resolve(type)
    }
    reader.readAsArrayBuffer(blob.slice(0, 4)) // Read only the first 4 bytes
  })
}

const formatDate = (dateString: string | null) => {
  if (!dateString) return 'Pending'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export async function getHtmlContent(order: any[]) {
  // Generate table rows for all courses
  const courseRows = order
    .map((item: any) => {
      const itemTotal = item.unit_price * item.seats_bought
      return `
      <tr>
        <td>${item.course_name}</td>
        <td>$${item.unit_price.toFixed(2)}</td>
        <td>${item.seats_bought}</td>
        <td>$${itemTotal.toFixed(2)}</td>
      </tr>
    `
    })
    .join('') // Join all rows into a single string

  // Use the first order item for common information
  const firstItem = order[0]

  return `
    <html>
      <head>
        <style>
          @media print {
            body {
              width: 100%;
              margin: 0;
              padding: 0;
            }
            .container {
              width: 100%;
              max-width: 100%;
              margin: 0;
              padding: 15px;
              box-shadow: none;
            }
          }
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 0;
            background-color: #f9f9f9;
            color: #333;
            font-size: 12px;
          }
          .container {
            width: 100%;
            padding: 15px;
            background-color: #fff;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
            max-width: 800px;
            margin: 10px auto;
            box-sizing: border-box;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            border-bottom: 1px solid #f0f0f0;
            padding-bottom: 10px;
            margin-bottom: 15px;
          }
          .logo {
            display: flex;
            align-items: center;
            gap: 10px;
          }
          .logo img {
            height: 40px;
          }
          .company-info h3 {
            margin: 0 0 3px 0;
            color: #2a3990;
            font-size: 14px;
          }
          .company-info p {
            margin: 0;
            font-size: 11px;
            line-height: 1.3;
          }
          .invoice-details {
            text-align: right;
            background-color: #f8f9fa;
            padding: 8px;
            border-radius: 6px;
            border-left: 3px solid #2a3990;
            font-size: 11px;
          }
          .invoice-details p {
            margin: 2px 0;
          }
          .section {
            margin-bottom: 15px;
          }
          .section h2 {
            font-size: 14px;
            margin: 0 0 8px 0;
            color: #2a3990;
            border-bottom: 1px solid #eaeaea;
            padding-bottom: 5px;
          }
          .billing-info,
          .order-info {
            display: flex;
            justify-content: space-between;
          }
          .billing-info div,
          .order-info div {
            width: 45%;
          }
          .billing-info p {
            margin: 0;
            font-size: 11px;
            line-height: 1.3;
          }
          .table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 15px;
          }
          .table th, 
          .table td {
            padding: 6px 8px;
            border-bottom: 1px solid #eaeaea;
            text-align: left;
            font-size: 11px;
          }
          .table th {
            background-color: #2a3990;
            color: white;
            font-weight: 500;
          }
          .table tr:nth-child(even) {
            background-color: #f8f9fa;
          }
          .summary-box {
            background-color: #f8f9fa;
            border-radius: 6px;
            padding: 8px 12px;
            margin-left: auto;
            width: 200px;
          }
          .summary-item {
            display: flex;
            justify-content: space-between;
            margin-bottom: 5px;
            font-size: 11px;
          }
          .total {
            font-weight: bold;
            font-size: 13px;
            border-top: 1px solid #ddd;
            padding-top: 5px;
            margin-top: 5px;
            color: #2a3990;
          }
          .footer {
            text-align: center;
            font-size: 11px;
            color: #666;
            margin-top: 15px;
            padding-top: 10px;
            border-top: 1px solid #eaeaea;
          }
          .invoice-title {
            text-align: center;
            margin-bottom: 15px;
          }
          .invoice-title h1 {
            color: #2a3990;
            margin: 0;
            font-size: 18px;
          }
          .invoice-title p {
            color: #666;
            margin: 2px 0 0 0;
            font-size: 12px;
          }
          .contact-info {
            margin-top: 5px;
          }
          .contact-info a {
            color: #2a3990;
            text-decoration: none;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="invoice-title">
            <h1>INVOICE</h1>
            <p>Order #${firstItem.order_id}</p>
          </div>
          
          <div class="header">
            <div class="logo">
              <img src="/logo.svg" alt="HAZWOPER OSHA Training LLC" />
              <div class="company-info">
                <h3>HAZWOPER OSHA TRAINING LLC</h3>
                <p>11901 Santa Monica Blvd., Suite #414<br>
                Los Angeles, CA 90025<br>
                ${firstItem.contact_number}</p>
              </div>
            </div>
            <div class="invoice-details">
              <p><strong>Order ID:</strong> ${firstItem.order_id}</p>
              <p><strong>Date:</strong> ${formatDate(firstItem.order_date)}</p>
              <p><strong>Payment:</strong> ${firstItem.payment_method.toUpperCase() === 'COD' ? 'PO' : firstItem.payment_method.toUpperCase()}</p>
              <p><strong>Status:</strong> <span style="color: ${firstItem.order_status === 'pending' ? '#f59e0b' : '#10b981'};">${firstItem.order_status.toUpperCase()}</span></p>
            </div>
          </div>

          <div class="section">
            <h2>Bill To</h2>
            <div class="billing-info">
              <div>
                <p><strong>${firstItem.billing_company}</strong><br>
                ${firstItem.billing_name}<br>
                ${firstItem.billing_address_1}
                ${firstItem.billing_address_2 ? '<br>' + firstItem.billing_address_2 : ''}<br>
                ${firstItem.billing_city}, ${firstItem.billing_state} ${firstItem.billing_country}<br>
                ${firstItem.billing_phone} | ${firstItem.billing_email}</p>
              </div>
            </div>
          </div>

          <div class="section">
            <h2>Order Details</h2>
            <table class="table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Unit Price</th>
                  <th>Qty</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                ${courseRows}
              </tbody>
            </table>
            
            <div class="summary-box">
              <div class="summary-item">
                <span>Subtotal:</span>
                <span>$${firstItem?.sub_total?.toFixed(2)}</span>
              </div>
              <div class="summary-item">
                <span>Tax:</span>
                <span>$${firstItem?.order_tax?.toFixed(2)}</span>
              </div>
              <div class="summary-item total">
                <span>Total:</span>
                <span>$${firstItem?.total_price?.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div class="footer">
            <p>Thank you for your business! Questions? Contact HAZWOPER OSHA TRAINING, LLC at <a href="mailto:${firstItem.email_address}">${firstItem.email_address}</a> or call ${firstItem.contact_number}</p>
          </div>
        </div>
      </body>
    </html>
  `
}

export const errorMessageHandling = (
  payload: IFetchError | IErrorResponse
): string => {
  if (payload?.status === 'FETCH_ERROR') return 'Server is unreachable.'
  else if (payload?.data?.statusCode) return payload?.data?.response.message
  return 'Something went wrong.'
}

export const isZodFieldOptional = (
  schema: ZodObject<any>,
  fieldName: string
): boolean => {
  const fieldSchema = schema.shape[fieldName]
  return fieldSchema instanceof ZodOptional
}

export const getDataExceptLast = (path: any) => {
  const parts = path.replace('/admin', '').split('/').filter(Boolean)
  if (parts.length <= 1) return ''
  return parts.slice(0, -1).join(' : ')
}

export const getLastValue = (path: any) => {
  // Split the path by '/'
  const parts = path.split('/')
  // Get the last element
  return parts[parts.length - 1]
}

// Helper function to convert local date-time to UTC
export const convertToUTC = (localDate: Date): Date => {
  return new Date(localDate.getTime() - localDate.getTimezoneOffset() * 60000)
}

// Helper function to convert UTC to local date-time
export const convertToLocal = (utcDate: Date): Date => {
  return new Date(utcDate.getTime() + utcDate.getTimezoneOffset() * 60000)
}
// EHS Divisions
export const divisions = [
  { label: 'Ware House', ref: 'ware-house' },
  { label: 'Head Office', ref: 'head-office' },
]
// Convert time zones to options
export const timeZoneOptions = moment.tz.names().map((tz) => {
  const offset = moment.tz(tz).format('Z') // UTC offset
  const abbrev = moment.tz(tz).zoneAbbr() // Timezone abbreviation
  return {
    ref: tz,
    label: `UTC${offset} ${tz} (${abbrev})`,
  }
})
