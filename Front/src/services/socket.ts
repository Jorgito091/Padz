import { io, Socket } from 'socket.io-client';
import { refreshSession } from './api';
import { session } from './session';

// Define the API URL (should match your backend URL)
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:4000';

class SocketService {
    private socket: Socket | null = null;

    connect() {
        if (!this.socket) {
            const socket = io(SOCKET_URL, {
                transports: ['websocket', 'polling'],
                // A function, so every reconnection sends the current token
                auth: (cb) => cb({ token: session.getToken() })
            });

            // The server rejected the token: socket.io does not retry on its own in this case
            socket.on('connect_error', async (error) => {
                if (socket.active || !error.message.startsWith('Authentication error')) return;
                try {
                    await refreshSession();
                    if (this.socket === socket) socket.connect();
                } catch {
                    // The next API request will handle the expired session
                }
            });
            this.socket = socket;
        }
        return this.socket;
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
    }
}

export const socketService = new SocketService();
