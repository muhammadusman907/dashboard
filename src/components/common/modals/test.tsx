import { useEffect, useRef } from 'react'
import pipwerks from 'pipwerks-scorm-api-wrapper'

// interface ScormContentProps {
//   scormUrl: string
// }
// : React.FC<ScormContentProps>
const ScormContent = () => {
  const scormUrl = `${import.meta.env.VITE_CLOUD_FRONT_URL}/wp-content/ehs-scorm/ff55e104-ebb7-411b-8f61-c9973348738a/rxd/indexAPI.html`
  const iframeRef = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    // Initialize SCORM API
    pipwerks.SCORM.init()

    // Set up unload event to properly terminate SCORM session
    const handleUnload = () => {
      pipwerks.SCORM.save()
      pipwerks.SCORM.quit()
    }
    window.addEventListener('beforeunload', handleUnload)

    return () => {
      handleUnload()
      window.removeEventListener('beforeunload', handleUnload)
    }
  }, [])

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <iframe
        ref={iframeRef}
        src={scormUrl}
        width="100%"
        height="100%"
        title="SCORM Content"
      />
    </div>
  )
}

export default ScormContent
