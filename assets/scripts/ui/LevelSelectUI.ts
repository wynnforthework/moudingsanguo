import { _decorator, Component, Node, Label, Button, ScrollView, Prefab, instantiate } from 'cc';
import { GameManager, GameState } from '../core/GameManager';
import { LevelManager, LevelData } from '../data/LevelData';
import { ToastUI } from './ToastUI';
const { ccclass, property } = _decorator;

@ccclass('LevelSelectUI')
export class LevelSelectUI extends Component {
    @property(ScrollView)
    levelScrollView: ScrollView = null;

    @property(Node)
    levelContent: Node = null;

    @property(Prefab)
    levelItemPrefab: Prefab = null;

    @property(Button)
    backButton: Button = null;

    @property(Label)
    titleLabel: Label = null;

    @property(ToastUI)
    toastUI: ToastUI = null;

    private levelManager: LevelManager = null;
    private gameManager: GameManager = null;

    onLoad() {
        this.initUI();
        this.bindEvents();
    }

    onEnable() {
        this.loadLevels();
    }

    private initUI() {
        this.levelManager = LevelManager.instance;
        this.gameManager = GameManager.instance;

        if (this.titleLabel) {
            this.titleLabel.string = '选择关卡';
        }
    }

    private bindEvents() {
        this.backButton?.node.on(Button.EventType.CLICK, this.onBackClick, this);
    }

    private loadLevels() {
        if (!this.levelContent || !this.levelItemPrefab) {
            console.error('LevelSelectUI: 关卡内容或预制体未配置');
            return;
        }

        // 清空现有内容
        this.levelContent.removeAllChildren();

        // 获取用户数据
        const userData = this.gameManager?.userData;
        if (!userData) {
            console.error('LevelSelectUI: 用户数据未加载');
            return;
        }

        // 获取可解锁的关卡
        const unlockedLevels = this.levelManager.getUnlockedLevels(userData.level, userData.power);
        const allLevels = this.levelManager.getAllLevels();

        // 创建关卡项目
        allLevels.forEach(level => {
            const isUnlocked = unlockedLevels.some(unlocked => unlocked.id === level.id);
            this.createLevelItem(level, isUnlocked);
        });
    }

    private createLevelItem(level: LevelData, isUnlocked: boolean) {
        if (!this.levelItemPrefab) return;

        const levelItem = instantiate(this.levelItemPrefab);
        this.levelContent.addChild(levelItem);

        // 获取关卡项目的组件
        const levelItemComponent = levelItem.getComponent('LevelItemUI');
        if (levelItemComponent) {
            levelItemComponent.init(level, isUnlocked, this.onLevelClick.bind(this));
        }
    }

    private onLevelClick(level: LevelData) {
        console.log('LevelSelectUI: 选择关卡', level.id);

        // 检查用户是否有足够体力
        const userData = this.gameManager?.userData;
        if (!userData) {
            this.showToast('用户数据错误', 'error');
            return;
        }

        if (userData.energy < level.energyCost) {
            this.showToast('体力不足，无法挑战此关卡', 'warning');
            return;
        }

        // 检查是否已解锁
        const isUnlocked = this.levelManager.canUnlockLevel(level.id, userData.level, userData.power);
        if (!isUnlocked) {
            this.showToast('关卡未解锁', 'warning');
            return;
        }

        // 扣除体力
        this.gameManager.updateUserData({
            energy: userData.energy - level.energyCost
        });

        // 切换到战斗场景
        this.gameManager.gameState = GameState.BATTLE;
        // director.loadScene('Battle', { levelId: level.id });
        
        this.showToast(`开始挑战关卡 ${level.name}`, 'success');
    }

    private onBackClick() {
        console.log('LevelSelectUI: 点击返回按钮');
        this.gameManager.gameState = GameState.MAIN_MENU;
        // director.loadScene('MainMenu');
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
            console.log(`LevelSelectUI: ${message}`);
        }
    }
}

// 关卡项目UI组件
@ccclass('LevelItemUI')
export class LevelItemUI extends Component {
    @property(Label)
    nameLabel: Label = null;

    @property(Label)
    descriptionLabel: Label = null;

    @property(Label)
    difficultyLabel: Label = null;

    @property(Label)
    energyLabel: Label = null;

    @property(Label)
    rewardLabel: Label = null;

    @property(Button)
    selectButton: Button = null;

    @property(Node)
    lockedNode: Node = null;

    @property(Node)
    unlockedNode: Node = null;

    private levelData: LevelData = null;
    private isUnlocked: boolean = false;
    private onClickCallback: (level: LevelData) => void = null;

    public init(level: LevelData, isUnlocked: boolean, callback: (level: LevelData) => void) {
        this.levelData = level;
        this.isUnlocked = isUnlocked;
        this.onClickCallback = callback;

        this.updateUI();
        this.bindEvents();
    }

    private updateUI() {
        if (!this.levelData) return;

        // 更新基本信息
        if (this.nameLabel) {
            this.nameLabel.string = this.levelData.name;
        }

        if (this.descriptionLabel) {
            this.descriptionLabel.string = this.levelData.description;
        }

        if (this.difficultyLabel) {
            const difficultyText = {
                'easy': '简单',
                'normal': '普通',
                'hard': '困难',
                'expert': '专家'
            };
            this.difficultyLabel.string = difficultyText[this.levelData.difficulty] || '未知';
        }

        if (this.energyLabel) {
            this.energyLabel.string = `体力: ${this.levelData.energyCost}`;
        }

        if (this.rewardLabel) {
            const mainReward = this.levelData.rewards[0];
            if (mainReward) {
                this.rewardLabel.string = `奖励: ${mainReward.amount} ${mainReward.type}`;
            }
        }

        // 更新解锁状态
        if (this.lockedNode) {
            this.lockedNode.active = !this.isUnlocked;
        }

        if (this.unlockedNode) {
            this.unlockedNode.active = this.isUnlocked;
        }

        if (this.selectButton) {
            this.selectButton.interactable = this.isUnlocked;
        }
    }

    private bindEvents() {
        this.selectButton?.node.on(Button.EventType.CLICK, this.onSelectClick, this);
    }

    private onSelectClick() {
        if (this.onClickCallback && this.levelData) {
            this.onClickCallback(this.levelData);
        }
    }
}
