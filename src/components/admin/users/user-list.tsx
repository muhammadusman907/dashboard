import React, { useState } from 'react'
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
  DoubleArrowLeftIcon,
  DoubleArrowRightIcon,
} from '@radix-ui/react-icons'
import { ChevronLeftIcon, ChevronRightIcon } from '@radix-ui/react-icons'

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../ui/tooltip'

import { Button } from '../../ui/button'
import { ScrollArea, ScrollBar } from '../../ui/scroll-area'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../ui/table'
import { customTruncateHandler, errorMessageHandling } from '../../utils/helper'
import { useAppSelector } from '../../../app/hooks'
import { Input } from '../../ui/input'
import { RootState } from '../../../app/store'
import { IUserList } from '../../../app/types'
import {
  useModifyMakeAdminMutation,
  useModifyWeeklyReminderMutation,
  useSendWelcomeEmailMutation,
  useUserListQuery,
} from '../../../app/services/api'
import { Switch } from '../../ui/switch'
import { useNavigate } from 'react-router-dom'
// import Modal from '../../common/modals/modal'
// import AssignedUsers from './components/assigned-users'
import { toast } from '../../ui/use-toast'
import PaginationSelect from '../../common/pagination/pagination-select'

const initialFilters = {
  page: 0,
  start: 0,
  rows: 10,
  search: '',
}

