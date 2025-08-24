import { useEffect, useMemo, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Form } from '../../ui/form'
import { useParams } from 'react-router-dom'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '../../ui/accordion'
import { EActionPageRoutes } from '../../../app/types'
import { FileInputWithDisplay } from '../../ui/forms/file-inputs'
import { Label } from '../../ui/label'
import { useGetCertificateApprovalsQuery } from '../../../app/services/certificates'
import { CertificateActions } from './certificate-actions'

const CertificateView = () => {
  const { id, certificateId } = useParams<{
    id: string
    typeId: string
    certificateId: string
    action: EActionPageRoutes
  }>()
  const [status, setStatus] = useState('')

  const [optimizeFile, setOptimizeFile] = useState<File | null>(null)

  // APi

  console.log({ optimizeFile })
  // To get Zod Form Schema Type
  const { currentData, refetch } = useGetCertificateApprovalsQuery(
    {
      certificateTypeId: Number(id),
      id: Number(certificateId),
    },
    {
      refetchOnMountOrArgChange: true,
    }
  )

  const certificateApprovalList = useMemo(() => {
    return Array.isArray(currentData?.response.approvals)
      ? currentData.response.approvals
      : []
  }, [currentData?.response])

  const UploadCertificateActionSchema = z.object({
    certificateURL: z.string().min(1, { message: 'this field is required' }),
    certificateName: z.string().min(1, { message: 'this field is required' }),
    certificateNo: z.string().optional(),
    issueDate: z.date({ message: 'invalid date' }),
    expiryDate: z.date().optional(),
    neverExpire: z.string().default('false'),
    currency: z
      .object({
        type: z.string().default('USD'),
        amount: z.coerce.number().optional(),
      })
      .optional(),
    courseProvider: z.string().optional(),
    instructorName: z.string().optional(),
    endorsement: z.string().optional(),
    notes: z.string().optional(),
    user: z.string().optional(),
    role: z.string().optional(),
  })

  const form = useForm<z.infer<typeof UploadCertificateActionSchema>>({
    resolver: zodResolver(UploadCertificateActionSchema),
  })

  useEffect(() => {
    if (certificateApprovalList) {
      setStatus(certificateApprovalList[0]?.status)
      form.reset({
        certificateName: certificateApprovalList[0]?.certificate_name,
        certificateURL: certificateApprovalList[0]?.certificate_url,
        certificateNo: certificateApprovalList[0]?.certificate_no,
        issueDate: certificateApprovalList[0]?.issue_date
          ? new Date(certificateApprovalList[0]?.issue_date)
          : undefined,
        expiryDate: certificateApprovalList[0]?.expiry_date
          ? new Date(certificateApprovalList[0]?.expiry_date)
          : undefined,
        courseProvider: certificateApprovalList[0]?.course_provider,
        instructorName: certificateApprovalList[0]?.instructor_name,
        notes: certificateApprovalList[0]?.notes,
        currency: {
          type: certificateApprovalList[0]?.currency_type,
          amount: certificateApprovalList[0]?.cost,
        },
        user: certificateApprovalList[0]?.user,
        role: certificateApprovalList[0]?.role,
      })
    }
  }, [certificateApprovalList])

  async function fileHandler(originalFile: File) {
    setOptimizeFile(originalFile)
  }

  const renderFormField = (
    label: string,
    value: string | undefined,
    secondVal?: string | undefined
  ) => (
    <>
      {secondVal ? (
        <div className="flex flex-col gap-1 w-full">
          <Label>{label}</Label>
          <div className="flex flex-row gap-2 items-center">
            <div className="rounded-full bg-gray-200 p-2 flex items-center justify-center w-10 h-10">
              <i className="fa-solid fa-user text-xl"></i>
            </div>
            <div>
              <p className="text-sm font-medium">{value}</p>
              <p className="text-xs text-gray-600">{secondVal}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-1 w-full">
          <Label>{label}</Label>
          <p>{value || 'N/A'}</p>
        </div>
      )}
    </>
  )

  const issueDate = certificateApprovalList[0]?.issue_date
    ? new Date(certificateApprovalList[0]?.issue_date)
    : null

  const expiryDate = certificateApprovalList[0]?.expiry_date
    ? new Date(certificateApprovalList[0]?.expiry_date)
    : null

  return (
    <div className="card h-full w-full flex flex-col">
      <div className="relative bg-white rounded-lg text-text w-full    flex flex-col   items-center justify-between px-8 gap-4">
        <Form {...form}>
          <form
            // onSubmit={form.handleSubmit(onSubmitAdd)}
            className="relative w-full justify-center items-start flex flex-col gap-4 "
          >
            <div className="relative w-full justify-center items-start flex flex-col md:flex-row gap-4 ">
              <div className="w-full flex flex-col">
                <div
                  className={`flex flex-row justify-between mb-2 items-center px-2 py-2 rounded-lg border-l-4 ${status === 'APPROVED' ? 'gap-2 p-4 rounded border-l-4 border-green-600 ' : 'border-rose-400 '} shadow-md`}
                >
                  <p>
                    <i className="fa-regular fa-file-lines pr-1 text-lg"></i>
                    This Certificate requires your approval.
                  </p>
                  <CertificateActions
                    status={status}
                    certificateId={Number(certificateId)}
                    refetch={refetch}
                  />
                </div>
                <FileInputWithDisplay
                  key={1}
                  register={form.register('certificateURL')}
                  placeholder={'Upload Certificate'}
                  reset={form.reset}
                  accept={'.doc,.docx,.gif,.jpeg,.jpg,.pdf,.png'}
                  getValues={form.getValues}
                  setValue={form.setValue}
                  onChange={fileHandler}
                  onRemove={setOptimizeFile}
                  required={true}
                  status={status}
                  showDeleteButton={false}
                >
                  <label htmlFor="dropzone-file" className="cursor-pointer">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6 border border-gray-300 rounded">
                      <svg
                        aria-hidden="true"
                        className="w-10 h-10 mb-3 text-blue-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M7 16a4 4 0 1 1 8 0m-4-8v12m0-12a4 4 0 0 1 8 0m-4-8a4 4 0 0 0-8 0m-4 8a4 4 0 0 0 8 0"
                        />
                      </svg>
                      <span className="text-blue-500 hover:underline">
                        Browse Computer
                      </span>
                      <p className="mt-5">
                        Accept file types: doc, docx, gif, jpeg, jpg, pdf, png
                      </p>
                    </div>
                  </label>
                </FileInputWithDisplay>
              </div>
              <div
                className={`gap-2  p-4 rounded-2xl border-l-4  shadow-md ${status === 'APPROVED' ? 'gap-2 p-4 rounded border-l-4 border-green-600 ' : 'border-rose-400 '}`}
              >
                <Accordion type="single" collapsible className="w-max ">
                  <AccordionItem value="item-1">
                    <AccordionTrigger className="w-80 flex justify-start gap-2 font-bold mb-3 p-0 hover:no-underline capitalize">
                      Certificate Details
                      <span
                        className={`${status === 'APPROVED' ? 'text-green-600 border text-[0.7rem]  rounded-full border-green-600 px-1' : 'text-rose-400 border text-[0.7rem]  rounded-full border-rose-400 px-1'}`}
                      >
                        {status?.toLowerCase()}
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="flex flex-col">
                      <div className="flex flex-col gap-2 w-full ">
                        {renderFormField(
                          'Worker',
                          certificateApprovalList[0]?.user,
                          certificateApprovalList[0]?.role
                        )}

                        {renderFormField(
                          'Certificate Name',
                          certificateApprovalList[0]?.certificate_name
                        )}
                        {renderFormField(
                          'Certificate No',
                          certificateApprovalList[0]?.certificate_no
                        )}
                        {renderFormField(
                          'Issue Date',
                          issueDate
                            ? issueDate?.toISOString().split('T')[0]
                            : 'N/A'
                        )}
                        {renderFormField(
                          'Expiry Date',
                          expiryDate
                            ? expiryDate?.toISOString().split('T')[0]
                            : 'N/A'
                        )}
                        {renderFormField(
                          'Course Provider',
                          certificateApprovalList[0]?.course_provider
                        )}
                        {renderFormField(
                          'Instructor/Organization',
                          certificateApprovalList[0]?.instructor_name
                        )}
                        {renderFormField(
                          'Currency/Cost',
                          certificateApprovalList[0]?.cost
                            ? `${certificateApprovalList[0]?.currency_type}: ${certificateApprovalList[0]?.cost}`
                            : undefined
                        )}
                        {renderFormField(
                          'Notes',
                          certificateApprovalList[0]?.notes
                        )}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
            </div>
          </form>
        </Form>
      </div>
    </div>
  )
}

export default CertificateView
