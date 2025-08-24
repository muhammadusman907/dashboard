import React from 'react'
import {
  DoubleArrowLeftIcon,
  DoubleArrowRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '@radix-ui/react-icons'
import { Button } from '../button'
import PaginationSelect from '../../common/pagination/pagination-select'

interface PaginationProps {
  currentPage: number
  totalCount: number
  rowsPerPage: number
  onPageChange: (page: number, start: number) => void
  onRowsChange: (rows: number) => void
}

export const Pagination = ({
  currentPage,
  totalCount,
  rowsPerPage,
  onPageChange,
  onRowsChange,
}: PaginationProps) => {
  const totalPages = Math.ceil(totalCount / rowsPerPage) || 1

  const handleRowsChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newRows = Number(e.target.value)
    onRowsChange(newRows)
  }

  return (
    <div className="flex items-center justify-end px-2 pt-1">
      <div className="flex-1 flex w-[180px] items-center justify-start text-sm">
        Page {currentPage + 1} of {totalPages} &nbsp;|&nbsp; {totalCount}{' '}
        entries
      </div>

      <div className="flex items-center justify-center space-x-6 lg:space-x-8">
        <PaginationSelect rows={rowsPerPage} onChange={handleRowsChange} />

        <div className="flex items-center">
          <Button
            variant="outline"
            className="hidden h-8 w-8 p-0 lg:flex"
            onClick={() => onPageChange(0, 0)}
            disabled={currentPage === 0}
          >
            <span className="sr-only">Go to first page</span>
            <DoubleArrowLeftIcon className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            className="h-8 w-8 p-0"
            onClick={() =>
              onPageChange(currentPage - 1, (currentPage - 1) * rowsPerPage)
            }
            disabled={currentPage === 0}
          >
            <span className="sr-only">Go to previous page</span>
            <ChevronLeftIcon className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            className="h-8 w-8 p-0"
            onClick={() =>
              onPageChange(currentPage + 1, (currentPage + 1) * rowsPerPage)
            }
            disabled={currentPage + 1 >= totalPages}
          >
            <span className="sr-only">Go to next page</span>
            <ChevronRightIcon className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            className="hidden h-8 w-8 p-0 lg:flex"
            onClick={() =>
              onPageChange(totalPages - 1, (totalPages - 1) * rowsPerPage)
            }
            disabled={currentPage + 1 >= totalPages}
          >
            <span className="sr-only">Go to last page</span>
            <DoubleArrowRightIcon className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
