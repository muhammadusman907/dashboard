import type React from 'react'

import { useState, useEffect } from 'react'
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js'
import { loadStripe } from '@stripe/stripe-js'
import { Button } from '../../ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../../ui/dialog'
import { Input } from '../../ui/input'
import { Label } from '../../ui/label'
import { RadioGroup, RadioGroupItem } from '../../ui/radio-group'
import { toast } from '../../ui/use-toast'
import {
  // useCreatePaymentIntentMutation,
  useGetUserDetailsQuery,
} from '../../../app/services/stripe'
import type { RootState } from '../../../app/store'
import { useAppSelector } from '../../../app/hooks'
import { createOrder } from '../../utils/createOrder'
import { ScrollArea } from '../../ui/scroll-area'
import {
  CreditCard,
  FileText,
  Check,
  Loader2,
  Tag,
  Ticket,
  X,
} from 'lucide-react'
import { Badge } from '../../ui/Badge'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '../../ui/accordion'
import 'animate.css'
import { useDebounce } from '../hooks/use-debounce'
import { useNavigate } from 'react-router-dom'

// Initialize Stripe - Replace with your publishable key from environment variables
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY)

interface TierInfo {
  price: number
  originalPrice?: number
  enableCoupon: boolean
  nextTier: {
    minSeat: number
    discount: number
  } | null
}

interface CouponInfo {
  isValid: boolean
  discountType: 'fixed' | 'percentage'
  amount: number
  productIds: number[]
  message: string
  coupon_id?: number
}

interface StripePaymentModalProps {
  isOpen: boolean
  onClose: () => void
  courseId: number
  courseName: string
  initialPrice: number
  userId: number
  refetch: () => void
}

