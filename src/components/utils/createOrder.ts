// utils/createOrder.ts
export interface CourseDetails {
  courseId: number
  courseName: string
  quantity: number
  initialPrice: number
  coupon_id?: number
  users?: {
    user_name: string
    email: string
    first_name: string
    last_name: string
  }[]
}

interface CourseUser {
  user_name: string
  email: string
  first_name: string
  last_name: string
}

export interface UserDetails {
  user_id: number
  billing_name: string
  billing_first_name: string
  billing_last_name: string
  billing_company: string
  billing_email: string
  billing_phone: string
  billing_country: string
  billing_state: string
  billing_city: string
  billing_address_1: string
  billing_address_2: string
  billing_postcode: string
}

export async function createOrder({
  userDetails,
  courseDetails,
  poNumber = '',
  paymentMethod = 'stripe',
  accessToken,
  sessionId,
}: {
  userDetails: UserDetails
  courseDetails: CourseDetails
  poNumber?: string
  paymentMethod?: 'stripe' | 'cod'
  accessToken: string
  sessionId: string
}) {
  const payload = {
    customer_id: userDetails?.user_id,
    order_status: 'pending',
    order_from: 'ehs_web',
    payment_method: paymentMethod,
    billing_name: userDetails?.billing_name,
    billing_first_name: userDetails?.billing_first_name,
    billing_last_name: userDetails?.billing_last_name,
    billing_company: userDetails?.billing_company,
    billing_email: userDetails?.billing_email,
    billing_phone: userDetails?.billing_phone,
    billing_country: userDetails?.billing_country,
    billing_state: userDetails?.billing_state,
    billing_city: userDetails?.billing_city,
    billing_address_1: userDetails?.billing_address_1,
    billing_address_2: userDetails?.billing_address_2,
    billing_postcode: userDetails?.billing_postcode,
    shipping_country: '',
    shipping_state: '',
    shipping_city: '',
    shipping_address_1: '',
    shipping_address_2: '',
    shipping_postcode: '',
    coupon_id: courseDetails.coupon_id,
    ref_code: null,
    tax_rate: null,
    order_tax: null,
    tax_exempt_code: null,
    courses: [
      {
        course_id: courseDetails.courseId,
        course_name: courseDetails.courseName,
        quantity: courseDetails.quantity,
      },
    ],
    products: [],
    po_number: poNumber,
    customer_notes: '',
    session_id: sessionId,
    client: 'web',
  }

  const res = await fetch(`${import.meta.env.VITE_ADD_CART_API_URL}add_order`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(payload),
  })

  const data = await res.json()
  return data
}

export async function createMultiCourseOrder({
  userDetails,
  courses,
  poNumber = '',
  paymentMethod = 'stripe',
  accessToken,
  sessionId,
}: {
  userDetails: any
  courses: {
    courseId: number
    courseName: string
    quantity: number
    initialPrice: number
    users?: CourseUser[]
    coupon_id?: number
  }[]
  poNumber?: string
  paymentMethod?: 'stripe' | 'cod'
  accessToken: string
  sessionId: string
}) {
  const payload = {
    customer_id: userDetails?.user_id,
    order_status: 'pending',
    order_from: 'ehs_web',
    payment_method: paymentMethod,
    billing_name: userDetails?.billing_name,
    billing_first_name: userDetails?.billing_first_name,
    billing_last_name: userDetails?.billing_last_name,
    billing_company: userDetails?.billing_company,
    billing_email: userDetails?.billing_email,
    billing_phone: userDetails?.billing_phone,
    billing_country: userDetails?.billing_country,
    billing_state: userDetails?.billing_state,
    billing_city: userDetails?.billing_city,
    billing_address_1: userDetails?.billing_address_1,
    billing_address_2: userDetails?.billing_address_2,
    billing_postcode: userDetails?.billing_postcode,
    shipping_country: '',
    shipping_state: '',
    shipping_city: '',
    shipping_address_1: '',
    shipping_address_2: '',
    shipping_postcode: '',
    coupon_id: courses.find((course) => course.coupon_id)?.coupon_id,
    ref_code: null,
    tax_rate: null,
    order_tax: null,
    tax_exempt_code: null,
    courses: courses.map((course) => ({
      course_id: course.courseId,
      course_name: course.courseName,
      quantity: course.quantity,
      users: course.users || [],
    })),
    products: [],
    po_number: poNumber,
    customer_notes: '',
    session_id: sessionId,
    client: 'web',
  }

  const res = await fetch(`${import.meta.env.VITE_ADD_CART_API_URL}add_order`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(payload),
  })

  const data = await res.json()
  return data
}
