import { _decorator, Component, Node, Label, Button, ScrollView, Layout, Sprite, Prefab, instantiate } from 'cc';
import { LeaderboardManager, LeaderboardType, LeaderboardPeriod, LeaderboardData, LeaderboardEntry } from '../data/LeaderboardData';
import { NetworkManager } from '../core/NetworkManager';
import { ToastUI } from './ToastUI';
const { ccclass, property } = _decorator;

@ccclass('LeaderboardUI')
export class LeaderboardUI extends Component {
    @property(Button) backButton: Button = null;
    @property(Label) titleLabel: Label = null;
    @property(Label) subtitleLabel: Label = null;
    
    // 排行榜类型按钮
    @property(Button) levelButton: Button = null;
    @property(Button) battleButton: Button = null;
    @property(Button) pvpButton: Button = null;
    @property(Button) achievementButton: Button = null;
    @property(Button) powerButton: Button = null;
    @property(Button) loginButton: Button = null;
    
    // 时间周期按钮
    @property(Button) dailyButton: Button = null;
    @property(Button) weeklyButton: Button = null;
    @property(Button) monthlyButton: Button = null;
    @property(Button) allTimeButton: Button = null;
    
    // 我的排名信息
    @property(Node) myRankPanel: Node = null;
    @property(Label) myRankLabel: Label = null;
    @property(Label) myScoreLabel: Label = null;
    @property(Label) myLevelLabel: Label = null;
    @property(Sprite) myAvatar: Sprite = null;
    
    // 排行榜列表
    @property(ScrollView) leaderboardScrollView: ScrollView = null;
    @property(Node) leaderboardContent: Node = null;
    @property(Prefab) leaderboardItemPrefab: Prefab = null;
    
    // 刷新按钮
    @property(Button) refreshButton: Button = null;
    @property(Label) lastUpdateLabel: Label = null;
    
    @property(ToastUI) toastUI: ToastUI = null;

    private leaderboardManager: LeaderboardManager = null;
    private networkManager: NetworkManager = null;
    private currentLeaderboard: LeaderboardData = null;
    private isLoading: boolean = false;

    onLoad() {
        this.leaderboardManager = LeaderboardManager.getInstance();
        this.networkManager = NetworkManager.instance;
        this.initUI();
        this.bindEvents();
    }

    onEnable() {
        this.loadCurrentLeaderboard();
    }

    private initUI() {
        this.titleLabel.string = '排行榜';
        this.updateSubtitle();
        this.myRankPanel.active = false;
        this.lastUpdateLabel.string = '';
    }

    private bindEvents() {
        // 返回按钮
        this.backButton.node.on(Button.EventType.CLICK, this.onBackClick, this);
        
        // 排行榜类型按钮
        this.levelButton.node.on(Button.EventType.CLICK, () => this.onTypeClick(LeaderboardType.LEVEL), this);
        this.battleButton.node.on(Button.EventType.CLICK, () => this.onTypeClick(LeaderboardType.BATTLE_WINS), this);
        this.pvpButton.node.on(Button.EventType.CLICK, () => this.onTypeClick(LeaderboardType.PVP_WINS), this);
        this.achievementButton.node.on(Button.EventType.CLICK, () => this.onTypeClick(LeaderboardType.ACHIEVEMENT_POINTS), this);
        this.powerButton.node.on(Button.EventType.CLICK, () => this.onTypeClick(LeaderboardType.TOTAL_POWER), this);
        this.loginButton.node.on(Button.EventType.CLICK, () => this.onTypeClick(LeaderboardType.DAILY_LOGIN), this);
        
        // 时间周期按钮
        this.dailyButton.node.on(Button.EventType.CLICK, () => this.onPeriodClick(LeaderboardPeriod.DAILY), this);
        this.weeklyButton.node.on(Button.EventType.CLICK, () => this.onPeriodClick(LeaderboardPeriod.WEEKLY), this);
        this.monthlyButton.node.on(Button.EventType.CLICK, () => this.onPeriodClick(LeaderboardPeriod.MONTHLY), this);
        this.allTimeButton.node.on(Button.EventType.CLICK, () => this.onPeriodClick(LeaderboardPeriod.ALL_TIME), this);
        
        // 刷新按钮
        this.refreshButton.node.on(Button.EventType.CLICK, this.onRefreshClick, this);
    }

