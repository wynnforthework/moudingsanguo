import { _decorator, Component, Node, Label, Button, Sprite, director } from 'cc';
import { GameManager, GameState } from '../core/GameManager';
import { SettingsPanel } from './SettingsPanel';
import { ToastUI } from './ToastUI';
import { TutorialUI } from './TutorialUI';
const { ccclass, property } = _decorator;

@ccclass('MainMenuUI')
export class MainMenuUI extends Component {
    @property(Label)
    nicknameLabel: Label = null;

    @property(Label)
    levelLabel: Label = null;

    @property(Label)
    energyLabel: Label = null;

    @property(Label)
    goldLabel: Label = null;

    @property(Label)
    grainLabel: Label = null;

    @property(Label)
    powerLabel: Label = null;

    @property(Label)
    troopsLabel: Label = null;

    @property(Button)
    battleButton: Button = null;

    @property(Button)
    pvpButton: Button = null;

    @property(Button)
    tacticsButton: Button = null;

    @property(Button)
    shopButton: Button = null;

    @property(Button)
    friendButton: Button = null;

    @property(Button)
    achievementButton: Button = null;

    @property(Button)
    leaderboardButton: Button = null;

    @property(Button)
    settingsButton: Button = null;

    @property(Button)
    helpButton: Button = null;

    @property(Button)
    tutorialButton: Button = null;

    @property(Button)
    shareButton: Button = null;

    @property(Node)
    loadingNode: Node = null;

    @property(SettingsPanel)
    settingsPanel: SettingsPanel = null;

    @property(ToastUI)
    toastUI: ToastUI = null;

    @property(TutorialUI)
    tutorialUI: TutorialUI = null;

    onLoad() {
        this.initUI();
        this.bindEvents();
    }

    onEnable() {
        this.updateUI();
    }

    private initUI() {
        // 初始化UI显示
        this.updateUI();
    }

    private bindEvents() {
        // 绑定按钮事件
        this.battleButton?.node.on(Button.EventType.CLICK, this.onBattleClick, this);
        this.pvpButton?.node.on(Button.EventType.CLICK, this.onPvpClick, this);
        this.tacticsButton?.node.on(Button.EventType.CLICK, this.onTacticsClick, this);
        this.shopButton?.node.on(Button.EventType.CLICK, this.onShopClick, this);
        this.friendButton?.node.on(Button.EventType.CLICK, this.onFriendClick, this);
        this.achievementButton?.node.on(Button.EventType.CLICK, this.onAchievementClick, this);
        this.leaderboardButton?.node.on(Button.EventType.CLICK, this.onLeaderboardClick, this);
        this.settingsButton?.node.on(Button.EventType.CLICK, this.onSettingsClick, this);
        this.helpButton?.node.on(Button.EventType.CLICK, this.onHelpClick, this);
        this.tutorialButton?.node.on(Button.EventType.CLICK, this.onTutorialClick, this);
        this.shareButton?.node.on(Button.EventType.CLICK, this.onShareClick, this);
    }

    private updateUI() {
        const gameManager = GameManager.instance;
        if (!gameManager || !gameManager.userData) {
            return;
        }

        const userData = gameManager.userData;

        // 更新顶部信息
        if (this.nicknameLabel) {
            this.nicknameLabel.string = userData.nickname;
        }

        if (this.levelLabel) {
            this.levelLabel.string = `等级 ${userData.level}`;
        }

        if (this.energyLabel) {
            this.energyLabel.string = `体力 ${userData.energy}`;
        }

        if (this.goldLabel) {
            this.goldLabel.string = `金币 ${userData.gold}`;
        }

        if (this.grainLabel) {
            this.grainLabel.string = `粮草 ${userData.grain}`;
        }

        if (this.powerLabel) {
            this.powerLabel.string = `战力 ${userData.power}`;
        }

        if (this.troopsLabel) {
            this.troopsLabel.string = `兵力 ${userData.troops}`;
        }
    }

