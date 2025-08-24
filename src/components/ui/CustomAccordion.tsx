import { FC, ReactNode } from 'react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from './accordion'

interface CustomAccordionAccordionProps {
  title: string
  header?: ReactNode
  children?: ReactNode
}

const CustomAccordion: FC<CustomAccordionAccordionProps> = ({
  title,
  children,
  header,
}) => {
  return (
    <Accordion
      type="single"
      collapsible
      className="w-full"
      defaultValue={title} // Set the default open item
    >
      <AccordionItem value={title}>
        {/* Accordion header container with separate parts */}
        <div className="flex justify-between items-center bg-white p-4 rounded-t-lg">
          {/* Non-clickable header content */}
          <div className="flex-grow text-left">
            <span>{title}</span>
          </div>
          {/* Optional header content */}
          {header}
          {/* Arrow icon, wrapped inside AccordionTrigger */}
          <AccordionTrigger>
            <span className="material-icons"></span>
          </AccordionTrigger>
        </div>
        {/* Accordion content */}
        <AccordionContent>{children}</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}

export default CustomAccordion
