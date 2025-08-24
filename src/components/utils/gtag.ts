export const GA_TRACKING_ID =
  import.meta.env.VITE_GA_TRACKING_ID || 'G-XXXXXXXXXX'

export const AW_TRACKING_ID =
  import.meta.env.VITE_AW_TRACKING_ID || 'AW-XXXXXXXXXX'

// https://developers.google.com/analytics/devguides/collection/gtagjs/pages
export const pageview = (url: string) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('config', GA_TRACKING_ID, {
      page_path: url,
    })
  }
}

// https://developers.google.com/analytics/devguides/collection/gtagjs/events
export const event = (action: string, parameters: any) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', action, parameters)
  }
}

// Purchase event specifically for your use case
export const trackPurchase = (orderData: any) => {
  if (typeof window !== 'undefined' && window.gtag) {
    const courses =
      orderData?.map((course: any) => ({
        item_name: course.course_name,
        item_id: course.course_id,
        price: parseFloat(course.sub_total),
        item_brand: 'HAZWOPER-OSHA',
        quantity: Number(course.seats_bought),
      })) || []
    window.gtag('event', 'purchase', {
      send_to: GA_TRACKING_ID,
      transaction_id: orderData[0]?.order_id,
      affiliation: 'HAZWOPER-OSHA',
      value: parseFloat(orderData[0]?.total_price),
      currency: orderData[0]?.order_currency || 'USD',
      discount: parseFloat(orderData[0]?.discount_amount),
      items: courses,
    })
  }
}

// Enhanced ecommerce events for course progress tracking
export const trackCourseStart = (courseData: any) => {
  event('course_start', {
    course_id: courseData.course_id,
    course_name: courseData.name,
    user_id: courseData.user_id,
  })
}

export const trackCourseComplete = (courseData: any) => {
  event('course_complete', {
    course_id: courseData.course_id,
    course_name: courseData.name,
    user_id: courseData.user_id,
    completion_date: courseData.completion_date,
  })
}

export const trackCertificateView = (courseData: any) => {
  event('certificate_view', {
    course_id: courseData.course_id,
    course_name: courseData.name,
    certificate_url: courseData.certificate_url,
  })
}
