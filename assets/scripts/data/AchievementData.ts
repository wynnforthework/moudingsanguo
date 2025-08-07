import { _decorator, Component } from 'cc';

export enum AchievementType {
    BATTLE = 'battle',           // 战斗相关
    LEVEL = 'level',             // 等级相关
    COLLECTION = 'collection',   // 收集相关
    SOCIAL = 'social',           // 社交相关
    DAILY = 'daily',            // 日常相关
    SPECIAL = 'special'          // 特殊成就
}

export enum AchievementRarity {
    COMMON = 'common',      // 普通
    RARE = 'rare',          // 稀有
    EPIC = 'epic',          // 史诗
    LEGENDARY = 'legendary' // 传说
}

export interface AchievementCondition {
    type: string;           // 条件类型
    target: number;         // 目标值
    current: number;        // 当前值
    description: string;    // 条件描述
}

export interface AchievementReward {
    type: string;           // 奖励类型
    itemId: string;         // 物品ID
    amount: number;         // 数量
    description: string;    // 奖励描述
}

export interface AchievementData {
    id: string;                     // 成就ID
    name: string;                   // 成就名称
    description: string;            // 成就描述
    type: AchievementType;          // 成就类型
    rarity: AchievementRarity;      // 稀有度
    icon: string;                   // 图标
    conditions: AchievementCondition[]; // 完成条件
    rewards: AchievementReward[];   // 奖励
    isCompleted: boolean;           // 是否完成
    completedAt?: number;           // 完成时间
    progress: number;               // 进度百分比
    points: number;                 // 成就点数
}

@ccclass('AchievementManager')
export class AchievementManager extends Component {
    private static instance: AchievementManager = null;
    private achievements: Map<string, AchievementData> = new Map();
    private userAchievements: Map<string, AchievementData> = new Map();

    public static getInstance(): AchievementManager {
        if (!AchievementManager.instance) {
            AchievementManager.instance = new AchievementManager();
        }
        return AchievementManager.instance;
    }

    onLoad() {
        if (AchievementManager.instance === null) {
            AchievementManager.instance = this;
            this.initAchievementData();
        }
    }

    private initAchievementData() {
        // 战斗成就
        this.addAchievement({
            id: 'battle_win_1',
            name: '初战告捷',
            description: '赢得第一场战斗',
            type: AchievementType.BATTLE,
            rarity: AchievementRarity.COMMON,
            icon: 'battle_win',
            conditions: [{
                type: 'battle_win',
                target: 1,
                current: 0,
                description: '赢得1场战斗'
            }],
            rewards: [{
                type: 'gold',
                itemId: 'gold',
                amount: 100,
                description: '获得100金币'
            }],
            isCompleted: false,
            progress: 0,
            points: 10
        });

        this.addAchievement({
            id: 'battle_win_10',
            name: '百战不殆',
            description: '赢得10场战斗',
            type: AchievementType.BATTLE,
            rarity: AchievementRarity.RARE,
            icon: 'battle_win',
            conditions: [{
                type: 'battle_win',
                target: 10,
                current: 0,
                description: '赢得10场战斗'
            }],
            rewards: [{
                type: 'gold',
                itemId: 'gold',
                amount: 500,
                description: '获得500金币'
            }, {
                type: 'tactics',
                itemId: 'tactics_rare',
                amount: 1,
                description: '获得稀有锦囊'
            }],
            isCompleted: false,
            progress: 0,
            points: 50
        });

        // 等级成就
        this.addAchievement({
            id: 'level_10',
            name: '初出茅庐',
            description: '达到10级',
            type: AchievementType.LEVEL,
            rarity: AchievementRarity.COMMON,
            icon: 'level_up',
            conditions: [{
                type: 'level',
                target: 10,
                current: 0,
                description: '达到10级'
            }],
            rewards: [{
                type: 'exp',
                itemId: 'exp',
                amount: 1000,
                description: '获得1000经验'
            }],
            isCompleted: false,
            progress: 0,
            points: 20
        });

        // 收集成就
        this.addAchievement({
            id: 'tactics_collect_5',
            name: '锦囊妙计',
            description: '收集5个锦囊',
            type: AchievementType.COLLECTION,
            rarity: AchievementRarity.RARE,
            icon: 'tactics_collect',
            conditions: [{
                type: 'tactics_collect',
                target: 5,
                current: 0,
                description: '收集5个锦囊'
            }],
            rewards: [{
                type: 'tactics',
                itemId: 'tactics_epic',
                amount: 1,
                description: '获得史诗锦囊'
            }],
            isCompleted: false,
            progress: 0,
            points: 30
        });

        // 社交成就
        this.addAchievement({
            id: 'pvp_win_1',
            name: '竞技新手',
            description: '赢得第一场PVP战斗',
            type: AchievementType.SOCIAL,
            rarity: AchievementRarity.COMMON,
            icon: 'pvp_win',
            conditions: [{
                type: 'pvp_win',
                target: 1,
                current: 0,
                description: '赢得1场PVP战斗'
            }],
            rewards: [{
                type: 'gold',
                itemId: 'gold',
                amount: 200,
                description: '获得200金币'
            }],
            isCompleted: false,
            progress: 0,
            points: 25
        });

        // 日常成就
        this.addAchievement({
            id: 'daily_login_7',
            name: '持之以恒',
            description: '连续登录7天',
            type: AchievementType.DAILY,
            rarity: AchievementRarity.EPIC,
            icon: 'daily_login',
            conditions: [{
                type: 'daily_login',
                target: 7,
                current: 0,
                description: '连续登录7天'
            }],
            rewards: [{
                type: 'gold',
                itemId: 'gold',
                amount: 1000,
                description: '获得1000金币'
            }, {
                type: 'tactics',
                itemId: 'tactics_legendary',
                amount: 1,
                description: '获得传说锦囊'
            }],
            isCompleted: false,
            progress: 0,
            points: 100
        });

        // 特殊成就
        this.addAchievement({
            id: 'first_purchase',
            name: '初次消费',
            description: '完成第一次购买',
            type: AchievementType.SPECIAL,
            rarity: AchievementRarity.RARE,
            icon: 'purchase',
            conditions: [{
                type: 'purchase',
                target: 1,
                current: 0,
                description: '完成1次购买'
            }],
            rewards: [{
                type: 'gold',
                itemId: 'gold',
                amount: 300,
                description: '获得300金币'
            }],
            isCompleted: false,
            progress: 0,
            points: 40
        });
    }

