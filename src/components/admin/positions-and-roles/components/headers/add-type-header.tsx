import { Button } from '../../../../ui/button'
import { useRoute } from '../../../../common/hooks/use-previous-history'
import {
  useStateContext,
  AddLocationStateType,
} from '../state-management/add-type-location'
import { useUpdatePositionMutation } from '../../../../../app/services/position-and-role'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from '../../../../ui/use-toast'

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

function AddLocationTypeHeader(props: {
  path: string
  onClose: any
  headerLogo: string
}) {
  const { addLocationTypeProviderState, setAddLocationTypeProviderState } =
    useStateContext()

  const { selectedTab } = useRoute()
  console.log({ selectedTab })
  return (
    <div className="sticky top-0 flex z-40 items-center w-full  bg-white border-b border-input justify-between py-2 px-3 shadow-sm">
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
            <div style={styles.headingText2}>
              <input
                className="font-semibold placeholder:text-orange-600 border-b-2 outline-none  p-2 focus:border-blue-500"
                placeholder="Type Position Name *"
                required={true}
                value={addLocationTypeProviderState?.name}
                onChange={(e: any) => {
                  setAddLocationTypeProviderState((prev) => ({
                    ...prev,
                    name: e.target.value,
                  }))
                }}
              />
            </div>
            {/* )} */}
          </div>
        </div>
      </div>
      {/* {selectedTab === 'customer-certificate-overview' && ( */}
      <DropdownMenuDemo
        addLocationTypeProviderState={addLocationTypeProviderState}
      />
      {/* )}   */}
    </div>
  )
}

export default AddLocationTypeHeader

function DropdownMenuDemo({
  addLocationTypeProviderState,
}: {
  addLocationTypeProviderState: AddLocationStateType
}) {
  const [updatePosition] = useUpdatePositionMutation()
  const param = useParams()
  const navigate = useNavigate()
  const handleClick = () => {
    console.log({ addLocationTypeProviderState })
    if (addLocationTypeProviderState.submitButtonRef.current) {
      addLocationTypeProviderState.submitButtonRef.current.click()
    }
  }
  const handleDelete = async () => {
    try {
      if (!param || !param.id) {
        toast({
          title: 'Invalid parameter or missing ID!',
        })
        return
      }
      await updatePosition({
        payload: { is_deleted: true },
        id: param.id,
      })

      toast({
        variant: 'success',
        title: 'Position deleted successfully!',
      })
      navigate('/admin/positions')
    } catch (error) {
      toast({
        title: 'Failed to delete position!',
      })
      console.error('Error updating position:', error)
    }
  }
  // const position = JSON.parse(localStorage.getItem("position") ? localStorage.getItem("position") as string :null)
  // const position = localStorage.getItem('position')
  //   ? JSON.parse(localStorage.getItem('position') as string)
  //   : null
  return (
    <>
      <div className="flex font-semibold capitalize gap-2">
        {param.action !== 'add' && (
          <Button
            type="button"
            className={` text-rose-400 bg-transparent hover:bg-gray-200`}
            onClick={handleDelete}
          >
            Delete
          </Button>
        )}
        <Button
          type="button"
          disabled={addLocationTypeProviderState.isSubmitting}
          className={`${addLocationTypeProviderState.isSubmitting ?? ' cursor-not-allowed'} text-black bg-gray-200`}
          onClick={handleClick}
        >
          {addLocationTypeProviderState.isSubmitting ? (
            <div className="w-max text-base text-center flex items-center gap-2">
              <i className="fa-solid fa-circle-notch fa-spin "></i>
              Loading...
            </div>
          ) : (
            'Save'
          )}
        </Button>
      </div>
    </>
  )
}
