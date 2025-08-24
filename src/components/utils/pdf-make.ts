import jsPDF from 'jspdf'
import 'jspdf-autotable'
import { toast } from '../ui/use-toast'

// TypeScript requires extending the jsPDF interface to recognize autoTable
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF
  }
}

export const exportToPDF = (
  headers: string[],
  data: (string | number | boolean | Date | undefined)[][],
  fileName: string
) => {
  // Create a new jsPDF instance
  const doc = new jsPDF()

  // Combine headers and data
  const tableData = data.map((row) => row.map((cell) => String(cell)))

  // Add the table to the PDF using autoTable
  doc.autoTable({
    head: [headers],
    body: tableData,
    startY: 20, // Adjust the start position as needed
    theme: 'grid', // Optional: set the table theme (striped, grid, plain)
    styles: {
      fontSize: 10, // Optional: set the font size
      cellPadding: 3, // Optional: set the cell padding
    },
    headStyles: {
      fillColor: [0, 0, 0], // Optional: set the header background color
      textColor: [255, 255, 255], // Optional: set the header text color
    },
    bodyStyles: {
      minCellHeight: 10, // Optional: set the minimum cell height
    },
  })

  // Save the PDF
  doc.save(fileName + '.pdf')
  toast({
    variant: 'success',
    title: 'File downloaded successfully!',
  })
}
