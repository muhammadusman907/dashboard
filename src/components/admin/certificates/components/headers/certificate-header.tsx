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
import { Link } from 'react-router-dom'
// import { Separator } from '../separator'
// import SecondaryContent from './seconadary-content'
import { ChangeEvent, useState } from 'react'
import { useRoute } from '../../../../common/hooks/use-previous-history'
import { exportToExcel } from '../../../../utils/xlsx'
import { exportToPDF } from '../../../../utils/pdf-make'
import { useCertificatesStateContext } from './../state-management/certificate-state-context'
import Modal from './../../../../common/modals/modal'
import CourseActivityReport from '../../../online-training/components/course-activity-report-modal'
import { useAppSelector } from '../../../../../app/hooks'
// import { RootState } from '@reduxjs/toolkit/query'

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
const exportTrainingListFileHeaders = [
  'Certificate Type',
  'Active',
  'Worker Assignments',
  'Status',
  'Approvals',
  'Scheduled For Training',
  'Compliance',
]

function CertificateHeader(props: {
  path: string
  onClose: any
  headerLogo: string
}) {
  console.log({ props })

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
            <div style={styles.headingText2}>{getLastValue(props.path)}</div>
          </div>
        </div>
      </div>
      <DropdownMenuDemo />
    </div>
  )
}

export default CertificateHeader

export function DropdownMenuDemo() {
  const [selectedValue, setSelectedValue] = useState('Download')
  const { setSelectedTab } = useRoute()
  const certificatesProviderState = useCertificatesStateContext()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const closeModal = () => setIsModalOpen(false)
  const [modalProps, setModalProps] = useState({
    user_id: -1,
    created_by: -1,
    downloadPDF: false,
    downloadCSV: false,
    onClose: closeModal,
  })
  const { value: loginValue } = useAppSelector((state) => state.login)
  const handleModalOpen = (option: string) => {
    setIsModalOpen(true)
    setModalProps((prev) => ({
      ...prev,
      user_id: loginValue?.id,
      created_by: loginValue?.created_by,
      downloadPDF: option === 'coming-due-past-due-pdf',
      downloadCSV: option === 'coming-due-past-due-csv',
    }))
  }
  const handleTrainingListDownload = (target: string) => {
    const formatData: (number | string)[][] =
      certificatesProviderState?.certificatesProviderState?.trainingList?.map(
        (item: any) => [
          item.name,
          item.is_active,
          item.assignments.length,
          item.status,
          item.approvals,
          item.schedule_for_training,
          item.compliance,
        ]
      )
    if (target === 'certificate-list-pdf')
      //  console.log({exportTrainingListFileHeaders} , {formatData})

      exportToPDF(exportTrainingListFileHeaders, formatData, 'Course List PDF')
    else
      exportToExcel(
        exportTrainingListFileHeaders,
        formatData,
        'Course List CSV'
      )
  }
  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value
    // Call your function here
    console.info('Selected fruit:', value)
    switch (value) {
      case 'certificate-list-pdf':
        handleTrainingListDownload('certificate-list-pdf')
        break

      case 'certificate-list-csv':
        handleTrainingListDownload('certificate-list-csv')
        break

      case 'coming-due-past-due-pdf':
        handleModalOpen('coming-due-past-due-pdf')
        break

      case 'coming-due-past-due-csv':
        handleModalOpen('coming-due-past-due-csv')
        break

      default:
        break
    }
  }
  console.log({ certificatesProviderState })

  return (
    <>
      <Modal isOpen={isModalOpen} onClose={closeModal}>
        <CourseActivityReport modalProps={modalProps} />
      </Modal>
      <div className="flex text-4xl font-semibold capitalize lg:flex-nowrap flex-wrap-reverse gap-2">
        <select
          className="mr-3 block lg:w-max px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm 
          focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm w-[145px] "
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

        <Link
          className="w-max px-4 py-2 text-sm bg-yellow-300 font-semibold border rounded "
          onClick={() => {
            setSelectedTab('customer-certificate-overview')
          }}
          to={`/admin/certificates/add`}
        >
          Create Certificate
        </Link>
      </div>
    </>
  )
}
// }
