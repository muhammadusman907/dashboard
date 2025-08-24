import { ReactNode, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import FileDisplay from '../../common/file-display'
import { toast } from '../use-toast'
import JSZip from 'jszip'
import { ImagePlus, Upload, User2, X } from 'lucide-react'
import { Button } from '../button'
const { VITE_CLOUD_FRONT_URL } = import.meta.env

function ScormFileInput(props: any) {
  const [file, setFile] = useState<File | null>(null)
  const [fileString, setFileString] = useState<string>('')

  useEffect(() => {
    const imgSrc = props?.getValues(props.register.name)

    if (imgSrc && !imgSrc?.includes('blob:http')) {
      const linkData = `${VITE_CLOUD_FRONT_URL}/${imgSrc}`
      setFileString(linkData)
    }
  }, [props?.getValues(props.register.name)])
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e?.target?.files?.length ? e.target.files[0] : null
    if (!file) {
      return toast({
        variant: 'destructive',
        title: 'Please select a file!',
      })
    }

    // Ensure it's a zip file
    if (!file.name.endsWith('.zip')) {
      return toast({
        variant: 'destructive',
        title: 'Invalid file format! Please upload a .zip file.',
      })
    }

    const maxSizeInKB = 15000
    if (file.size > maxSizeInKB * 1000) {
      return toast({
        variant: 'destructive',
        title: 'Cannot upload file larger than 15 MB!',
      })
    }

    // Read the zip file and check for SCORM contents
    const fileReader = new FileReader()
    fileReader.onload = async function (event) {
      try {
        const zip = await JSZip.loadAsync(event?.target?.result as ArrayBuffer)
        const scormManifest = zip.file('imsmanifest.xml')

        if (!scormManifest) {
          return toast({
            variant: 'destructive',
            title: 'Invalid SCORM file! "imsmanifest.xml" not found.',
          })
        }

        // The file is a valid SCORM package, process it
        const fileUrl = URL.createObjectURL(file)
        props?.setValue(props.register.name, fileUrl)
        setFile(file)
        props.onChange(file)
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error processing the zip file!',
        })
      }
    }

    // Read the zip file as ArrayBuffer
    fileReader.readAsArrayBuffer(file)
  }

  function handleDelete() {
    setFileString('')
    setFile(null)
    props?.setValue(props.register.name, '')
    props.onRemove(undefined)
  }

  return (
    <div
      className={`${fileString} relative flex items-center justify-center w-full `}
    >
      {file || fileString ? (
        <div className="border-2 border-dashed w-full p-2 border-gray-600 rounded-md">
          <div
            onClick={handleDelete}
            className=" overflow-hidden absolute cursor-pointer top-[-16px] right-[-14px] h-8 w-8 duration border bg-white  hover:bg-ac-2 hover:text-black text-black rounded-full flex justify-center items-center text-center"
          >
            <i className={` fa fa-remove text-xl `}></i>
          </div>
          <div className="flex gap-2 overflow-hidden w-full items-center">
            <i className="fa-solid fa-file-zipper text-xl"></i>
            {fileString ? props.getValues(props.register.name) : file?.name}
          </div>
          {/* <img
            width={5000}
            height={5000}
            src={image}
            alt="uploaded Image"
            className="w-full h-64 mb-3 object-contain text-gray-400"
          /> */}
        </div>
      ) : (
        <>
          <label
            htmlFor="dropzone-file"
            className="flex flex-col items-center justify-center bg-transparent  w-full h-36 border-2 border-dashed rounded-lg cursor-pointer border-gray-600 "
          >
            <div className="flex flex-col items-center justify-center pt-2 pb-2">
              <i className="fa-solid fa-file-zipper text-4xl"></i>

              <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                <span className="font-semibold">
                  {props?.placeholder
                    ? props?.placeholder
                    : 'Upload Scorm File'}
                </span>
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                File types supported: ZIP, RAR, 7ZIP
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Max Size 15 MB
              </p>
            </div>
            <input
              id="dropzone-file"
              type="file"
              className="sr-only"
              accept={props.accept || '.zip,.rar,.7zip'}
              required={props.required}
              onChange={handleChange}
            />
          </label>
        </>
      )}
    </div>
  )
}

