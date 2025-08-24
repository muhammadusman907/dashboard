import * as z from 'zod'

const sessionSchema = z.object({
  title: z.string().min(2, { message: 'Title must be at least 2 characters.' }),
  startDateTime: z.date({ message: 'invalid date' }),
  endDateTime: z.date({ message: 'invalid date' }),
  notes: z
    .string()
    .max(250, { message: 'Notes must not exceed 250 characters.' })
    .optional(),
})

const detailsSchema = z.object({
  certificateType: z.object({
    label: z.string(),
    ref: z.string(),
  }),
  courses: z.object({
    ref: z.union([z.string(), z.number()]), // `ref` can be either a string or a number
    label: z.string().min(1, 'Label is required'),
    group: z.string().optional(), // `group` is optional
  }),
  provider: z.string().optional().default(''),
  instructor: z.string().optional().default(''),
  endorsement: z.string().optional().default(''),
  cost: z.coerce.number().optional().default(0),
  notes: z
    .string()
    .max(200, { message: 'Notes must not exceed 200 characters.' })
    .optional(),
})

export const scheduleTrainingSchema = z.object({
  sessions: z
    .array(sessionSchema)
    .min(1, { message: 'At least one session is required.' }),
  details: detailsSchema,
  attendees: z.array(z.number()),
})

export type ScheduleTrainingFormValues = z.infer<typeof scheduleTrainingSchema>
