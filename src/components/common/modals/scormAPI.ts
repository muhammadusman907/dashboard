// src/scormAPI.ts
interface ScormConnection {
  isActive: boolean
}

class ScormAPI {
  connection: ScormConnection
  data: Record<string, string>

  constructor() {
    this.connection = {
      isActive: false,
    }
    this.data = {}
    console.log('Mock SCORM API Initialized')
  }

  initialize(): string {
    console.log('LMSInitialize called')
    this.connection.isActive = true
    return 'true'
  }

  terminate(): string {
    console.log('LMSFinish called')
    this.connection.isActive = false
    return 'true'
  }

  getValue(name: string): string {
    console.log('LMSGetValue called with name:', name)
    return this.data[name] || ''
  }

  setValue(name: string, value: string): string {
    console.log('LMSSetValue called with name:', name, 'and value:', value)
    this.data[name] = value
    return 'true'
  }

  commit(): string {
    console.log('LMSCommit called')
    return 'true'
  }

  getLastError(): string {
    return '0'
  }

  getErrorString(errorCode: string): string {
    return 'No error' + errorCode
  }

  getDiagnostic(errorCode: string): string {
    return 'No diagnostic information' + errorCode
  }
}

export default ScormAPI
