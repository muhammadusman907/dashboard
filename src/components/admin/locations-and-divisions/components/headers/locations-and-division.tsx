// import { Button } from '../../../../ui/button'
// import { LogOut } from 'lucide-react'
import { Link } from 'react-router-dom'

import * as React from 'react'
import { default as MButton } from '@mui/material/Button'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
// import {
//   Dialog,
//   DialogContent,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
//   DialogTrigger,
// } from '../../../../ui/dialog'
// import {
//   Form,
//   FormControl,
//   FormField,
//   FormItem,
//   FormLabel,
//   FormMessage,
// } from '../../../../ui/form'

// import { useForm } from 'react-hook-form'
// const { VITE_HAZEWOPR_URL } = import.meta.env
// import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
// import { z } from 'zod'
// import { Input } from '../../../../ui/input'
import AddDivisionModal from '../modal/add-division-modal'

const styles = {
  header: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    backgroundColor: 'transparent',
    color: '#000', // Text color for the header
  },
  left: {
    marginRight: '20px',
    cursor: 'pointer',
  },
  headingText: {
    color: 'gray', // Color for the heading text
    marginLeft: '0px',
    fontSize: '15px', // Increase font size to 30px
    fontWeight: '600',
  },
  headingText2: {
    color: 'gray', // Color for the heading text
    marginLeft: '0px',
    fontSize: '18px', // Increase font size to 30px
    fontWeight: '600',
  },
  completeText: {
    fontSize: '15px', // Font size for the "40% complete" text
    marginLeft: '10px',
    marginTop: '-5px',
  },
  x: {
    fontSize: '70px', // Increase font size of 'x' icon to 70px
  },
}

function getDataExceptLast(path: any) {
  const parts = path.replace('/admin', '').split('/').filter(Boolean)
  if (parts.length <= 1) return ''
  return parts.slice(0, -1).join(' : ')
}

function getLastValue(path: any) {
  // Split the path by '/'
  const parts = path.split('/')

  // Get the last element
  const result = parts[parts.length - 1]

  return result
}
// const emergencyContactSchema = z.object({
//   divisionName: z.string().min(1, 'Name is required'),
// })
function LocationListHeader(props: {
  path: string
  onClose: any
  headerLogo: string
}) {
  const [isOpen, setIsOpen] = useState(false) // Control modal visibility
  // const modalForm = useForm<z.infer<typeof emergencyContactSchema>>({
  //   resolver: zodResolver(emergencyContactSchema),
  //   defaultValues: {
  //     divisionName: '',
  //   },
  // })
  // const onModalSubmit = (value: z.infer<typeof emergencyContactSchema>) => {
  //   console.log({ value })
  // }
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null)
  const open = Boolean(anchorEl)
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget)
  }
  const handleClose = () => {
    setAnchorEl(null)
  }

  return (
    <div className="sticky top-0 flex z-40 items-center w-full  bg-white border-b border-input justify-between py-2 px-3 shadow-sm ">
      <div className="flex items-center justify-center w-full">
        <div
          style={styles.left}
          onClick={() => props.onClose('right', false)}
          className="text-4xl ps-1 border-r w-10 h-full"
        >
          <i
            className="fa-solid fa-x text-[1.5rem]"
            onClick={() => props.onClose('right', false)}
          ></i>
        </div>
        <div className="z-50 h-16 relative flex items-center justify-start gap-4 w-full">
          <div className="flex items-center h-full">
            <i className={`fa-solid ${props.headerLogo} fa-2xl`}></i>
          </div>
          <div className="flex flex-col capitalize">
            <div style={styles.headingText}>
              {getDataExceptLast(props.path)}
            </div>
            <div style={styles.headingText2}>{getLastValue(props.path)}</div>
          </div>
        </div>
      </div>
      <div className="flex gap-5 items-center">
        <AddDivisionModal setIsOpen={setIsOpen} isOpen={isOpen} />
        {/* <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild></DialogTrigger>
          <DialogContent
            className={`max-w-md ${isOpen ? 'z-[9999999999]' : ''}`}
          >
            <DialogHeader>
              <DialogTitle>Add Division</DialogTitle>
            </DialogHeader>

            <Form {...modalForm}>
              <form
                onSubmit={modalForm.handleSubmit(onModalSubmit)}
                className="space-y-4"
              >
                <FormField
                  control={modalForm.control}
                  name="divisionName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Division Name:</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="division" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button type="submit" className="text-black">
                    Add
                  </Button>
                  <Button variant="outline" onClick={() => setIsOpen(false)}>
                    Cancel
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog> */}
      </div>
      <div>
        <MButton
          // id="basic-button"
          aria-controls={open ? 'basic-menu' : undefined}
          aria-haspopup="true"
          aria-expanded={open ? 'true' : undefined}
          onClick={handleClick}
          // variant="contained"
          className="!bg-yellow-300 !text-black !hover:bg-yellow-600 !py-2 !font-sans !px-6 rounded !text-base whitespace-nowrap !font-semibold !capitalize"
        >
          Add New
        </MButton>
        <Menu
          disableEnforceFocus
          id="basic-menu"
          anchorEl={anchorEl}
          open={open}
          onClose={handleClose}
          MenuListProps={{
            'aria-labelledby': 'basic-button',
          }}
        >
          <MenuItem onClick={() => setIsOpen(true)}>Division</MenuItem>
          <Link to="/admin/locations/add">
            <MenuItem>Location</MenuItem>
          </Link>
        </Menu>
      </div>
    </div>
  )
}
export default LocationListHeader

