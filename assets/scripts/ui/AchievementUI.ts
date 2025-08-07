import { _decorator, Component, Node, Label, Button, ScrollView, Layout, Sprite, ProgressBar, Prefab, instantiate } from 'cc';
import { AchievementManager, AchievementData, AchievementType, AchievementRarity } from '../data/AchievementData';
import { ToastUI } from './ToastUI';
const { ccclass, property } = _decorator;

@ccclass('AchievementUI')
export class AchievementUI extends Component {
    @property(Button) backButton: Button = null;
    @property(Label) titleLabel: Label = null;
    @property(Label) totalPointsLabel: Label = null;
    @property(Label) completionRateLabel: Label = null;
    
    // 筛选按钮
    @property(Button) allButton: Button = null;
    @property(Button) battleButton: Button = null;
    @property(Button) levelButton: Button = null;
    @property(Button) collectionButton: Button = null;
    @property(Button) socialButton: Button = null;
    @property(Button) dailyButton: Button = null;
    @property(Button) specialButton: Button = null;
    
    // 成就列表
    @property(ScrollView) achievementScrollView: ScrollView = null;
    @property(Node) achievementContent: Node = null;
    @property(Prefab) achievementItemPrefab: Prefab = null;
    
    // 成就详情面板
    @property(Node) achievementDetailPanel: Node = null;
    @property(Label) achievementNameLabel: Label = null;
    @property(Label) achievementDescriptionLabel: Label = null;
    @property(Sprite) achievementIcon: Sprite = null;
    @property(Label) achievementRarityLabel: Label = null;
    @property(Label) achievementPointsLabel: Label = null;
    @property(ProgressBar) achievementProgressBar: ProgressBar = null;
    @property(Label) achievementProgressLabel: Label = null;
    @property(Node) conditionList: Node = null;
    @property(Prefab) conditionItemPrefab: Prefab = null;
    @property(Node) rewardList: Node = null;
    @property(Prefab) rewardItemPrefab: Prefab = null;
    @property(Button) closeDetailButton: Button = null;
    
    @property(ToastUI) toastUI: ToastUI = null;

    private achievementManager: AchievementManager = null;
    private currentAchievements: AchievementData[] = [];
    private selectedAchievement: AchievementData = null;
    private currentFilter: string = 'all';

    onLoad() {
        this.achievementManager = AchievementManager.getInstance();
        this.initUI();
        this.bindEvents();
    }

    onEnable() {
        this.loadAchievements();
        this.updateStats();
    }

    private initUI() {
        this.titleLabel.string = '成就系统';
        this.achievementDetailPanel.active = false;
    }

    private bindEvents() {
        // 返回按钮
        this.backButton.node.on(Button.EventType.CLICK, this.onBackClick, this);
        
        // 筛选按钮
        this.allButton.node.on(Button.EventType.CLICK, this.onAllClick, this);
        this.battleButton.node.on(Button.EventType.CLICK, this.onBattleClick, this);
        this.levelButton.node.on(Button.EventType.CLICK, this.onLevelClick, this);
        this.collectionButton.node.on(Button.EventType.CLICK, this.onCollectionClick, this);
        this.socialButton.node.on(Button.EventType.CLICK, this.onSocialClick, this);
        this.dailyButton.node.on(Button.EventType.CLICK, this.onDailyClick, this);
        this.specialButton.node.on(Button.EventType.CLICK, this.onSpecialClick, this);
        
        // 详情面板
        this.closeDetailButton.node.on(Button.EventType.CLICK, this.onCloseDetailClick, this);
    }

    private loadAchievements() {
        this.currentAchievements = this.achievementManager.getAllAchievements();
        this.renderAchievementList();
    }

    private renderAchievementList() {
        this.clearAchievementList();
        
        for (const achievement of this.currentAchievements) {
            const item = this.createAchievementItem(achievement);
            this.achievementContent.addChild(item);
        }
    }

