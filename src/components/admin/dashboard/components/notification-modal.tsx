import { NotificationModalProps } from './types'

const NotificationModal: React.FC<NotificationModalProps> = ({
  activeTab,
  filteredNotifications,
  setShowModal,
}: NotificationModalProps) => {
  return (
    <div className="fixed inset-0 bg-gray-800 bg-opacity-50 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-lg w-2/3 p-6">
        <h2 className="text-lg font-bold mb-4">
          {activeTab ? `${activeTab} Notifications` : 'All Notifications'}
        </h2>
        <div className="h-[400px] overflow-y-auto">
          {filteredNotifications?.map((notification) => (
            <div
              key={notification.id}
              className="flex items-start bg-gray-100 rounded-lg p-4 mb-4"
            >
              {/* Icon */}
              <div
                className="flex flex-col items-center justify-center p-4 rounded-full text-white"
                style={{ backgroundColor: notification.bgColor }}
              >
                <i className={`${notification.icon} text-lg`}></i>
                <p className="text-xs mt-1 text-black">
                  {notification.expiredDate}
                </p>
              </div>

              {/* Content */}
              <div className="ml-4 flex-grow">
                <h3 className="font-bold">{notification.name}</h3>
                <p className="text-gray-600 text-sm mb-1">
                  {notification.role}
                </p>
                <span className="bg-gray-200 text-gray-700 text-xs font-semibold px-2 py-1 rounded-full">
                  {notification.type}
                </span>
              </div>
            </div>
          ))}
        </div>
        <button
          className="mt-4 px-4 py-2 bg-yellow-400 text-black font-bold rounded"
          onClick={() => setShowModal(false)}
        >
          Close
        </button>
      </div>
    </div>
  )
}

export default NotificationModal
