const io: any = require("socket.io-client");

const REALTIME_URL =
  process.env.REALTIME_URL ||
  process.env.NEXT_PUBLIC_REALTIME_URL ||
  "http://localhost:4000";

export async function emitMessage(message: any, token?: string) {
  // create a short-lived socket connection to the realtime server and emit the message
  return new Promise<void>((resolve, reject) => {
    try {
      const socket = io(REALTIME_URL, {
        auth: token ? { token } : undefined,
        transports: ["websocket"],
        forceNew: true,
      });

      const cleanup = () => {
        try {
          socket.disconnect();
        } catch (e) {}
      };

      socket.on("connect", () => {
        socket.emit("server:message", message);
        setTimeout(() => {
          cleanup();
          resolve();
        }, 200);
      });

      socket.on("connect_error", (err: any) => {
        cleanup();
        reject(err);
      });
    } catch (err) {
      reject(err);
    }
  });
}

export default emitMessage;
