// import { SCORM } from "pipwerks-scorm-api-wrapper";
// import { ScormAPIWrapper } from "scorm-api-wrapper"; // Adjust import based on your SCORM API wrapper

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../ui/dialog'

import { useEffect, useRef } from 'react'
import { Separator } from '../../ui/separator'
import ScormAPI from './scormAPI'
// const { VITE_CLOUD_FRONT_URL } = import.meta.env

interface ScormModalInterface {
  isModal: boolean
  refetch?: () => void
  setEnableModal: (data: any) => unknown
  title: string | null
  data?: any | null
  type: string
}

export function ScormModal(props: ScormModalInterface) {
  const onClose = () => {
    props?.setEnableModal({
      title: null,
      isModal: false,
      data: null,
    })
  }

  console.log({ props })

  // useEffect(() => {
  //   ScormUtils.initialize();

  //   // Example: Set lesson status to 'incomplete'
  //   ScormUtils.setValue("cmi.core.lesson_status", "incomplete");
  //   ScormUtils.commit();

  //   return () => {
  //     ScormUtils.terminate();
  //   };
  // }, [props?.data]);

  return (
    <Dialog open={props?.isModal} onOpenChange={onClose}>
      <DialogContent className="h-fit max-h-screen   max-w-xl md:max-w-[600px] overflow-y-hidden scroll-hide py-4 px-6">
        <DialogHeader className=" capitalize">
          <DialogTitle>Scorm: {props?.data?.title}</DialogTitle>
        </DialogHeader>
        <Separator />
        <DialogDescription>
          <SCORMPlayer
            // scormUrl={`/api/${props?.data?.scorm}rxd/indexAPI.html`}
            // scormUrl={`${VITE_CLOUD_FRONT_URL}/wp-content/ehs-scorm/ff55e104-ebb7-411b-8f61-c9973348738a/rxd/indexAPI.html`}
            scormUrl={`/71026_GMP_The_Basics_Training_Course_Neutrogena_2014_scorm12_YK14jQLt/rxd/indexAPI.html`}
          />
          {/* <iframe
            title="SCORM Content"
            // src={`${VITE_CLOUD_FRONT_URL}/${props?.data?.scorm}rxd/indexAPI.html`}
            // src={`${VITE_CLOUD_FRONT_URL}/wp-content/ehs-scorm/ff55e104-ebb7-411b-8f61-c9973348738a/rxd/indexAPI.html`}
            src={`/71026_GMP_The_Basics_Training_Course_Neutrogena_2014_scorm12_YK14jQLt.zip`}
            width="100%"
            height="600px"
            frameBorder="0"
            allowFullScreen
          /> */}
          After Enabling the module will show to worker dashboard.
        </DialogDescription>
        <DialogFooter className="sm:justify-end">
          {/* <Button
            disabled={isLoading || lazyLoading}
            onClick={onClose}
            type="button"
            className=" bg-red-400 text-black"
          >
            Close
          </Button>
          <Button
            type="button"
            onClick={onSubmit}
            disabled={isLoading || lazyLoading}
            className=" text-black capitalize"
          >
            {(isLoading || lazyLoading) && (
              <i className="fa-solid fa-circle-notch fa-spin text-base"></i>
            )}
            {props?.type}
          </Button> */}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
const SCORMPlayer = ({ scormUrl }: { scormUrl: string }) => {
  const iframeRef: any = useRef(null)

  // useEffect(() => {
  //   const initializeSCORM = () => {
  //     if (!SCORM.connection.isActive) {
  //       SCORM.init();
  //       if (SCORM.connection.isActive) {
  //         console.log("SCORM initialized successfully");
  //       } else {
  //         console.error("Unable to initialize SCORM");
  //       }
  //     }
  //   };

  //   const onIframeLoad = () => {
  //     const iframeWindow = iframeRef.current.contentWindow;
  //     iframeWindow.API = SCORM.API;
  //     initializeSCORM();
  //   };

  //   if (iframeRef.current) {
  //     iframeRef.current.onload = onIframeLoad;
  //   }

  //   return () => {
  //     SCORM.quit();
  //   };
  // }, []);
  const SCORM = new ScormAPI()

  useEffect(() => {
    const initializeSCORM = () => {
      if (!SCORM.connection.isActive) {
        SCORM.initialize()
        if (SCORM.connection.isActive) {
          console.log('SCORM initialized successfully')
        } else {
          console.error('Unable to initialize SCORM')
        }
      }
    }

    const onIframeLoad = () => {
      const iframeWindow = iframeRef?.current?.contentWindow
      console.log({ iframeRef })
      if (iframeWindow) {
        iframeWindow.API = SCORM
        initializeSCORM()
      }
    }

    if (iframeRef.current) {
      iframeRef.current.onload = onIframeLoad
    }

    return () => {
      if (SCORM.connection.isActive) {
        SCORM.terminate()
      }
    }
  }, [SCORM])

  console.log({ scormUrl })
  return (
    <div>
      <img src="/test1/rxd/logo.svg" alt="asdas" />
      <iframe
        ref={iframeRef}
        src={`/test1/imsmanifest.xml`}
        width="100%"
        height="600px"
        title="SCORM Content"
        allowFullScreen
      ></iframe>
    </div>
  )
}
