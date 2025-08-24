import { FC } from 'react'

import Onboarding from './components/onboarding'
import Header from '../../ui/sidebar/header'

interface HomeProps {}

const Home: FC<HomeProps> = () => {
  return (
    <div className="">
      <Header />
      <Onboarding />
      {/* <Onboarding title="FORM TOOLS & ONGOING TASKS" status={false} /> */}
    </div>
  )
}

export default Home
