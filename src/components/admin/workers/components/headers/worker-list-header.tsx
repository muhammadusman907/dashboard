import { Button } from '../../../../ui/button'
import { LogOut } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useToast } from '../../../../ui/use-toast'
import { useSetLogoutMutation } from '../../../../../app/services/api'
import { useState } from 'react'
import { useAppSelector } from '../../../../../app/hooks'
import { RootState } from '../../../../../app/store'
import { useWorkerStateContext } from '../state-management/worker-state-context'
import WorkerListFileHeader from './worker-list-file-header'
const { VITE_HAZWOPER_URL } = import.meta.env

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

function WorkerListHeader(props: {
  path: string
  onClose: any
  headerLogo: string
}) {
  const { workerProviderState } = useWorkerStateContext()
  // const { value: loginValue } = useAppSelector(
  //   (state: RootState) => state.login
  // )
  return (
    <div className="sticky top-0 flex z-40 items-center w-full   border-b border-input justify-between py-2 px-3 shadow-sm h-16 bg-white">
      <div className="flex items-center justify-center w-full">
        {/* <div
          style={styles.left}
          onClick={() => props.onClose('right', false)}
          className="text-4xl lg:ps-1 lg:border-r w-10 h-full"
        >
          <i
            className="fa-solid fa-x text-[1.4rem] lg:text-[1.5rem] "
            onClick={() => props.onClose('right', false)}
          ></i>
        </div> */}
        <Button
          type="button"
          style={styles.left}
          onClick={() => props.onClose('right', false)}
          className="text-nowrap  bg-gray-200 w-fit gap-2 text-black"
        >
          <i
            className="fa-solid fa-left-long text-lg"
            onClick={() => props.onClose('right', false)}
          ></i>
          Go back
        </Button>
        <div className="z-50 h-16 relative flex items-center justify-start gap-1 lg:gap-4 w-full">
          <div className="flex items-center h-full">
            <i
              className={`fa-solid ${props.headerLogo} fa-2xl !text-[1.5rem]`}
            ></i>
          </div>
          <div className="flex capitalize items-center gap-1">
            <div style={styles.headingText2} className="!text-[1.5rem]">
              {getLastValue(props.path)}
            </div>
            <div style={styles.headingText2} className="!text-[1.5rem]">
              {getDataExceptLast(props.path)}
            </div>
          </div>
        </div>
        {workerProviderState.currentTab === 'worker-list' ? (
          <WorkerListFileHeader />
        ) : (
          ''
        )}
      </div>
      <DropdownMenuDemo />
    </div>
  )
}
export default WorkerListHeader

export function DropdownMenuDemo() {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )

  const [isOpen, setIsOpen] = useState(false)

  const toggleDropdown = () => {
    setIsOpen(!isOpen)
  }

  const [setLogout] = useSetLogoutMutation()

  const { toast } = useToast()
  // const navigate = useNavigate()

  async function handleLogout() {
    try {
      await setLogout({})
      localStorage.removeItem('app-login-session')
      // navigate('/login')
      // window.location.reload()
      window.location.href = `${VITE_HAZWOPER_URL}login`
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: error?.message ?? 'Something Went Wrong!',
      })
    }
  }
  return (
    <>
      <div className="relative inline-block text-left">
        <Button
          type="button"
          className="inline-flex items-center font-sans justify-center text-md font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-secondary/80 hover:text-primary h-12 w-12 rounded-full text-black hover:text-black"
          id="menu-button"
          aria-expanded={isOpen}
          aria-haspopup="true"
          onClick={toggleDropdown}
        >
          <i className="fa-solid fa-user"></i>
        </Button>

        {isOpen && (
          <div
            className="origin-top-right absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none"
            role="menu"
            aria-orientation="vertical"
            aria-labelledby="menu-button"
          >
            <div className="py-1" role="none">
              <Link
                to={`/admin/users/edit/${loginValue?.id}`}
                className="text-gray-700 block px-4 py-2 text-sm"
                role="menuitem"
                id="menu-item-0"
                onClick={() => setIsOpen((prev) => !prev)}
              >
                My Account
              </Link>
              <div className="border-t border-gray-100"></div>
              <button
                className="inline-flex text-gray-700 w-full px-4 py-2 text-sm"
                role="menuitem"
                id="menu-item-1"
                onClick={handleLogout}
              >
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
                <span className="ml-auto text-gray-500">⇧⌘Q</span>
              </button>
            </div>
          </div>
        )}
      </div>
      {/* <LoadingDialog open={logout.isLoading} text={'Loading...'} /> */}
    </>
  )
}