    private onTypeClick(type: LeaderboardType) {
        this.leaderboardManager.setCurrentType(type);
        this.updateSubtitle();
        this.updateTypeButtons();
        this.loadCurrentLeaderboard();
    }

    private onPeriodClick(period: LeaderboardPeriod) {
        this.leaderboardManager.setCurrentPeriod(period);
        this.updateSubtitle();
        this.updatePeriodButtons();
        this.loadCurrentLeaderboard();
    }

    private updateSubtitle() {
        const type = this.leaderboardManager.getCurrentType();
        const period = this.leaderboardManager.getCurrentPeriod();
        const typeName = this.leaderboardManager.getTypeDisplayName(type);
        const periodName = this.leaderboardManager.getPeriodDisplayName(period);
        this.subtitleLabel.string = `${typeName} - ${periodName}`;
    }

    private updateTypeButtons() {
        const currentType = this.leaderboardManager.getCurrentType();
        const buttons = [
            { button: this.levelButton, type: LeaderboardType.LEVEL },
            { button: this.battleButton, type: LeaderboardType.BATTLE_WINS },
            { button: this.pvpButton, type: LeaderboardType.PVP_WINS },
            { button: this.achievementButton, type: LeaderboardType.ACHIEVEMENT_POINTS },
            { button: this.powerButton, type: LeaderboardType.TOTAL_POWER },
            { button: this.loginButton, type: LeaderboardType.DAILY_LOGIN }
        ];

        buttons.forEach(({ button, type }) => {
            button.interactable = type !== currentType;
        });
    }

    private updatePeriodButtons() {
        const currentPeriod = this.leaderboardManager.getCurrentPeriod();
        const buttons = [
            { button: this.dailyButton, period: LeaderboardPeriod.DAILY },
            { button: this.weeklyButton, period: LeaderboardPeriod.WEEKLY },
            { button: this.monthlyButton, period: LeaderboardPeriod.MONTHLY },
            { button: this.allTimeButton, period: LeaderboardPeriod.ALL_TIME }
        ];

        buttons.forEach(({ button, period }) => {
            button.interactable = period !== currentPeriod;
        });
    }

    private async loadCurrentLeaderboard() {
        if (this.isLoading) return;

        this.isLoading = true;
        this.showLoading(true);

        try {
            const type = this.leaderboardManager.getCurrentType();
            const period = this.leaderboardManager.getCurrentPeriod();
            
            // 先尝试从缓存获取
            let leaderboard = this.leaderboardManager.getCurrentLeaderboard();
            
            if (!leaderboard) {
                // 从服务器获取
                const response = await this.networkManager.getLeaderboard(type, period);
                if (response.success) {
                    leaderboard = response.data;
                    this.leaderboardManager.setLeaderboard(type, period, leaderboard);
                } else {
                    throw new Error(response.message || '获取排行榜失败');
                }
            }

            this.currentLeaderboard = leaderboard;
            this.renderLeaderboard();
            this.updateMyRankInfo();
            this.updateLastUpdateTime();

        } catch (error) {
            console.error('加载排行榜失败:', error);
            this.showToast('加载排行榜失败', 'error');
        } finally {
            this.isLoading = false;
            this.showLoading(false);
        }
    }

    private renderLeaderboard() {
        this.clearLeaderboardList();
        
        if (!this.currentLeaderboard || !this.currentLeaderboard.entries) {
            this.showEmptyMessage();
            return;
        }

        for (const entry of this.currentLeaderboard.entries) {
            const item = this.createLeaderboardItem(entry);
            this.leaderboardContent.addChild(item);
        }
    }

