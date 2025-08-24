import { FC } from 'react'
import TabsBar from './tabs-bar'

interface Tab {
  title: string
  value: string
  icon?: string
  component: React.ReactNode
}

export interface TableWithTabsProps {
  tabs: Tab[]
}

const TableWithTabs: FC<TableWithTabsProps> = ({
  tabs,
}: TableWithTabsProps) => {
  return (
    <div className="h-full w-full flex flex-col">
      <TabsBar tabs={tabs} />
    </div>
  )
}

export default TableWithTabs
