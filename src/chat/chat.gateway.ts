import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'prisma/prisma.service';

@WebSocketGateway({
  cors: { origin: process.env.FRONTEND_URL ?? 'http://localhost:3000', credentials: true },
})
export class ChatGateway {
  constructor(
    private jwtService: JwtService,
    private prismaService: PrismaService,
  ) {}
  @WebSocketServer() server!: Server;
  private onlineUsers = new Map<string, Set<string>>();
  private userNames = new Map<string, string>();
  handleConnection(socket: Socket) {
    const token = socket.handshake.auth.token as string | undefined;

    if (!token) {
      socket.disconnect();
      return;
    }
    let userId: string;
    let name: string;
    try {
      const payload = this.jwtService.verify(token);
      userId = payload.userId;
      name = payload.name;
    } catch {
      socket.disconnect();
      return;
    }
    socket.data.userId = userId;
    socket.data.name = name;
    if (!this.onlineUsers.has(userId)) {
      this.onlineUsers.set(userId, new Set());
    }
    this.userNames.set(userId, name);
    const socketList = this.onlineUsers.get(userId);
    const justCameOnline = socketList?.size === 0;
    socketList?.add(socket.id);
    if (justCameOnline) {
      this.server.emit('presence:update', { userId, name: name, online: true });
    }

    socket.emit(
      'presence:snapshot',
      Array.from(this.onlineUsers.keys()).map((id) => ({
        userId: id,
        name: this.userNames.get(id),
      })),
    );
  }
  handleDisconnect(socket: Socket) {
    const userId = socket.data.userId;
    const name = socket.data.name;
    if (!userId) return;
    const sockets = this.onlineUsers.get(userId);
    sockets?.delete(socket.id);
    if (sockets && sockets.size === 0) {
      this.onlineUsers.delete(userId);
      this.userNames.delete(userId);
      this.server.emit('presence:update', { userId, name, online: false });
    }
  }

  @SubscribeMessage('room:join')
  async handleJoinRoom(
    @ConnectedSocket() socket: Socket,
    @MessageBody() data: { roomId: string },
  ) {
    socket.join(data.roomId);
    console.log(`${socket.id} joined room ${data.roomId}`);
    const history = await this.prismaService.message.findMany({
      where: { roomId: data.roomId },
      orderBy: { createdAt: 'asc' },
      take: 50,
      include: { sender: { select: { name: true, email: true } } },
    });

    socket.emit('room:history', history);
  }

  @SubscribeMessage('message:send')
  async handleMessage(
    @ConnectedSocket() socket: Socket,
    @MessageBody() data: { roomId: string; text: string },
  ) {
    const message = await this.prismaService.message.create({
      data: {
        roomId: data.roomId,
        senderId: socket.data.userId,
        text: data.text,
      },
      include: { sender: { select: { name: true, email: true } } },
    });
    this.server.to(data.roomId).emit('message:new', message);
  }

  @SubscribeMessage('typing:start')
  handleTypingStart(
    @ConnectedSocket() socket: Socket,
    @MessageBody() data: { roomId: string },
  ) {
    socket.to(data.roomId).emit('typing:update', {
      userId: socket.data.userId,
      name: socket.data.name,
      isTyping: true,
    });
  }

  @SubscribeMessage('typing:stop')
  handleTypingStop(
    @ConnectedSocket() socket: Socket,
    @MessageBody() data: { roomId: string },
  ) {
    socket.to(data.roomId).emit('typing:update', {
      userId: socket.data.userId,
      name: socket.data.name,
      isTyping: false,
    });
  }
}
