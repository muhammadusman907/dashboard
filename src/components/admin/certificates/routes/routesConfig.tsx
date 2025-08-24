import CustomHeader from '../../../common/drawers/custom-header'
import OnlineTrainingHeader from '../../online-training/components/headers'
import { CourseListStateProvider } from '../../online-training/components/state-management/online-training-state-context'
import { HazwoperCertificateListTable } from '../hazwoper-certificate-list'
import { PiCertificateDuotone } from 'react-icons/pi'
export const adminCertificateRoutes = [
  {
    path: '/admin/certificates',
    element: (
      <CourseListStateProvider>
        <CustomHeader
          isOpen={true}
          HeaderComponent={OnlineTrainingHeader}
          headerLogo={<PiCertificateDuotone className="h-6 w-6" />}
          prev="/admin/reports"
          headingText="Certificates"
        >
          <HazwoperCertificateListTable />
        </CustomHeader>
      </CourseListStateProvider>
    ),
  },
]
