import { useSelector } from 'react-redux'
import { RootState } from '../../app/store'
import '../login/login.css'

const Loader = ({ loader }: { loader: boolean }) => {
  const isLoading = useSelector((state: RootState) => state.loader.isLoading)
  console.log(isLoading, 'isLoading')
  // const image =
  //   'https://media.hazwoper-osha.com/wp-content/uploads/2023/02/1676543232/loader-icon.webp'

  return (
    loader && (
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
    )
  )
}

export default Loader