function FileInput(props: {
  children?: ReactNode
  register: { name: string }
  onChange: any
  setValue: any
  onRemove: any
  reset: any
  required: boolean
  placeholder?: string
  accept: string
  getValues?: any
  simpleDisplay?: boolean // New prop to control display behavior
}) {
  const [fileString, setFileString] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)

  useEffect(() => {
    const fileSrc = props?.getValues(props.register.name)

    if (fileSrc && !fileSrc?.includes('blob:http')) {
      const linkData = `${VITE_CLOUD_FRONT_URL}/${fileSrc}`
      setFileString(linkData)
    }
  }, [props?.getValues(props.register.name)])

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e?.target?.files?.length ? e.target.files[0] : null
    if (!file)
      return toast({
        variant: 'destructive',
        title: 'Please select a file',
      })
    if (file.type?.startsWith('image/'))
      return toast({
        variant: 'destructive',
        title: 'Please select a valid image!',
      })
    const oneKb = 15000
    if (file.size > oneKb * 1000)
      return toast({
        variant: 'destructive',
        title: 'Cannot upload image more than 1 MB!',
      })

    const fileUrl = URL.createObjectURL(file)

    setFileString(fileUrl)
    props?.setValue(props.register.name, fileUrl)
    setFile(file)
    props.onChange(file)
  }

  function handleDelete() {
    setFileString('')
    props?.setValue(props.register.name, '')
    setFile(null)

    props.onRemove(undefined)
  }

  return (
    <>
      {!file && fileString ? (
        <Link
          className="border border-gray-300 bg-yellow-300 rounded-md  p-1 "
          target="blank"
          to={fileString}
        >
          View File
        </Link>
      ) : file ? (
        <div className=" relative flex items-center justify-center w-fit ">
          <div className="border-2 border-dashed w-full p-2 border-gray-600 rounded-md">
            <div
              onClick={handleDelete}
              className=" overflow-hidden absolute cursor-pointer top-[-16px] right-[-14px] h-8 w-8 duration border bg-white  hover:bg-ac-2 hover:text-black text-black rounded-full flex justify-center items-center text-center"
            >
              <i className={` fa fa-remove text-xl `}></i>
            </div>
            <div className="flex gap-2 overflow-hidden w-full items-center">
              <i className="fa-solid fa-file-zipper text-xl"></i>
              {file?.name}
            </div>
          </div>
        </div>
      ) : (
        <div className="cursor-pointer">
          {props?.children && props.children}
          <input
            id="dropzone-file"
            type="file"
            className="sr-only "
            accept={props.accept}
            required={props.required}
            onChange={handleChange}
          />
        </div>
      )}
    </>
  )
}

function FileInputWithDisplay(props: {
  children?: ReactNode
  register: { name: string }
  onChange: any
  setValue: any
  onRemove: any
  reset: any
  required: boolean
  placeholder?: string
  accept: string
  getValues?: any
  status?: string
  showDeleteButton?: boolean
  simpleDisplay?: boolean // New prop to control display behavior
  dotBorder?: boolean
}) {
  const [fileString, setFileString] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)

  useEffect(() => {
    const fileSrc = props?.getValues(props.register.name)

    if (fileSrc && !fileSrc?.includes('blob:http')) {
      const linkData = `${VITE_CLOUD_FRONT_URL}/${fileSrc}`
      if (linkData !== fileString) setFileString(linkData)
    } else if (!file && !fileSrc) {
      setFileString('')
    }
  }, [props.getValues, props.register.name, file, fileString])

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e?.target?.files?.length ? e.target.files[0] : null

    if (!file) {
      toast({
        variant: 'destructive',
        title: 'Please select a file!',
      })
      return
    }

    const fileUrl = URL.createObjectURL(file)

    setFile(file)
    setFileString(fileUrl)
    props.setValue(props.register.name, fileUrl) // Update props after setting local state
    props.onChange(file)
  }

  function handleDelete() {
    setFileString('')
    props?.setValue(props.register.name, '')
    setFile(null)
    props.onRemove(undefined)
  }

  const isImage = file?.type.startsWith('image/')
  // Conditional rendering based on `simpleDisplay`
  if (props.simpleDisplay && file) {
    return (
      <div className="relative flex items-center gap-2 mb-4">
        {/* Dotted border container */}
        <div className="border border-dotted border-gray-400 p-2 rounded-md relative flex items-center">
          <span className="text-sm">{file.name}</span>

          {/* Cross icon */}
          <button
            onClick={handleDelete}
            className="absolute top-[-8px] right-[-8px] h-5 w-5 flex items-center justify-center bg-red-500 text-white rounded-full shadow-md hover:bg-red-600"
          >
            <i className="fa-solid fa-xmark text-xs"></i>
          </button>
        </div>
      </div>
    )
  } else if (props.dotBorder && fileString) {
    return (
      <div className="relative flex items-center gap-2 mb-4">
        <div className="border border-dotted border-gray-400 p-2 rounded-md relative flex items-center">
          <span>{props?.getValues()?.documents}</span>
          <a
            href={fileString}
            download
            className="absolute top-[-8px] right-[20px] h-5 w-5 flex items-center justify-center  text-white rounded-full shadow-md "
          >
            <i className="fa-solid fa-download ml-2 text-blue-500"></i>
          </a>

          <button
            onClick={handleDelete}
            className="absolute top-[-8px] right-[-8px] h-5 w-5 flex items-center justify-center bg-red-500 text-white rounded-full shadow-md hover:bg-red-600"
          >
            <i className="fa-solid fa-xmark text-xs"></i>
          </button>
        </div>
      </div>
    )
  }
  return (
    <>
      {!file && fileString ? (
        <FileDisplay
          file={{ url: fileString, extension: '.doc' }}
          onDelete={handleDelete}
          status={props?.status}
          showDeleteButton={props.showDeleteButton}
        />
      ) : file ? (
        isImage ? (
          <div className="relative flex items-center justify-center w-full ">
            <div className="border-2 border-dashed w-full p-2 border-gray-600 rounded-md h-48 ">
              <div
                onClick={handleDelete}
                className="absolute cursor-pointer top-[-16px] right-[-14px] h-8 w-8 border bg-white hover:bg-ac-2 text-black rounded-full flex justify-center items-center"
              >
                <i className="fa fa-remove text-xl"></i>
              </div>
              <div className="flex gap-2 w-full items-center">
                <img
                  src={URL.createObjectURL(file) || ''}
                  alt="uploaded Image"
                  className=" w-full object-contain h-40 "
                />
              </div>
            </div>
          </div>
        ) : (
          <FileDisplay
            file={{ url: fileString || '', extension: file?.type }}
            onDelete={handleDelete}
            status={props?.status}
            showDeleteButton={props.showDeleteButton}
          />
        )
      ) : (
        <div className="cursor-pointer">
          {props?.children && props.children}
          <input
            id="dropzone-file"
            type="file"
            className="sr-only"
            accept={props.accept}
            required={props.required}
            onChange={handleChange}
          />
        </div>
      )}
    </>
  )
}
// "use client"

