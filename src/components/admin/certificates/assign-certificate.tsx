import { useMemo, useState } from 'react'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../ui/tooltip'
import { ScrollArea, ScrollBar } from '../../ui/scroll-area'
import {
  ColumnDef,
  // ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { customTruncateHandler, errorMessageHandling } from '../../utils/helper'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../ui/table'
import {
  EAssignmentGroupTypes,
  ICertificateAssignments,
} from '../../../app/types'
import { Input } from '../../ui/input'
import { useModifyCertificateAssignmentsMutation } from '../../../app/services/certificates'
import { Button } from '../../ui/button'
import { useGetCertificateAssignmentsQuery } from '../../../app/services/certificates'
import { useParams } from 'react-router-dom'
import { toast } from '../../ui/use-toast'
import { useAppSelector } from '../../../app/hooks'
import { RootState } from '../../../app/store'

type TGroupTypeState = {
  [key: number]: { type: EAssignmentGroupTypes; role_id: number }
}
const CertificateAssignments = () => {
  const { id: certificateTypeId } = useParams<{ id: string }>()
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )

  const [isSubmitting, setIsSubmitting] = useState(false)

  const [sorting, setSorting] = useState<SortingState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})

  const [groupTypeState, setGroupTypeState] = useState<TGroupTypeState>({})

  const handleGroupTypeChange = (
    rowIndex: number,
    role_id: number,
    type: EAssignmentGroupTypes
  ) => {
    setGroupTypeState((prevState) => ({
      ...prevState,
      [rowIndex]: { type, role_id },
    }))
  }

  // API
  const {
    data: currentData,
    isFetching,
    isError,
  } = useGetCertificateAssignmentsQuery(
    {
      certificate_id: Number(certificateTypeId),
    },
    {
      refetchOnMountOrArgChange: true,
    }
  )
  const [
    modifyCertificateAssignmentsMutation,
    { isLoading: isLoadingModification },
  ] = useModifyCertificateAssignmentsMutation()

  const assignmentData = useMemo(() => {
    if (currentData?.statusCode === 200) {
      const rows: TGroupTypeState = {}
      currentData.response.forEach((_, i) => {
        rows[i] = {
          type: _.type,
          role_id: _.role_id,
        }
      })
      setGroupTypeState(rows)
      return currentData.response
    }
    return []
  }, [currentData?.response])

  const columns: ColumnDef<ICertificateAssignments>[] = [
    {
      accessorKey: 'positions',
      header: 'Positions',
      cell: ({ row }) => {
        return (
          <>
            <div className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
              <p className="w-40 text-ellipsis whitespace-nowrap overflow-hidden capitalize">
                {row?.original?.role_name}
              </p>
            </div>
          </>
        )
      },
    },
    {
      accessorKey: 'activeWorkers',
      header: 'Active Worker(s)',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 relative w-fit">
            <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger className=" w-full">
                    {customTruncateHandler(
                      row?.original?.active_workers.length > 1
                        ? row?.original?.active_workers.length + ' Workers'
                        : row?.original?.active_workers[0]
                    )}
                  </TooltipTrigger>
                  <TooltipContent>
                    {row?.original?.active_workers.map(
                      (workerName: any, i: number) => (
                        <p key={i} className="font-normal">
                          {i + 1 + '- ' + workerName.full_name}
                        </p>
                      )
                    )}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: 'not_required',
      header: 'Not Required',
      cell: ({ row }) => {
        return (
          <Input
            className="w-4 h-4"
            type="radio"
            key={`${row.index}-not_required`}
            checked={
              groupTypeState[row.index].type ===
              EAssignmentGroupTypes.not_required
            }
            onChange={() =>
              handleGroupTypeChange(
                row.index,
                row.original.role_id,
                EAssignmentGroupTypes.not_required
              )
            }
          />
        )
      },
    },
    {
      accessorKey: 'optional',
      header: 'Optional',
      cell: ({ row }) => (
        <Input
          className="w-4 h-4"
          type="radio"
          key={`${row.index}-optional`}
          checked={
            groupTypeState[row.index].type === EAssignmentGroupTypes.optional
          }
          onChange={() =>
            handleGroupTypeChange(
              row.index,
              row.original.role_id,
              EAssignmentGroupTypes.optional
            )
          }
        />
      ),
    },
    {
      accessorKey: 'low',
      header: 'Low',
      cell: ({ row }) => (
        <Input
          className="w-4 h-4"
          type="radio"
          key={`${row.index}-low`}
          checked={groupTypeState[row.index].type === EAssignmentGroupTypes.low}
          onChange={() =>
            handleGroupTypeChange(
              row.index,

              row.original.role_id,
              EAssignmentGroupTypes.low
            )
          }
        />
      ),
    },
    {
      accessorKey: 'medium',
      header: 'Medium',
      cell: ({ row }) => (
        <Input
          className="w-4 h-4"
          type="radio"
          key={`${row.index}-medium`}
          checked={
            groupTypeState[row.index].type === EAssignmentGroupTypes.medium
          }
          onChange={() =>
            handleGroupTypeChange(
              row.index,
              row.original.role_id,
              EAssignmentGroupTypes.medium
            )
          }
        />
      ),
    },
    {
      accessorKey: 'high',
      header: 'High',
      cell: ({ row }) => (
        <Input
          className="w-4 h-4"
          type="radio"
          key={`${row.index}-high`}
          checked={
            groupTypeState[row.index].type === EAssignmentGroupTypes.high
          }
          onChange={() =>
            handleGroupTypeChange(
              row.index,
              row.original.role_id,
              EAssignmentGroupTypes.high
            )
          }
        />
      ),
    },
    {
      accessorKey: 'critical',
      header: 'Critical',
      cell: ({ row }) => (
        <Input
          className="w-4 h-4"
          type="radio"
          key={`${row.index}-critical`}
          checked={
            groupTypeState[row.index].type === EAssignmentGroupTypes.critical
          }
          onChange={() =>
            handleGroupTypeChange(
              row.index,
              row.original.role_id,
              EAssignmentGroupTypes.critical
            )
          }
        />
      ),
    },
  ]

  const table = useReactTable({
    data: assignmentData,
    columns,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
    },
  })

  const handleSaveAssignment = async () => {
    setIsSubmitting(true)

    const data = assignmentData.map((_, i: number) => ({
      role_id: groupTypeState[i]?.role_id,
      type: groupTypeState[i]?.type,
    }))

    modifyCertificateAssignmentsMutation({
      user_id: Number(loginValue?.id),
      certificateTypeId: Number(certificateTypeId),
      assignments: data,
    })
      .unwrap()
      .catch((e) => {
        toast({
          variant: 'destructive',
          title: errorMessageHandling(e),
        })
      })
      .then((_) => {
        if (_)
          toast({
            variant: 'success',
            title: _.response,
          })
      })
      .finally(() => {
        setIsSubmitting(false)
      })
  }

  return (
    <div className="flex flex-col">
      <Button
        className="self-end mb-2 text-black me-3"
        onClick={handleSaveAssignment}
        disabled={isSubmitting}
        loading={isSubmitting}
      >
        Save Assignments
      </Button>
      <ScrollArea className="w-full ">
        <ScrollBar orientation="horizontal"></ScrollBar>
        {isLoadingModification || isFetching ? (
          <div className="w-full text-2xl text-center flex flex-col gap-2">
            <i className="fa-solid fa-circle-notch fa-spin text-2xl"></i>
            Loading...
          </div>
        ) : (
          <>
            {!isError ? (
              <Table className="w-full overflow-x-scroll">
                <TableHeader className="border-b border-secondary ">
                  {table?.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id}>
                      {headerGroup.headers.map((header) => {
                        return (
                          <TableHead key={header.id}>
                            {header.isPlaceholder
                              ? null
                              : flexRender(
                                  header.column.columnDef.header,
                                  header.getContext()
                                )}
                          </TableHead>
                        )
                      })}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody>
                  {table?.getRowModel()?.rows?.length ? (
                    table?.getRowModel()?.rows?.map((row) => (
                      <TableRow
                        key={row.id}
                        data-state={row.getIsSelected() && 'selected'}
                      >
                        {row.getVisibleCells().map((cell) => (
                          <TableCell className="" key={cell.id}>
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext()
                            )}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={columns.length}
                        className="h-24 text-center"
                      >
                        No results.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            ) : (
              <>No Data Found</>
            )}
          </>
        )}
      </ScrollArea>
    </div>
  )
}

export default CertificateAssignments
