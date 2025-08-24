// import { FC } from 'react'
import { useForm } from 'react-hook-form'
import { login } from './login-slice'
import { useNavigate } from 'react-router-dom'
import { useSetLoginMutation } from '../../app/services/api'
import { useDispatch } from 'react-redux'
import Logo from '../../assets/logo.svg'
import './login.css'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Form, FormControl, FormField, FormItem, FormMessage } from '../ui/form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { loginFormSchema } from './login-schema'
import { toast } from '../ui/use-toast'
import { useAppSelector } from '../../app/hooks'
import { RootState } from '../../app/store'
import { useEffect } from 'react'
// interface LoginProps {}

const Login = () => {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )

  const [setLogin, { isLoading }] = useSetLoginMutation()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  // const { sendpoints } = apiSlice

  useEffect(() => {
    if (loginValue?.access_token) {
      console.log('HazLogin :::::::: ', loginValue)
      loginValue.role == 'Customer' ? navigate('/admin') : navigate('/')
    }
  }, [loginValue, navigate])

  const form = useForm<z.infer<typeof loginFormSchema>>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      user_name: '',
      password: '',
    },
  })

  const onSubmit = async (values: z.infer<typeof loginFormSchema>) => {
    try {
      const resp = await setLogin(values).unwrap()
      if (resp?.statusCode === 200) {
        if (resp?.response?.access_token !== undefined) {
          console.log('resp.response ::::: ', resp.response)
          dispatch(login(resp.response))
          const role = resp?.response?.role?.trim().toLowerCase()
          console.log({ role }, role == 'super admin')
          setTimeout(() => {
            role == 'customer' ||
            role == 'admin' ||
            role == 'admin-basic' ||
            role == 'super admin'
              ? navigate('/admin')
              : navigate('/')
          }, 500)
        } else
          toast({
            variant: 'destructive',
            title: 'Unable to find Access Token',
          })
      } else
        toast({
          variant: 'destructive',
          title: 'Something went wrong',
        })
    } catch (ex) {
      toast({
        variant: 'destructive',
        title: 'Something went wrong',
      })
    }
    //endpoints.fetchLogin();
  }

  return (
    <div className="login-screen relative">
      <section className=" relative m-auto  h-full w-full  flex flex-col   justify-center space-y-10 md:space-y-0 md:space-x-16 items-center my-2 mx-5 md:mx-0 md:my-0">
        <div className="md:w-1/2 max-w-xl relative space-y-12">
          <div className="w-full   flex items-center justify-center ">
            <img src={Logo} alt="Sample image" />
          </div>
          <div className="h-full w-full bg-gray-500  bg-clip-padding backdrop-filter backdrop-blur-lg bg-opacity-30  relative rounded-2xl">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className=" m-auto p-4 px-16 flex flex-col justify-center items-center h-full"
              >
                <div className=" w-full">
                  <FormField
                    control={form.control}
                    name="user_name"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input
                            type="text"
                            className="text-sm w-full px-4 py-2 border border-solid border-black !text-black rounded-xl  bg-transparent"
                            placeholder="Enter Username"
                            {...field}
                          />
                        </FormControl>

                        <div className="relative pb-4">
                          <FormMessage />
                        </div>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem className="w-full">
                        <FormControl className="w-full">
                          <Input
                            className="text-sm w-full px-4 py-2 border border-solid border-black !text-black rounded-xl  bg-transparent"
                            type="password"
                            placeholder="Enter password"
                            {...field}
                          />
                        </FormControl>

                        <div className="relative pb-4">
                          <FormMessage />
                        </div>
                      </FormItem>
                    )}
                  />
                </div>

                <div className="text-center md:text-left w-full">
                  <Button
                    className="mt-4 bg-primary  w-full px-4 py-2 text-black uppercase rounded-xl text-xs tracking-wider font-semibold"
                    disabled={isLoading}
                    loading={isLoading ?? false}
                    type="submit"
                  >
                    - Login -
                  </Button>
                </div>
              </form>
            </Form>
            {/* <form
              onSubmit={handleSubmit(onSubmit)}
              className=" m-auto p-4 px-16 flex flex-col justify-center items-center h-full"
            >
              <Input
                className="text-sm w-full px-4 py-2 border border-solid border-black !text-black rounded-xl  bg-transparent"
                type="text"
                placeholder="Email Address"
                {...register("user_name")}
              />
              <Input
                className="text-sm w-full px-4 py-2 border border-solid border-black !text-black rounded-xl  mt-4 bg-transparent"
                type="password"
                placeholder="Password"
                {...register("password")}
              />

              <div className="text-center md:text-left w-full">
                <Button
                  className="mt-4 bg-primary  w-full px-4 py-2 text-black uppercase rounded-xl text-xs tracking-wider font-semibold"
                  disabled={isLoading}
                  loading={isLoading ?? false}
                  type="submit"
                >
                  Login
                </Button>
              </div>
            </form> */}
          </div>
        </div>
      </section>
    </div>
  )
}

export default Login
