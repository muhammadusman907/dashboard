import { useEffect } from 'react'
// import { useSelector } from "react-redux";
import { displayDateNew } from '../../utils/helper'
import { useParams } from 'react-router-dom'
import { useOrderViewQuery } from '../../../app/services/orders'
// let orderId: string | null = null;

export default function OrderInvoice() {
  // TOAST
  // const [orderId, setOrderId] = useState<string | null>(null);

  // upload NFT API
  // const location = useLocation();
  const { id } = useParams()
  // const [searchParams] = useSearchParams();
  // const { value: loginValue } = useSelector((state: RootState) => state.login);
  // const [data, setData] = useState<any>(null);

  // const { isLoading: loadingQuery, currentData }: any = useOrderViewQuery(
  const { isLoading: currentData }: any = useOrderViewQuery(`${id}`, {
    refetchOnMountOrArgChange: true,
  })
  console.log({ currentData })
  useEffect(() => {
    if (currentData) {
      const printContents = document?.getElementById('divToPrint')
        ?.innerHTML as string
      const originalContents = document.body.innerHTML
      document.body.innerHTML = printContents

      // print close action
      const handleAfterPrint = () => {
        localStorage.removeItem('order_id')
        window.close()
      }

      window.addEventListener('afterprint', handleAfterPrint)
      window.print()
      document.body.innerHTML = originalContents
    }
  }, [currentData])
  console.log({ currentData }, 'orderData')
  return (
    <>
      {currentData && (
        <div className="relative   flex min-h-screen max-w-4xl mx-auto bg-white items-center  justify-center ">
          <div
            className="mx-auto h-full w-full  rounded-lg bg-white px-2 py-4 "
            id="divToPrint"
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center"></div>
              <div className="text-gray-700">
                <div className="mb-2 text-xl font-bold">INVOICE</div>
                <div className="text-sm">
                  Date:{' '}
                  {currentData?.orders[0]?.payment_date
                    ? displayDateNew(currentData?.orders[0]?.payment_date)
                    : ''}
                </div>
                {/* <div className="text-sm uppercase">
                  Invoice #: INV
                  {customInvoiceNumberHandler(orderData?.data?.id, 4)}
                </div> */}
                <div className="text-sm">
                  Payment Type: {currentData?.orders[0]?.payment_method}
                </div>
              </div>
            </div>
            <div className="mb-8 border-b-2 border-gray-300 pb-4 text-sm">
              <h2 className="mb-2 text-2xl font-bold">Bill To:</h2>
              {/* <div className="mb-1 capitalize text-gray-700">
                {orderData?.data?.store_customers?.full_name}
              </div> */}
              {/* {orderData?.data?.is_card ? ( */}
              <>
                <div className="mb-1 line-clamp-2 text-gray-700">
                  {currentData?.orders[0]?.billing_address_1}
                </div>
                {/* <div className="mb-1 text-gray-700">Anytown, USA 12345</div> */}
              </>
              {/* ) : (
                ""
              )} */}

              <div className="text-gray-700">
                {currentData?.orders[0]?.email_address}
              </div>
            </div>
            <table className="mb-8 w-full text-left">
              <thead>
                <tr>
                  <th className="py-2 font-bold uppercase text-gray-700">
                    Description
                  </th>
                  <th className="py-2 font-bold uppercase text-gray-700">
                    Cost
                  </th>
                  <th className="py-2 font-bold uppercase text-gray-700">
                    Qty.
                  </th>
                  <th className="py-2 text-end font-bold uppercase text-gray-700">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {currentData?.orders?.map((o: any, key: number) => {
                  return (
                    <tr key={key}>
                      <td>{o.course_name}</td>
                      <td className="text-right">${o.unit_price}</td>
                      <td className="text-right">x{o.seats_bought}</td>
                      <td className="text-right">
                        ${o.unit_price * o.seats_bought}
                      </td>
                    </tr>
                  )
                })}

                <tr>
                  <td />
                  <td />
                  <td className="font-bold text-right">Subtotal</td>
                  <td className="text-right">
                    ${currentData?.orders[0]?.total_price}
                  </td>
                </tr>
                <tr>
                  <td />
                  <td />
                  <td className="font-bold text-right">Order Total</td>
                  <td className="text-right">
                    ${currentData?.orders[0]?.total_price}
                  </td>
                </tr>
              </tbody>
            </table>

            {/* <div className="mb-8 border-t-2 border-gray-300 pt-8">
                <div className="mb-2 text-gray-700">
                  Please make checks payable to Your Company Name and mail to:
                </div>
                <div className="text-gray-700">
                  123 Main St., Anytown, USA 12345
                </div>
              </div> */}
          </div>
        </div>
      )}
    </>
  )
}
