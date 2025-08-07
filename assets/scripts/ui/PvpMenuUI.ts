import { _decorator, Component, Node, Label, Button, EditBox, ScrollView, Prefab, instantiate } from 'cc';
import { GameManager, GameState } from '../core/GameManager';
import { NetworkManager } from '../core/NetworkManager';
import { ToastUI } from './ToastUI';
const { ccclass, property } = _decorator;

@ccclass('PvpMenuUI')
export class PvpMenuUI extends Component {
    @property(Button)
    backButton: Button = null;

    @property(Button)
    createRoomButton: Button = null;

    @property(Button)
    joinRoomButton: Button = null;

    @property(Button)
    refreshButton: Button = null;

    @property(EditBox)
    roomIdInput: EditBox = null;

    @property(Node)
    createRoomPanel: Node = null;

    @property(Node)
    joinRoomPanel: Node = null;

    @property(Node)
    roomListPanel: Node = null;

    @property(ScrollView)
    roomListScrollView: ScrollView = null;

    @property(Node)
    roomListContent: Node = null;

    @property(Prefab)
    roomItemPrefab: Prefab = null;

    @property(Label)
    titleLabel: Label = null;

    @property(ToastUI)
    toastUI: ToastUI = null;

    private networkManager: NetworkManager = null;
    private gameManager: GameManager = null;
    private currentRoomId: string = '';

    onLoad() {
        this.initUI();
        this.bindEvents();
    }

    onEnable() {
        this.loadRoomList();
    }

    private initUI() {
        this.networkManager = NetworkManager.instance;
        this.gameManager = GameManager.instance;

        if (this.titleLabel) {
            this.titleLabel.string = 'PVP对战';
        }

        // 默认显示房间列表
        this.showRoomList();
    }

    private bindEvents() {
        this.backButton?.node.on(Button.EventType.CLICK, this.onBackClick, this);
        this.createRoomButton?.node.on(Button.EventType.CLICK, this.onCreateRoomClick, this);
        this.joinRoomButton?.node.on(Button.EventType.CLICK, this.onJoinRoomClick, this);
        this.refreshButton?.node.on(Button.EventType.CLICK, this.onRefreshClick, this);
    }

    private showRoomList() {
        if (this.roomListPanel) {
            this.roomListPanel.active = true;
        }
        if (this.createRoomPanel) {
            this.createRoomPanel.active = false;
        }
        if (this.joinRoomPanel) {
            this.joinRoomPanel.active = false;
        }
    }

    private showCreateRoom() {
        if (this.roomListPanel) {
            this.roomListPanel.active = false;
        }
        if (this.createRoomPanel) {
            this.createRoomPanel.active = true;
        }
        if (this.joinRoomPanel) {
            this.joinRoomPanel.active = false;
        }
    }

    private showJoinRoom() {
        if (this.roomListPanel) {
            this.roomListPanel.active = false;
        }
        if (this.createRoomPanel) {
            this.createRoomPanel.active = false;
        }
        if (this.joinRoomPanel) {
            this.joinRoomPanel.active = true;
        }
    }

    private async loadRoomList() {
        try {
            // TODO: 实现获取房间列表的API
            this.showToast('房间列表功能开发中', 'info');
        } catch (error) {
            console.error('PvpMenuUI: 加载房间列表失败', error);
            this.showToast('加载房间列表失败', 'error');
        }
    }

    private async onCreateRoomClick() {
        console.log('PvpMenuUI: 点击创建房间');
        this.showCreateRoom();
    }

    private async onJoinRoomClick() {
        console.log('PvpMenuUI: 点击加入房间');
        this.showJoinRoom();
    }

    private async onRefreshClick() {
        console.log('PvpMenuUI: 点击刷新');
        this.loadRoomList();
    }

    // 创建房间
    public async createRoom() {
        try {
            this.showLoading();

            const response = await this.networkManager.post('/pvp/room/create', {});
            
            if (response.success) {
                const roomData = response.data;
                this.currentRoomId = roomData.room_id;
                
                this.showToast(`创建房间成功，房间ID: ${roomData.room_id}`, 'success');
                
                // 跳转到房间界面
                this.enterRoom(roomData.room_id);
            } else {
                this.showToast(response.message || '创建房间失败', 'error');
            }
        } catch (error) {
            console.error('PvpMenuUI: 创建房间失败', error);
            this.showToast('创建房间失败', 'error');
        } finally {
            this.hideLoading();
        }
    }

    // 加入房间
    public async joinRoom(roomId: string) {
        if (!roomId || roomId.trim() === '') {
            this.showToast('请输入房间ID', 'warning');
            return;
        }

        try {
            this.showLoading();

            const response = await this.networkManager.post('/pvp/room/join', {
                room_id: roomId
            });
            
            if (response.success) {
                const roomData = response.data;
                this.currentRoomId = roomData.room_id;
                
                this.showToast('加入房间成功', 'success');
                
                // 跳转到房间界面
                this.enterRoom(roomData.room_id);
            } else {
                this.showToast(response.message || '加入房间失败', 'error');
            }
        } catch (error) {
            console.error('PvpMenuUI: 加入房间失败', error);
            this.showToast('加入房间失败', 'error');
        } finally {
            this.hideLoading();
        }
    }

    // 进入房间
    private enterRoom(roomId: string) {
        console.log('PvpMenuUI: 进入房间', roomId);
        // TODO: 跳转到房间界面
        // director.loadScene('PvpRoom', { roomId: roomId });
    }

