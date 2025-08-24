import { Link } from 'react-router-dom'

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

// type Anchor = 'top' | 'left' | 'bottom' | 'right'

function getDataExceptLast(path: any) {
  const parts = path.replace('/admin', '').split('/').filter(Boolean)
  if (parts.length <= 1) return ''
  return parts.slice(0, -1).join(' : ')
}

function AddCertificateTypeHeader(props: {
  path: string
  onClose: any
  headerLogo: string
}) {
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
          <div className="flex items-center h-full gap-2">
            <i className={`fa-solid ${props.headerLogo} fa-2xl`}></i>
            <h1 className="text-2xl mt-2">Users</h1>
          </div>
          <div className="flex flex-col capitalize">
            <div style={styles.headingText}>
              {getDataExceptLast(props.path)}
            </div>
          </div>
        </div>
      </div>
      <DropdownMenuDemo />
    </div>
  )
}

export default AddCertificateTypeHeader

function DropdownMenuDemo() {
  return (
    <>
      <div className="flex text-3xl font-semibold capitalize">
        <Link
          className={`text-black text-base bg-yellow-300 w-max border rounded p-2`}
          // TO-DO order ID here
          to={`/admin/orders/adduser/67183`}
        >
          Add User
        </Link>
      </div>
    </>
  )
}
