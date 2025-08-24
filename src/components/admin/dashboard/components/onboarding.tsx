import { Link } from 'react-router-dom'
import { useAppSelector } from '../../../../app/hooks'
import { RootState } from '../../../../app/store'
import { Progress } from '../../../ui/progress'
import { ScrollArea, ScrollBar } from '../../../ui/scroll-area'
import { useUserModulesNotificationQuery } from '../../../../app/services/api'
import { cn } from '../../../utils/cn'
import { useState } from 'react'
import { EnableModal } from '../../../common/modals/enable_modal'

type MenuType = {
  title: string
  status: boolean
}
type ModalType = {
  title: string | null
  data: any
  isModal: boolean
  type: 'enable' | 'disable'
}

function Onboarding(props: MenuType) {
  const { admin_module } = useAppSelector((state: RootState) => state.modules)
  const login_user = useAppSelector((state: RootState) => state.login)
  const { data: user_module_notification } = useUserModulesNotificationQuery(
    login_user?.value?.id,
    {
      refetchOnMountOrArgChange: true,
    }
  )

  const module_filter =
    admin_module && admin_module.filter((item) => item?.title === props?.title)

  console.log({ module_filter, admin_module })

  const [enableModal, setEnableModal] = useState<ModalType>({
    title: null,
    data: null,
    isModal: false,
    type: 'enable',
  })

  const handleEnableModal = (item: any) => {
    setEnableModal({
      title: 'Are you sure you want to enable this module?',
      data: item,
      isModal: true,
      type: item?.is_enabled ? 'disable' : 'enable',
    })
  }

  return (
    <div className="p-4 bg-white rounded-lg text-text ">
      <div className=" flex flex-col md:flex-row items-center justify-center gap-4 md:gap-2 md:justify-between">
        <p className="w-full  font-medium text-center md:text-left ">
          {props?.title}
        </p>
        {props?.status && (
          <div className="flex w-full items-center gap-2">
            <span className="w-full text-xs  md:text-right">
              1% COMPLIANCE &nbsp;
            </span>
            <Progress
              className="w-full"
              indicatorColor="bg-primary"
              value={5}
            />
          </div>
        )}
      </div>
      {module_filter?.length ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 xl:grid-cols-4 mt-6 gap-6">
          {module_filter.map((item: any, index: number) =>
            item.is_enabled ? (
              <div
                key={index}
                className="  px-2 rounded-xl bg-secondary-foreground  border-secondary   max-h-36  cursor-pointer hover:shadow-md transition hover:scale-[1.05] duration-200"
              >
                <Link to={`/admin${item?.path}`}>
                  <ScrollArea className="py-6  flex flex-col ">
                    <ScrollBar />
                    <div className="flex items-center  gap-2">
                      <i
                        className={`${item?.icon} p-2 w-fit rounded-full bg-primary text-center`}
                      ></i>{' '}
                      <p>{item?.name}</p>
                    </div>
                    {item?.name === 'Certificates' &&
                      user_module_notification?.response > 0 && ( // Ensure response is checked correctly
                        <StatusDisplay
                          text={`${user_module_notification.response} Pending Approvals`}
                          type={'error'}
                        />
                      )}
                  </ScrollArea>
                </Link>
              </div>
            ) : (
              <div
                key={index}
                className="px-2 rounded-xl bg-secondary-foreground  border-secondary   max-h-36  cursor-pointer hover:shadow-md hover:scale-125 duration-150"
                onClick={() => handleEnableModal(item)}
              >
                <ScrollArea className="py-6  flex flex-col ">
                  <ScrollBar />
                  <div className="flex items-center  gap-2">
                    <i
                      className={`${item?.icon} p-2 w-fit rounded-full bg-primary text-center`}
                    ></i>{' '}
                    <p>{item?.name}</p>
                  </div>
                  {item?.name === 'Certificates' &&
                    user_module_notification?.response > 0 && ( // Ensure response is checked correctly
                      <StatusDisplay
                        text={`${user_module_notification.response} Pending Approvals`}
                        type={'error'}
                      />
                    )}
                </ScrollArea>
              </div>
            )
          )}
        </div>
      ) : (
        <></>
      )}
      <EnableModal {...enableModal} setEnableModal={setEnableModal} />
    </div>
  )
}

type StatusType = {
  type: 'info' | 'error' | 'success'
  text: string
}
const socialStyles = (type: string) => {
  switch (type) {
    case 'info':
      return ' bg-primary '

    case 'success':
      return ' bg-green-300'

    case 'error':
      return 'bg-red-300 text-gray-700'
  }
}
const StatusDisplay = (props: StatusType) => {
  const statusStyle = socialStyles(props?.type)

  return (
    <div
      className={cn(
        'rounded-full mt-2  text-xs w-fit  px-2 py-0.5',
        statusStyle
      )}
    >
      {props?.text}
    </div>
  )
}

export default Onboarding
