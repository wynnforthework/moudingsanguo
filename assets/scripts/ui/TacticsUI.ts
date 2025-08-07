import { _decorator, Component, Node, Label, Button, ScrollView, Prefab, instantiate, Sprite, Color } from 'cc';
import { GameManager, GameState } from '../core/GameManager';
import { TacticsManager, TacticsData } from '../data/TacticsData';
import { ToastUI } from './ToastUI';
const { ccclass, property } = _decorator;

@ccclass('TacticsUI')
export class TacticsUI extends Component {
    @property(ScrollView)
    tacticsScrollView: ScrollView = null;

    @property(Node)
    tacticsContent: Node = null;

    @property(Prefab)
    tacticsItemPrefab: Prefab = null;

    @property(Button)
    backButton: Button = null;

    @property(Label)
    titleLabel: Label = null;

    @property(ToastUI)
    toastUI: ToastUI = null;

    @property(Node)
    filterPanel: Node = null;

    @property(Button)
    allFilterButton: Button = null;

    @property(Button)
    attackFilterButton: Button = null;

    @property(Button)
    defenseFilterButton: Button = null;

    @property(Button)
    buffFilterButton: Button = null;

    @property(Button)
    debuffFilterButton: Button = null;

    @property(Button)
    specialFilterButton: Button = null;

    private tacticsManager: TacticsManager = null;
    private gameManager: GameManager = null;
    private currentFilter: string = 'all';

    onLoad() {
        this.initUI();
        this.bindEvents();
    }

    onEnable() {
        this.loadTactics();
    }

    private initUI() {
        this.tacticsManager = TacticsManager.instance;
        this.gameManager = GameManager.instance;

        if (this.titleLabel) {
            this.titleLabel.string = '锦囊簿';
        }

        // 默认隐藏筛选面板
        if (this.filterPanel) {
            this.filterPanel.active = false;
        }
    }

    private bindEvents() {
        this.backButton?.node.on(Button.EventType.CLICK, this.onBackClick, this);

        // 筛选按钮事件
        this.allFilterButton?.node.on(Button.EventType.CLICK, () => this.setFilter('all'), this);
        this.attackFilterButton?.node.on(Button.EventType.CLICK, () => this.setFilter('attack'), this);
        this.defenseFilterButton?.node.on(Button.EventType.CLICK, () => this.setFilter('defense'), this);
        this.buffFilterButton?.node.on(Button.EventType.CLICK, () => this.setFilter('buff'), this);
        this.debuffFilterButton?.node.on(Button.EventType.CLICK, () => this.setFilter('debuff'), this);
        this.specialFilterButton?.node.on(Button.EventType.CLICK, () => this.setFilter('special'), this);
    }

    private loadTactics() {
        if (!this.tacticsContent || !this.tacticsItemPrefab) {
            console.error('TacticsUI: 锦囊内容或预制体未配置');
            return;
        }

        // 清空现有内容
        this.tacticsContent.removeAllChildren();

        // 获取用户数据
        const userData = this.gameManager?.userData;
        if (!userData) {
            console.error('TacticsUI: 用户数据未加载');
            return;
        }

        // 获取可用锦囊
        let availableTactics = this.tacticsManager.getAvailableTactics(userData.level, userData.power);

        // 应用筛选
        if (this.currentFilter !== 'all') {
            availableTactics = availableTactics.filter(tactics => tactics.type === this.currentFilter);
        }

        // 创建锦囊项目
        availableTactics.forEach(tactics => {
            this.createTacticsItem(tactics);
        });
    }

    private createTacticsItem(tactics: TacticsData) {
        if (!this.tacticsItemPrefab) return;

        const tacticsItem = instantiate(this.tacticsItemPrefab);
        this.tacticsContent.addChild(tacticsItem);

        // 获取锦囊项目的组件
        const tacticsItemComponent = tacticsItem.getComponent('TacticsItemUI');
        if (tacticsItemComponent) {
            tacticsItemComponent.init(tactics, this.onTacticsClick.bind(this));
        }
    }

    private onTacticsClick(tactics: TacticsData) {
        console.log('TacticsUI: 选择锦囊', tactics.id);
        this.showTacticsDetail(tactics);
    }