    public addAchievement(achievement: AchievementData) {
        this.achievements.set(achievement.id, achievement);
    }

    public getAchievement(id: string): AchievementData | null {
        return this.achievements.get(id) || null;
    }

    public getAllAchievements(): AchievementData[] {
        return Array.from(this.achievements.values());
    }

    public getAchievementsByType(type: AchievementType): AchievementData[] {
        return this.getAllAchievements().filter(a => a.type === type);
    }

    public getCompletedAchievements(): AchievementData[] {
        return this.getAllAchievements().filter(a => a.isCompleted);
    }

    public getIncompleteAchievements(): AchievementData[] {
        return this.getAllAchievements().filter(a => !a.isCompleted);
    }

    public getUserAchievements(): AchievementData[] {
        return Array.from(this.userAchievements.values());
    }

    public updateProgress(achievementId: string, conditionType: string, value: number): boolean {
        const achievement = this.achievements.get(achievementId);
        if (!achievement) return false;

        const condition = achievement.conditions.find(c => c.type === conditionType);
        if (!condition) return false;

        condition.current = Math.min(condition.current + value, condition.target);
        achievement.progress = this.calculateProgress(achievement);

        // 检查是否完成
        if (this.checkCompletion(achievement)) {
            this.completeAchievement(achievementId);
            return true;
        }

        return false;
    }

    private calculateProgress(achievement: AchievementData): number {
        let totalProgress = 0;
        let totalConditions = achievement.conditions.length;

        for (const condition of achievement.conditions) {
            totalProgress += Math.min(condition.current / condition.target, 1);
        }

        return Math.round((totalProgress / totalConditions) * 100);
    }

    private checkCompletion(achievement: AchievementData): boolean {
        return achievement.conditions.every(condition => condition.current >= condition.target);
    }

    private completeAchievement(achievementId: string) {
        const achievement = this.achievements.get(achievementId);
        if (!achievement || achievement.isCompleted) return;

        achievement.isCompleted = true;
        achievement.completedAt = Date.now();
        achievement.progress = 100;

        // 添加到用户成就
        this.userAchievements.set(achievementId, { ...achievement });

        // 应用奖励
        this.applyRewards(achievement);

        console.log(`成就完成: ${achievement.name}`);
    }

    private applyRewards(achievement: AchievementData) {
        for (const reward of achievement.rewards) {
            // 这里应该调用GameManager来应用奖励
            console.log(`获得奖励: ${reward.description}`);
        }
    }

    public getTotalPoints(): number {
        return this.getCompletedAchievements().reduce((total, achievement) => total + achievement.points, 0);
    }

    public getCompletionRate(): number {
        const total = this.achievements.size;
        const completed = this.getCompletedAchievements().length;
        return total > 0 ? Math.round((completed / total) * 100) : 0;
    }

    public getAchievementsByRarity(rarity: AchievementRarity): AchievementData[] {
        return this.getAllAchievements().filter(a => a.rarity === rarity);
    }

    public getRecentCompleted(limit: number = 5): AchievementData[] {
        return this.getCompletedAchievements()
            .sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0))
            .slice(0, limit);
    }

    public resetProgress(achievementId: string) {
        const achievement = this.achievements.get(achievementId);
        if (!achievement) return;

        for (const condition of achievement.conditions) {
            condition.current = 0;
        }
        achievement.progress = 0;
    }

    public loadUserAchievements(userAchievements: AchievementData[]) {
        this.userAchievements.clear();
        for (const achievement of userAchievements) {
            this.userAchievements.set(achievement.id, achievement);
            
            // 更新主成就数据
            const mainAchievement = this.achievements.get(achievement.id);
            if (mainAchievement) {
                mainAchievement.isCompleted = achievement.isCompleted;
                mainAchievement.completedAt = achievement.completedAt;
                mainAchievement.progress = achievement.progress;
                mainAchievement.conditions = achievement.conditions;
            }
        }
    }
}