// export function DropdownMenuDemo() {
//   const { value: loginValue } = useAppSelector(
//     (state: RootState) => state.login
//   )

//   const [isOpen, setIsOpen] = useState(false)

//   const toggleDropdown = () => {
//     setIsOpen(!isOpen)
//   }

//   const [setLogout] = useSetLogoutMutation()

//   const { toast } = useToast()
//   // const navigate = useNavigate()

//   async function handleLogout() {
//     try {
//       await setLogout({})
//       toast({
//         variant: 'success',
//         title: 'Permission Updated Successfully',
//       })
//       localStorage.removeItem('app-login-session')
//       // navigate('/login')
//       // window.location.reload()
//       window.location.href = `${VITE_HAZWOPER_URL}login`
//     } catch (error: any) {
//       toast({
//         variant: 'success',
//         title: error?.message ?? 'Something Went Wrong!',
//       })
//     }
//   }
//   return (
//     <>
//       <div className="relative inline-block text-left">
//         <Button
//           type="button"
//           className="inline-flex items-center font-sans justify-center text-md font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-secondary/80 hover:text-primary h-12 w-12 rounded-full text-black hover:text-black"
//           id="menu-button"
//           aria-expanded={isOpen}
//           aria-haspopup="true"
//           onClick={toggleDropdown}
//         >
//           <i className="fa-solid fa-user"></i>
//         </Button>

//         {isOpen && (
//           <div
//             className="origin-top-right absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none"
//             role="menu"
//             aria-orientation="vertical"
//             aria-labelledby="menu-button"
//           >
//             <div className="py-1" role="none">
//               <Link
//                 to={`/admin/users/edit/${loginValue?.id}`}
//                 className="text-gray-700 block px-4 py-2 text-sm"
//                 role="menuitem"
//                 id="menu-item-0"
//                 onClick={() => setIsOpen((prev) => !prev)}
//               >
//                 My Account
//               </Link>
//               <div className="border-t border-gray-100"></div>
//               <button
//                 className="inline-flex text-gray-700 block w-full px-4 py-2 text-sm"
//                 role="menuitem"
//                 id="menu-item-1"
//                 onClick={handleLogout}
//               >
//                 <LogOut className="mr-2 h-4 w-4" />
//                 <span>Log out</span>
//                 <span className="ml-auto text-gray-500">⇧⌘Q</span>
//               </button>
//             </div>
//           </div>
//         )}
//       </div>
//       {/* <LoadingDialog open={logout.isLoading} text={'Loading...'} /> */}
//     </>
//   )
// }
