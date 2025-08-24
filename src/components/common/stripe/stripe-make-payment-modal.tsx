import type React from 'react'

import { useEffect, useState } from 'react'
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js'
import { loadStripe } from '@stripe/stripe-js'
import { CheckCircle2, CreditCard, Loader2, X } from 'lucide-react'
import { Button } from '../../ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../../ui/dialog'
import { ScrollArea } from '../../ui/scroll-area'
import { useAppSelector } from '../../../app/hooks'
import { RootState } from '../../../app/store'
// import { useModifyOrderStatusMutation } from '../../../app/services/orders'

// Initialize Stripe with your publishable key
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY)
const VITE_HAZWOPER_URL = import.meta.env.VITE_HAZWOPER_URL
interface StripePaymentModalProps {
  isOpen: boolean
  onClose: () => void
  orderId: string
  amount: number
  // clientSecret: string
  onSuccess: () => void
  userDetails: any
}

export function StripeMakePaymentModal({
  isOpen,
  onClose,
  orderId,
  amount,
  // clientSecret,
  onSuccess,
  userDetails,
}: StripePaymentModalProps) {
  const [paymentSuccess, setPaymentSuccess] = useState(false)
  const paymentCurrency = 'usd'
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md md:max-w-lg max-h-[90vh] p-0 overflow-hidden">
        {paymentSuccess ? (
          <div className="flex flex-col items-center justify-center py-8 px-6">
            <CheckCircle2 className="w-16 h-16 text-green-500 mb-4" />
            <h2 className="text-2xl font-semibold text-center mb-2">
              Payment Successful!
            </h2>
            <p className="text-gray-500 text-center mb-6">
              Your payment has been processed successfully.
            </p>
            <Button
              onClick={onClose}
              className="bg-green-600 hover:bg-green-700"
            >
              Close
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader className="sticky top-0 z-10 bg-white pt-4 px-6 pb-2 border-b">
              <div className="flex items-center justify-between">
                <DialogTitle className="text-xl font-semibold">
                  Make Payment
                </DialogTitle>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onClose}
                  className="h-8 w-8"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-sm text-gray-500">
                Complete your payment for Order #{orderId}
              </p>
            </DialogHeader>

            <ScrollArea className="max-h-[calc(90vh-130px)] px-6">
              <div className="py-4">
                <div className="mb-6">
                  <div className="flex justify-between items-center text-lg font-semibold">
                    <span>Total Amount:</span>
                    <span className="text-blue-800">${amount.toFixed(2)}</span>
                  </div>
                </div>

                <Elements
                  stripe={stripePromise}
                  options={{
                    // clientSecret,
                    mode: 'payment',
                    amount: Math.round(amount * 100), // <--- Add this
                    currency: paymentCurrency,
                    appearance: {
                      theme: 'stripe',
                      variables: {
                        colorPrimary: '#0366d6',
                        colorBackground: '#ffffff',
                        colorText: '#30313d',
                        colorDanger: '#df1b41',
                        fontFamily: 'system-ui, sans-serif',
                        spacingUnit: '4px',
                        borderRadius: '4px',
                      },
                    },
                  }}
                >
                  <CheckoutForm
                    userDetails={userDetails}
                    orderId={orderId}
                    onSuccess={() => {
                      setPaymentSuccess(true)
                      onSuccess()
                    }}
                  />
                </Elements>
              </div>
            </ScrollArea>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

interface CheckoutFormProps {
  userDetails: any
  orderId: string
  onSuccess: () => void
}

function CheckoutForm({ orderId, onSuccess, userDetails }: CheckoutFormProps) {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  const stripe = useStripe()
  const elements = useElements()
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  // const [modifyOrderStatus] = useModifyOrderStatusMutation()
  const [isFormComplete, setIsFormComplete] = useState(false)

  useEffect(() => {
    if (!stripe || !elements) return

    const paymentElement = elements.getElement('payment')
    if (paymentElement) {
      paymentElement.on('change', (event) => {
        setIsFormComplete(event.complete)
      })
    }

    return () => {
      if (paymentElement) {
        paymentElement.off('change')
      }
    }
  }, [stripe, elements])

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!stripe || !elements) {
      return
    }

    setLoading(true)
    setErrorMessage(null)

    try {
      const submitResult = await elements.submit()
      if (submitResult.error) {
        setErrorMessage(submitResult.error.message || 'Submission failed')
        setLoading(false)
        return
      }

      // if (paymentIntent?.status === 'succeeded') {
      // 1. Call the order_pay API
      const response = await fetch(`${VITE_HAZWOPER_URL}api/order_pay`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${loginValue.access_token}`,
        },
        body: JSON.stringify({
          order_id: orderId,
          payment_method: 'stripe',
        }),
      })

      const data = await response.json()

      console.log({ data, response, userDetails })

      // 2. Confirm the payment with Stripe
      const { error, paymentIntent } = await stripe.confirmPayment({
        clientSecret: data.clientSecret,
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/payment-confirmation`,
          payment_method_data: {
            billing_details: {
              email: userDetails.billing_email,
              address: {
                country: userDetails.billing_country,
                postal_code: userDetails.billing_postcode,
                state: userDetails.billing_state,
                city: userDetails.billing_city,
                line1: userDetails.billing_address_1,
                line2: userDetails.billing_address_2,
              },
            },
          },
        },
        redirect: 'if_required',
      })

      if (!paymentIntent) {
        setErrorMessage(error.message || 'An error occurred with your payment')
        setLoading(false)
        return
      }
      if (paymentIntent?.status === 'succeeded') {
        onSuccess()
        // modifyOrderStatus(Number(orderId)).then(() => onSuccess())
      }
    } catch (err) {
      console.error('Error processing payment:', err)
      setErrorMessage(
        err instanceof Error ? err.message : 'An unexpected error occurred'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement
        options={{
          layout: 'tabs',
          // paymentMethodOrder: ['card'],
          fields: {
            billingDetails: {
              email: 'never',
              address: {
                country: 'never',
                postalCode: 'never',
              },
            },
          },
        }}
      />

      {errorMessage && (
        <div className="text-red-500 text-sm bg-red-50 p-3 rounded-md border border-red-200">
          {errorMessage}
        </div>
      )}

      <Button
        type="submit"
        disabled={!stripe || loading || !isFormComplete}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
        ) : (
          <CreditCard className="h-4 w-4 mr-2" />
        )}
        Pay Now
      </Button>
    </form>
  )
}
