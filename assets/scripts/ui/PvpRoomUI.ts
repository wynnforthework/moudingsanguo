import { _decorator, Component, Node, Label, Button, Sprite } from 'cc';
import { GameManager, GameState } from '../core/GameManager';
import { NetworkManager } from '../core/NetworkManager';
import { ToastUI } from './ToastUI';
const { ccclass, property } = _decorator;

@ccclass('PvpRoomUI')
export class PvpRoomUI extends Component {
    @property(Button)
    backButton: Button = null;

    @property(Button)
    startBattleButton: Button = null;

    @property(Button)
    closeRoomButton: Button = null;

    @property(Label)
    roomIdLabel: Label = null;

    @property(Label)
    statusLabel: Label = null;

    @property(Label)
    creatorNameLabel: Label = null;

    @property(Label)
    creatorLevelLabel: Label = null;

    @property(Label)
    creatorPowerLabel: Label = null;

    @property(Sprite)
    creatorAvatar: Sprite = null;

    @property(Label)
    joinerNameLabel: Label = null;

    @property(Label)
    joinerLevelLabel: Label = null;

    @property(Label)
    joinerPowerLabel: Label = null;

    @property(Sprite)
    joinerAvatar: Sprite = null;

    @property(Node)
    waitingPanel: Node = null;

    @property(Node)
    readyPanel: Node = null;

    @property(Node)
    playingPanel: Node = null;

    @property(ToastUI)
    toastUI: ToastUI = null;

    private networkManager: NetworkManager = null;
    private gameManager: GameManager = null;
    private roomId: string = '';
    private roomData: any = null;
    private isCreator: boolean = false;
    private updateTimer: number = 0;

    onLoad() {
        this.initUI();
        this.bindEvents();
    }

    onEnable() {
        // 获取房间ID参数
        this.roomId = this.getRoomIdFromParams();
        if (this.roomId) {
            this.loadRoomInfo();
        }
    }

    update(dt: number) {
        // 定期更新房间信息
        this.updateTimer += dt;
        if (this.updateTimer >= 2.0) { // 每2秒更新一次
            this.updateTimer = 0;
            this.loadRoomInfo();
        }
    }

    private initUI() {
        this.networkManager = NetworkManager.instance;
        this.gameManager = GameManager.instance;

        // 检查是否为房主
        this.isCreator = this.checkIsCreator();
    }

    private bindEvents() {
        this.backButton?.node.on(Button.EventType.CLICK, this.onBackClick, this);
        this.startBattleButton?.node.on(Button.EventType.CLICK, this.onStartBattleClick, this);
        this.closeRoomButton?.node.on(Button.EventType.CLICK, this.onCloseRoomClick, this);
    }

    private getRoomIdFromParams(): string {
        // TODO: 从场景参数获取房间ID
        // const params = director.getScene().getComponent('SceneParams');
        // return params?.roomId || '';
        return 'room_test_001'; // 临时测试用
    }

    private checkIsCreator(): boolean {
        const userData = this.gameManager?.userData;
        if (!userData || !this.roomData) return false;

        return this.roomData.creator_id === userData.id;
    }

    private async loadRoomInfo() {
        if (!this.roomId) {
            this.showToast('房间ID无效', 'error');
            return;
        }

        try {
            const roomInfo = await this.getRoomInfo(this.roomId);
            if (roomInfo) {
                this.roomData = roomInfo;
                this.updateUI();
            } else {
                this.showToast('获取房间信息失败', 'error');
            }
        } catch (error) {
            console.error('PvpRoomUI: 加载房间信息失败', error);
            this.showToast('加载房间信息失败', 'error');
        }
    }

    private updateUI() {
        if (!this.roomData) return;

        // 更新房间基本信息
        if (this.roomIdLabel) {
            this.roomIdLabel.string = `房间ID: ${this.roomData.room_id}`;
        }

        if (this.statusLabel) {
            const statusText = {
                'waiting': '等待加入',
                'ready': '准备开始',
                'playing': '战斗中',
                'finished': '已结束'
            };
            this.statusLabel.string = statusText[this.roomData.status] || '未知';
        }

        // 更新创建者信息
        if (this.roomData.creator) {
            if (this.creatorNameLabel) {
                this.creatorNameLabel.string = this.roomData.creator.nickname;
            }
            if (this.creatorLevelLabel) {
                this.creatorLevelLabel.string = `等级 ${this.roomData.creator.level}`;
            }
            if (this.creatorPowerLabel) {
                this.creatorPowerLabel.string = `战力 ${this.roomData.creator.power}`;
            }
        }

        // 更新加入者信息
        if (this.roomData.joiner) {
            if (this.joinerNameLabel) {
                this.joinerNameLabel.string = this.roomData.joiner.nickname;
            }
            if (this.joinerLevelLabel) {
                this.joinerLevelLabel.string = `等级 ${this.roomData.joiner.level}`;
            }
            if (this.joinerPowerLabel) {
                this.joinerPowerLabel.string = `战力 ${this.roomData.joiner.power}`;
            }
        }

        // 更新面板状态
        this.updatePanelState();

        // 更新按钮状态
        this.updateButtonState();
    }

