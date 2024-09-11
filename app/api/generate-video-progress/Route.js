import { NextResponse } from "next/server";

let clients = [];

export function GET(req) {
  const headers = new Headers({
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  });

  const stream = new ReadableStream({
    start(controller) {
      const client = { id: Date.now(), controller };
      clients.push(client);

      req.signal.addEventListener("abort", () => {
        clients = clients.filter((c) => c.id !== client.id);
      });
    },
  });

  return new NextResponse(stream, { headers });
}

export function sendProgressUpdate(progress) {
  clients.forEach((client) => {
    const data = `data: ${JSON.stringify({ progress })}\n\n`;
    client.controller.enqueue(new TextEncoder().encode(data));
  });
}