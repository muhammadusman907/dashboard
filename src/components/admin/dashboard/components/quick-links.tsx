import { Link } from 'react-router-dom'
import { UserPlus, PlusCircle } from 'lucide-react'
import { Separator } from '../../../ui/separator'
import REPORT from '../../../../assets/icon/report-white.svg'
import { PiCertificateDuotone } from 'react-icons/pi'
import { IoLibrary } from 'react-icons/io5'
import ORDER from '../../../../assets/icon/order-white.svg'
const { VITE_HAZWOPER_URL } = import.meta.env

const QuickLinks = () => {
  const quickLinks = [
    {
      name: 'Add Employee',
      icon: <UserPlus className="h-5 w-5 text-white" />,
      link: `/admin/employees/add`,
      bgColor: 'bg-indigo-500',
      newTab: false,
    },
    {
      name: 'Certificates',
      icon: <PiCertificateDuotone className="h-4 w-4" />,
      link: `/admin/certificates`,
      bgColor: 'bg-indigo-500',
      newTab: false,
    },
    {
      name: 'Reports',
      icon: <img src={REPORT} className="h-5 w-5 " />,
      link: `/admin/reports`,
      bgColor: 'bg-indigo-500',
      newTab: false,
    },
    {
      name: 'My Library',
      icon: <IoLibrary className="h-4 w-4 " />,
      link: `/admin/courses`,
      bgColor: 'bg-indigo-500',
      newTab: false,
    },
    {
      name: 'Add Course',
      icon: <PlusCircle className="h-5 w-5 text-white" />,
      link: `${VITE_HAZWOPER_URL}online-courses`,
      bgColor: 'bg-indigo-500',
      newTab: true,
    },
    {
      name: 'My Orders',
      icon: <img src={ORDER} className="h-5 w-5 " />,
      link: `/admin/orders`,
      bgColor: 'bg-indigo-500',
      newTab: false,
    },
  ]

  return (
    <div className="px-4 p-2 ">
      <div className="flex items-center mb-2">
        <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center mr-3">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 text-white"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
          </svg>
        </div>
        <h2 className="text-lg font-bold">Quick Links</h2>
      </div>
      <Separator className="border mb-2" />

      <div className="grid grid-cols-2 gap-x-3 gap-y-2" data-tour="quick-links">
        {quickLinks.map((link, index) =>
          link.newTab ? (
            <a
              key={index}
              href={link.link}
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              {' '}
              <div
                className={`${link.bgColor} text-white p-2 rounded-lg shadow-md flex flex-row gap-2 items-center justify-center text-center hover:shadow-lg transition duration-200 ease-in-out transform hover:-translate-y-1`}
              >
                <div>{link.icon}</div>{' '}
                <span className="font-medium text-sm">{link.name}</span>
                {/* Link content */}
              </div>
            </a>
          ) : (
            <Link key={index} to={link.link} className="block">
              <div
                className={`${link.bgColor} text-white p-2 rounded-lg shadow-md flex flex-row gap-2 items-center justify-center text-center hover:shadow-lg transition duration-200 ease-in-out transform hover:-translate-y-1`}
              >
                <div>{link.icon}</div>
                <span className="font-medium text-sm">{link.name}</span>
              </div>
            </Link>
          )
        )}
      </div>
    </div>
  )
}

export default QuickLinks