import type React from 'react'
import { cn } from '../../utils/cn'

function ImageInput({
  register,
  getValues,
  setValue,
  onChange,
  onRemove,
  accept,
  required,
  placeholder = 'Upload image',
  className,
  style,
}: any) {
  const [image, setImage] = useState<string>('')
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const imgSrc = getValues(register.name)
    if (imgSrc && !imgSrc?.includes('blob:http')) {
      const linkData = imgSrc.includes('https')
        ? imgSrc
        : `${VITE_CLOUD_FRONT_URL}/${imgSrc}`
      setImage(linkData)
      console.log({ linkData })
    }
  }, [
    getValues(register?.name),
    VITE_CLOUD_FRONT_URL,
    register?.name,
    getValues,
  ])
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e?.target?.files?.length ? e.target.files[0] : null
    setError(null)

    if (!file) {
      setError('Please select an image')
      toast({
        variant: 'destructive',
        title: 'Please select an image!',
      })
      return
    }

    // Map file extensions to their respective MIME types
    const extensionToMimeType: Record<string, string> = {
      '.gif': 'image/gif',
      '.jpeg': 'image/jpeg',
      '.webp': 'image/webp',
      '.jpg': 'image/jpeg',
      '.png': 'image/png',
      '.svg': 'image/svg+xml',
      '.tiff': 'image/tiff',
    }

    // Get allowed types from accept prop
    const acceptExtensions = accept?.split(',') || []
    const allowedTypes = acceptExtensions.map(
      (ext: string) => extensionToMimeType[ext.trim()]
    )

    // Check if the file is an image and is in the allowed types
    if (!file.type?.startsWith('image/')) {
      setError('Please select a valid image file')
      toast({
        variant: 'destructive',
        title: 'Please select a valid image!',
      })
      return
    }

    if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
      const formattedTypes = accept
        .replace(/\./g, '')
        .toUpperCase()
        .split(',')
        .join(', ')
      setError(`Invalid file type. Allowed: ${formattedTypes}`)
      toast({
        variant: 'destructive',
        title: `Invalid image type! Allowed types are: ${accept}`,
      })
      return
    }

    // Check for size limit (1 MB)
    const oneKb = 1000
    if (file.size > oneKb * 1000) {
      setError('Image must be less than 1MB')
      toast({
        variant: 'destructive',
        title: 'Cannot upload image more than 1 MB!',
      })
      return
    }

    // Create image URL and set the image
    const imageUrl = URL.createObjectURL(file)
    setImage(imageUrl)
    setValue(register.name, imageUrl)
    onChange(file)
  }

  function handleDelete() {
    setImage('')
    setValue(register.name, '')
    onRemove(undefined)
    setError(null)
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault()
    setIsDragging(true)
  }

  function handleDragLeave() {
    setIsDragging(false)
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setIsDragging(false)

    const file = e.dataTransfer.files[0]
    if (file) {
      const fakeEvent = {
        target: {
          files: [file],
        },
      } as unknown as React.ChangeEvent<HTMLInputElement>
      handleChange(fakeEvent)
    }
  }

  const acceptedFormats = accept
    .replace(/\./g, '')
    .toUpperCase()
    .split(',')
    .join(', ')

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center w-full',
        className
      )}
    >
      {image ? (
        <div className="relative w-full max-w-[20rem] transition-all duration-300 group flex justify-center">
          <div
            className={`relative overflow-hidden ${style} shadow-xl border-4 border-white aspect-square bg-gradient-to-b from-gray-50 to-gray-100 rounded-3xl`}
          >
            <img
              src={image}
              alt="Uploaded preview"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              // crossOrigin="anonymous"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

            <button
              type="button"
              onClick={handleDelete}
              className="absolute top-3 right-3 p-2.5 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-white transition-all duration-300 transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 z-10"
              aria-label="Remove image"
            >
              <X className="h-5 w-5 text-gray-700" />
            </button>

            <div className="absolute bottom-0 left-0 right-0 p-4 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300 bg-gradient-to-t from-black/70 to-black/0 backdrop-blur-sm">
              <div className="flex justify-center">
                <Button
                  type="button"
                  onClick={() =>
                    document.getElementById('dropzone-file')?.click()
                  }
                  variant="outline"
                  className="text-sm font-medium bg-white/80 hover:bg-white border-none text-gray-800 hover:text-blue-600 transition-all duration-300 backdrop-blur-sm hidden"
                  size="sm"
                >
                  <Upload className="h-3.5 w-3.5 mr-2" />
                  Change Image
                </Button>
              </div>
            </div>
          </div>

          {/* <div className="mt-6 text-center">
            <p className="text-sm font-medium text-gray-700">{placeholder} uploaded successfully</p>
            <p className="text-xs text-gray-500 mt-1">Hover over the image to change or remove</p>
          </div> */}
        </div>
      ) : (
        <div className="w-full max-w-[20rem] flex justify-center flex-col items-center">
          <label
            htmlFor="dropzone-file"
            className={cn(
              `relative flex flex-col justify-center items-center ${style}  border rounded-3xl cursor-pointer bg-gradient-to-b from-black/10 to-white/80 hover:from-blue-50 hover:to-blue-50/50 transition-all mb-3 shadow-md animate-bounce-once`,
              isDragging
                ? 'border-blue-400 from-blue-50 to-blue-100/50'
                : 'border-gray-200',
              error ? 'border-red-200 from-red-50 to-red-50/50' : ''
            )}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="flex flex-col items-center justify-center  text-center">
              <div
                className={cn(
                  'p-5 rounded-full transition-all duration-300 shadow-sm',
                  isDragging
                    ? 'bg-blue-100 text-blue-600'
                    : 'bg-white text-gray-400',
                  error ? 'bg-red-100 text-red-500' : ''
                )}
              >
                {error ? (
                  <ImagePlus className="h-12 w-12" strokeWidth={1.5} />
                ) : (
                  <User2 className="h-5 w-5" strokeWidth={1.5} />
                )}
              </div>

              <h3 className="mb-2  font-medium text-gray-800">
                {error ? 'Upload Error' : placeholder}
              </h3>

              {error ? (
                <p className="text-sm text-red-500 font-medium">{error}</p>
              ) : (
                <>
                  <p className="mb-3 text-xs text-gray-600">
                    <span className="font-medium">Click to upload</span> or drag
                    and drop
                  </p>
                  <div className="px-3 py-1.5 bg-white/70 backdrop-blur-sm rounded-full text-xs text-gray-500 shadow-sm">
                    {acceptedFormats} (Max: 1MB)
                  </div>
                </>
              )}
            </div>

            <div className="absolute bottom-0 left-0 right-0 h-1/3  pointer-events-none"></div>

            <input
              id="dropzone-file"
              type="file"
              className="sr-only"
              accept={accept}
              required={required}
              onChange={handleChange}
              aria-label="Upload image"
            />
          </label>

          <div className="flex justify-center">
            <Button
              type="button"
              onClick={() => document.getElementById('dropzone-file')?.click()}
              className="w-full bg-gradient-to-r from-black to-black hover:from-black hover:to-black text-white transition-all duration-300 shadow-md hover:shadow-lg rounded-xl "
            >
              <Upload className="h-5 w-5 mr-2" />
              Select Image
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
export {
  ScormFileInput as ScromFileInput,
  FileInput,
  ImageInput,
  FileInputWithDisplay,
}
