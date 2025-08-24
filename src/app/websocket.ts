class WebSocketManager {
  private socket: WebSocket | null = null

  connect(url: string) {
    this.socket = new WebSocket(url)
    this.socket.onopen = () => console.log('WebSocket connected')
    this.socket.onclose = () => console.log('WebSocket disconnected')
    this.socket.onerror = (error) => console.error('WebSocket error:', error)
  }

  onMessage(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.onmessage = (event) => callback(JSON.parse(event.data))
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.close()
      this.socket = null
    }
  }
}

export const webSocketManager = new WebSocketManager()
