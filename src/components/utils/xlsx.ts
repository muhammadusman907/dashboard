import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import { toast } from '../ui/use-toast'

export const exportToExcel = (
  headers: string[],
  data: (string | number | boolean | Date | undefined)[][],
  fileName: string
) => {
  // Combine headers and data
  const worksheetData = [headers, ...data]

  // Create a worksheet
  const worksheet = XLSX.utils.aoa_to_sheet(worksheetData)

  // Create a workbook and add the worksheet
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1')

  // Convert the workbook to a binary string
  const binaryString = XLSX.write(workbook, {
    bookType: 'xlsx',
    type: 'binary',
  })

  // Convert binary string to a Blob
  const blob = new Blob([s2ab(binaryString)], {
    type: 'application/octet-stream',
  })

  // Use FileSaver to save the file
  saveAs(blob, fileName + '.xlsx')

  // Notification
  toast({
    variant: 'success',
    title: 'File downloaded successfully!',
  })
}

const s2ab = (s: string) => {
  const buf = new ArrayBuffer(s.length)
  const view = new Uint8Array(buf)
  for (let i = 0; i < s.length; i++) {
    view[i] = s.charCodeAt(i) & 0xff
  }
  return buf
}