    private showTacticsDetail(tactics: TacticsData) {
        // TODO: 显示锦囊详情面板
        console.log('TacticsUI: 显示锦囊详情', tactics.name);
        
        const detailText = `
锦囊名称: ${tactics.name}
稀有度: ${this.tacticsManager.getRarityName(tactics.rarity)}
类型: ${this.tacticsManager.getTypeName(tactics.type)}
描述: ${tactics.description}
等级: ${tactics.level}/${tactics.maxLevel}
        `;
        
        this.showToast(detailText, 'info');
    }

    private setFilter(filter: string) {
        this.currentFilter = filter;
        this.loadTactics();
        
        // 更新筛选按钮状态
        this.updateFilterButtons();
        
        console.log('TacticsUI: 设置筛选', filter);
    }

    private updateFilterButtons() {
        const buttons = [
            { button: this.allFilterButton, filter: 'all' },
            { button: this.attackFilterButton, filter: 'attack' },
            { button: this.defenseFilterButton, filter: 'defense' },
            { button: this.buffFilterButton, filter: 'buff' },
            { button: this.debuffFilterButton, filter: 'debuff' },
            { button: this.specialFilterButton, filter: 'special' }
        ];

        buttons.forEach(({ button, filter }) => {
            if (button) {
                const isSelected = filter === this.currentFilter;
                // 更新按钮外观
                this.updateButtonAppearance(button, isSelected);
            }
        });
    }

    private updateButtonAppearance(button: Button, isSelected: boolean) {
        // 更新按钮颜色
        const buttonNode = button.node;
        const sprite = buttonNode.getComponent(Sprite);
        if (sprite) {
            sprite.color = isSelected ? new Color(255, 255, 0, 255) : new Color(255, 255, 255, 255);
        }
    }

    private onBackClick() {
        console.log('TacticsUI: 点击返回按钮');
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
            console.log(`TacticsUI: ${message}`);
        }
    }
}

// 锦囊项目UI组件
@ccclass('TacticsItemUI')
export class TacticsItemUI extends Component {
    @property(Label)
    nameLabel: Label = null;

    @property(Label)
    descriptionLabel: Label = null;

    @property(Label)
    rarityLabel: Label = null;

    @property(Label)
    typeLabel: Label = null;

    @property(Label)
    levelLabel: Label = null;

    @property(Sprite)
    iconSprite: Sprite = null;

    @property(Button)
    selectButton: Button = null;

    @property(Node)
    rarityFrame: Node = null;

    private tacticsData: TacticsData = null;
    private onClickCallback: (tactics: TacticsData) => void = null;

    public init(tactics: TacticsData, callback: (tactics: TacticsData) => void) {
        this.tacticsData = tactics;
        this.onClickCallback = callback;

        this.updateUI();
        this.bindEvents();
    }

    private updateUI() {
        if (!this.tacticsData) return;

        // 更新基本信息
        if (this.nameLabel) {
            this.nameLabel.string = this.tacticsData.name;
        }

        if (this.descriptionLabel) {
            this.descriptionLabel.string = this.tacticsData.description;
        }

        if (this.rarityLabel) {
            const tacticsManager = TacticsManager.instance;
            this.rarityLabel.string = tacticsManager.getRarityName(this.tacticsData.rarity);
        }

        if (this.typeLabel) {
            const tacticsManager = TacticsManager.instance;
            this.typeLabel.string = tacticsManager.getTypeName(this.tacticsData.type);
        }

        if (this.levelLabel) {
            this.levelLabel.string = `等级 ${this.tacticsData.level}/${this.tacticsData.maxLevel}`;
        }

        // 更新稀有度框架颜色
        if (this.rarityFrame) {
            const tacticsManager = TacticsManager.instance;
            const color = tacticsManager.getRarityColor(this.tacticsData.rarity);
            // TODO: 设置框架颜色
        }

        // TODO: 更新图标
        if (this.iconSprite) {
            // this.iconSprite.spriteFrame = loadSprite(this.tacticsData.icon);
        }
    }

    private bindEvents() {
        this.selectButton?.node.on(Button.EventType.CLICK, this.onSelectClick, this);
    }

    private onSelectClick() {
        if (this.onClickCallback && this.tacticsData) {
            this.onClickCallback(this.tacticsData);
        }
    }
}
