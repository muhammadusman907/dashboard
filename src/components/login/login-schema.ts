import * as z from 'zod'

export const loginFormSchema = z.object({
  user_name: z.string().trim().min(1, { message: 'Please enter username' }),
  password: z
    .string()
    .min(6, {
      message: 'Password must be at least 6 characters.',
    })
    .trim(),
})