    private createAchievementItem(achievement: AchievementData): Node {
        const item = instantiate(this.achievementItemPrefab);
        
        // 设置成就信息
        const nameLabel = item.getChildByName('NameLabel').getComponent(Label);
        const descriptionLabel = item.getChildByName('DescriptionLabel').getComponent(Label);
        const iconSprite = item.getChildByName('Icon').getComponent(Sprite);
        const rarityLabel = item.getChildByName('RarityLabel').getComponent(Label);
        const pointsLabel = item.getChildByName('PointsLabel').getComponent(Label);
        const progressBar = item.getChildByName('ProgressBar').getComponent(ProgressBar);
        const progressLabel = item.getChildByName('ProgressLabel').getComponent(Label);
        const completedIcon = item.getChildByName('CompletedIcon');
        
        nameLabel.string = achievement.name;
        descriptionLabel.string = achievement.description;
        rarityLabel.string = this.getRarityText(achievement.rarity);
        pointsLabel.string = `${achievement.points}点`;
        
        // 设置进度
        progressBar.progress = achievement.progress / 100;
        progressLabel.string = `${achievement.progress}%`;
        
        // 设置完成状态
        completedIcon.active = achievement.isCompleted;
        
        // 设置稀有度颜色
        rarityLabel.color = this.getRarityColor(achievement.rarity);
        
        // 绑定点击事件
        item.on(Node.EventType.TOUCH_END, () => {
            this.showAchievementDetail(achievement);
        });
        
        return item;
    }

    private showAchievementDetail(achievement: AchievementData) {
        this.selectedAchievement = achievement;
        this.achievementDetailPanel.active = true;
        
        // 设置基本信息
        this.achievementNameLabel.string = achievement.name;
        this.achievementDescriptionLabel.string = achievement.description;
        this.achievementRarityLabel.string = this.getRarityText(achievement.rarity);
        this.achievementRarityLabel.color = this.getRarityColor(achievement.rarity);
        this.achievementPointsLabel.string = `${achievement.points}点`;
        
        // 设置进度
        this.achievementProgressBar.progress = achievement.progress / 100;
        this.achievementProgressLabel.string = `${achievement.progress}%`;
        
        // 显示条件
        this.showConditionList(achievement.conditions);
        
        // 显示奖励
        this.showRewardList(achievement.rewards);
    }

    private showConditionList(conditions: any[]) {
        this.conditionList.removeAllChildren();
        
        for (const condition of conditions) {
            const item = instantiate(this.conditionItemPrefab);
            const descriptionLabel = item.getChildByName('DescriptionLabel').getComponent(Label);
            const progressLabel = item.getChildByName('ProgressLabel').getComponent(Label);
            
            descriptionLabel.string = condition.description;
            progressLabel.string = `${condition.current}/${condition.target}`;
            
            this.conditionList.addChild(item);
        }
    }

    private showRewardList(rewards: any[]) {
        this.rewardList.removeAllChildren();
        
        for (const reward of rewards) {
            const item = instantiate(this.rewardItemPrefab);
            const descriptionLabel = item.getChildByName('DescriptionLabel').getComponent(Label);
            const amountLabel = item.getChildByName('AmountLabel').getComponent(Label);
            
            descriptionLabel.string = reward.description;
            amountLabel.string = `x${reward.amount}`;
            
            this.rewardList.addChild(item);
        }
    }

    private clearAchievementList() {
        this.achievementContent.removeAllChildren();
    }

    private updateStats() {
        const totalPoints = this.achievementManager.getTotalPoints();
        const completionRate = this.achievementManager.getCompletionRate();
        
        this.totalPointsLabel.string = `总点数: ${totalPoints}`;
        this.completionRateLabel.string = `完成率: ${completionRate}%`;
    }

    private getRarityText(rarity: AchievementRarity): string {
        switch (rarity) {
            case AchievementRarity.COMMON: return '普通';
            case AchievementRarity.RARE: return '稀有';
            case AchievementRarity.EPIC: return '史诗';
            case AchievementRarity.LEGENDARY: return '传说';
            default: return '普通';
        }
    }

