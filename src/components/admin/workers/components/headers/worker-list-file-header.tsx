import { FC, ChangeEvent, useState } from 'react'
import { exportToPDF } from '../../../../utils/pdf-make'
import { exportToExcel } from '../../../../utils/xlsx'
import { useWorkerStateContext } from '../state-management/worker-state-context'
import jsPDF from 'jspdf'
import QRCode from 'qrcode.react'
import { createRoot } from 'react-dom/client'
const { VITE_CLOUD_FRONT_URL } = import.meta.env

const files = [
  { value: 'worker-list-pdf', label: 'Worker List PDF' },
  { value: 'worker-list-csv', label: 'Worker List CSV' },
  { value: 'worker-qrcode-pdf', label: 'Worker QR Code PDF' },
]

const WorkerListFileHeader: FC = () => {
  const { workerProviderState, getFilteredTrainingList } =
    useWorkerStateContext()
  const [selectedValue, setSelectedValue] = useState('Download')

  const handleWorkerListDownload = (target: string) => {
    const formatData = getFilteredTrainingList()
    const { headers } = workerProviderState

    if (target === 'worker-list-pdf') {
      exportToPDF(headers, formatData, 'Worker List PDF')
    } else if (target === 'worker-list-csv') {
      exportToExcel(headers, formatData, 'Worker List CSV')
    } else if (target === 'worker-qrcode-pdf') {
      generateQRCodePDF(formatData)
    }
  }

  const renderQRCodeToImage = (value: string): Promise<string | null> => {
    return new Promise((resolve) => {
      const container = document.createElement('div')
      const root = createRoot(container)

      // Render the QR code
      root.render(<QRCode value={value} size={150} renderAs="canvas" />)

      setTimeout(() => {
        const canvas = container.querySelector('canvas')

        if (canvas) {
          const dataURL = canvas.toDataURL('image/png')
          root.unmount() // Clean up the root
          resolve(dataURL)
        } else {
          resolve(null) // Resolve with null if canvas is not found
        }
      }, 100) // Small delay to ensure rendering completes
    })
  }

  const generateQRCodePDF = async (trainingList: any[]) => {
    const pdf = new jsPDF()
    const qrCodeSize = 50 // Size of each QR code
    const margin = 10 // Margin for spacing between QR codes
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    let x = margin
    let y = margin

    for (const worker of trainingList) {
      // Adjust based on your data structure
      const qrCodeValue = `${VITE_CLOUD_FRONT_URL}/admin/workers/view/${worker[0]}` // Example URL

      const qrImage = await renderQRCodeToImage(qrCodeValue)

      if (qrImage) {
        pdf.addImage(qrImage, 'PNG', x, y, qrCodeSize, qrCodeSize)
        pdf.text(worker[1], x, y + qrCodeSize + 5) // Add name below the QR code

        // Update x, y positions for the next QR code
        x += qrCodeSize + margin
        if (x + qrCodeSize > pageWidth - margin) {
          x = margin
          y += qrCodeSize + 20 // Add extra margin for text
        }
        if (y + qrCodeSize > pageHeight - margin) {
          pdf.addPage() // Add new page if space is exhausted
          x = margin
          y = margin
        }
      }
    }

    pdf.save('worker_qrcodes.pdf')
  }

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value
    switch (value) {
      case 'worker-list-pdf':
        handleWorkerListDownload('worker-list-pdf')
        break
      case 'worker-list-csv':
        handleWorkerListDownload('worker-list-csv')
        break
      case 'worker-qrcode-pdf':
        handleWorkerListDownload('worker-qrcode-pdf')
        break
      default:
        break
    }
  }

  return (
    <select
      title="download"
      className="mr-3 block lg:w-max px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm w-[130px]"
      value={selectedValue}
      onChange={handleChange}
      onClick={() => setSelectedValue('')}
    >
      <option value="" className="hidden">
        Download
      </option>
      {files.map((file) => (
        <option key={file.value} value={file.value}>
          {file.label}
        </option>
      ))}
    </select>
  )
}

export default WorkerListFileHeader
