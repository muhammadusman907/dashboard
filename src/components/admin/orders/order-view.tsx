import {
  // useLocation,
  useParams,
  // useSearchParams
} from 'react-router-dom'
import { useOrderViewQuery } from '../../../app/services/orders'
import { displayDateNew } from '../../utils/helper'
import { OrderPaymentHandler } from './components/orderPaymentHandler'
interface LineItem {
  title: string
  price: number
  seats_bought: number
}
interface OrderCourse {
  course_name?: string
  product_name?: string
  unit_price?: number
  product_price?: number
  seats_bought: number
  oc_sub_total?: number
}

function OrderView() {
  // const location = useLocation();
  const { id } = useParams()
  // const [data, setData] = useState<any>(null);
  const {
    isLoading: loadingQuery,
    currentData,
    refetch,
    isError, // Add isError to check for errors
    error, // Add error object to access error details
  }: any = useOrderViewQuery(`${id}`, {
    refetchOnMountOrArgChange: true,
  })

  // Default values for demo
  const defaultOrderData = {
    order_id: 'ORD-12345',
    created_on: new Date().toISOString(),
    order_status: 'completed',
    amount_paid: 299.99,
    payment_date: new Date().toISOString(),
    billing_company: 'ABC Company',
    billing_name: 'John Doe',
    billing_address_1: '123 Main St',
    billing_address_2: 'Suite 100',
    billing_city: 'Anytown',
    billing_state: 'CA',
    billing_postcode: '12345',
    billing_country: 'USA',
    billing_phone: '(555) 123-4567',
    billing_email: 'john.doe@example.com',
    shipping_address_1: '456 Oak Ave',
    shipping_city: 'Another City',
    shipping_state: 'NY',
    shipping_postcode: '67890',
    shipping_country: 'USA',
    courses: [
      {
        course_name: 'HAZWOPER 40-Hour Training',
        unit_price: 149.99,
        quantity: 2,
        sub_total: 299.98,
      },
    ],
    products: [],
    line_item: [],
    sub_total: 299.98,
    referral_discount_amt: 0,
    discount_amount: 0,
    order_tax: 24.0,
    total_price: 323.98,
    amount_refunded: 0,
  }
  const order = currentData?.response?.orders[0] || defaultOrderData
  // const handlePrintInvoice = async () => {
  //   if (currentData) {
  //     // Assuming currentData.response.orders[0] has all the necessary data
  //     const invoiceData = currentData.response.orders
  //     const htmlContent = await getHtmlContent(invoiceData) // Get the HTML content

  //     // Create an invisible iframe
  //     const iframe = document.createElement('iframe')
  //     iframe.style.position = 'absolute'
  //     iframe.style.width = '0px'
  //     iframe.style.height = '0px'
  //     iframe.style.border = 'none'

  //     // Append the iframe to the body
  //     document.body.appendChild(iframe)

  //     // Write the HTML content to the iframe's document
  //     const iframeDoc = iframe.contentWindow?.document || iframe.contentDocument
  //     if (iframeDoc) {
  //       iframeDoc.open()
  //       iframeDoc.write(htmlContent)
  //       iframeDoc.close()

  //       // Wait until the iframe content is fully loaded
  //       iframe.onload = () => {
  //         // Trigger print
  //         iframe.contentWindow?.focus()
  //         iframe.contentWindow?.print()

  //         // Remove the iframe after printing
  //         setTimeout(() => {
  //           document.body.removeChild(iframe)
  //         }, 1000)
  //       }
  //     }
  //   }
  // }
  // Helper function to format currency
  const formatCurrency = (
    amount: number | string | undefined | null
  ): string => {
    // Convert undefined/null to 0 before parsing
    const numericAmount = parseFloat((amount ?? 0) as any)
    return numericAmount.toFixed(2)
  }

  // Helper function to format date
  const formatDate = (dateString: string) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  // Print handler
  const handlePrintInvoice = () => {
    const printContent = document.getElementById('invoice-content')
    const printWindow = window.open('', '_blank')
    if (!printWindow || !printContent) {
      console.error('Failed to open print window')
      return
    }
    printWindow.document.write(`
      <html>
        <head>
          <title>Invoice${order.order_id}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .no-print { display: none !important; }
            .parentDiv { border: 0px !important; }
            .p-footer { position: absolute; bottom: 0; }
            table { width: 100%; border-collapse: collapse; }
            th, td { padding: 8px; border-top: 1px solid #ddd; border-bottom: 1px solid #ddd; }
            th { border-bottom: 2px solid #ddd; font-weight: bold; }
            .table-light { background-color: #f8f9fa; }
            .text-right { text-align: right; }
            .text-center { text-align: center; }
            .text-danger { color: #dc3545; }
            h2 { font-size: 2rem; margin: 10px 0; }
            h4 { margin: 10px 0; }
            .w-50 { width: 50%; display: inline-block; }
            hr { border: 0; border-top: 1px solid #ddd; margin: 20px 0; }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `)

    printWindow.document.close()
    printWindow.print()
    printWindow.close()
  }

  const defaultTransactionData = {
    network: 'Visa',
    last4: '1234',
  }

  // Use provided data or defaults

  const transaction = defaultTransactionData
  const address = currentData?.response?.orders[0]?.office_address
  const phone = currentData?.response?.orders[0]?.contact_number
  const email = currentData?.response?.orders[0]?.email_address

  return loadingQuery ? (
    <div className="h-[90vh] flex items-center justify-center bg-white font-sans">
      <div className="text-center">
        <div className="w-16 h-16 border-8 border-gray-300 border-t-blue-500 rounded-full animate-spin mx-auto"></div>
        <div className="mt-5 text-gray-600 text-base">Loading...</div>
      </div>
    </div>
  ) : isError ? ( // Check if there's an error
    <div className="h-[90vh] flex items-center justify-center bg-white font-sans">
      <div className="text-center">
        <div className="text-red-600 text-lg font-bold">
          Error:{' '}
          {error?.data?.response?.message || 'An unexpected error occurred'}
        </div>

        <div className="mt-5 text-gray-600 text-base">
          Please try again later or contact support.
        </div>
      </div>
    </div>
  ) : (
    <div
      className="mx-auto p-4 bg-white"
      style={{ fontFamily: 'Arial, sans-serif' }}
    >
      <style>{`
        @media print {
          .parentDiv {
            border: 0px !important;
            padding: 10px !important;
          }
          .p-footer {
            position: absolute;
            bottom: 0;
          }
          .no-print {
            display: none !important;
          }
        }
        
        .parentDiv {
          border: 1px solid gray;
          padding: 10px;
        }
        
        .row1 {
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        
        .invoice {
          border: 1px solid #bcbcbc;
          border-radius: 20px;
          background: #79b600;
          padding: 14px 0px;
          text-align: center;
          color: white;
          font-size: 16px;
          line-height: normal;
          width: 135px;
          margin-left: 5px;
          box-shadow: 3px 3px 0px -1px #d6d6d6;
          cursor: pointer;
        }
        
        .invoice:hover {
          opacity: 0.8;
        }
        
        .invoice i {
          color: #3b3b3b;
          margin-right: 5px;
        }
        
        .mainDiv {
          line-height: 24px;
        }
        
        .tableDiv {
          margin-top: 2rem;
          font-size: 14px;
        }
        
        .p-footer {
          margin-top: 20px;
          padding: 15px 0px;
          font-size: 14px;
        }
        
        .divFooter {
          margin-top: 10px;
          font-size: 12px;
        }
        
        .table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
          color: #333;
          margin: 10px 0px;
        }
        
        .table th {
          border-bottom: 2px solid #ddd;
          font-weight: bold;
          padding: 8px;
        }
        
        .table td {
          padding: 8px;
          border-top: 1px solid #ddd;
          border-bottom: 1px solid #ddd;
        }
        
        .table-light {
          background-color: #f8f9fa;
        }
        
        .text-right {
          text-align: right;
        }
        
        .text-center {
          text-align: center;
        }
        
        .text-danger {
          color: #dc3545;
        }
        
        .w-50 {
          width: 50%;
          display: inline-block;
        }
        
        .rectext {
          float: right;
          padding-right: 3rem;
        }
        
        h2 {
          font-size: 2.0rem;
          margin: 10px 0;
        }
        
        h4 {
          margin: 10px 0;
        }
        
        hr {
          border: 0;
          border-top: 1px solid #ddd;
          margin: 20px 0;
        }
      `}</style>
      <div className="card h-full w-full  flex justify-between bg-white py-4 px-8">
        <p>{`Order# ${id} was placed on ${displayDateNew(currentData?.response?.orders[0]?.created_on)} and is currently ${currentData?.response?.orders[0]?.order_status}.`}</p>
        {(currentData?.response?.orders[0]?.order_status === 'pending' ||
          currentData?.response?.orders[0]?.order_status === 'failed') && (
          <OrderPaymentHandler
            orderId={id || ''}
            orderAmount={
              +currentData?.response?.orders[0]?.total_price.toFixed(2)
            }
            onPaymentSuccess={refetch}
            userDetails={currentData?.response?.orders[0]}
          />
        )}
      </div>
      <div className="parentDiv" id="invoice-content">
        <div className="row1 pt-2">
          <div>
            <img
              src="https://media.hazwoper-osha.com/wp-content/uploads/2023/02/1676446749/logo-final.webp"
              title="HAZWOPER-OSHA LOGO"
              alt="HAZWOPER-OSHA LOGO"
              style={{ height: '51px', width: 'auto' }}
            />
          </div>
          <div className="no-print">
            <div className="invoice" onClick={handlePrintInvoice}>
              <i className="fa fa-print" aria-hidden="true"></i> Print Invoice
            </div>
          </div>
        </div>

        <div className="mainDiv mt-4">
          <div className="row">
            <div className="col-xs-12">
              <h2>HAZWOPER OSHA TRAINING LLC</h2>
            </div>
            <div className="col-xs-12">
              <table style={{ width: '100%', lineHeight: '1.2' }}>
                <tbody>
                  <tr>
                    <td style={{ width: '50%' }}>
                      <div dangerouslySetInnerHTML={{ __html: address }} />
                      <br />
                      {phone}
                      <br />
                      {email}
                    </td>
                    <td style={{ width: '50%', verticalAlign: 'top' }}>
                      <span style={{ paddingRight: '20px' }}>
                        <b>Order #</b>
                      </span>
                      <span className="rectext">{order.order_id}</span>
                      <br />
                      <span style={{ paddingRight: '20px' }}>
                        <b>Date:</b>
                      </span>
                      <span className="rectext">
                        {formatDate(order.created_on)}
                      </span>
                      <br />
                      {(order.order_status === 'completed' ||
                        order.order_status === 'refunded') &&
                        order.amount_paid > 0 && (
                          <>
                            <span style={{ paddingRight: '20px' }}>
                              <b>Payment Method:</b>
                            </span>
                            <span className="rectext">
                              {transaction.last4
                                ? `${transaction.network} ****${transaction.last4}`
                                : 'Credit or Debit Card'}
                            </span>
                          </>
                        )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-xs-12">
            <table
              style={{ width: '100%', lineHeight: '1.5', marginTop: '15px' }}
            >
              <tbody>
                <tr>
                  <td style={{ width: '50%', verticalAlign: 'top' }}>
                    <b>Bill to</b>
                    {order.billing_company && (
                      <div>{order.billing_company}</div>
                    )}
                    <div>{order.billing_name}</div>
                    <div>{order.billing_address_1}</div>
                    {order.billing_address_2 && (
                      <div>{order.billing_address_2}</div>
                    )}
                    <div>
                      {order.billing_city}, {order.billing_state}{' '}
                      {order.billing_postcode}
                    </div>
                    <div>{order.billing_country}</div>
                    <div>{order.billing_phone}</div>
                    <div>{order.billing_email}</div>
                  </td>
                  <td style={{ width: '50%', verticalAlign: 'top' }}>
                    {currentData?.response?.orders?.some(
                      (p: any) => p.product_id
                    ) > 0 && (
                      <>
                        <b>Ship to</b>
                        {order.billing_company && (
                          <div>{order.billing_company}</div>
                        )}
                        <div>{order.billing_name}</div>
                        <div>
                          {order.shipping_address_1 || order.billing_address_1}
                        </div>
                        {(order.shipping_address_2 ||
                          order.billing_address_2) && (
                          <div>
                            {order.shipping_address_2 ||
                              order.billing_address_2}
                          </div>
                        )}
                        <div>
                          {order.shipping_city || order.billing_city},{' '}
                          {order.shipping_state || order.billing_state}{' '}
                          {order.shipping_postcode || order.billing_postcode}
                        </div>
                        <div>
                          {order.shipping_country || order.billing_country}
                        </div>
                      </>
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {(order.order_status === 'completed' ||
          order.order_status === 'refunded') &&
          order.amount_paid > 0 && (
            <div className="row mt-5 mb-3">
              <h4>
                ${formatCurrency(order.amount_paid)} paid on{' '}
                {formatDate(order.payment_date)}
              </h4>
            </div>
          )}

        <div className="tableDiv">
          <h4>Order Details</h4>
          <div className="table-responsive-sm">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col" className="text-left">
                    Description
                  </th>
                  <th scope="col">
                    <div className="text-center w-50">Cost</div>
                  </th>
                  <th scope="col">Qty</th>
                  <th scope="col" className="text-right">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {currentData?.response?.orders &&
                  currentData?.response?.orders?.map(
                    (course: OrderCourse, index: number) => (
                      <tr key={`course-${index}`}>
                        <td>{course?.course_name ?? course.product_name}</td>
                        <td>
                          <div className="w-50 text-right">
                            $
                            {formatCurrency(
                              course?.unit_price ?? course.product_price
                            )}
                          </div>
                        </td>
                        <td className="text-center">x{course.seats_bought}</td>
                        <td className="text-right">
                          ${formatCurrency(course.oc_sub_total)}
                        </td>
                      </tr>
                    )
                  )}

                {order.line_item &&
                  order.line_item.map((item: LineItem, index: number) => (
                    <tr key={`line-${index}`}>
                      <td>{item.title}</td>
                      <td>
                        <div className="w-50 text-right">
                          ${formatCurrency(item.price)}
                        </div>
                      </td>
                      <td>x{item.seats_bought}</td>
                      <td className="text-right">
                        ${formatCurrency(item.price * item.seats_bought)}
                      </td>
                    </tr>
                  ))}

                <tr className="table-light">
                  <td></td>
                  <td></td>
                  <th scope="row">Subtotal:</th>
                  <td className="text-right">
                    ${formatCurrency(order.sub_total)}
                  </td>
                </tr>

                {order.referral_discount_amt > 0 && (
                  <tr className="table-light">
                    <td></td>
                    <td></td>
                    <th scope="row">Referral Discount:</th>
                    <td className="text-right">
                      -${formatCurrency(order.referral_discount_amt)}
                    </td>
                  </tr>
                )}

                {order.discount_amount > 0 && (
                  <tr className="table-light">
                    <td></td>
                    <td></td>
                    <th scope="row">Discount:</th>
                    <td className="text-right">
                      -${formatCurrency(order.discount_amount)}
                    </td>
                  </tr>
                )}

                {order.order_tax > 0 && (
                  <tr className="table-light">
                    <td></td>
                    <td></td>
                    <th scope="row">Tax:</th>
                    <td className="text-right">
                      ${formatCurrency(order.order_tax)}
                    </td>
                  </tr>
                )}

                <tr className="table-light">
                  <td></td>
                  <td></td>
                  <th scope="row">Order Total:</th>
                  <td className="text-right">
                    ${formatCurrency(order.total_price)}
                  </td>
                </tr>

                {order.amount_refunded > 0 && (
                  <tr className="table-light">
                    <td></td>
                    <td></td>
                    <th scope="row" className="text-danger">
                      Refunded:
                    </th>
                    <td className="text-right text-danger">
                      -${formatCurrency(order.amount_refunded)}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="p-footer">
            <div className="mt-5">
              <span>Thank you for your business!</span>
            </div>
            <hr className="mt-3" />
            <div className="divFooter">
              <b>Questions?</b> Contact HAZWOPER OSHA TRAINING, LLC at{' '}
              <a href={`mailto:${email}`} rel="nofollow">
                {email}
              </a>{' '}
              or call at{' '}
              <a href={`tel:${phone}`} rel="nofollow">
                {phone}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
  // return (

  // <div className="w-full space-y-2  rounded-md ">
  //   {loadingQuery ? (
  //     <>
  //       <div className="relative bg-white rounded-md text-text w-full  px-2 py-4">
  //         <div className="text-2xl text-center flex flex-col gap-2">
  //           <i className="fa-solid fa-circle-notch fa-spin text-2xl"></i>
  //           Loading...
  //         </div>
  //       </div>
  //     </>
  //   ) : (
  //     <>
  //       <div className="card h-full w-full  flex justify-between bg-white py-4 px-8">
  //         <p>{`Order# ${id} was placed on ${displayDateNew(currentData?.response?.orders[0]?.order_date)} and is currently ${currentData?.response?.orders[0]?.order_status}.`}</p>

  //         {currentData?.response?.orders[0]?.order_status === 'pending' && (
  //           <OrderPaymentHandler
  //             orderId={id || ''}
  //             orderAmount={
  //               +currentData?.response?.orders[0]?.total_price.toFixed(2)
  //             }
  //             onPaymentSuccess={refetch}
  //             userDetails={currentData?.response?.orders[0]}
  //           />
  //         )}
  //       </div>
  //       <div className="bg-white p-8">
  //         <div className="flex flex-row justify-between">
  //           <div className="flex flex-row justify-start">
  //             <img src="/logo.svg" alt="EHS Logo" className="h-12" />
  //             <h1 className=" lg:text-3xl font-bold lg:mt-2 ml-1">
  //               HAZWOPER OSHA TRAINING LLC
  //             </h1>
  //           </div>

  //           <div className="mb-2">
  //             <Button
  //               variant="secondary"
  //               className="bg-yellow-400 text-black text-nowrap hover:bg-yellow-400 hover:opacity-90"
  //               onClick={handlePrintInvoice}
  //             >
  //               Print Invoice
  //             </Button>
  //           </div>
  //         </div>

  //         <div className="flex justify-between mt-4  flex-wrap lg:flex-nowrap">
  //           <div>
  //             <div
  //               className="mt-4"
  //               dangerouslySetInnerHTML={{
  //                 __html: ` <p className="mt-4">
  //        ${currentData?.response?.orders[0]?.office_address}
  //         </p>`,
  //               }}
  //             ></div>
  //             <p>{currentData?.response?.orders[0]?.contact_number}</p>
  //             <p>{currentData?.response?.orders[0]?.email_address}</p>
  //           </div>

  //           <div className="mt-4">
  //             <h2 className="font-bold">Bill to</h2>
  //             <p className="">
  //               {currentData?.response?.orders[0]?.billing_company}
  //               <br />
  //               {' ' + currentData?.response?.orders[0]?.billing_name}
  //               <br />
  //               {currentData?.response?.orders[0]?.billing_address_1}
  //               <br />
  //               {currentData?.response?.orders[0]?.billing_address_2 && (
  //                 <>
  //                   {currentData?.response?.orders[0]?.billing_address_2}
  //                   <br />
  //                 </>
  //               )}
  //               {currentData?.response?.orders[0]?.billing_city},{' '}
  //               {currentData?.response?.orders[0]?.billing_state}
  //               <br />
  //               {currentData?.response?.orders[0]?.billing_country}
  //               <br />
  //               {currentData?.response?.orders[0]?.billing_phone}
  //               <br />
  //               <a href="#" className="text-blue-600">
  //                 {currentData?.response?.orders[0]?.billing_email}
  //               </a>
  //             </p>
  //           </div>

  //           <div className="mt-4">
  //             <div className="text-right">
  //               <div className="flex flex-row justify-between w-full">
  //                 <p className="font-bold">Order Id</p>
  //                 <p>#{id}</p>
  //               </div>
  //               <div className="flex flex-row justify-between w-full">
  //                 <p className="font-bold">Date</p>
  //                 <p>
  //                   {displayDateNew(
  //                     currentData?.response?.orders[0]?.order_date
  //                   )}
  //                 </p>
  //               </div>
  //               <div className="flex flex-row justify-between w-full">
  //                 <p className="font-bold mr-1">Payment Method </p>
  //                 <p className="capitalize">
  //                   {' '}
  //                   {currentData?.response?.orders[0]?.payment_method ===
  //                   'cod'
  //                     ? 'PO'
  //                     : currentData?.response?.orders[0]?.payment_method}
  //                 </p>
  //               </div>
  //             </div>
  //           </div>
  //         </div>
  //         <div className="mt-8">
  //           <Table>
  //             <TableHeader>
  //               <TableRow>
  //                 <TableHead className="font-bold">Description</TableHead>
  //                 <TableHead className="font-bold text-right">Cost</TableHead>
  //                 <TableHead className="font-bold text-right">Qty</TableHead>
  //                 <TableHead className="font-bold text-right">
  //                   Amount
  //                 </TableHead>
  //               </TableRow>
  //             </TableHeader>
  //             <TableBody>
  //               {currentData?.response?.orders?.map((o: any, key: number) => {
  //                 return (
  //                   <TableRow key={key}>
  //                     <TableCell>{o.course_name}</TableCell>
  //                     <TableCell className="text-right">
  //                       ${o.unit_price}
  //                     </TableCell>
  //                     <TableCell className="text-right">
  //                       x{o.seats_bought}
  //                     </TableCell>
  //                     <TableCell className="text-right">
  //                       ${+(o.unit_price * o.seats_bought).toFixed(2)}
  //                     </TableCell>
  //                   </TableRow>
  //                 )
  //               })}
  //               <TableRow>
  //                 <TableCell />
  //                 <TableCell />
  //                 <TableCell className="font-bold text-right">
  //                   Subtotal
  //                 </TableCell>
  //                 <TableCell className="text-right">
  //                   ${+currentData?.response?.orders[0]?.sub_total.toFixed(2)}
  //                 </TableCell>
  //               </TableRow>
  //               <TableRow>
  //                 <TableCell />
  //                 <TableCell />
  //                 <TableCell className="font-bold text-right">
  //                   Order Tax
  //                 </TableCell>
  //                 <TableCell className="text-right">
  //                   $
  //                   {/* {currentData?.response?.orders[0]?.unit_price *
  //                     currentData?.response?.orders[0]?.seats_bought} */}
  //                   {currentData?.response?.orders[0]?.order_tax}
  //                 </TableCell>
  //               </TableRow>
  //               <TableRow>
  //                 <TableCell />
  //                 <TableCell />
  //                 <TableCell className="font-bold text-right">
  //                   Order Total
  //                 </TableCell>
  //                 <TableCell className="text-right">
  //                   $
  //                   {/* {currentData?.response?.orders[0]?.unit_price *
  //                     currentData?.response?.orders[0]?.seats_bought} */}
  //                   {
  //                     +currentData?.response?.orders[0]?.total_price.toFixed(
  //                       2
  //                     )
  //                   }
  //                 </TableCell>
  //               </TableRow>
  //             </TableBody>
  //           </Table>
  //         </div>
  //         <p className="mt-8 font-bold">Thank you for your business!</p>
  //         <p className="mt-4 text-sm">
  //           Questions? Contact HAZWOPER OSHA TRAINING, LLC at{' '}
  //           <a href="#" className="text-blue-600">
  //             {currentData?.response?.orders[0]?.email_address}
  //           </a>{' '}
  //           or call at {currentData?.response?.orders[0]?.contact_number}
  //         </p>
  //       </div>
  //     </>
  //   )}
  // </div>
  // )
}

export default OrderView