export function StripePaymentModal({
  isOpen,
  onClose,
  courseId,
  courseName,
  initialPrice,
  userId,
  refetch,
}: StripePaymentModalProps) {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )

  const [paymentOption, setPaymentOption] = useState<'payNow' | 'payLater'>(
    'payNow'
  )
  const [quantity, setQuantity] = useState(1)
  const debouncedQuantity = useDebounce(quantity, 500)
  const [poNumber, setPoNumber] = useState('')
  const [loading, setLoading] = useState(false)
  // const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [totalPrice, setTotalPrice] = useState(initialPrice)
  const [paymentSuccess, setPaymentSuccess] = useState(false)
  const [tierInfo, setTierInfo] = useState<TierInfo | null>(null)
  const [originalTotal, setOriginalTotal] = useState<number | null>(null)
  const [couponCode, setCouponCode] = useState<string>('')
  const [couponInfo, setCouponInfo] = useState<CouponInfo | null>(null)
  const [applyingCoupon, setApplyingCoupon] = useState(false)
  const [finalPrice, setFinalPrice] = useState<number | null>(null)

  // const [createPaymentIntent] = useCreatePaymentIntentMutation()
  const paymentCurrency = 'usd'
  const navigate = useNavigate()

  const {
    data: currentData,
    isError,
    error,
    refetch: userDetailsRefetch,
  } = useGetUserDetailsQuery(
    { user_id: Number(userId) },
    {
      refetchOnMountOrArgChange: true,
    }
  )

  useEffect(() => {
    if (isError) {
      toast({
        variant: 'destructive',
        title:
          (error &&
            'data' in error &&
            (error as any).data?.response?.message) ||
          'Error',
        description:
          (error && 'data' in error && (error as any).data?.response?.error) ||
          'Please try again',
      })
      const timer = setTimeout(() => {
        navigate(`/admin/users/edit/${loginValue.id}`)
      }, 3000)

      // Cleanup timeout on component unmount
      return () => clearTimeout(timer)
    }
  }, [isError, navigate, loginValue.id])

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setPaymentSuccess(false)
      setQuantity(1)
      setPoNumber('')
      // setClientSecret(null)
      setTierInfo(null)
      setOriginalTotal(null)
      setCouponCode('')
      setCouponInfo(null)
      setFinalPrice(null)
    } else {
      userDetailsRefetch()
    }
  }, [isOpen])

  // Fetch tier pricing and update total price when quantity changes
  useEffect(() => {
    const fetchPrice = async () => {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_ADD_CART_API_URL}roi_tier_price`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${loginValue.access_token}`,
            },
            body: JSON.stringify({
              course_id: courseId,
              quantity: debouncedQuantity || 1,
            }),
          }
        )

        const data = await res.json()

        if (data.success) {
          const tierData: TierInfo = {
            price: Number.parseFloat(data.success.price),
            originalPrice: data.success.original_price
              ? Number.parseFloat(data.success.original_price)
              : undefined,
            enableCoupon:
              data.success.enable_coupon === '1' ||
              data.success.enable_coupon === 1,
            nextTier: data.success.next_tier
              ? {
                  minSeat: Number.parseInt(data.success.next_tier.min_seat),
                  discount: Number.parseInt(data.success.next_tier.discount),
                }
              : null,
          }

          setTierInfo(tierData)
          const newTotalPrice = tierData.price * quantity
          setTotalPrice(newTotalPrice)

          // Reset coupon when quantity changes
          setCouponInfo(null)
          setCouponCode('')
          setFinalPrice(newTotalPrice)

          if (tierData.originalPrice) {
            setOriginalTotal(
              Number.parseFloat(String(tierData.originalPrice)) * quantity
            )
          } else {
            setOriginalTotal(null)
          }
        } else {
          // Fallback to initial price if tier pricing fails
          const newTotalPrice = initialPrice * quantity
          setTotalPrice(newTotalPrice)
          setFinalPrice(newTotalPrice)
          setOriginalTotal(null)
        }
      } catch (error) {
        console.error('Error fetching tier price:', error)
        // Fallback to initial price if API call fails
        const newTotalPrice = initialPrice * quantity
        setTotalPrice(newTotalPrice)
        setFinalPrice(newTotalPrice)
        setOriginalTotal(null)
      }
    }

    fetchPrice()
  }, [debouncedQuantity, initialPrice, courseId, loginValue.access_token])
  // quantity removed and debounced quantity added

  // Update final price when coupon or total price changes
  useEffect(() => {
    if (couponInfo && couponInfo.isValid) {
      if (couponInfo.discountType === 'fixed') {
        setFinalPrice(Math.max(0, totalPrice - couponInfo.amount))
      } else {
        // Percentage discount
        const discountAmount = (totalPrice * couponInfo.amount) / 100
        setFinalPrice(totalPrice - discountAmount)
      }
    } else {
      setFinalPrice(totalPrice)
    }
  }, [couponInfo, totalPrice])

  // const handleCreatePaymentIntent = useCallback(
  //   async (
  //     amount: number,
  //     courseId: number,
  //     userId: number,
  //     quantity: number
  //   ) => {
  //     try {
  //       const response = await createPaymentIntent({
  //         amount: amount,
  //         courseId: courseId,
  //         userId: userId,
  //         quantity: quantity,
  //       }).unwrap()

  //       if (response.response.client_secret) {
  //         setClientSecret(response.response.client_secret)
  //       } else {
  //         toast({
  //           variant: 'destructive',
  //           title: 'Error creating payment intent',
  //           description: response.response.error || 'Please try again',
  //         })
  //       }
  //     } catch (error) {
  //       console.error('Error creating payment intent:', error)
  //       toast({
  //         variant: 'destructive',
  //         title: 'Error creating payment intent',
  //         description: 'Please try again',
  //       })
  //     }
  //   },
  //   [createPaymentIntent]
  // )

  // Create payment intent when modal opens or final price changes
  useEffect(() => {
    if (isOpen && paymentOption === 'payNow' && finalPrice !== null) {
      // handleCreatePaymentIntent(finalPrice, courseId, userId, debouncedQuantity)
    }
  }, [
    isOpen,
    paymentOption,
    finalPrice,
    courseId,
    userId,
    debouncedQuantity,
    // handleCreatePaymentIntent,
  ])

  const handleQuantityChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = Number.parseInt(event.target.value, 10) || 1
    setQuantity(Math.max(1, value))
  }

  const handlePayLater = async () => {
    if (!poNumber.trim()) {
      toast({
        variant: 'destructive',
        title: 'PO Number is required',
      })
      return
    }

    setLoading(true)
    try {
      const data = await createOrder({
        userDetails: currentData?.response,
        courseDetails: {
          courseId,
          courseName,
          quantity,
          initialPrice: finalPrice || totalPrice,
          coupon_id: couponInfo?.coupon_id,
        },
        poNumber,
        paymentMethod: 'cod',
        accessToken: loginValue.access_token,
        sessionId: loginValue.session_id || '', // Replace with dynamic session ID if needed
      })

      if (data.success) {
        setPaymentSuccess(true)
        refetch()
        // setTimeout(() => {
        //   onClose()
        // }, 4000)
      } else {
        toast({
          variant: 'destructive',
          title: 'Error processing order',
          description: data.error || 'Please try again',
        })
      }
    } catch (error) {
      console.error('Error processing pay later order:', error)
      toast({
        variant: 'destructive',
        title: 'Error processing order',
        description: 'Please try again',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      toast({
        variant: 'destructive',
        title: 'Please enter a coupon code',
      })
      return
    }

    // Check if coupons are enabled for this course
    if (tierInfo && !tierInfo.enableCoupon) {
      toast({
        variant: 'destructive',
        title: 'Coupons not available',
        description: 'Coupons cannot be applied to this course',
      })
      return
    }

    setApplyingCoupon(true)
    try {
      const res = await fetch(
        `${import.meta.env.VITE_ADD_CART_API_URL}apply_coupon_referral`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${loginValue.access_token}`,
          },
          body: JSON.stringify({
            product_id: `${courseId}`,
            code: `${couponCode}`,
            total: `${totalPrice}`,
            user_id: `${userId}`,
          }),
        }
      )

      const data = await res.json()
      console.log('Coupon response:', data)

      if (data.success) {
        // Check if product_id array is empty or includes our course_id
        const productIds = data.success.product_id || []
        const isApplicable =
          productIds.length === 0 || productIds.includes(courseId.toString())

        if (isApplicable) {
          setCouponInfo({
            isValid: true,
            discountType:
              data.success.coupon_type === 'fixed' ? 'fixed' : 'percentage',
            amount: Number(data.success.coupon_amount),
            productIds: productIds,
            message: `Coupon applied: ${data.success.coupon_type === 'fixed' ? '$' + data.success.coupon_amount : data.success.coupon_amount + '%'} off`,
            coupon_id: data?.success?.coupon_id,
          })

          toast({
            title: 'Coupon applied successfully',
            description: `${data.success.coupon_type === 'fixed' ? '$' + data.success.coupon_amount : data.success.coupon_amount + '%'} discount applied`,
          })
        } else {
          setCouponInfo({
            isValid: false,
            discountType: 'fixed',
            amount: 0,
            productIds: [],
            message: 'This coupon cannot be applied to this course',
          })

          toast({
            variant: 'destructive',
            title: 'Invalid coupon',
            description: 'This coupon cannot be applied to this course',
          })
        }
      } else {
        setCouponInfo({
          isValid: false,
          discountType: 'fixed',
          amount: 0,
          productIds: [],
          message: data.error || 'Invalid coupon code',
        })

        toast({
          variant: 'destructive',
          title: 'Invalid coupon',
          description: data.error || 'Please try a different code',
        })
      }
    } catch (error) {
      console.error('Error applying coupon:', error)
      toast({
        variant: 'destructive',
        title: 'Error applying coupon',
        description: 'Please try again',
      })
    } finally {
      setApplyingCoupon(false)
    }
  }

  const removeCoupon = () => {
    setCouponInfo(null)
    setCouponCode('')
    setFinalPrice(totalPrice)
  }

  // Calculate discount percentage if original price exists
  const discountPercentage =
    originalTotal && totalPrice
      ? Math.round(((originalTotal - totalPrice) / originalTotal) * 100)
      : 0

  if (paymentSuccess) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md md:max-w-lg z-[9999] ">
          <div className="flex flex-col items-center justify-center py-8 animate__animated animate__fadeIn">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4 animate__animated animate__zoomIn animate__delay-1s">
              <Check className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-semibold text-center mb-2 animate__animated animate__fadeInUp animate__delay-2s">
              Payment Successful!
            </h2>
            <p className="text-gray-500 text-center mb-6 animate__animated animate__fadeInUp animate__delay-2s">
              Your order has been processed successfully.
            </p>
            <Button
              onClick={onClose}
              className="bg-green-600 hover:bg-green-700 animate__animated animate__fadeInUp animate__delay-3s"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md md:max-w-lg max-h-[90vh] p-0 overflow-hidden z-[9999]">
        <div className="sticky top-0 z-10 bg-white pt-4 px-6">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">
              Purchase Additional Seats
            </DialogTitle>
          </DialogHeader>
        </div>

        <ScrollArea className="max-h-[calc(90vh-130px)] px-6">
          <div className="py-4 space-y-6">
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-5 rounded-lg border border-blue-100 animate__animated animate__fadeInDown">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-medium text-blue-800">{courseName}</h3>
                <div className="text-right">
                  <p className="text-sm text-gray-600">
                    Price per seat:{' '}
                    <span className="font-medium">
                      $
                      {tierInfo?.price.toFixed(2) ||
                        Number(initialPrice).toFixed(2)}
                    </span>
                    {originalTotal && discountPercentage > 0 && (
                      <span className="ml-2 line-through text-xs text-gray-400">
                        ${(originalTotal / quantity).toFixed(2)}
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-3">
                  <Label htmlFor="quantity" className="text-sm text-gray-700">
                    Quantity:
                  </Label>
                  <div className="flex items-center">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="h-8 w-8 rounded-r-none hover:text-black"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    >
                      -
                    </Button>
                    <Input
                      id="quantity"
                      type="number"
                      value={quantity}
                      onChange={handleQuantityChange}
                      min={1}
                      className="w-16 h-8 text-center rounded-none border-x-0"
                      readOnly={true}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="h-8 w-8 rounded-l-none hover:text-black"
                      onClick={() => setQuantity(quantity + 1)}
                    >
                      +
                    </Button>
                  </div>
                </div>
                <div className="text-sm text-blue-700 font-medium">
                  Total seats: {quantity}
                </div>
              </div>

              {/* Summary section */}
              <div className="mt-4 bg-white p-4 rounded-md border border-blue-100 shadow-sm">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-600">
                    Subtotal ({quantity} seats):
                  </span>
                  <div className="flex items-center">
                    <span className="font-medium">
                      ${Number(totalPrice).toFixed(2)}
                    </span>
                    {originalTotal && discountPercentage > 0 && (
                      <>
                        <span className="ml-2 line-through text-xs text-gray-400">
                          ${Number(originalTotal).toFixed(2)}
                        </span>
                        <Badge className="ml-2 bg-green-600 text-xs h-5">
                          {discountPercentage}% off
                        </Badge>
                      </>
                    )}
                  </div>
                </div>

                {couponInfo && (
                  <div className="flex justify-between items-center mb-2 text-sm">
                    <div className="flex items-center">
                      <span
                        className={
                          couponInfo.isValid ? 'text-green-600' : 'text-red-500'
                        }
                      >
                        Coupon ({couponCode}):
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-5 w-5 ml-1 text-gray-400 hover:text-red-500"
                        onClick={removeCoupon}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                    {couponInfo.isValid && (
                      <span className="text-green-600 font-medium">
                        -
                        {couponInfo.discountType === 'fixed'
                          ? '$' + couponInfo.amount.toFixed(2)
                          : couponInfo.amount + '%'}
                      </span>
                    )}
                  </div>
                )}

                <div className="border-t border-gray-100 my-2"></div>

                <div className="flex justify-between items-center text-lg font-semibold">
                  <span>Total:</span>
                  <span className="text-blue-800">
                    $
                    {finalPrice !== null
                      ? Number(finalPrice).toFixed(2)
                      : Number(totalPrice).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Tier pricing information */}
              {tierInfo?.nextTier && (
                <div className="mt-4 bg-white p-3 rounded-md border border-blue-100 shadow-sm animate__animated animate__fadeIn">
                  <div className="flex items-start gap-2">
                    <div className="bg-blue-50 p-1.5 rounded-full">
                      <Tag className="h-4 w-4 text-blue-600 flex-shrink-0" />
                    </div>
                    <div>
                      <p className="text-sm text-blue-800 font-medium">
                        Volume Discount Available
                      </p>
                      <p className="text-xs text-gray-600">
                        Purchase{' '}
                        <span className="font-medium">
                          {tierInfo.nextTier.minSeat}+ seats
                        </span>{' '}
                        to receive a{' '}
                        <span className="font-medium text-green-600">
                          {tierInfo.nextTier.discount}% discount
                        </span>
                        !
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Coupon section */}
              {tierInfo && (
                <Accordion type="single" collapsible className="mt-4">
                  <AccordionItem
                    value="coupon"
                    className="border rounded-md overflow-hidden bg-white"
                  >
                    <AccordionTrigger className="px-3 py-2 hover:no-underline">
                      <div className="flex items-center text-sm font-medium">
                        <Ticket className="h-4 w-4 mr-2 text-blue-600" />
                        {tierInfo.enableCoupon
                          ? 'Have a coupon code?'
                          : 'Coupons not available for this course'}
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-3 pb-3">
                      {tierInfo.enableCoupon ? (
                        <div className="space-y-3">
                          <div className="flex gap-2">
                            <Input
                              placeholder="Enter coupon code"
                              value={couponCode}
                              onChange={(e) => setCouponCode(e.target.value)}
                              className="flex-1"
                              disabled={applyingCoupon}
                            />
                            <Button
                              onClick={handleApplyCoupon}
                              disabled={applyingCoupon || !couponCode.trim()}
                              size="sm"
                              className=" bg-blue-600 hover:bg-blue-700 text-white transition-all duration-200 animate__animated animate__pulse animate__infinite animate__slower"
                            >
                              {applyingCoupon ? (
                                <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                              ) : null}
                              Apply
                            </Button>
                          </div>
                          {couponInfo && (
                            <div
                              className={`text-sm ${couponInfo.isValid ? 'text-green-600' : 'text-red-500'}`}
                            >
                              {couponInfo.message}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-sm text-gray-500">
                          Coupons cannot be applied to this course.
                        </div>
                      )}
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              )}
            </div>

            <div className="animate__animated animate__fadeIn animate__delay-1s">
              <h3 className="text-base font-medium mb-3">Payment Method</h3>
              <RadioGroup
                value={paymentOption}
                onValueChange={(v) =>
                  setPaymentOption(v as 'payNow' | 'payLater')
                }
                className="space-y-4"
              >
                <div className="flex items-center space-x-2 border-2 p-4 rounded-md hover:bg-gray-50 cursor-pointer transition-all duration-200 hover:border-blue-200 hover:scale-[1.01]">
                  <RadioGroupItem value="payNow" id="payNow" />
                  <Label htmlFor="payNow" className="cursor-pointer flex-1">
                    <div className="font-medium">Pay Now</div>
                    <p className="text-sm text-gray-500">
                      Pay immediately with credit card
                    </p>
                  </Label>
                  <div className="flex gap-2">
                    <CreditCard className="h-6 w-6 text-blue-600" />
                  </div>
                </div>

                <div className="flex items-center space-x-2 border-2 p-4 rounded-md hover:bg-gray-50 cursor-pointer transition-all duration-200 hover:border-blue-200 hover:scale-[1.01]">
                  <RadioGroupItem value="payLater" id="payLater" />
                  <Label htmlFor="payLater" className="cursor-pointer flex-1">
                    <div className="font-medium">Pay Later</div>
                    <p className="text-sm text-gray-500">
                      Generate invoice with PO number
                    </p>
                  </Label>
                  <div>
                    <FileText className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </RadioGroup>
            </div>

            {paymentOption === 'payLater' && (
              <div className="animate__animated animate__fadeIn">
                <div className="border p-4 rounded-md bg-gray-50">
                  <Label htmlFor="poNumber" className="block mb-2 font-medium">
                    PO Number <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="poNumber"
                    value={poNumber}
                    onChange={(e) => setPoNumber(e.target.value)}
                    placeholder="Enter your PO number"
                    className="w-full bg-white"
                  />
                </div>
              </div>
            )}
            {paymentOption === 'payNow' && (
              <div className="animate__animated animate__fadeIn">
                <div className="border p-4 rounded-md bg-gray-50">
                  <Elements
                    stripe={stripePromise}
                    options={{
                      mode: 'payment',
                      amount: Math.round(totalPrice * 100), // <--- Add this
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
                      // onClose={onClose}
                      userDetails={currentData && currentData.response}
                      courseDetails={{
                        courseId,
                        courseName,
                        initialPrice:
                          finalPrice !== null ? finalPrice : totalPrice,
                        quantity,
                        coupon_id: couponInfo?.coupon_id,
                      }}
                      onSuccess={() => {
                        setPaymentSuccess(true)
                      }}
                      refetch={refetch}
                    />
                  </Elements>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="sticky bottom-0 z-10 bg-white border-t p-4">
          <DialogFooter className="flex justify-between">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={loading}
              className="hover:text-black"
            >
              Cancel
            </Button>

            {paymentOption === 'payLater' && (
              <Button
                onClick={handlePayLater}
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : null}
                Submit Order
              </Button>
            )}
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// Checkout Form for Stripe Payment Elements
function CheckoutForm({
  // onClose,
  userDetails,
  courseDetails,
  onSuccess,
  refetch,
}: {
  // onClose: () => void
  userDetails: any
  courseDetails: {
    courseId: number
    courseName: string
    initialPrice: number
    quantity: number
    coupon_id?: number
  }
  onSuccess: () => void
  refetch: () => void
}) {
  const stripe = useStripe()
  const elements = useElements()
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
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

  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  const session_id = loginValue.session_id

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!stripe || !elements) return

    setLoading(true)
    setErrorMessage(null)

    try {
      const submitResult = await elements.submit()
      if (submitResult.error) {
        setErrorMessage(submitResult.error.message || 'Submission failed')
        setLoading(false)
        return
      }
      const data = await createOrder({
        userDetails: userDetails,
        courseDetails,
        poNumber: '',
        paymentMethod: 'stripe',
        accessToken: loginValue.access_token,
        sessionId: session_id || '',
      })

      if (data.success) {
        try {
          const { error, paymentIntent } = await stripe.confirmPayment({
            elements,
            clientSecret: data.clientSecret,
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
            setErrorMessage(error.message || 'An error occurred')
            setLoading(false)
            return
          }

          if (paymentIntent?.status === 'succeeded') {
            toast({
              title: 'Payment successful',
              description: 'Order has been placed successfully',
            })
            onSuccess()
            refetch()
            // setTimeout(() => {
            //   onClose()
            // }, 2000)
          }
        } catch (err) {
          console.error('Error handling payment:', err)
          setErrorMessage('An unexpected error occurred.')
          const orderStatus = await fetch(
            `${import.meta.env.VITE_ADD_CART_API_URL}failed_status`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${loginValue.access_token}`,
              },
              body: JSON.stringify({
                order_id: data.order_id,
                error: err,
              }),
            }
          )

          if (orderStatus) {
            console.log('Order Failed: ' + orderStatus)
          }
          setErrorMessage(
            err instanceof Error ? err.message : 'An unexpected error occurred.'
          )
          return
        }
      } else {
        toast({
          variant: 'destructive',
          title: 'Order placement failed',
          description: data.error || 'Please contact support',
        })
      }
    } catch (apiError) {
      console.error('Error sending order to API:', apiError)
      toast({
        variant: 'destructive',
        title: 'Something went wrong',
        description: 'Please contact support or try again',
      })
    } finally {
      setLoading(false)
    }

    // const { error, paymentIntent } = await stripe.confirmPayment({
    //   elements,
    //   confirmParams: {
    //     return_url: `${window.location.origin}/payment-confirmation`,
    //     payment_method_data: {
    //       billing_details: {
    //         email: userDetails.billing_email,
    //         address: {
    //           country: userDetails.billing_country,
    //           postal_code: userDetails.billing_postcode,
    //           state: userDetails.billing_state,
    //           city: userDetails.billing_city,
    //           line1: userDetails.billing_address_1,
    //           line2: userDetails.billing_address_2,
    //         },
    //       },
    //     },
    //   },
    //   redirect: 'if_required',
    // })

    // if (error) {
    //   setErrorMessage(error.message || 'An error occurred')
    //   setLoading(false)
    //   return
    // }

    // if (paymentIntent?.status === 'succeeded') {

    // }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement
        options={{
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
        <div className="text-red-500 text-sm bg-red-50 p-2 rounded-md border border-red-200 animate__animated animate__shakeX">
          {errorMessage}
        </div>
      )}

      <Button
        type="submit"
        disabled={!stripe || loading || !isFormComplete}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white transition-all duration-200 animate__animated animate__pulse animate__infinite animate__slower"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
        ) : (
          <CreditCard className="h-4 w-4 mr-2" />
        )}
        Pay ${Number(courseDetails.initialPrice).toFixed(2)}
      </Button>
    </form>
  )
}
