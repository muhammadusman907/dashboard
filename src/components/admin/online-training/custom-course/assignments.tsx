import { useMemo, useState } from 'react'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../../ui/tooltip'
import { ScrollArea, ScrollBar } from '../../../ui/scroll-area'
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
import {
  customTruncateHandler,
  errorMessageHandling,
} from '../../../utils/helper'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../ui/table'
import {
  EAssignmentGroupTypes,
  ICustomCoursesGroupAssignments,
} from '../../../../app/types'
import { Input } from '../../../ui/input'
import {
  useGetCustomCourseAssignmentsQuery,
  useModifyCustomCourseAssignmentsMutation,
} from '../../../../app/services/courses'
import { Button } from '../../../ui/button'
import { useParams } from 'react-router-dom'
import { useAppSelector } from '../../../../app/hooks'
import { RootState } from '../../../../app/store'
import { toast } from '../../../ui/use-toast'

type TGroupTypeState = {
  [key: number]: EAssignmentGroupTypes
}
const CustomCourseAssignments = () => {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { id: courseId } = useParams<{ id: string }>()
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )

  const [sorting, setSorting] = useState<SortingState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})

  const [groupTypeState, setGroupTypeState] = useState<TGroupTypeState>({})

  const handleGroupTypeChange = (
    rowIndex: number,
    type: EAssignmentGroupTypes
  ) => {
    setGroupTypeState((prevState) => ({
      ...prevState,
      [rowIndex]: type,
    }))
  }

  // API
  const {
    data: currentData,
    isLoading,
    isError,
  } = useGetCustomCourseAssignmentsQuery(
    {
      course_id: Number(courseId),
    },
    {
      refetchOnMountOrArgChange: true,
    }
  )

  const [
    modifyCustomCourseAssignmentsMutation,
    { isLoading: isLoadingModification },
  ] = useModifyCustomCourseAssignmentsMutation()

  const assignmentData = useMemo(() => {
    return currentData?.statusCode === 200 ? currentData.response : []
  }, [currentData?.response])

  const columns: ColumnDef<ICustomCoursesGroupAssignments>[] = [
    {
      accessorKey: 'positions',
      header: 'Positions',
      cell: ({ row }) => {
        return (
          <>
            <div className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
              <p className="w-40 text-ellipsis whitespace-nowrap overflow-hidden">
                {row?.original?.positions.roleName}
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
                      row?.original?.activeWorkers.length > 1
                        ? row?.original?.activeWorkers.length + ' Workers'
                        : row?.original?.activeWorkers[0]
                    )}
                  </TooltipTrigger>
                  <TooltipContent>
                    {row?.original?.activeWorkers.map((workerName, i) => (
                      <p key={i} className="font-normal">
                        {i + 1 + '- ' + workerName}
                      </p>
                    ))}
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
      cell: ({ row }) => (
        <Input
          className="w-4 h-4"
          type="radio"
          key={`${row.index}-not_required`}
          checked={
            groupTypeState[row.index]
              ? groupTypeState[row.index] === EAssignmentGroupTypes.not_required
              : row.original.ehs_group_type ===
                EAssignmentGroupTypes.not_required
          }
          onChange={() =>
            handleGroupTypeChange(row.index, EAssignmentGroupTypes.not_required)
          }
        />
      ),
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
            groupTypeState[row.index]
              ? groupTypeState[row.index] === EAssignmentGroupTypes.optional
              : row.original.ehs_group_type === EAssignmentGroupTypes.optional
          }
          onChange={() =>
            handleGroupTypeChange(row.index, EAssignmentGroupTypes.optional)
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
          checked={
            groupTypeState[row.index]
              ? groupTypeState[row.index] === EAssignmentGroupTypes.low
              : row.original.ehs_group_type === EAssignmentGroupTypes.low
          }
          onChange={() =>
            handleGroupTypeChange(row.index, EAssignmentGroupTypes.low)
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
            groupTypeState[row.index]
              ? groupTypeState[row.index] === EAssignmentGroupTypes.medium
              : row.original.ehs_group_type === EAssignmentGroupTypes.medium
          }
          onChange={() =>
            handleGroupTypeChange(row.index, EAssignmentGroupTypes.medium)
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
            groupTypeState[row.index]
              ? groupTypeState[row.index] === EAssignmentGroupTypes.high
              : row.original.ehs_group_type === EAssignmentGroupTypes.high
          }
          onChange={() =>
            handleGroupTypeChange(row.index, EAssignmentGroupTypes.high)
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
            groupTypeState[row.index]
              ? groupTypeState[row.index] === EAssignmentGroupTypes.critical
              : row.original.ehs_group_type === EAssignmentGroupTypes.critical
          }
          onChange={() =>
            handleGroupTypeChange(row.index, EAssignmentGroupTypes.critical)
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
      pagination: {
        pageSize: 50,
        pageIndex: 0,
      },
    },
  })

  const handleSaveAssignment = async () => {
    setIsSubmitting(true)

    const data = assignmentData.map((_, i: number) => ({
      id: _.id,
      type: groupTypeState[i] || EAssignmentGroupTypes.not_required,
    }))

    await modifyCustomCourseAssignmentsMutation({
      data,
      courseId: Number(courseId),
      createdBy: loginValue?.id,
    })
      .unwrap()
      .then((_) => {
        toast({
          variant: 'success',
          title: _.response,
        })
      })
      .catch((e) => {
        toast({
          variant: 'destructive',
          title: errorMessageHandling(e),
        })
      })
      .finally(() => {
        setIsSubmitting(false)
      })
  }

  return (
    <div className="flex flex-col ">
      <Button
        className="self-end text-black mb-3 me-2"
        onClick={handleSaveAssignment}
        disabled={isLoading || isSubmitting}
        loading={isLoading || isSubmitting}
      >
        Save Assignments
      </Button>
      <ScrollArea className="w-full ">
        <ScrollBar orientation="horizontal"></ScrollBar>
        {isLoading || isLoadingModification ? (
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

export default CustomCourseAssignments
