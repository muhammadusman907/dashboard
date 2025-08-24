import { HazwoperCertificateListTable } from '../../../admin/certificates/hazwoper-certificate-list'
import MainDrawerCustomHeader1 from '../../../common/drawers/main-drawer-custom-header-1'
// import MainDrawerCustomHeader2 from '../../../common/drawers/main-drawer-custom-header-2'
// import MainDrawerCustomHeader3 from '../../../common/drawers/main-drawer-custom-header-3'
import TableWithTabs from '../../../common/tables/table-with-tabs/table-with-tabs'
// import { WorkerCertificates } from '../certificate-list'
import WorkerCertificateHeader from '../headers/worker-certificate-header'
// import UploadCertificateAction from '../upload-certificate'
// import ViewCertificate from '../view-certificate'

export const certificatesRoutes = [
  {
    path: '/certificates',
    element: (
      <MainDrawerCustomHeader1
        isOpen={true}
        HeaderComponent={WorkerCertificateHeader}
        headerLogo="fa-solid fa-certificate"
        prev="/"
      >
        <TableWithTabs
          tabs={[
            // {
            //   title: 'Certificate Types',
            //   value: 'certificate-types',
            //   component: <WorkerCertificates />,
            // },
            {
              title: 'Hazwoper Certificate List',
              value: 'Hazwoper-certificate-list',
              component: <HazwoperCertificateListTable />,
            },
          ]}
        />
      </MainDrawerCustomHeader1>
    ),
  },
  // {
  //   path: '/certificates/:action/:id?/:typeId?',
  //   element: (
  //     <MainDrawerCustomHeader2
  //       isOpen={true}
  //       HeaderComponent={WorkerCertificateHeader}
  //       headerLogo="fa fa-graduation-cap"
  //       prev="/certificates"
  //     >
  //       <TableWithTabs
  //         tabs={[
  //           {
  //             title: 'Overview',
  //             value: 'worker-certificate-overview',
  //             component: <UploadCertificateAction />,
  //           },
  //         ]}
  //       />
  //     </MainDrawerCustomHeader2>
  //   ),
  // },
  // {
  //   path: '/certificates/:action/:id?/:typeId?/:certificateId?',
  //   element: (
  //     <MainDrawerCustomHeader3
  //       isOpen={true}
  //       HeaderComponent={WorkerCertificateHeader}
  //       headerLogo="fa fa-graduation-cap"
  //       prev="/certificates"
  //     >
  //       <ViewCertificate />
  //     </MainDrawerCustomHeader3>
  //   ),
  // },
]
