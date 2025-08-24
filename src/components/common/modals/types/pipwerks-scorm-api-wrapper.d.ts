// types/pipwerks-scorm-api-wrapper.d.ts
declare module 'pipwerks-scorm-api-wrapper' {
  const pipwerks: {
    SCORM: {
      version: string
      handleCompletionStatus: boolean
      handleExitMode: boolean
      init: () => boolean
      get: (parameter: string) => string | null
      set: (parameter: string, value: string) => boolean
      save: () => boolean
      quit: () => boolean
      debug: {
        getCode: () => number
        getInfo: (errorCode: number) => string
        getDiagnosticInfo: (errorCode: number) => string
      }
    }
  }
  export default pipwerks
}