    private getRarityColor(rarity: AchievementRarity): any {
        switch (rarity) {
            case AchievementRarity.COMMON: return { r: 255, g: 255, b: 255, a: 255 }; // 白色
            case AchievementRarity.RARE: return { r: 0, g: 150, b: 255, a: 255 }; // 蓝色
            case AchievementRarity.EPIC: return { r: 150, g: 0, b: 255, a: 255 }; // 紫色
            case AchievementRarity.LEGENDARY: return { r: 255, g: 150, b: 0, a: 255 }; // 橙色
            default: return { r: 255, g: 255, b: 255, a: 255 };
        }
    }

    // 筛选事件处理
    private onAllClick() {
        this.currentFilter = 'all';
        this.currentAchievements = this.achievementManager.getAllAchievements();
        this.renderAchievementList();
        this.updateFilterButtons();
    }

    private onBattleClick() {
        this.currentFilter = 'battle';
        this.currentAchievements = this.achievementManager.getAchievementsByType(AchievementType.BATTLE);
        this.renderAchievementList();
        this.updateFilterButtons();
    }

    private onLevelClick() {
        this.currentFilter = 'level';
        this.currentAchievements = this.achievementManager.getAchievementsByType(AchievementType.LEVEL);
        this.renderAchievementList();
        this.updateFilterButtons();
    }

    private onCollectionClick() {
        this.currentFilter = 'collection';
        this.currentAchievements = this.achievementManager.getAchievementsByType(AchievementType.COLLECTION);
        this.renderAchievementList();
        this.updateFilterButtons();
    }

    private onSocialClick() {
        this.currentFilter = 'social';
        this.currentAchievements = this.achievementManager.getAchievementsByType(AchievementType.SOCIAL);
        this.renderAchievementList();
        this.updateFilterButtons();
    }

    private onDailyClick() {
        this.currentFilter = 'daily';
        this.currentAchievements = this.achievementManager.getAchievementsByType(AchievementType.DAILY);
        this.renderAchievementList();
        this.updateFilterButtons();
    }

    private onSpecialClick() {
        this.currentFilter = 'special';
        this.currentAchievements = this.achievementManager.getAchievementsByType(AchievementType.SPECIAL);
        this.renderAchievementList();
        this.updateFilterButtons();
    }

    private updateFilterButtons() {
        // 重置所有按钮状态
        const buttons = [
            this.allButton, this.battleButton, this.levelButton,
            this.collectionButton, this.socialButton, this.dailyButton, this.specialButton
        ];
        
        buttons.forEach(button => {
            button.interactable = true;
        });
        
        // 设置当前选中按钮
        let selectedButton: Button = null;
        switch (this.currentFilter) {
            case 'all': selectedButton = this.allButton; break;
            case 'battle': selectedButton = this.battleButton; break;
            case 'level': selectedButton = this.levelButton; break;
            case 'collection': selectedButton = this.collectionButton; break;
            case 'social': selectedButton = this.socialButton; break;
            case 'daily': selectedButton = this.dailyButton; break;
            case 'special': selectedButton = this.specialButton; break;
        }
        
        if (selectedButton) {
            selectedButton.interactable = false;
        }
    }

    private onBackClick() {
        // 返回主菜单
        this.node.active = false;
    }

    private onCloseDetailClick() {
        this.achievementDetailPanel.active = false;
        this.selectedAchievement = null;
    }

    // 公共方法，供其他系统调用
    public showAchievementNotification(achievementId: string) {
        const achievement = this.achievementManager.getAchievement(achievementId);
        if (achievement && achievement.isCompleted) {
            this.showToast(`成就完成: ${achievement.name}`, 'success');
        }
    }

    private showToast(message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') {
        if (this.toastUI) {
            this.toastUI.showToast(message, type);
        }
    }
}