export function UserList() {
  const navigate = useNavigate()
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )

  // const [isModalOpen, setIsModalOpen] = useState(false)
  // const [modalProps, setModalProps] = useState({
  //   user_id: -1,
  //   user_name: '',
  //   user_email: '',
  // })
  // const closeModal = () => setIsModalOpen(false)

  // use toast
  const [sorting, setSorting] = useState<SortingState>([])
  const [searchQuery, setSearchQuery] = useState<any>(null)

  const [filters, setFilters] = useState(initialFilters)
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})

  // const [selectedOption, setSelectedOption] = useState<TOption>({
  //   label: String(initialFilters.rows),
  //   value: initialFilters.rows,
  // })

  // APi
  const { currentData, refetch, isLoading, isError } = useUserListQuery(
    {
      ...filters,
      user_id: loginValue?.id,
    },
    {
      refetchOnMountOrArgChange: true,
    }
  )

  const [sendWelcomeEmailMutation, { isLoading: sendEmailIsLoading }] =
    useSendWelcomeEmailMutation()

  const [
    modifyWeeklyReminderMutation,
    { isLoading: modifyWeeklyReminderIsLoading },
  ] = useModifyWeeklyReminderMutation()

  const [modifyMakeAdminMutation, { isLoading: modifyMakeAdminIsLoading }] =
    useModifyMakeAdminMutation()

  const certificateList = React.useMemo(() => {
    return Array.isArray(currentData?.response?.users)
      ? currentData.response?.users
      : []
  }, [currentData?.response])

  const dataCount = React.useMemo(() => {
    return currentData?.response?.usersCount
      ? currentData?.response?.usersCount
      : 0
  }, [currentData?.response])

  // const handleModalOpen = (
  //   user_id: number,
  //   user_name: string,
  //   user_email: string
  // ) => {
  //   setIsModalOpen(true)
  //   setModalProps({
  //     user_id,
  //     user_name,
  //     user_email,
  //   })
  // }

  const handleEmailSend = async (user_id: number) => {
    await sendWelcomeEmailMutation({ user_id })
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
  }

  const handleWeeklyRemainder = async (
    weeklyReminder: boolean,
    user_id: number
  ) => {
    await modifyWeeklyReminderMutation({ weeklyReminder, user_id })
      .unwrap()
      .then((_) => {
        refetch()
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
  }

  const handleMakeAdmin = async (makeAdmin: boolean, user_id: number) => {
    await modifyMakeAdminMutation({
      makeAdmin,
      user_id,
      leader_id: loginValue?.id,
    })
      .unwrap()
      .then((_) => {
        refetch()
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
  }

  function handleRowsPagination(e: string) {
    setFilters((prevFilters: any) => ({
      ...prevFilters,
      rows: Number(e),
      start: 0,
    }))
    table.setPageSize(Number(e))
  }

  const columns: ColumnDef<IUserList>[] = [
    {
      header: 'Full Name',
      accessorKey: 'full_name',
      cell: ({ row }) => {
        return (
          <div
            className="flex items-center gap-4 relative w-fit"
            onClick={() =>
              navigate(`/admin/users/edit/${row.original.user_id}`)
            }
          >
            <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger className="text-sky-500 font-medium w-full">
                    {customTruncateHandler(row?.original?.full_name, 40)}
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="font-normal">{row?.original?.full_name}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        )
      },
    },
    {
      header: 'Email',
      accessorKey: 'email',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4   relative w-fit">
            <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger className=" w-full">
                    {customTruncateHandler(row?.original?.email, 40)}
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="font-normal">{row?.original?.email}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        )
      },
    },
    {
      header: 'Enrolled In',
      accessorKey: 'enrolled_in',
      cell: ({ row }) => {
        return (
          <div className="flex items-center justify-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger className=" capitalize">
                  {customTruncateHandler(String(row?.original?.enrolled_in))}
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-base font-normal capitalize">
                    {row?.original?.enrolled_in}
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )
      },
    },
    {
      header: 'Weekly Reminder',
      accessorKey: 'weekly_reminder',
      cell: ({ row }) => {
        return (
          <div className="flex items-center justify-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger className="capitalize">
                  <Switch
                    id="weekly_reminder"
                    checked={Boolean(row?.original?.weekly_reminder)}
                    onCheckedChange={(_) =>
                      handleWeeklyRemainder(_, row?.original?.user_id)
                    }
                  />
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-base font-normal capitalize">
                    {row?.original?.weekly_reminder}
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )
      },
    },
    {
      header: 'Make Admin',
      accessorKey: 'makeAdmin',
      cell: ({ row }) => {
        return (
          <div className="flex items-center justify-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            {row?.original?.makeAdmin && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger className=" capitalize">
                    <Switch
                      id="makeAdmin"
                      checked={Boolean(row?.original?.admin_id)}
                      onCheckedChange={(_) =>
                        handleMakeAdmin(_, row?.original?.user_id)
                      }
                    />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-base font-normal capitalize">
                      {row?.original?.admin_id
                        ? 'Remove this as Admin'
                        : 'Make this user Admin'}
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
        )
      },
    },
    {
      id: 'actions',
      enableHiding: false,
      header: 'Actions',
      cell: ({ row }) => {
        return (
          <div className="flex  row gap-4">
            <div className=" bg-yellow-300 px-2  py-1 rounded border">
              <i
                className=" cursor-pointer fa-regular fa-pen-to-square text-xl"
                onClick={() =>
                  navigate(`/admin/users/edit/${row.original.user_id}`)
                }
              ></i>
            </div>
            <div
              className="bg-yellow-300 px-2  py-1 rounded border"
              // onClick={() =>
              //   handleModalOpen(
              //     row?.original?.user_id,
              //     row?.original?.full_name,
              //     row?.original?.email
              //   )
              // }
            >
              <i className="cursor-pointer fa-regular fa-eye text-xl"></i>
            </div>
            <div
              className={`bg-yellow-300 px-2 py-1 rounded border ${sendEmailIsLoading ? 'pointer-events-none' : ''}`}
            >
              <i
                className="cursor-pointer fa-regular fa-envelope text-xl"
                onClick={() => handleEmailSend(row?.original?.user_id)}
              ></i>
            </div>
          </div>
        )
      },
    },
  ]

  const table = useReactTable({
    data: certificateList,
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
        pageSize: filters.rows,
        pageIndex: 0,
      },
    },
  })

  function handlePagination(page: number, start: number) {
    if (page < 0) return
    setFilters((prevFilters: any) => ({ ...prevFilters, page, start }))
  }

  const handleSearch = (type: string) => {
    setFilters((prevFilters: any) => {
      const { search, ...rest } = prevFilters
      console.log('searching', search)

      if (type == 'clear') setSearchQuery('')
      return type == 'clear'
        ? { ...rest, first: 0 }
        : { ...prevFilters, search: searchQuery, first: 0 }
    })
  }

  return (
    <div className="w-full space-y-2 bg-white rounded-md px-4">
      {/* <Modal isOpen={isModalOpen} onClose={closeModal}> */}
      {/* <AssignedUsers modalProps={modalProps} /> */}
      {/* </Modal> */}
      <div className="flex items-center justify-between my-2">
        <div className=" text-4xl font-semibold capitalize">
          {/* {props?.type ?? "Customers"} */}
        </div>
        <div className="  font-semibold capitalize border rounded-md p-0.5 border-secondary">
          <div className="flex">
            <Input
              type={'text'}
              value={searchQuery}
              placeholder="Search"
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch('submit')}
              className="border-none rounded-none"
            />
            {filters?.search ? (
              <Button
                onClick={() => handleSearch('clear')}
                className={`w-fit p-2 px-3 text-white bg-red-400  disabled:pointer-events-auto disabled:cursor-not-allowed `}
              >
                <i className="fa-solid fa-xmark text-xl"></i>
              </Button>
            ) : (
              <Button
                onClick={() => handleSearch('submit')}
                className={`w-fit p-2 text-black  disabled:pointer-events-auto disabled:cursor-not-allowed `}
              >
                <i className="fa-solid text-xl fa-magnifying-glass te"></i>{' '}
              </Button>
            )}
          </div>
        </div>
      </div>
      <div className=" ">
        <ScrollArea className="w-full ">
          <ScrollBar orientation="horizontal"></ScrollBar>
          {isLoading ||
          modifyWeeklyReminderIsLoading ||
          modifyMakeAdminIsLoading ? (
            <div className="w-full text-2xl text-center flex flex-col gap-2">
              <i className="fa-solid fa-circle-notch fa-spin text-2xl"></i>
              Loading...
            </div>
          ) : (
            <>
              {!isError ? (
                <Table className="w-full overflow-x-scroll ">
                  <TableHeader className="border">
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
                                {header.column.getIsSorted() ? (
                                  header.column.getNextSortingOrder() ? (
                                    <i className="fa-solid fa-arrow-down-wide-short ml-1"></i>
                                  ) : (
                                    <i className="fa-solid fa-arrow-up-wide-short ml-1"></i>
                                  )
                                ) : (
                                  ''
                                )}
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
                          key={row.id}
                          data-state={row.getIsSelected() && 'selected'}
                        >
                          {row.getVisibleCells().map((cell) => (
                            <TableCell className="border" key={cell.id}>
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
      <div className="flex items-center justify-end space-x-2 py-4">
        <div className="flex-1 flex w-[100px] items-center justify-start text-sm font-medium">
          Page {filters.page + 1} of{' '}
          {Math.ceil((dataCount ?? 0) / filters.rows)}
        </div>

        <div className="flex items-center justify-center space-x-6 lg:space-x-8">
          <div className="flex items-center space-x-2">
            <PaginationSelect
              rows={filters.rows}
              onChange={(e: any) => handleRowsPagination(e.target.value)}
            />
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              className="hidden h-8 w-8 p-0 lg:flex"
              onClick={() => handlePagination(0, 0)}
              disabled={filters.page === 0}
            >
              <span className="sr-only">Go to first page</span>
              <DoubleArrowLeftIcon className="h-4 w-4" />
            </Button>

            <Button
              variant="outline"
              className="h-8 w-8 p-0"
              onClick={() =>
                handlePagination(
                  filters?.page - 1,
                  filters?.start - filters.rows
                )
              }
              disabled={filters?.page === 0}
            >
              <span className="sr-only">Go to previous page</span>
              <ChevronLeftIcon className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="h-8 w-8 p-0"
              onClick={() =>
                handlePagination(filters.page + 1, filters.start + filters.rows)
              }
              disabled={
                (filters.page + 1) * filters.rows > (dataCount ?? 0) ||
                Math.ceil((dataCount ?? 0) / filters.rows) == filters.page + 1
              }
            >
              <span className="sr-only">Go to next page</span>
              <ChevronRightIcon className="h-4 w-4" />
            </Button>

            <Button
              variant="outline"
              className="hidden h-8 w-8 p-0 lg:flex"
              onClick={() =>
                handlePagination(
                  Math.ceil((dataCount ?? 0) / filters.rows) - 1,
                  Math.floor((dataCount ?? 0 - 2) / filters.rows) * filters.rows
                )
              }
              disabled={
                (filters.page + 1) * filters.rows > (dataCount ?? 0) ||
                Math.ceil((dataCount ?? 0) / filters.rows) == filters.page + 1
              }
            >
              <span className="sr-only">Go to last page</span>
              <DoubleArrowRightIcon className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
