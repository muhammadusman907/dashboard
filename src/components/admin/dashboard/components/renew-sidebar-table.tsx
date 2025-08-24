import React, { useEffect, useState } from 'react'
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
} from '../../../ui/tooltip'

import { Button } from '../../../ui/button'
import { ScrollArea, ScrollBar } from '../../../ui/scroll-area'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../ui/table'
import {
  customTruncateHandler,
  // customTruncateHandler,
  // displayDate,
  displayDateString,
} from '../../../utils/helper'
// import { useMycoursesQuery } from "../../../../app/services/courses";
import { useAppSelector } from '../../../../app/hooks'
import { Input } from '../../../ui/input'
import { RootState } from '../../../../app/store'
import { toast } from '../../../ui/use-toast'
import PaginationSelect from '../../../common/pagination/pagination-select'
import { Checkbox } from '../../../ui/checkbox'
import { useDashboardRenewCertificateQuery } from '../../../../app/services/dashboard'
import { RenewCertificate } from './types'
// import Cookies from 'js-cookie'
const { VITE_HAZWOPER_URL, VITE_ADD_CART_API_URL } = import.meta.env

const initialFilters: any = {
  first: 0,
  rows: 10,
}
type orderDataTableType = {
  type?: string
  disable?: boolean
  label?: string
}

