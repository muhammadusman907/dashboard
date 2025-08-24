import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../ui/tabs'
import { Button } from '../../../ui/button'
import { useEffect, useRef, useState } from 'react'
import { TableWithTabsProps } from './table-with-tabs'
import { useRoute } from '../../hooks/use-previous-history'

const TabsBar: React.FC<TableWithTabsProps> = ({
  tabs,
}: TableWithTabsProps) => {
  const [scrollValue, setScrollValue] = useState<any>(0)
  const rowContainer = useRef<any>()
  const { selectedTab, setSelectedTab } = useRoute()

  useEffect(() => {
    rowContainer.current.scrollLeft += scrollValue ?? 0
  }, [scrollValue])

  return (
    <div className="relative bg-white rounded-lg text-text w-full ">
      <Tabs
        value={
          tabs.some((tab) => tab.value === selectedTab)
            ? selectedTab
            : tabs[0].value
        }
        className="w-full bg-transparent relative flex flex-col items-center justify-between"
        onValueChange={(value) => setSelectedTab(value)}
      >
        <div className="relative w-full flex items-center gap-2  justify-between px-2 md:px-0">
          <Button
            disabled={rowContainer?.current?.scrollLeft === 0}
            onClick={() =>
              setScrollValue((previous: any) =>
                Math.sign(previous) === -1 ? previous - 150 : 0 - 150
              )
            }
            className="rounded-full text-black  md:hidden  h-10 w-10 text-center flex items-center justify-center"
          >
            <i className="fa-solid fa-arrow-left"></i>
          </Button>
          <TabsList
            ref={rowContainer}
            className="bg-white relative inline-flex md:flex justify-start px-6 overflow-x-scroll scrollcls rounded-none w-3/4  md:w-full"
          >
            {tabs.map((tab, i) => (
              <TabsTrigger
                key={i}
                className={`relative px-4 py-2 transition rounded-lg
                  ${
                    selectedTab === tab.value
                      ? 'bg-gray-200 text-gray-900 font-semibold shadow-sm !rounded-sm'
                      : 'bg-transparent text-gray-500'
                  }
                  focus:outline-none focus:ring-0
                `}
                value={tab.value}
              >
                <i className={tab.icon ?? 'fa-solid fa-boo'}></i>
                {tab.title}
              </TabsTrigger>
            ))}
          </TabsList>
          <Button
            onClick={() =>
              setScrollValue((previous: any) =>
                Math.sign(previous) != -1 ? previous + 150 : 0 + 150
              )
            }
            className="rounded-full text-black  md:hidden  h-10 w-10 text-center flex items-center justify-center"
          >
            {' '}
            <i className="fa-solid fa-arrow-right"></i>
          </Button>
        </div>
        {tabs.map((_, i) => (
          <TabsContent key={i} value={_.value} className="w-full">
            {_.component}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}

export default TabsBar