    private updatePanelState() {
        if (!this.roomData) return;

        const status = this.roomData.status;

        if (this.waitingPanel) {
            this.waitingPanel.active = status === 'waiting';
        }

        if (this.readyPanel) {
            this.readyPanel.active = status === 'ready';
        }

        if (this.playingPanel) {
            this.playingPanel.active = status === 'playing';
        }
    }

    private updateButtonState() {
        if (!this.roomData) return;

        const status = this.roomData.status;
        const isCreator = this.checkIsCreator();

        // 开始战斗按钮
        if (this.startBattleButton) {
            this.startBattleButton.interactable = isCreator && status === 'ready';
        }

        // 关闭房间按钮
        if (this.closeRoomButton) {
            this.closeRoomButton.interactable = isCreator && status !== 'playing';
        }
    }

    private async getRoomInfo(roomId: string) {
        try {
            const response = await this.networkManager.get(`/pvp/room/${roomId}`);
            
            if (response.success) {
                return response.data;
            } else {
                console.error('PvpRoomUI: 获取房间信息失败', response.message);
                return null;
            }
        } catch (error) {
            console.error('PvpRoomUI: 获取房间信息失败', error);
            return null;
        }
    }

    private async onStartBattleClick() {
        console.log('PvpRoomUI: 点击开始战斗');
        
        if (!this.isCreator) {
            this.showToast('只有房主可以开始战斗', 'warning');
            return;
        }

        try {
            this.showLoading();

            const response = await this.networkManager.post('/pvp/battle/start', {
                room_id: this.roomId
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
            console.error('PvpRoomUI: 开始战斗失败', error);
            this.showToast('开始战斗失败', 'error');
        } finally {
            this.hideLoading();
        }
    }

    private async onCloseRoomClick() {
        console.log('PvpRoomUI: 点击关闭房间');
        
        if (!this.isCreator) {
            this.showToast('只有房主可以关闭房间', 'warning');
            return;
        }

        try {
            this.showLoading();

            const response = await this.networkManager.delete(`/pvp/room/${this.roomId}`);
            
            if (response.success) {
                this.showToast('关闭房间成功', 'success');
                
                // 返回PVP菜单
                this.returnToPvpMenu();
            } else {
                this.showToast(response.message || '关闭房间失败', 'error');
            }
        } catch (error) {
            console.error('PvpRoomUI: 关闭房间失败', error);
            this.showToast('关闭房间失败', 'error');
        } finally {
            this.hideLoading();
        }
    }

    private onBackClick() {
        console.log('PvpRoomUI: 点击返回按钮');
        this.returnToPvpMenu();
    }

    private enterBattle(battleData: any) {
        console.log('PvpRoomUI: 进入战斗', battleData);
        // TODO: 跳转到战斗界面
        // director.loadScene('PvpBattle', { battleData: battleData });
    }

    private returnToPvpMenu() {
        console.log('PvpRoomUI: 返回PVP菜单');
        this.gameManager.gameState = GameState.PVP;
        // director.loadScene('PvpMenu');
    }

    // 结束PVP战斗
    public async endPvpBattle(battleResult: any) {
        try {
            this.showLoading();

            const response = await this.networkManager.post('/pvp/battle/end', {
                room_id: this.roomId,
                battle_result: battleResult
            });
            
            if (response.success) {
                const result = response.data;
                this.showToast(`战斗结束，结果: ${result.result}`, 'success');
                
                // 更新房间信息
                this.loadRoomInfo();
            } else {
                this.showToast(response.message || '结束战斗失败', 'error');
            }
        } catch (error) {
            console.error('PvpRoomUI: 结束战斗失败', error);
            this.showToast('结束战斗失败', 'error');
        } finally {
            this.hideLoading();
        }
    }

    private showLoading() {
        // TODO: 显示加载状态
        console.log('PvpRoomUI: 显示加载状态');
    }

    private hideLoading() {
        // TODO: 隐藏加载状态
        console.log('PvpRoomUI: 隐藏加载状态');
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
            console.log(`PvpRoomUI: ${message}`);
        }
    }
}
