import { useRef, useState, ChangeEvent } from 'react'
import { Button } from '../../../../../ui/button'
import { toast } from '../../../../../ui/use-toast'
import { CsvWorker, CsvWorkerImportProps } from '../../../../../../app/types'

export const CsvWorkerImport = ({ onImport }: CsvWorkerImportProps) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)

  const parseCsv = (csv: string) => {
    const rows = csv.split('\n')
    if (rows.length - 1 > 200) {
      return {
        data: [],
        errors: [{ message: 'Only 200 entries are allowed per CSV file.' }],
      }
    }
    const headers = rows[0].split(',').map((header) => header.trim())
    const expectedHeaders = [
      'First Name',
      'Last Name',
      'Username',
      'Email',
      'Position',
      'Phone',
    ]
    const headerMismatch = expectedHeaders.some(
      (header, index) => header !== headers[index]
    )

    if (headerMismatch) {
      return {
        data: [],
        errors: [{ message: 'CSV headers do not match the required format.' }],
      }
    }
    const data: CsvWorker[] = []
    const errors: { message: string }[] = []

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i].trim()
      if (row) {
        const values = row.split(',')
        if (values.length === headers.length) {
          data.push({
            firstName: values[0],
            lastName: values[1],
            userName: values[2],
            email: values[3],
            position: values[4],
            phone: values[5],
          })
        } else {
          errors.push({
            message: `Row ${i + 1} has incorrect number of columns.`,
          })
        }
      }
    }

    return { data, errors }
  }

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()

    reader.onload = () => {
      const fileContent = reader.result as string
      const parsedData = parseCsv(fileContent)

      if (parsedData.errors.length) {
        toast({
          variant: 'destructive',
          title: 'CSV Parsing Error',
          description: parsedData.errors[0].message,
        })
        return
      }

      onImport(parsedData.data)
    }

    reader.onerror = () => {
      toast({
        variant: 'destructive',
        title: 'CSV Error',
        description: 'Failed to read CSV file',
      })
    }

    reader.readAsText(file)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(true)
  }

  const handleDragLeave = () => setDragOver(false)

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file?.type === 'text/csv') {
      handleFileChange({ target: { files: [file] } } as any)
    }
  }

  // Function to download CSV template
  const downloadCsvTemplate = () => {
    const csvContent =
      'First Name,Last Name,Username,Email,Position,Phone\n' +
      'John,Doe,johndoe,john@example.com,Manager,1234567890\n' +
      'Jane,Doe,janedoe,jane@example.com,Developer,9876543210\n'

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'worker_template.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  return (
    <>
      <div className="flex flex-col gap-2 w-full items-center">
        <div className="w-full flex justify-end">
          <Button
            variant="secondary"
            className="text-black me-2"
            onClick={downloadCsvTemplate}
          >
            <i className="fa-solid fa-download mr-2" />
            Download Template
          </Button>
        </div>

        <div
          className={`w-full flex flex-col items-center gap-2 mb-4 p-6 max-w-md text-center 
      border-2 border-dashed ${dragOver ? 'border-blue-500 bg-blue-50' : 'border-gray-400'} rounded-lg transition-all`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <input
            type="file"
            accept=".csv"
            id="csv-upload"
            className="hidden"
            onChange={handleFileChange}
            ref={inputRef}
          />
          <label htmlFor="csv-upload" className="cursor-pointer">
            <Button
              variant="outline"
              className="text-black hover:bg-transparent hover:text-black"
              onClick={() => inputRef.current?.click()}
            >
              <i className="fa-solid fa-file-csv mr-2" />
              Import CSV
            </Button>
          </label>
          <p className="text-sm text-muted-foreground">
            Drag & drop a CSV file here or click to upload.
          </p>
          <p className="text-xs text-gray-500">
            Format: First Name, Last Name, Username, Email, Phone
          </p>
        </div>
      </div>
    </>
  )
}

export default CsvWorkerImport
