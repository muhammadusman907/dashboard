import { useSelector } from 'react-redux'
import { RootState } from '../../../app/store'
import Content from './content'
// import SecondaryContent from './seconadary-content'
// import { toggleSidebar } from '../../../app/reducers/admin_layout'
import SideLogoImage from '../../../assets/haz_logo.webp'
import SideLogo from '../../../assets/sidebar.svg'
import { Button } from '../button'
import FooterContent from './footer-content'
const VITE_HAZWOPER_URL = import.meta.env.VITE_HAZWOPER_URL
export default function Sidebar() {
  const { isSidebarOpen } = useSelector((state: RootState) => state.layout)
  // const dispatch = useDispatch()

  function toggleSidebarHandler() {
    window.open(VITE_HAZWOPER_URL, '_blank')
  }
  return (
    <div
      className={`${
        isSidebarOpen ? 'px-2' : 'w-16 overflow-hidden'
      } transition-all bg-white duration-150 text-white flex-col items-center  text-grey  h-full hidden xl:flex overflow-y-scroll scroll-hide border-r border-border`}
      data-tour="navigation-panel"
    >
      <div className="w-full relative ">
        <Button
          variant="outline"
          onClick={toggleSidebarHandler}
          size="icon"
          className={`${!isSidebarOpen ? 'justify-center ' : 'justify-start'} font-extrabold h-16 w-full mx-auto  relative lg:flex items-center hidden gap-2 border-border bg-transparent border-none hover:bg-transparent text-black hover:text-black`}
        >
          <img
            src={isSidebarOpen ? SideLogoImage : SideLogo}
            alt="Logoimage"
            className=" h-8 w-44 object-contain alig"
            width={60}
            height={60}
          />
          {isSidebarOpen}
        </Button>
        <hr />
        <Content drawer={false} />
        <hr />
        {/* <SecondaryContent drawer={false} /> */}
      </div>
      <div className="w-full">
        {/* <Separator className=" px-2 mx-auto w-4/5" /> */}
        <FooterContent drawer={false} />
      </div>
    </div>
  )
}
