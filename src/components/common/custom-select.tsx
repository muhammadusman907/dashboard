import { useState, FC, useRef, useMemo, useEffect } from 'react'

export type TOption = {
  label: string
  value: string | number
}

export const paginationOptions: TOption[] = [
  { label: '10', value: 10 },
  { label: '50', value: 50 },
  { label: '100', value: 100 },
  { label: '1000', value: 1000 },
  { label: 'All', value: 99999999999 },
]

type CustomSelectProps = {
  options: TOption[]
  selectedOption: TOption
  setSelectOption: React.Dispatch<React.SetStateAction<TOption>>
  placeholder?: string
}

const CustomSelect: FC<CustomSelectProps> = ({
  options,
  selectedOption,
  setSelectOption,
  placeholder = 'Select an option',
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [expandUpwards, setExpandUpwards] = useState(false)
  const selectRef = useRef<HTMLDivElement>(null)

  const toggleDropdown = () => {
    setIsOpen(!isOpen)
  }

  const handleSelectOption = (option: TOption) => {
    setSelectOption(option)
    setIsOpen(false) // Close the dropdown after selecting an option
  }

  useEffect(() => {
    const handleResize = () => {
      if (selectRef.current) {
        const rect = selectRef.current.getBoundingClientRect()
        const spaceBelow = window.innerHeight - rect.bottom
        const spaceAbove = rect.top

        if (spaceBelow < 200 && spaceAbove > spaceBelow) {
          setExpandUpwards(true)
        } else {
          setExpandUpwards(false)
        }
      }
    }

    window.addEventListener('resize', handleResize)
    handleResize()

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  const maxLabelLength = useMemo(
    () =>
      options.reduce(
        (max, option) =>
          option.label.length > max ? option.label.length : max,
        0
      ),
    [options]
  )

  return (
    <div className="relative inline-block text-left" ref={selectRef}>
      <div>
        <span className="rounded-md shadow-sm">
          <button
            type="button"
            className="inline-flex justify-between w-full rounded-md border border-gray-300 bg-white px-4 py-2 text-sm leading-5 font-medium text-gray-700 focus:outline-none focus:border-blue-300 transition duration-150 ease-in-out"
            onClick={toggleDropdown}
            aria-haspopup="listbox"
            aria-expanded={isOpen}
          >
            {selectedOption.label || placeholder}
            <svg
              className="-mr-1 ml-2 h-5 w-5"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="false"
            >
              <path
                fillRule="evenodd"
                d="M8.293 11.293a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L10 13.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </span>
      </div>
      {isOpen && (
        <div
          className={`origin-top-right absolute ${
            expandUpwards ? 'bottom-full mb-2' : 'mt-2'
          } w-auto max-w-xs rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5`}
          style={{ width: `${maxLabelLength * 1 + 2}rem` }} // Adjust width as needed
        >
          <div
            className="py-1"
            role="listbox"
            aria-labelledby="listbox-label"
            aria-activedescendant="listbox-option-3"
          >
            {options.map((option, index) => (
              <div
                key={index}
                className="cursor-default select-none relative py-2 pl-3 pr-9"
                onClick={() => handleSelectOption(option)}
                role="option"
              >
                <span
                  className="block truncate text-sm leading-5 font-medium text-gray-700"
                  title={option.label} // Show full label on hover
                >
                  {option.label}
                </span>
                {selectedOption.label === option.label && (
                  <span className="absolute inset-y-0 right-0 flex items-center pr-4">
                    <svg
                      className="h-5 w-5 text-blue-600"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden="false"
                    >
                      <path
                        fillRule="evenodd"
                        d="M8.293 11.293a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L10 13.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default CustomSelect
