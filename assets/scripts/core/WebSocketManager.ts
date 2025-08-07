import { _decorator, Component } from 'cc';
import { GameManager } from './GameManager';
import { ToastUI } from '../ui/ToastUI';
const { ccclass, property } = _decorator;

// WebSocket消息类型
export enum WebSocketMessageType {
    // 系统消息
    CONNECT = 'connect',
    DISCONNECT = 'disconnect',
    ERROR = 'error',
    
    // 战斗相关
    BATTLE_START = 'battle_start',
    BATTLE_ACTION = 'battle_action',
    BATTLE_END = 'battle_end',
    
    // PVP相关
    PVP_ROOM_UPDATE = 'pvp_room_update',
    PVP_PLAYER_JOIN = 'pvp_player_join',
    PVP_PLAYER_LEAVE = 'pvp_player_leave',
    PVP_BATTLE_START = 'pvp_battle_start',
    PVP_BATTLE_END = 'pvp_battle_end',
    
    // 聊天相关
    CHAT_MESSAGE = 'chat_message',
    
    // 通知相关
    NOTIFICATION = 'notification',
    SYSTEM_ANNOUNCEMENT = 'system_announcement'
}

// WebSocket消息接口
export interface WebSocketMessage {
    type: WebSocketMessageType;
    data: any;
    timestamp: number;
    messageId?: string;
}

// WebSocket连接状态
export enum WebSocketState {
    DISCONNECTED = 'disconnected',
    CONNECTING = 'connecting',
    CONNECTED = 'connected',
    RECONNECTING = 'reconnecting',
    ERROR = 'error'
}

@ccclass('WebSocketManager')
export class WebSocketManager extends Component {
    private static instance: WebSocketManager = null;
    
    @property(ToastUI)
    toastUI: ToastUI = null;

    private gameManager: GameManager = null;
    private ws: WebSocket = null;
    private state: WebSocketState = WebSocketState.DISCONNECTED;
    private reconnectAttempts: number = 0;
    private maxReconnectAttempts: number = 5;
    private reconnectInterval: number = 3000; // 3秒
    private heartbeatInterval: number = 30000; // 30秒
    private heartbeatTimer: number = null;
    private messageQueue: WebSocketMessage[] = [];
    private messageHandlers: Map<WebSocketMessageType, Function[]> = new Map();

    // 单例模式
    public static getInstance(): WebSocketManager {
        return WebSocketManager.instance;
    }

    onLoad() {
        if (WebSocketManager.instance === null) {
            WebSocketManager.instance = this;
        }
        
        this.gameManager = GameManager.instance;
        this.initWebSocket();
    }

    onDestroy() {
        this.disconnect();
    }

    // 初始化WebSocket
    private initWebSocket() {
        console.log('WebSocketManager: 初始化WebSocket');
        
        // 注册消息处理器
        this.registerMessageHandlers();
        
        // 尝试连接
        this.connect();
    }

    // 注册消息处理器
    private registerMessageHandlers() {
        // 系统消息处理器
        this.registerHandler(WebSocketMessageType.CONNECT, this.onConnect.bind(this));
        this.registerHandler(WebSocketMessageType.DISCONNECT, this.onDisconnect.bind(this));
        this.registerHandler(WebSocketMessageType.ERROR, this.onError.bind(this));
        
        // 战斗消息处理器
        this.registerHandler(WebSocketMessageType.BATTLE_START, this.onBattleStart.bind(this));
        this.registerHandler(WebSocketMessageType.BATTLE_ACTION, this.onBattleAction.bind(this));
        this.registerHandler(WebSocketMessageType.BATTLE_END, this.onBattleEnd.bind(this));
        
        // PVP消息处理器
        this.registerHandler(WebSocketMessageType.PVP_ROOM_UPDATE, this.onPvpRoomUpdate.bind(this));
        this.registerHandler(WebSocketMessageType.PVP_PLAYER_JOIN, this.onPvpPlayerJoin.bind(this));
        this.registerHandler(WebSocketMessageType.PVP_PLAYER_LEAVE, this.onPvpPlayerLeave.bind(this));
        this.registerHandler(WebSocketMessageType.PVP_BATTLE_START, this.onPvpBattleStart.bind(this));
        this.registerHandler(WebSocketMessageType.PVP_BATTLE_END, this.onPvpBattleEnd.bind(this));
        
        // 聊天消息处理器
        this.registerHandler(WebSocketMessageType.CHAT_MESSAGE, this.onChatMessage.bind(this));
        
        // 通知消息处理器
        this.registerHandler(WebSocketMessageType.NOTIFICATION, this.onNotification.bind(this));
        this.registerHandler(WebSocketMessageType.SYSTEM_ANNOUNCEMENT, this.onSystemAnnouncement.bind(this));
    }

