import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { login } from './login-slice'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useHazLoginMutation } from '../../app/services/api'
import './login.css'

const HazLogin = () => {
  const { token, session_id } = useParams<{
    token: string
    session_id?: string
    redirect_from?: string
  }>()
  const [searchParams] = useSearchParams()
  const redirect_from = searchParams.get('redirect_from')
  const order_id = searchParams.get('order_id')
  const dispatch = useDispatch()
  const navigator = useNavigate()

  const [hazLoginMutation, { isLoading, isError, isSuccess }] =
    useHazLoginMutation()

  useEffect(() => {
    if (token) {
      hazLoginMutation({
        token,
        session_id: session_id,
      })
        .unwrap()
        .then((_) => {
          if (_?.response?.access_token) {
            console.log('HazLogin :::::::: ', _?.response)
            dispatch(login(_?.response))
            const role = _.response.role?.trim().toLowerCase()
            setTimeout(() => {
              role == 'customer' ||
              role == 'admin' ||
              role == 'admin-basic' ||
              role == 'super admin'
                ? redirect_from === 'thankyou'
                  ? navigator(`/admin/my-training?order_id=${order_id}`)
                  : navigator('/admin')
                : navigator('/')
            }, 500)
          }
        })
    }
  }, [])
  if (isLoading)
    return (
      <div className="flex flex-col items-center justify-center h-screen text-4xl font-bold text-blue-500">
        <div className="app-loader loaderMain">
          <div className="loaderInner">
            <div className="outerLoader"></div>
            <div className="innerLoader"></div>
            <img
              src="https://media.hazwoper-osha.com/wp-content/uploads/2023/02/1676543232/loader-icon.webp"
              title="loader-icon"
              alt="loader-icon"
              width="100%"
            />
          </div>
        </div>
      </div>
    )
  if (isError)
    return (
      <div className="flex flex-col items-center justify-center h-screen text-4xl font-bold text-red-500">
        <i className="fas fa-times-circle mb-4"></i>
        Invalid Token
      </div>
    )
  if (isSuccess)
    return (
      <div className="flex flex-col items-center justify-center h-screen text-4xl font-bold text-green-500">
        {/* <i className="fas fa-check-circle mb-4"></i>
        Signing in... */}

        <div className="app-loader loaderMain">
          <div className="loaderInner">
            <div className="outerLoader"></div>
            <div className="innerLoader"></div>
            <img
              src="https://media.hazwoper-osha.com/wp-content/uploads/2023/02/1676543232/loader-icon.webp"
              title="loader-icon"
              alt="loader-icon"
              width="100%"
            />
          </div>
        </div>
      </div>
    )
}

export default HazLogin