    // 获取房间信息
    public async getRoomInfo(roomId: string) {
        try {
            const response = await this.networkManager.get(`/pvp/room/${roomId}`);
            
            if (response.success) {
                return response.data;
            } else {
                console.error('PvpMenuUI: 获取房间信息失败', response.message);
                return null;
            }
        } catch (error) {
            console.error('PvpMenuUI: 获取房间信息失败', error);
            return null;
        }
    }

    // 开始PVP战斗
    public async startPvpBattle(roomId: string) {
        try {
            this.showLoading();

            const response = await this.networkManager.post('/pvp/battle/start', {
                room_id: roomId
            });
            
            if (response.success) {
                const battleData = response.data;
                this.showToast('开始PVP战斗', 'success');
                
                // 跳转到战斗界面
                this.enterBattle(battleData);
            } else {
                this.showToast(response.message || '开始战斗失败', 'error');
            }
        } catch (error) {
            console.error('PvpMenuUI: 开始战斗失败', error);
            this.showToast('开始战斗失败', 'error');
        } finally {
            this.hideLoading();
        }
    }

    // 进入战斗
    private enterBattle(battleData: any) {
        console.log('PvpMenuUI: 进入战斗', battleData);
        // TODO: 跳转到战斗界面
        // director.loadScene('PvpBattle', { battleData: battleData });
    }

    // 结束PVP战斗
    public async endPvpBattle(roomId: string, battleResult: any) {
        try {
            this.showLoading();

            const response = await this.networkManager.post('/pvp/battle/end', {
                room_id: roomId,
                battle_result: battleResult
            });
            
            if (response.success) {
                const result = response.data;
                this.showToast(`战斗结束，结果: ${result.result}`, 'success');
                
                // 返回房间界面
                this.returnToRoom();
            } else {
                this.showToast(response.message || '结束战斗失败', 'error');
            }
        } catch (error) {
            console.error('PvpMenuUI: 结束战斗失败', error);
            this.showToast('结束战斗失败', 'error');
        } finally {
            this.hideLoading();
        }
    }

    // 返回房间
    private returnToRoom() {
        console.log('PvpMenuUI: 返回房间');
        // TODO: 返回房间界面
    }

    // 关闭房间
    public async closeRoom(roomId: string) {
        try {
            this.showLoading();

            const response = await this.networkManager.delete(`/pvp/room/${roomId}`);
            
            if (response.success) {
                this.showToast('关闭房间成功', 'success');
                this.currentRoomId = '';
                
                // 返回房间列表
                this.showRoomList();
            } else {
                this.showToast(response.message || '关闭房间失败', 'error');
            }
        } catch (error) {
            console.error('PvpMenuUI: 关闭房间失败', error);
            this.showToast('关闭房间失败', 'error');
        } finally {
            this.hideLoading();
        }
    }

    // 获取PVP历史
    public async getPvpHistory() {
        try {
            const response = await this.networkManager.get('/pvp/history');
            
            if (response.success) {
                return response.data;
            } else {
                console.error('PvpMenuUI: 获取PVP历史失败', response.message);
                return [];
            }
        } catch (error) {
            console.error('PvpMenuUI: 获取PVP历史失败', error);
            return [];
        }
    }

    private onBackClick() {
        console.log('PvpMenuUI: 点击返回按钮');
        this.gameManager.gameState = GameState.MAIN_MENU;
        // director.loadScene('MainMenu');
    }

    private showLoading() {
        // TODO: 显示加载状态
        console.log('PvpMenuUI: 显示加载状态');
    }

    private hideLoading() {
        // TODO: 隐藏加载状态
        console.log('PvpMenuUI: 隐藏加载状态');
    }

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
            console.log(`PvpMenuUI: ${message}`);
        }
    }
}

// 房间项目UI组件
@ccclass('RoomItemUI')
export class RoomItemUI extends Component {
    @property(Label)
    roomIdLabel: Label = null;

    @property(Label)
    creatorLabel: Label = null;

    @property(Label)
    statusLabel: Label = null;

    @property(Button)
    joinButton: Button = null;

    private roomData: any = null;
    private onClickCallback: (roomData: any) => void = null;

    public init(roomData: any, callback: (roomData: any) => void) {
        this.roomData = roomData;
        this.onClickCallback = callback;

        this.updateUI();
        this.bindEvents();
    }

    private updateUI() {
        if (!this.roomData) return;

        if (this.roomIdLabel) {
            this.roomIdLabel.string = `房间ID: ${this.roomData.room_id}`;
        }

        if (this.creatorLabel) {
            this.creatorLabel.string = `创建者: ${this.roomData.creator?.nickname || '未知'}`;
        }

        if (this.statusLabel) {
            const statusText = {
                'waiting': '等待中',
                'ready': '准备中',
                'playing': '战斗中',
                'finished': '已结束'
            };
            this.statusLabel.string = statusText[this.roomData.status] || '未知';
        }

        if (this.joinButton) {
            this.joinButton.interactable = this.roomData.status === 'waiting';
        }
    }

    private bindEvents() {
        this.joinButton?.node.on(Button.EventType.CLICK, this.onJoinClick, this);
    }

    private onJoinClick() {
        if (this.onClickCallback && this.roomData) {
            this.onClickCallback(this.roomData);
        }
    }
}
