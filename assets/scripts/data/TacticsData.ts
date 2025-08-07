// 锦囊数据结构
export interface TacticsData {
    id: string;
    name: string;
    description: string;
    rarity: 'common' | 'rare' | 'epic' | 'legendary';
    type: 'attack' | 'defense' | 'buff' | 'debuff' | 'special';
    effect: TacticsEffect;
    unlockCondition?: string;
    icon: string;
    level: number;
    maxLevel: number;
    upgradeCost: number[];
}

// 锦囊效果接口
export interface TacticsEffect {
    type: 'damage' | 'heal' | 'buff' | 'debuff' | 'status' | 'special';
    value: number;
    duration: number;
    target: 'self' | 'enemy' | 'all' | 'random';
    condition?: string;
    attribute?: string;
    probability?: number;
}

// 锦囊管理器
export class TacticsManager {
    private static _instance: TacticsManager = null;
    private tactics: Map<string, TacticsData> = new Map();

    public static get instance(): TacticsManager {
        if (!TacticsManager._instance) {
            TacticsManager._instance = new TacticsManager();
        }
        return TacticsManager._instance;
    }

    constructor() {
        this.initTactics();
    }

    // 初始化锦囊数据
    private initTactics() {
        // 火计 - 攻击型锦囊
        this.tactics.set('tactics_001', {
            id: 'tactics_001',
            name: '火计',
            description: '对敌方造成火属性伤害，有概率造成灼烧效果',
            rarity: 'common',
            type: 'attack',
            effect: {
                type: 'damage',
                value: 50,
                duration: 0,
                target: 'enemy',
                probability: 0.8
            },
            icon: 'tactics_fire',
            level: 1,
            maxLevel: 5,
            upgradeCost: [100, 200, 400, 800, 1600]
        });

        // 水计 - 防御型锦囊
        this.tactics.set('tactics_002', {
            id: 'tactics_002',
            name: '水计',
            description: '降低敌人攻击力，并恢复自身生命值',
            rarity: 'common',
            type: 'defense',
            effect: {
                type: 'debuff',
                value: -10,
                duration: 3,
                target: 'enemy',
                attribute: 'attack'
            },
            icon: 'tactics_water',
            level: 1,
            maxLevel: 5,
            upgradeCost: [100, 200, 400, 800, 1600]
        });

        // 风计 - 速度型锦囊
        this.tactics.set('tactics_003', {
            id: 'tactics_003',
            name: '风计',
            description: '提升自身速度，增加闪避率',
            rarity: 'rare',
            type: 'buff',
            effect: {
                type: 'buff',
                value: 20,
                duration: 3,
                target: 'self',
                attribute: 'speed'
            },
            icon: 'tactics_wind',
            level: 1,
            maxLevel: 5,
            upgradeCost: [200, 400, 800, 1600, 3200]
        });

        // 雷计 - 暴击型锦囊
        this.tactics.set('tactics_004', {
            id: 'tactics_004',
            name: '雷计',
            description: '大幅提升暴击率和暴击伤害',
            rarity: 'rare',
            type: 'buff',
            effect: {
                type: 'buff',
                value: 0.15,
                duration: 2,
                target: 'self',
                attribute: 'critical'
            },
            icon: 'tactics_thunder',
            level: 1,
            maxLevel: 5,
            upgradeCost: [200, 400, 800, 1600, 3200]
        });

        // 土计 - 防御型锦囊
        this.tactics.set('tactics_005', {
            id: 'tactics_005',
            name: '土计',
            description: '大幅提升防御力，减少受到的伤害',
            rarity: 'epic',
            type: 'defense',
            effect: {
                type: 'buff',
                value: 30,
                duration: 4,
                target: 'self',
                attribute: 'defense'
            },
            icon: 'tactics_earth',
            level: 1,
            maxLevel: 5,
            upgradeCost: [500, 1000, 2000, 4000, 8000]
        });

        // 空城计 - 特殊型锦囊
        this.tactics.set('tactics_006', {
            id: 'tactics_006',
            name: '空城计',
            description: '有概率完全闪避敌人的攻击',
            rarity: 'legendary',
            type: 'special',
            effect: {
                type: 'special',
                value: 0.3,
                duration: 1,
                target: 'self',
                probability: 0.3
            },
            icon: 'tactics_empty_city',
            level: 1,
            maxLevel: 3,
            upgradeCost: [1000, 2000, 4000]
        });

        // 连环计 - 连击型锦囊
        this.tactics.set('tactics_007', {
            id: 'tactics_007',
            name: '连环计',
            description: '连续攻击敌人，每次攻击伤害递增',
            rarity: 'epic',
            type: 'attack',
            effect: {
                type: 'damage',
                value: 30,
                duration: 0,
                target: 'enemy',
                probability: 0.7
            },
            icon: 'tactics_chain',
            level: 1,
            maxLevel: 5,
            upgradeCost: [500, 1000, 2000, 4000, 8000]
        });

        // 美人计 - 控制型锦囊
        this.tactics.set('tactics_008', {
            id: 'tactics_008',
            name: '美人计',
            description: '有概率让敌人跳过一回合',
            rarity: 'legendary',
            type: 'debuff',
            effect: {
                type: 'status',
                value: 1,
                duration: 1,
                target: 'enemy',
                probability: 0.25
            },
            icon: 'tactics_beauty',
            level: 1,
            maxLevel: 3,
            upgradeCost: [1000, 2000, 4000]
        });
    }