    // 战斗按钮点击
    private onBattleClick() {
        console.log('MainMenuUI: 点击战斗按钮');
        GameManager.instance.gameState = GameState.LEVEL_SELECT;
        director.loadScene('LevelSelect');
    }

    // PVP按钮点击
    private onPvpClick() {
        console.log('MainMenuUI: 点击PVP按钮');
        GameManager.instance.gameState = GameState.PVP;
        director.loadScene('PvpMenu');
    }

    // 锦囊按钮点击
    private onTacticsClick() {
        console.log('MainMenuUI: 点击锦囊按钮');
        GameManager.instance.gameState = GameState.TACTICS;
        director.loadScene('TacticsMenu');
    }

    // 商城按钮点击
    private onShopClick() {
        console.log('MainMenuUI: 点击商城按钮');
        GameManager.instance.gameState = GameState.SHOP;
        director.loadScene('ShopMenu');
    }

    // 好友按钮点击
    private onFriendClick() {
        console.log('MainMenuUI: 点击好友按钮');
        GameManager.instance.gameState = GameState.FRIEND;
        director.loadScene('FriendMenu');
    }

    // 成就按钮点击
    private onAchievementClick() {
        console.log('MainMenuUI: 点击成就按钮');
        GameManager.instance.gameState = GameState.ACHIEVEMENT;
        director.loadScene('AchievementMenu');
    }

    // 排行榜按钮点击
    private onLeaderboardClick() {
        console.log('MainMenuUI: 点击排行榜按钮');
        GameManager.instance.gameState = GameState.LEADERBOARD;
        director.loadScene('LeaderboardMenu');
    }

    // 设置按钮点击
    private onSettingsClick() {
        console.log('MainMenuUI: 点击设置按钮');
        this.showSettingsPanel();
    }

    // 帮助按钮点击
    private onHelpClick() {
        console.log('MainMenuUI: 点击帮助按钮');
        this.showHelpPanel();
    }

    // 新手引导按钮点击
    private onTutorialClick() {
        console.log('MainMenuUI: 点击新手引导按钮');
        this.startTutorial();
    }

    // 分享按钮点击
    private onShareClick() {
        console.log('MainMenuUI: 点击分享按钮');
        this.shareGame();
    }

    // 显示设置面板
    private showSettingsPanel() {
        if (this.settingsPanel) {
            this.settingsPanel.show();
        } else {
            console.log('MainMenuUI: 设置面板未配置');
        }
    }

    // 显示帮助面板
    private showHelpPanel() {
        if (this.tutorialUI) {
            this.tutorialUI.showHelpPanel();
        } else {
            console.log('MainMenuUI: 新手引导UI未配置');
        }
    }

    // 开始新手引导
    private startTutorial() {
        if (this.tutorialUI) {
            this.tutorialUI.startTutorial();
        } else {
            console.log('MainMenuUI: 新手引导UI未配置');
        }
    }

    // 分享游戏
    private async shareGame() {
        const success = await GameManager.instance.wechatManager?.shareGame();
        if (success) {
            console.log('MainMenuUI: 分享成功');
            this.showToast('分享成功！');
        } else {
            console.log('MainMenuUI: 分享失败');
            this.showToast('分享失败，请重试');
        }
    }

    // 显示加载状态
    public showLoading() {
        if (this.loadingNode) {
            this.loadingNode.active = true;
        }
    }

    // 隐藏加载状态
    public hideLoading() {
        if (this.loadingNode) {
            this.loadingNode.active = false;
        }
    }

    // 显示提示信息
    public showToast(message: string, duration: number = 2000) {
        if (this.toastUI) {
            this.toastUI.showToast(message, duration);
        } else if (ToastUI.instance) {
            ToastUI.instance.showToast(message, duration);
        } else {
            console.log(`MainMenuUI: ${message}`);
        }
    }

    // 更新用户数据
    public updateUserData() {
        this.updateUI();
    }
}
