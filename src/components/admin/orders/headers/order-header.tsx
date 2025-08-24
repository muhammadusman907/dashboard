// import SideLogoImage from '../../../assets/sidebar.svg'

// import {
//   Sheet,
//   SheetContent,
//   SheetDescription,
//   SheetHeader,
//   SheetOverlay,
//   SheetTrigger,
// } from '../sheet'
// import Content from './content'
// import { Separator } from '../separator'
// import SecondaryContent from './seconadary-content'
// import { Progress } from '../../../ui/progress'
import { ChangeEvent, useState } from 'react'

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

const files = [
  { value: 'certificate-list-pdf', label: 'Certificate List PDF' },
  { value: 'certificate-list-csv', label: 'Certificate List CSV' },
  { value: 'coming-due-past-due-pdf', label: 'Coming Due / Past Due PDF' },
  { value: 'coming-due-past-due-csv', label: 'Coming Due / Past Due CSV' },
]

// function getDataExceptLast(path: any) {
//   const parts = path.replace('/admin', '').split('/').filter(Boolean)
//   if (parts.length <= 1) return ''
//   return parts.slice(0, -1).join(' : ')
// }

// function getLastValue(path: any) {
//   // Split the path by '/'
//   const parts = path.split('/')

//   // Get the last element
//   const result = parts[parts.length - 1]

//   return result
// }

function OrderHeader(props: {
  path: string
  onClose: any
  headerLogo: string
  headingText: string
}) {
  return (
    <div className="sticky top-0 flex z-40 items-center w-full  bg-white border-b border-input justify-between py-2 px-3 shadow-sm">
      <div className="flex items-center justify-center w-full">
        <div
          style={styles.left}
          onClick={() => props.onClose('right', false)}
          // text-4xl ps-1 border-r w-10 h-full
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
            <div style={styles.headingText2}>
              {/* {getDataExceptLast(props.path)} */}
              {props.headingText}
            </div>
            {/* <div style={styles.headingText2}>{getLastValue(props.path)}</div> */}
            <div className="w-full">
              {/* <Progress value={50} className=" bg-secondary  w-48  mt-2" /> */}
            </div>
          </div>
        </div>
      </div>
      {/* <DropdownMenuDemo /> */}
    </div>
  )
}

export default OrderHeader

export function DropdownMenuDemo() {
  const [selectedValue, setSelectedValue] = useState('Download')

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value
    // Call your function here
    console.info('Selected fruit:', value)
  }

  return (
    <>
      <div className="flex text-4xl font-semibold capitalize">
        <select
          title="title"
          className="mr-3 block w-max px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm 
          focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          value={selectedValue}
          onChange={handleChange}
          onClick={() => setSelectedValue('')}
        >
          <option value="" className="hidden">
            Download
          </option>
          {files.map((file) => (
            <option key={file.value} value={file.value}>
              {file.label}
            </option>
          ))}
        </select>
      </div>
    </>
  )
}
