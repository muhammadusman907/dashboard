import { z } from 'zod'

export const UploadCertificateActionSchema = z.object({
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
})
