import React, { useEffect, useRef } from 'react'
import QRCode from 'qrcode.react'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

interface QRCodeGeneratorProps {
  data: object // The object you want to generate a QR code for
  size?: number // Optional size of the QR code
  bgColor?: string // Optional background color
  fgColor?: string // Optional foreground color
  level?: 'L' | 'M' | 'Q' | 'H' // Optional error correction level
  downloadQRCodeRef: React.RefObject<HTMLDivElement> // Ref passed from parent for triggering download
}

const QRCodeGenerator: React.FC<QRCodeGeneratorProps> = ({
  data,
  size = 128, // Default size is 128x128
  bgColor = '#ffffff', // Default background color is white
  fgColor = '#000000', // Default foreground color is black
  level = 'M', // Default error correction level is 'M'
  downloadQRCodeRef, // Ref for triggering download from external button
}) => {
  const qrCodeRef = useRef<HTMLDivElement>(null) // Ref for the QR code only

  const handlePrintToPDF = async () => {
    if (qrCodeRef.current) {
      const canvas = await html2canvas(qrCodeRef.current, { scale: 4 }) // Use a higher scale for better resolution
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF()

      // Get PDF page dimensions
      const pageWidth = pdf.internal.pageSize.getWidth()
      const pageHeight = pdf.internal.pageSize.getHeight()

      // Calculate the center position
      const x = (pageWidth - size) / 2 // Center horizontally
      const y = (pageHeight - size) / 2 // Center vertically

      // Add the QR code image to the PDF
      pdf.addImage(imgData, 'PNG', x, y, size, size) // Place in the center
      pdf.save('qrcode.pdf')
    }
  }

  // Attach the handlePrintToPDF function to the passed downloadQRCodeRef
  useEffect(() => {
    if (downloadQRCodeRef.current) {
      downloadQRCodeRef.current.addEventListener('click', handlePrintToPDF)
    }
    return () => {
      if (downloadQRCodeRef.current) {
        downloadQRCodeRef.current.removeEventListener('click', handlePrintToPDF)
      }
    }
  }, [downloadQRCodeRef])

  // Convert the object to a JSON string
  const jsonString = JSON.stringify(data)

  return (
    <div>
      {/* The QR code is wrapped separately */}
      <div
        ref={qrCodeRef}
        style={{ padding: '20px', backgroundColor: bgColor }}
      >
        <QRCode
          value={jsonString} // The content of the QR code
          size={size}
          bgColor={bgColor}
          fgColor={fgColor}
          level={level}
        />
      </div>
    </div>
  )
}

export default QRCodeGenerator