    // 注册消息处理器
    public registerHandler(type: WebSocketMessageType, handler: Function) {
        if (!this.messageHandlers.has(type)) {
            this.messageHandlers.set(type, []);
        }
        this.messageHandlers.get(type).push(handler);
    }

    // 连接WebSocket
    public connect() {
        if (this.state === WebSocketState.CONNECTED || this.state === WebSocketState.CONNECTING) {
            return;
        }

        this.state = WebSocketState.CONNECTING;
        console.log('WebSocketManager: 正在连接WebSocket...');

        try {
            // 构建WebSocket URL
            const wsUrl = this.buildWebSocketUrl();
            this.ws = new WebSocket(wsUrl);

            this.ws.onopen = this.onWebSocketOpen.bind(this);
            this.ws.onmessage = this.onWebSocketMessage.bind(this);
            this.ws.onclose = this.onWebSocketClose.bind(this);
            this.ws.onerror = this.onWebSocketError.bind(this);

        } catch (error) {
            console.error('WebSocketManager: 连接失败', error);
            this.state = WebSocketState.ERROR;
            this.scheduleReconnect();
        }
    }

    // 构建WebSocket URL
    private buildWebSocketUrl(): string {
        const baseUrl = this.gameManager?.config?.wsUrl || 'ws://localhost:8080/ws';
        const token = this.gameManager?.userData?.token || '';
        return `${baseUrl}?token=${token}`;
    }

    // WebSocket连接成功
    private onWebSocketOpen(event: Event) {
        console.log('WebSocketManager: WebSocket连接成功');
        this.state = WebSocketState.CONNECTED;
        this.reconnectAttempts = 0;
        
        // 发送连接消息
        this.sendMessage({
            type: WebSocketMessageType.CONNECT,
            data: {
                userId: this.gameManager?.userData?.id,
                gameVersion: '1.0.0'
            },
            timestamp: Date.now()
        });

        // 启动心跳
        this.startHeartbeat();
        
        // 发送队列中的消息
        this.sendQueuedMessages();
        
        this.showToast('实时连接已建立', 'success');
    }

    // WebSocket收到消息
    private onWebSocketMessage(event: MessageEvent) {
        try {
            const message: WebSocketMessage = JSON.parse(event.data);
            console.log('WebSocketManager: 收到消息', message);
            
            this.handleMessage(message);
        } catch (error) {
            console.error('WebSocketManager: 解析消息失败', error);
        }
    }

