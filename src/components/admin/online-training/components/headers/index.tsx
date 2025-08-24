'use client'
import { useState, useRef, useEffect } from 'react'
import { useAppSelector } from '../../../../../app/hooks'
import type { RootState } from '../../../../../app/store'
import { Button } from '../../../../ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetOverlay,
  SheetTrigger,
} from '../../../../ui/sheet'
import Content from '../../../../ui/sidebar/content'
import FooterContent from '../../../../ui/sidebar/footer-content'
import { useOnlineTrainingStateContext } from '../state-management/online-training-state-context'
import CourseListHeader from './course-list-header'
import CourseListLessonHeader from './course-list-lesson-header'
import PermissionsHeader from './permissions-header'
import SideLogoImage from '../../../../../assets/haz_logo.webp'
import { DropdownMenuDemo } from '../../../../ui/sidebar/admin-header'
import { Search, X } from 'lucide-react'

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
    fontSize: '1.5rem', // Increase font size to 30px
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

function DrawerFunction() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="h-9 w-9">
          <i className="fa-solid fa-bars"></i>
        </Button>
      </SheetTrigger>
      <SheetOverlay className="bg-black/80" />
      <SheetContent side="left" className="p-0 w-[300px]">
        <SheetHeader className="p-0">
          <div className="flex items-center justify-center h-16 border-b">
            <img
              src={SideLogoImage || '/placeholder.svg'}
              alt="Logo"
              className="h-10"
            />
          </div>
        </SheetHeader>
        <div className="flex flex-col h-[calc(100vh-64px)]">
          <div className="flex-1 overflow-auto">
            <Content />
            <div className="border-t">
              <FooterContent />
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

function OnlineTrainingHeader(props: {
  path: string
  onClose: any
  headerLogo: string | React.ReactElement
  headingText: string
}) {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  const { onlineTrainingProviderState } = useOnlineTrainingStateContext()
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const searchSectionRef = useRef<HTMLDivElement>(null)

  // Handle click outside to close search section
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchSectionRef.current &&
        !searchSectionRef.current.contains(event.target as Node)
      ) {
        if (isSearchOpen) setIsSearchOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isSearchOpen])

  // Animation classes based on state
  const searchSectionClasses = isSearchOpen
    ? 'translate-y-0 opacity-100'
    : '-translate-y-full opacity-0 pointer-events-none'

  return (
    <>
      {/* Search Section - Absolute positioned above the header */}
      <div
        ref={searchSectionRef}
        className={`absolute top-0 left-0 right-0 z-50 bg-white border-b shadow-md h-16 transition-all duration-300 ease-in-out transform ${searchSectionClasses}`}
      >
        <div className="w-full p-3">
          <div className="flex justify-between items-center mb-3">
            {/* <h3 className="text-lg font-semibold">Search</h3> */}
            <div className="animate__animated animate__fadeIn w-full">
              <CourseListHeader loginValue={loginValue} />
              {onlineTrainingProviderState.currentTab === 'permissions' && (
                <PermissionsHeader loginValue={loginValue} />
              )}
              {onlineTrainingProviderState.currentTab === 'lesson-list' && (
                <CourseListLessonHeader loginValue={loginValue} />
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full hover:bg-gray-100 absolute right-3"
              onClick={() => setIsSearchOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="sticky top-0 flex z-40 items-center w-full bg-white border-b border-input justify-between py-2 px-3 shadow-sm h-16">
        <div className="flex items-center w-full gap-4">
          <div className="xl:hidden">
            <DrawerFunction />
          </div>
          <Button
            type="button"
            onClick={() => props.onClose('right', false)}
            className="bg-gray-200 text-black text-nowrap gap-2 xs:hidden md:flex"
          >
            <i
              className="fa-solid fa-left-long text-lg"
              onClick={() => props.onClose('right', false)}
            ></i>
            Go back
          </Button>

          <div className="z-40 h-16 relative flex items-center justify-start gap-1 w-full">
            <div className="flex items-center h-full">
              {/* <i
                className={`fa-solid ${props.headerLogo} fa-2xl !text-lg xs:hidden md:flex`}
              ></i> */}
              {typeof props.headerLogo === 'string' ? (
                <i
                  className={`fa-solid ${props.headerLogo} fa-2xl !text-lg xs:hidden md:flex`}
                />
              ) : (
                <span className="xs:hidden md:flex text-lg">
                  {props.headerLogo}
                </span>
              )}
            </div>
            <div className="flex flex-col capitalize">
              <div style={styles.headingText2} className="!text-lg text-nowrap">
                {props.headingText}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 ml-auto md:w-full xs:w-fit">
            <div className="animate__animated animate__fadeIn md:block xs:hidden w-full">
              {/* {onlineTrainingProviderState.currentTab === 'account' && ( */}
              <CourseListHeader loginValue={loginValue} />
              {/* // )} */}
              {onlineTrainingProviderState.currentTab === 'permissions' && (
                <PermissionsHeader loginValue={loginValue} />
              )}
              {onlineTrainingProviderState.currentTab === 'lesson-list' && (
                <CourseListLessonHeader loginValue={loginValue} />
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 rounded-full hover:bg-gray-100 md:hidden xs:block"
              onClick={() => setIsSearchOpen(true)}
            >
              <Search className="h-5 w-5" />
            </Button>
            <DropdownMenuDemo loginValue={loginValue} />
          </div>
        </div>
      </div>
    </>
  )
}

export default OnlineTrainingHeader
