import {
  ReactNode,
  useRef,
  forwardRef,
  useImperativeHandle,
  useState,
} from 'react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from './accordion'

interface CustomAccordionTableProps {
  title: string
  icon: string
  children?: ReactNode
  count: number
  onAddClick: () => void
}

// Define the type for the exposed ref methods
export interface AccordionTableHandle {
  triggerClick: () => void
}

// Update the component to support the `ref` prop
const CustomAccordionTable = forwardRef<
  AccordionTableHandle,
  CustomAccordionTableProps
>(({ title, children, icon, count, onAddClick }, ref) => {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [isAccordionOpen, setIsAccordionOpen] = useState(false)

  // Expose the trigger click functionality and accordion state to the parent
  useImperativeHandle(ref, () => ({
    triggerClick: () => {
      if (triggerRef.current) {
        triggerRef.current.click()
      }
    },
  }))

  return (
    <Accordion
      type="single"
      collapsible
      className="w-full"
      onValueChange={(value) => setIsAccordionOpen(value === title)}
    >
      <AccordionItem value={title}>
        <AccordionTrigger
          ref={triggerRef}
          className={`hover: bg-white rounded-t-lg py-6 px-4 
            flex justify-between w-full relative ${isAccordionOpen ? 'hidden' : ''}`}
          onClick={(e) => {
            if (
              e.target instanceof Node &&
              !document.getElementById('add-button')?.contains(e.target)
            ) {
              triggerRef.current?.click()
            }
          }}
        >
          {/* Accordion header container with separate parts */}
          <div className="flex text-left gap-2 w-full">
            <span>
              <i className={icon} />
            </span>
            <span className="font-normal">{title}</span>
            <span className="font-normal">({count})</span>
          </div>
          <div
            id="add-button"
            className="rounded-lg py-2 px-3 bg-yellow-300 absolute right-4"
            onClick={(e) => {
              e.stopPropagation()
              onAddClick()
            }}
          >
            <i className="fa-solid fa-plus" />
          </div>
        </AccordionTrigger>
        {/* Accordion content */}
        <AccordionContent>{children}</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
})

export default CustomAccordionTable