    private createLeaderboardItem(entry: LeaderboardEntry): Node {
        const item = instantiate(this.leaderboardItemPrefab);
        
        // 设置排名
        const rankLabel = item.getChildByName('RankLabel').getComponent(Label);
        rankLabel.string = this.leaderboardManager.getRankDisplay(entry.rank);
        
        // 设置头像
        const avatarSprite = item.getChildByName('Avatar').getComponent(Sprite);
        // TODO: 加载头像
        
        // 设置用户信息
        const nicknameLabel = item.getChildByName('NicknameLabel').getComponent(Label);
        nicknameLabel.string = entry.nickname;
        
        const levelLabel = item.getChildByName('LevelLabel').getComponent(Label);
        levelLabel.string = `Lv.${entry.level}`;
        
        // 设置分数
        const scoreLabel = item.getChildByName('ScoreLabel').getComponent(Label);
        const type = this.leaderboardManager.getCurrentType();
        scoreLabel.string = this.leaderboardManager.getScoreDisplay(type, entry.score);
        
        // 设置公会（如果有）
        const guildLabel = item.getChildByName('GuildLabel')?.getComponent(Label);
        if (guildLabel && entry.guild) {
            guildLabel.string = entry.guild;
            guildLabel.node.active = true;
        } else if (guildLabel) {
            guildLabel.node.active = false;
        }
        
        // 设置排名样式
        this.setRankStyle(item, entry.rank);
        
        return item;
    }

    private setRankStyle(item: Node, rank: number) {
        const rankLabel = item.getChildByName('RankLabel').getComponent(Label);
        
        if (rank === 1) {
            rankLabel.color = { r: 255, g: 215, b: 0, a: 255 }; // 金色
        } else if (rank === 2) {
            rankLabel.color = { r: 192, g: 192, b: 192, a: 255 }; // 银色
        } else if (rank === 3) {
            rankLabel.color = { r: 205, g: 127, b: 50, a: 255 }; // 铜色
        } else {
            rankLabel.color = { r: 255, g: 255, b: 255, a: 255 }; // 白色
        }
    }

    private updateMyRankInfo() {
        if (!this.currentLeaderboard) {
            this.myRankPanel.active = false;
            return;
        }

        const myRank = this.currentLeaderboard.myRank;
        const myScore = this.currentLeaderboard.myScore;
        const type = this.leaderboardManager.getCurrentType();

        if (myRank && myScore) {
            this.myRankPanel.active = true;
            this.myRankLabel.string = `我的排名: ${this.leaderboardManager.getRankDisplay(myRank)}`;
            this.myScoreLabel.string = this.leaderboardManager.getScoreDisplay(type, myScore);
            this.myLevelLabel.string = 'Lv.1'; // TODO: 从GameManager获取实际等级
        } else {
            this.myRankPanel.active = false;
        }
    }

    private updateLastUpdateTime() {
        if (this.currentLeaderboard && this.currentLeaderboard.lastUpdate) {
            const date = new Date(this.currentLeaderboard.lastUpdate);
            const timeString = date.toLocaleString('zh-CN');
            this.lastUpdateLabel.string = `最后更新: ${timeString}`;
        } else {
            this.lastUpdateLabel.string = '';
        }
    }

    private clearLeaderboardList() {
        this.leaderboardContent.removeAllChildren();
    }

    private showEmptyMessage() {
        const emptyNode = new Node('EmptyMessage');
        const emptyLabel = emptyNode.addComponent(Label);
        emptyLabel.string = '暂无排行榜数据';
        emptyLabel.fontSize = 20;
        emptyLabel.color = { r: 128, g: 128, b: 128, a: 255 };
        this.leaderboardContent.addChild(emptyNode);
    }

    private showLoading(show: boolean) {
        this.refreshButton.interactable = !show;
        // TODO: 显示加载动画
    }

    private async onRefreshClick() {
        if (this.isLoading) return;

        const type = this.leaderboardManager.getCurrentType();
        const period = this.leaderboardManager.getCurrentPeriod();
        
        // 清除缓存
        this.leaderboardManager.clearCacheByType(type);
        this.leaderboardManager.clearCacheByPeriod(period);
        
        // 重新加载
        await this.loadCurrentLeaderboard();
        this.showToast('排行榜已刷新', 'success');
    }

    private onBackClick() {
        this.node.active = false;
    }

    private showToast(message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') {
        if (this.toastUI) {
            this.toastUI.showToast(message, type);
        }
    }
}
