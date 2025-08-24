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
import { toast } from '../../ui/use-toast'
import { useCreatePaymentIntentMutation } from '../../../app/services/stripe'
const VITE_HAZWOPER_URL = import.meta.env.VITE_HAZWOPER_URL

// Initialize Stripe with your publishable key
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY)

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
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [createPaymentIntent] = useCreatePaymentIntentMutation()
  const [isLoading, setIsLoading] = useState(false)
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )

  // Create a payment intent when the modal opens
  useEffect(() => {
    if (isOpen && !clientSecret && !paymentSuccess) {
      // Create a temporary payment intent to initialize the form
      // This will be replaced by the order_pay client secret during actual payment
      createInitialPaymentIntent()
    }
  }, [isOpen, clientSecret, paymentSuccess])

  const createInitialPaymentIntent = async () => {
    setIsLoading(true)
    try {
      // You can use your existing createPaymentIntent mutation here
      // or a direct API call to create a temporary payment intent
      const response = await createPaymentIntent({
        amount: amount,
      }).unwrap()

      const data = await response.response
      console.log('data', data)
      setClientSecret(data.client_secret)
    } catch (error) {
      console.error('Error creating initial payment intent:', error)
      toast({
        variant: 'destructive',
        title: 'Error initializing payment form',
        description: 'Please try again',
      })
      onClose()
    } finally {
      setIsLoading(false)
    }
  }

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setClientSecret(null)
      setPaymentSuccess(false)
    }
  }, [isOpen])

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

            {isLoading || !clientSecret ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600 mr-2" />
                <p>Loading payment form...</p>
              </div>
            ) : (
              <ScrollArea className="max-h-[calc(90vh-130px)] px-6">
                <div className="py-4">
                  <div className="mb-6">
                    <div className="flex justify-between items-center text-lg font-semibold">
                      <span>Total Amount:</span>
                      <span className="text-blue-800">
                        ${amount.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <Elements
                    stripe={stripePromise}
                    options={{
                      clientSecret,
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
                      loginValue={loginValue}
                      onSuccess={() => {
                        setPaymentSuccess(true)
                        onSuccess()
                      }}
                    />
                  </Elements>
                </div>
              </ScrollArea>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

interface CheckoutFormProps {
  userDetails: any
  orderId: string
  loginValue: any
  onSuccess: () => void
}

function CheckoutForm({
  orderId,
  onSuccess,
  userDetails,
  loginValue,
}: CheckoutFormProps) {
  const stripe = useStripe()
  const elements = useElements()
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!stripe || !elements) {
      return
    }

    setLoading(true)
    setErrorMessage(null)

    try {
      // 1. Submit the form first - this is required by Stripe
      const { error: submitError } = await elements.submit()

      if (submitError) {
        throw submitError
      }
      // 2. Call the order_pay API to get the client secret
      const response = await fetch(`${VITE_HAZWOPER_URL}/api/order_pay`, {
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
      console.log('Order pay response:', data)

      // Extract client_secret from the response
      const orderPayClientSecret = data?.clientSecret

      if (!orderPayClientSecret) {
        throw new Error('No client secret returned from order_pay API')
      }

      // 3. Confirm the payment with Stripe using the client secret from order_pay
      const { error, paymentIntent } = await stripe.confirmPayment({
        clientSecret: orderPayClientSecret, // Use the client secret from order_pay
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

      if (error) {
        setErrorMessage(error.message || 'An error occurred with your payment')
        return
      }

      if (paymentIntent?.status === 'succeeded') {
        onSuccess()
      } else if (paymentIntent?.status === 'processing') {
        // Payment is processing, show appropriate message
        setErrorMessage(
          'Your payment is processing. We will update you when it completes.'
        )
      } else {
        setErrorMessage('Payment was not completed. Please try again.')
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
          paymentMethodOrder: ['card'],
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
        disabled={!stripe || loading}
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
