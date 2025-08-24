import CourseDataListing from '../../../admin/online-training/components/course-list'
import WelcomeScreen from '../../../admin/dashboard/components/welcome'

function Onboarding() {
  return (
    <div className="rounded-lg text-text ">
      <WelcomeScreen />
      <CourseDataListing />
    </div>
  )
}

export default Onboarding