export default function RenewSidebarTable(props: orderDataTableType) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  // const navigate = useNavigate();
  // use toast
  const [sorting, setSorting] = useState<SortingState>([])
  const [searchQuery, setSearchQuery] = useState<any>(null)

  const [filters, setFilters] = useState<any>(initialFilters)
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})

  // APi
  const { currentData, refetch, isLoading, isError } =
    useDashboardRenewCertificateQuery(
      new URLSearchParams({
        ...filters,
        user_id: loginValue?.id?.toString(),
      }).toString(),
      {
        refetchOnMountOrArgChange: true,
      }
    )

  const orderData = React.useMemo(() => {
    return Array.isArray(currentData?.response) ? currentData?.response : []
  }, [currentData?.response])

  console.log('orderData', currentData)
  console.log('Login State ::: :', loginValue)

  const handleRenewCertificate = async (
    course_id: number,
    course_price: number
  ) => {
    try {
      const deleteCart = await fetch(
        `${VITE_ADD_CART_API_URL}delete_bulk_cart`,
        {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            session_id: loginValue.session_id,
          }),
        }
      )

      // if (!deleteCart.ok) {
      //   throw new Error(`Failed delete cart: ${deleteCart.statusText}`)
      // }

      console.log(deleteCart)
      const response = await fetch(`${VITE_ADD_CART_API_URL}add_cart`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        // Cookies.get('_hazwoper_cart')
        body: JSON.stringify({
          session_id: loginValue.session_id,
          course_id: course_id,
          price: course_price,
          qnty: 1,
          product_id: 0,
        }),
      })

      if (!response.ok) {
        throw new Error(`Failed to add course to cart: ${response.statusText}`)
      }

      // Navigate to the online-training page with an absolute path
      return (window.location.href = `${VITE_HAZWOPER_URL}checkout`) // Ensure `VITE_HAZWOPER_URL` ends with `/`
    } catch (error) {
      console.error('Error in handleRenewCertificate:', error) // Log the error
      return error
    }
  }

  const columns: ColumnDef<RenewCertificate>[] = [
    {
      id: 'select',
      header: ({ table }) => (
        <div className="flex items-center gap-2">
          <Checkbox
            checked={table.getIsAllPageRowsSelected()}
            onCheckedChange={(value: any) =>
              table.toggleAllPageRowsSelected(!!value)
            }
            aria-label="Select all"
            className="translate-y-[2px] border border-black data-[state=checked]:bg-black"
          />
        </div>
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value: any) => row.toggleSelected(!!value)}
          aria-label="Select row"
          className="translate-y-[2px] border border-black data-[state=checked]:bg-black"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },

    {
      accessorKey: 'name',
      header: 'Name',
      cell: ({ row }) => {
        return (
          <div className="flex items-start text-start justify-start gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            {row?.original?.full_name}
          </div>
        )
      },
    },
    {
      accessorKey: 'role_name',
      header: 'Role',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden capitalize">
            {row?.original?.role_name}
          </div>
        )
      },
    },
    {
      accessorKey: 'name',
      header: 'Course Name',
      cell: ({ row }) => {
        return (
          <>
            <div className="flex items-center gap-4   relative w-fit">
              <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger className=" w-full">
                      {customTruncateHandler(row?.original?.course_name, 70)}
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-normal">
                        {row?.original?.course_name}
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
      accessorKey: 'certificate_expire_on',
      header: 'Expiry Date',
      cell: ({ row }) => {
        return (
          <div className="flex items-center text-center justify-start gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            {displayDateString(row?.original?.certificate_expire_on)}
          </div>
        )
      },
    },
    {
      accessorKey: 'Actions',
      header: 'Actions',
      cell: ({ row }) => {
        return (
          <div className="flex items-center text-center justify-start gap-1 text-ellipsis whitespace-nowrap overflow-hidden">
            {/* View Order Action */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  {/* <Link to={`/admin/orders/view/${row?.original.order_id}`}> */}
                  <Button
                    className="w-fit px-3 text-white bg-red-600 disabled:pointer-events-auto disabled:cursor-not-allowed"
                    onClick={() =>
                      handleRenewCertificate(
                        row?.original?.course_id,
                        row?.original?.course_price
                      )
                    }
                  >
                    Renew <i className="pl-2 fas fa-sync-alt"></i>
                  </Button>
                  {/* </Link> */}
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-base font-normal capitalize">
                    Renew Certificate
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )
      },
    },
  ]

  // data: customerData as Resources[],
  const table = useReactTable({
    data: orderData as RenewCertificate[],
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

  function handlePagination(page: number) {
    if (page < 0) return
    setFilters((prevFilters: any) => ({ ...prevFilters, first: page }))
  }

  function handleRowsPagination(e: string) {
    const newRows = Number(e)
    const newTotalPages = Math.max(
      1,
      Math.ceil((currentData?.response?.length ?? 0) / newRows)
    ) // Ensure at least 1 page
    const newPage = Math.min(filters.page, newTotalPages - 1) // Ensure valid page index
    const newStart = Math.max(0, newPage * newRows) // Ensure start is never negative

    setFilters((prevFilters: any) => ({
      ...prevFilters,
      rows: newRows,
      page: newPage,
      start: newStart,
    }))
    table.setPageSize(Number(e))
  }

  useEffect(() => {
    refetch()
  }, [props?.type])
  const handleSearch = (type: string) => {
    if (!searchQuery || searchQuery?.trim() === '') {
      return toast({
        variant: 'destructive',
        title: 'Search field is empty. Enter a keyword to see results.',
      })
    }
    setFilters((prevFilters: any) => {
      const { search, ...rest } = prevFilters
      console.log('searching', search)

      if (type == 'clear') setSearchQuery('')
      return type == 'clear'
        ? { ...rest, first: 0 }
        : { ...prevFilters, search: searchQuery, first: 0 }
    })
  }

  const RenewSelected = async () => {
    const selectedRows = table.getSelectedRowModel().rows
    const selectedCourseIds = selectedRows.map((row) =>
      String(row.original.course_id)
    )
    try {
      const deleteCart = await fetch(
        `${VITE_ADD_CART_API_URL}delete_bulk_cart`,
        {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            session_id: loginValue.session_id,
          }),
        }
      )

      // if (!deleteCart.ok) {
      //   throw new Error(`Failed delete cart: ${deleteCart.statusText}`)
      // }

      console.log(deleteCart)

      const response = await fetch(`${VITE_ADD_CART_API_URL}add_cart`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        // Cookies.get('_hazwoper_cart')

        body: JSON.stringify({
          session_id: loginValue.session_id,
          course_id: selectedCourseIds,
          qnty: 1,
          is_express: 1,
        }),
      })

      if (!response.ok) {
        throw new Error(`Failed to add course to cart: ${response.statusText}`)
      }

      // Navigate to the online-training page with an absolute path
      return (window.location.href = `${VITE_HAZWOPER_URL}checkout`) // Ensure `VITE_HAZWOPER_URL` ends with `/`
    } catch (error) {
      console.error('Error in handleRenewCertificate:', error) // Log the error
      return error
    }
  }

  return (
    <div className="rounded-[2rem]">
      {/* Trigger Button */}

      <button
        className="px-2 p-1 text-white bg-red-500  rounded hover:bg-red-400 text-[0.7rem] md:text-[0.8rem] font-semibold"
        title="Renew Certificate"
        onClick={() => setIsDrawerOpen(true)}
      >
        {props.label} <i className="fas fa-sync-alt"></i>
      </button>

      {/* Custom Drawer */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex rounded-[2rem] ">
          {/* Overlay */}
          <div
            className="fixed inset-0 bg-black opacity-50"
            onClick={() => setIsDrawerOpen(false)}
          ></div>

          {/* Drawer Content */}
          <div
            className={`fixed top-0 right-0 h-full bg-white w-2/3 shadow-lg p-6 overflow-y-auto z-50 transition-transform duration-300 ${
              isDrawerOpen ? 'translate-x-0' : 'translate-x-full'
            }`}
          >
            {/* Drawer Header */}
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Expired Certificate List</h2>
              <button
                className="text-4xl font-semibold "
                onClick={() => setIsDrawerOpen(false)}
              >
                &times;
              </button>
            </div>

            {/* content */}

            <div className="w-full space-y-2 h-[70vh] bg-white rounded-md px-4 flex flex-col">
              <div className="flex items-center justify-between mt-2">
                <div className=" text-4xl font-semibold capitalize">
                  {/* {props?.type ?? "Customers"} */}
                </div>

                <div className="flex items-center justify-end gap-4">
                  {/* Renew Selected Button */}
                  <button
                    onClick={() => RenewSelected()}
                    className="px-3 py-2 text-white bg-red-600 rounded-md hover:bg-red-500"
                  >
                    Renew Selected <i className="pl-2 fas fa-sync-alt"></i>
                  </button>
                  {/* Search Input and Buttons */}
                  <div className="flex items-center gap-2 font-semibold capitalize border rounded-md p-1 border-secondary">
                    <Input
                      type="text"
                      value={searchQuery}
                      placeholder="Search"
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) =>
                        e.key === 'Enter' && handleSearch('submit')
                      }
                      className="border-none rounded-none focus:outline-none px-2"
                      disabled={filters?.search ? true : false}
                    />
                    <Button
                      onClick={() => handleSearch('submit')}
                      className="p-2 text-black hover:bg-gray-100"
                      disabled={filters?.search ? true : false}
                    >
                      <i className="fa-solid fa-magnifying-glass text-xl"></i>
                    </Button>
                    {filters?.search && (
                      <Button
                        onClick={() => handleSearch('clear')}
                        className="ml-2 p-2 px-3 text-white bg-red-500 hover:bg-red-600 rounded-md"
                      >
                        <i className="fa-solid fa-xmark text-xl"></i>
                      </Button>
                    )}
                  </div>
                </div>
              </div>
              <div className=" ">
                <ScrollArea className="w-full">
                  <ScrollBar orientation="horizontal"></ScrollBar>
                  {isLoading && !isError ? (
                    <div className="w-full text-2xl text-center flex flex-col gap-2">
                      <i className="fa-solid fa-circle-notch fa-spin text-2xl"></i>
                      Loading...
                    </div>
                  ) : (
                    <>
                      {!isError && !isLoading ? (
                        <div className="">
                          <Table className="scrollbar-thin w-full sm:max-h-[50vh] lg:max-h-[60vh] xl:max-h-[70vh] 2xl:max-h-[74vh] overflow-y-auto">
                            <TableHeader className="border-b border-secondary ">
                              {table?.getHeaderGroups().map((headerGroup) => (
                                <TableRow key={headerGroup.id}>
                                  {headerGroup.headers.map((header) => (
                                    <TableHead
                                      key={header.id}
                                      onClick={() =>
                                        header.column.toggleSorting()
                                      }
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
                              {table?.getRowModel()?.rows?.length ? (
                                table?.getRowModel()?.rows?.map((row) => (
                                  <TableRow
                                    key={row.id}
                                    data-state={
                                      row.getIsSelected() && 'selected'
                                    }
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
                        </div>
                      ) : (
                        <>No Data Found</>
                      )}
                    </>
                  )}
                </ScrollArea>
              </div>

              {isLoading ? (
                <></>
              ) : (
                // <div className="flex items-center justify-end space-x-2 py-4">
                currentData?.response &&
                currentData?.response?.length > 9 && (
                  <div className="flex items-center justify-between space-x-2 py-4">
                    <div className="flex items-center justify-start text-sm font-medium">
                      Page {filters.first + 1} of{' '}
                      {Math.ceil(
                        (currentData?.response?.length ?? 0) / filters.rows
                      )}
                    </div>

                    <div className="flex items-center justify-center space-x-6 lg:space-x-8">
                      <PaginationSelect
                        rows={filters.rows}
                        onChange={(e: any) =>
                          handleRowsPagination(e.target.value)
                        }
                      />

                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          className="hidden h-8 w-8 p-0 lg:flex"
                          onClick={() => handlePagination(0)}
                          disabled={filters.first === 0}
                        >
                          <span className="sr-only">Go to first page</span>
                          <DoubleArrowLeftIcon className="h-4 w-4" />
                        </Button>

                        <Button
                          variant="outline"
                          className="h-8 w-8 p-0"
                          onClick={() => handlePagination(filters?.first - 1)}
                          disabled={filters?.first === 0}
                        >
                          <span className="sr-only">Go to previous page</span>
                          <ChevronLeftIcon className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          className="h-8 w-8 p-0"
                          onClick={() => handlePagination(filters.first + 1)}
                          disabled={
                            (filters.first + 1) * filters.rows >
                              (currentData?.response?.length ?? 0) ||
                            Math.ceil(
                              (currentData?.response?.length ?? 0) /
                                filters.rows
                            ) ==
                              filters.first + 1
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
                              Math.ceil(
                                (currentData?.response?.length ?? 0) /
                                  filters.rows
                              ) - 1
                            )
                          }
                          disabled={
                            (filters.first + 1) * filters.rows >
                              (currentData?.response?.length ?? 0) ||
                            Math.ceil(
                              (currentData?.response?.length ?? 0) /
                                filters.rows
                            ) ==
                              filters.first + 1
                          }
                        >
                          <span className="sr-only">Go to last page</span>
                          <DoubleArrowRightIcon className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