    // WebSocket连接关闭
    private onWebSocketClose(event: CloseEvent) {
        console.log('WebSocketManager: WebSocket连接关闭', event.code, event.reason);
        this.state = WebSocketState.DISCONNECTED;
        
        // 停止心跳
        this.stopHeartbeat();
        
        // 尝试重连
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.scheduleReconnect();
        } else {
            this.showToast('连接已断开，请检查网络', 'error');
        }
    }

    // WebSocket连接错误
    private onWebSocketError(event: Event) {
        console.error('WebSocketManager: WebSocket连接错误', event);
        this.state = WebSocketState.ERROR;
    }

    // 处理消息
    private handleMessage(message: WebSocketMessage) {
        const handlers = this.messageHandlers.get(message.type);
        if (handlers) {
            handlers.forEach(handler => {
                try {
                    handler(message.data);
                } catch (error) {
                    console.error('WebSocketManager: 处理消息失败', error);
                }
            });
        }
    }

    // 发送消息
    public sendMessage(message: WebSocketMessage) {
        if (this.state === WebSocketState.CONNECTED && this.ws) {
            try {
                this.ws.send(JSON.stringify(message));
                console.log('WebSocketManager: 发送消息', message);
            } catch (error) {
                console.error('WebSocketManager: 发送消息失败', error);
                this.messageQueue.push(message);
            }
        } else {
            // 添加到队列
            this.messageQueue.push(message);
        }
    }

    // 发送队列中的消息
    private sendQueuedMessages() {
        while (this.messageQueue.length > 0) {
            const message = this.messageQueue.shift();
            this.sendMessage(message);
        }
    }

    // 断开连接
    public disconnect() {
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
        this.state = WebSocketState.DISCONNECTED;
        this.stopHeartbeat();
    }

    // 启动心跳
    private startHeartbeat() {
        this.stopHeartbeat();
        this.heartbeatTimer = setInterval(() => {
            this.sendHeartbeat();
        }, this.heartbeatInterval);
    }

    // 停止心跳
    private stopHeartbeat() {
        if (this.heartbeatTimer) {
            clearInterval(this.heartbeatTimer);
            this.heartbeatTimer = null;
        }
    }

    // 发送心跳
    private sendHeartbeat() {
        this.sendMessage({
            type: WebSocketMessageType.CONNECT,
            data: { heartbeat: true },
            timestamp: Date.now()
        });
    }

    // 安排重连
    private scheduleReconnect() {
        this.reconnectAttempts++;
        this.state = WebSocketState.RECONNECTING;
        
        console.log(`WebSocketManager: ${this.reconnectInterval / 1000}秒后尝试重连 (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
        
        setTimeout(() => {
            this.connect();
        }, this.reconnectInterval);
    }

    // 消息处理器
    private onConnect(data: any) {
        console.log('WebSocketManager: 连接确认', data);
    }

    private onDisconnect(data: any) {
        console.log('WebSocketManager: 断开连接', data);
        this.showToast('连接已断开', 'warning');
    }

    private onError(data: any) {
        console.error('WebSocketManager: 连接错误', data);
        this.showToast('连接出现错误', 'error');
    }

    private onBattleStart(data: any) {
        console.log('WebSocketManager: 战斗开始', data);
        // TODO: 处理战斗开始消息
    }

    private onBattleAction(data: any) {
        console.log('WebSocketManager: 战斗行动', data);
        // TODO: 处理战斗行动消息
    }

    private onBattleEnd(data: any) {
        console.log('WebSocketManager: 战斗结束', data);
        // TODO: 处理战斗结束消息
    }

    private onPvpRoomUpdate(data: any) {
        console.log('WebSocketManager: PVP房间更新', data);
        // TODO: 处理PVP房间更新消息
    }

    private onPvpPlayerJoin(data: any) {
        console.log('WebSocketManager: PVP玩家加入', data);
        this.showToast(`${data.playerName} 加入了房间`, 'info');
    }

    private onPvpPlayerLeave(data: any) {
        console.log('WebSocketManager: PVP玩家离开', data);
        this.showToast(`${data.playerName} 离开了房间`, 'warning');
    }

    private onPvpBattleStart(data: any) {
        console.log('WebSocketManager: PVP战斗开始', data);
        // TODO: 处理PVP战斗开始消息
    }

    private onPvpBattleEnd(data: any) {
        console.log('WebSocketManager: PVP战斗结束', data);
        // TODO: 处理PVP战斗结束消息
    }

    private onChatMessage(data: any) {
        console.log('WebSocketManager: 聊天消息', data);
        // TODO: 处理聊天消息
    }

    private onNotification(data: any) {
        console.log('WebSocketManager: 通知消息', data);
        this.showToast(data.message, data.type || 'info');
    }

    private onSystemAnnouncement(data: any) {
        console.log('WebSocketManager: 系统公告', data);
        this.showToast(data.message, 'info');
    }

    // 获取连接状态
    public getState(): WebSocketState {
        return this.state;
    }

    // 检查是否已连接
    public isConnected(): boolean {
        return this.state === WebSocketState.CONNECTED;
    }

    // 显示Toast消息
    private showToast(message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') {
        if (this.toastUI) {
            switch (type) {
                case 'success':
                    this.toastUI.showSuccess(message);
                    break;
                case 'error':
                    this.toastUI.showError(message);
                    break;
                case 'warning':
                    this.toastUI.showWarning(message);
                    break;
                default:
                    this.toastUI.showInfo(message);
                    break;
            }
        } else if (ToastUI.instance) {
            switch (type) {
                case 'success':
                    ToastUI.instance.showSuccess(message);
                    break;
                case 'error':
                    ToastUI.instance.showError(message);
                    break;
                case 'warning':
                    ToastUI.instance.showWarning(message);
                    break;
                default:
                    ToastUI.instance.showInfo(message);
                    break;
            }
        } else {
            console.log(`WebSocketManager: ${message}`);
        }
    }
}
