import React, { useState } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../ui/table'
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  VisibilityState,
} from '@tanstack/react-table'
import {
  IWorkerCertificatesUploadsHistory,
  IWorkerGetCertificatesUploads,
} from '../../../app/types'
import { customTruncateHandler, dateToUSFormat } from '../../utils/helper'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../ui/tooltip'
import { useNavigate } from 'react-router-dom'
import { Badge } from '../../ui/Badge'

interface CertificateHistoryProps {
  certificateData: IWorkerGetCertificatesUploads
  id?: string
  typeId?: string
}

export const CertificateHistory: React.FC<CertificateHistoryProps> = ({
  certificateData,
  id,
  typeId,
}) => {
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})

  const navigator = useNavigate()

  const columns: ColumnDef<IWorkerCertificatesUploadsHistory>[] = [
    {
      header: 'CERTIFICATE NAME',
      accessorKey: 'name',
      cell: ({ row }) => {
        return (
          <>
            <div className="flex items-center gap-4   relative w-max">
              <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger className=" w-max">
                      {customTruncateHandler(
                        row?.original?.certificateName,
                        40
                      )}
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-normal">
                        {row?.original?.certificateName}
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>
          </>
        )
      },
    },
    {
      header: 'ACTION BY',
      accessorKey: 'actionBy',
      cell: ({ row }) => {
        return (
          <>
            <div className="flex items-center gap-4   relative w-max">
              <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger className="w-max flex flex-col">
                      {customTruncateHandler(row?.original?.actionedByName, 40)}
                      <br />
                      <span className="text-slate-500 text-xs">
                        {customTruncateHandler(
                          row?.original?.actionedByRole,
                          40
                        )}
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="text-base font-normal capitalize">
                        <>
                          {row?.original?.actionedByName}
                          <br />
                          {row?.original?.actionedByRole || '-'}
                        </>
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>
          </>
        )
      },
    },
    {
      header: 'Dates',
      accessorKey: 'Dates',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger className="flex flex-col capitalize">
                  {customTruncateHandler(
                    dateToUSFormat(row?.original?.issueDate)
                  )}
                  <br />
                  <p className="text-slate-500 text-xs">
                    {customTruncateHandler(
                      dateToUSFormat(row?.original?.expiryDate)
                    )}
                  </p>
                </TooltipTrigger>
              </Tooltip>
            </TooltipProvider>
          </div>
        )
      },
    },
    {
      header: 'Reason For rejection',
      accessorKey: 'reason_for_rejection',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger className="flex flex-col space-x-0 space-y-0 capitalize">
                  {row?.original.reason_for_rejection}
                </TooltipTrigger>
              </Tooltip>
            </TooltipProvider>
          </div>
        )
      },
    },
    {
      header: 'STATUS',
      accessorKey: 'status',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger className="flex flex-col space-x-0 space-y-0 capitalize">
                  <Badge
                    className={` border px-2 rounded-full ${row?.original?.status === 'APPROVED' ? 'hover:bg-green-400 text-white bg-green-400' : 'bg-rose-500 hover:bg-rose-500 text-white'}`}
                  >
                    {customTruncateHandler(row?.original?.status, 40)}
                  </Badge>
                  {row?.original?.approvedOnDate && (
                    <span className="text-slate-500 text-xs text-center w-full">
                      {customTruncateHandler(
                        dateToUSFormat(row?.original?.approvedOnDate),
                        40
                      )}
                    </span>
                  )}
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-base font-normal capitalize">
                    {row?.original?.status}
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )
      },
    },
  ]

  const table = useReactTable({
    data: certificateData?.history as IWorkerCertificatesUploadsHistory[],
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      columnVisibility,
      rowSelection,
    },
  })

  return (
    <Table className="w-full overflow-x-scroll ">
      <TableHeader className="border-b border-secondary ">
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <TableHead
                key={header.id}
                onClick={() => header.column.toggleSorting()}
              >
                {header.isPlaceholder ? null : (
                  <>
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext()
                    )}
                    {header.column.getIsSorted()
                      ? header.column.getNextSortingOrder()
                        ? ' ↓'
                        : ' ↑'
                      : ''}
                  </>
                )}
              </TableHead>
            ))}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.length ? (
          table.getRowModel().rows.map((row) => (
            <TableRow
              onClick={(e) => {
                e.preventDefault()
                navigator(
                  `/certificates/view/${id}/${typeId}/${row.original.certificate_id}`
                )
              }}
              key={row.id}
              data-state={row.getIsSelected() && 'selected'}
            >
              {row.getVisibleCells().map((cell) => (
                <TableCell key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell colSpan={columns.length} className="h-24 text-center">
              No results.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  )
}