    // 获取锦囊数据
    public getTactics(tacticsId: string): TacticsData | null {
        return this.tactics.get(tacticsId) || null;
    }

    // 获取所有锦囊
    public getAllTactics(): TacticsData[] {
        return Array.from(this.tactics.values());
    }

    // 根据稀有度获取锦囊
    public getTacticsByRarity(rarity: string): TacticsData[] {
        return this.getAllTactics().filter(tactics => tactics.rarity === rarity);
    }

    // 根据类型获取锦囊
    public getTacticsByType(type: string): TacticsData[] {
        return this.getAllTactics().filter(tactics => tactics.type === type);
    }

    // 获取用户可用的锦囊
    public getAvailableTactics(userLevel: number, userPower: number): TacticsData[] {
        return this.getAllTactics().filter(tactics => {
            if (tactics.unlockCondition) {
                // 检查解锁条件
                return this.checkUnlockCondition(tactics.unlockCondition, userLevel, userPower);
            }
            return true;
        });
    }

    // 检查解锁条件
    private checkUnlockCondition(condition: string, userLevel: number, userPower: number): boolean {
        // 简单的条件检查，可以根据需要扩展
        if (condition.includes('level')) {
            const requiredLevel = parseInt(condition.match(/level>=(\d+)/)?.[1] || '1');
            return userLevel >= requiredLevel;
        }
        if (condition.includes('power')) {
            const requiredPower = parseInt(condition.match(/power>=(\d+)/)?.[1] || '100');
            return userPower >= requiredPower;
        }
        return true;
    }

    // 升级锦囊
    public upgradeTactics(tacticsId: string, currentLevel: number): { success: boolean; newLevel: number; cost: number } {
        const tactics = this.getTactics(tacticsId);
        if (!tactics) {
            return { success: false, newLevel: currentLevel, cost: 0 };
        }

        if (currentLevel >= tactics.maxLevel) {
            return { success: false, newLevel: currentLevel, cost: 0 };
        }

        const cost = tactics.upgradeCost[currentLevel - 1];
        const newLevel = currentLevel + 1;

        return { success: true, newLevel, cost };
    }

    // 计算锦囊效果
    public calculateTacticsEffect(tactics: TacticsData, userLevel: number): TacticsEffect {
        const balanceManager = GameBalanceManager.instance;
        return balanceManager.calculateTacticsEffect(tactics, userLevel);
    }

    // 获取稀有度颜色
    public getRarityColor(rarity: string): string {
        const colors = {
            'common': '#FFFFFF',
            'rare': '#00FF00',
            'epic': '#FF00FF',
            'legendary': '#FFD700'
        };
        return colors[rarity] || '#FFFFFF';
    }

    // 获取稀有度名称
    public getRarityName(rarity: string): string {
        const names = {
            'common': '普通',
            'rare': '稀有',
            'epic': '史诗',
            'legendary': '传说'
        };
        return names[rarity] || '未知';
    }

    // 获取类型名称
    public getTypeName(type: string): string {
        const names = {
            'attack': '攻击',
            'defense': '防御',
            'buff': '增益',
            'debuff': '减益',
            'special': '特殊'
        };
        return names[type] || '未知';
    }
}
