import { FC } from 'react'
import { Card, CardContent } from '../ui/card'
import { Link } from 'react-router-dom'
import { Button } from '../ui/button'

type FileLink = {
  url: string
  extension: string
}

interface FileDisplayProps {
  file: FileLink
  onDelete: () => void
  status?: string
  showDeleteButton?: boolean
}

const FileDisplay: FC<FileDisplayProps> = ({
  file,
  onDelete,
  status,
  showDeleteButton,
}) => {
  const getFileExtension = (url: string): string | null => {
    const match = url.match(/\.([a-zA-Z0-9]+)(?:\?#]|$)/)
    return match ? '.' + match[1].toLowerCase() : null
  }

  const { url } = file
  const extension = getFileExtension(url)
  const renderFileViewer = () => {
    switch (extension) {
      case '.pdf':
        return <iframe src={url} title="PDF Viewer" className="w-full h-64" />
      case '.jpeg':
      case '.jpg':
      case '.png':
      case '.gif':
        return (
          <img src={url} alt="Image Preview" className="max-w-full max-h-64" />
        )
      case '.doc':
      case '.docx':
        return (
          <iframe
            src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(
              url
            )}`}
            title="Word Document Viewer"
            className="w-full h-64"
          />
        )
      default:
        return (
          <>
            <iframe src={url} title="PDF Viewer" className="w-full h-64" />
          </>
        )
    }
  }

  return (
    <Card className="p-4 flex flex-col items-center justify-between space-y-4 md:space-y-6">
      <div className="w-full flex justify-end gap-2">
        <Link
          to={url}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-2 rounded w-max font-bold bg-gray-200"
        >
          <i className="fa-solid fa-download"></i>
        </Link>
        <div className="flex justify-between  items-center  border-black">
          {/* File Title */}
          {/* <CardHeader className="flex-1">
          <CardTitle>{file.extension.toUpperCase()}</CardTitle>
        </CardHeader> */}
          {/* Delete (cross) button */}
          {showDeleteButton && status === 'PENDING' && onDelete && (
            <Button
              onClick={onDelete}
              className="bg-red-500 text-white  hover:bg-red-700 px-3 py-1"
              aria-label="Delete file"
            >
              <i className="fa fa-remove"></i>
            </Button>
          )}
        </div>
      </div>

      {/* File Viewer or Preview */}
      <CardContent className="flex items-center justify-center w-full">
        {renderFileViewer()}
      </CardContent>
      {/* Download file button */}
    </Card>
  )
}

export default FileDisplay
