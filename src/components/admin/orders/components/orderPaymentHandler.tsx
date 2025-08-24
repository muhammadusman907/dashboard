import { useState } from 'react'
import { Button } from '../../../ui/button'
// import { toast } from '../../../ui/use-toast'
import { StripeMakePaymentModal } from '../../../common/stripe/stripe-make-payment-modal'
// import { useCreatePaymentIntentMutation } from '../../../../app/services/stripe'

interface OrderPaymentHandlerProps {
  orderId: string
  orderAmount: number
  onPaymentSuccess: () => void
  userDetails: any
}

export function OrderPaymentHandler({
  orderId,
  orderAmount,
  onPaymentSuccess,
  userDetails,
}: OrderPaymentHandlerProps) {
  const [paymentModalOpen, setPaymentModalOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleMakePayment = async () => {
    setIsLoading(true)
    try {
      setPaymentModalOpen(true)
      // const response = await createPaymentIntent({
      //   amount: orderAmount,
      // }).unwrap()

      // console.log('Payment intent response:', response)

      // // Extract client_secret from the response
      // const secret = response.response.client_secret

      // if (secret) {
      //   // Set the client secret and open the modal
      //   // setClientSecret(secret)
      //   setPaymentModalOpen(true)
      // } else {
      //   toast({
      //     variant: 'destructive',
      //     title: 'Error creating payment intent',
      //     description: 'No client secret returned. Please try again.',
      //   })
      // }
    } catch (error) {
      // console.error('Error creating payment intent:', error)
      // toast({
      //   variant: 'destructive',
      //   title: 'Error creating payment intent',
      //   description: 'Please try again',
      // })
    } finally {
      // Always set loading to false when the operation completes
      setIsLoading(false)
    }
  }

  const handlePaymentSuccess = () => {
    onPaymentSuccess()
    // Optionally refresh data or navigate
  }

  return (
    <>
      <Button
        variant="secondary"
        className="bg-red-400 text-black text-nowrap hover:bg-red-400 hover:opacity-90"
        onClick={handleMakePayment}
        disabled={isLoading}
      >
        {isLoading ? 'Processing...' : 'Make Payment'}
      </Button>

      {
        <StripeMakePaymentModal
          isOpen={paymentModalOpen}
          onClose={() => {
            setPaymentModalOpen(false)
          }}
          orderId={orderId}
          amount={orderAmount}
          // clientSecret={clientSecret}
          onSuccess={handlePaymentSuccess}
          userDetails={userDetails}
        />
      }
    </>
  )
}
