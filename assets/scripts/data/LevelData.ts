// 关卡数据结构
export interface LevelData {
    id: number;
    name: string;
    description: string;
    type: 'normal' | 'boss' | 'special';
    difficulty: 'easy' | 'normal' | 'hard' | 'expert';
    requiredLevel: number;
    requiredPower: number;
    energyCost: number;
    rewards: Reward[];
    enemies: EnemyData[];
    tactics: TacticsData[];
    background: string;
    music: string;
}

// 敌人数据结构
export interface EnemyData {
    id: string;
    name: string;
    level: number;
    hp: number;
    attack: number;
    defense: number;
    speed: number;
    skills: SkillData[];
    ai: 'aggressive' | 'defensive' | 'balanced' | 'random';
    position: { x: number; y: number };
    sprite: string;
}

// 技能数据结构
export interface SkillData {
    id: string;
    name: string;
    description: string;
    type: 'attack' | 'defense' | 'buff' | 'debuff' | 'heal';
    power: number;
    accuracy: number;
    cooldown: number;
    range: number;
    effects: EffectData[];
}

// 效果数据结构
export interface EffectData {
    type: 'damage' | 'heal' | 'buff' | 'debuff' | 'status';
    value: number;
    duration: number;
    target: 'self' | 'enemy' | 'all';
    condition?: string;
}

// 锦囊数据结构
export interface TacticsData {
    id: string;
    name: string;
    description: string;
    rarity: 'common' | 'rare' | 'epic' | 'legendary';
    effect: EffectData;
    unlockCondition?: string;
}

// 奖励数据结构
export interface Reward {
    type: 'gold' | 'exp' | 'grain' | 'tactics' | 'item';
    amount: number;
    itemId?: string;
    probability: number;
}

// 关卡配置管理器
export class LevelManager {
    private static _instance: LevelManager = null;
    private levels: Map<number, LevelData> = new Map();

    public static get instance(): LevelManager {
        if (!LevelManager._instance) {
            LevelManager._instance = new LevelManager();
        }
        return LevelManager._instance;
    }

    constructor() {
        this.initLevels();
    }

    // 初始化关卡数据
    private initLevels() {
        // 关卡1：新手教程
        this.levels.set(1, {
            id: 1,
            name: '新手教程',
            description: '学习基本战斗操作',
            type: 'normal',
            difficulty: 'easy',
            requiredLevel: 1,
            requiredPower: 50,
            energyCost: 5,
            rewards: [
                { type: 'gold', amount: 100, probability: 1 },
                { type: 'exp', amount: 50, probability: 1 },
                { type: 'tactics', amount: 1, itemId: 'tactics_001', probability: 0.3 }
            ],
            enemies: [
                {
                    id: 'enemy_001',
                    name: '训练兵',
                    level: 1,
                    hp: 100,
                    attack: 20,
                    defense: 10,
                    speed: 15,
                    skills: [
                        {
                            id: 'skill_001',
                            name: '基础攻击',
                            description: '对敌人造成基础伤害',
                            type: 'attack',
                            power: 20,
                            accuracy: 90,
                            cooldown: 0,
                            range: 1,
                            effects: [
                                {
                                    type: 'damage',
                                    value: 20,
                                    duration: 0,
                                    target: 'enemy'
                                }
                            ]
                        }
                    ],
                    ai: 'balanced',
                    position: { x: 0, y: 0 },
                    sprite: 'enemy_001'
                }
            ],
            tactics: [
                {
                    id: 'tactics_001',
                    name: '火计',
                    description: '对敌方造成火属性伤害',
                    rarity: 'common',
                    effect: {
                        type: 'damage',
                        value: 50,
                        duration: 0,
                        target: 'enemy'
                    }
                }
            ],
            background: 'bg_level_001',
            music: 'bgm_level_001'
        });

        // 关卡2：初级挑战
        this.levels.set(2, {
            id: 2,
            name: '初级挑战',
            description: '面对更强大的敌人',
            type: 'normal',
            difficulty: 'normal',
            requiredLevel: 2,
            requiredPower: 100,
            energyCost: 8,
            rewards: [
                { type: 'gold', amount: 200, probability: 1 },
                { type: 'exp', amount: 100, probability: 1 },
                { type: 'grain', amount: 10, probability: 1 },
                { type: 'tactics', amount: 1, itemId: 'tactics_002', probability: 0.5 }
            ],
            enemies: [
                {
                    id: 'enemy_002',
                    name: '精锐兵',
                    level: 2,
                    hp: 150,
                    attack: 30,
                    defense: 15,
                    speed: 20,
                    skills: [
                        {
                            id: 'skill_002',
                            name: '连击',
                            description: '连续攻击敌人',
                            type: 'attack',
                            power: 25,
                            accuracy: 85,
                            cooldown: 2,
                            range: 1,
                            effects: [
                                {
                                    type: 'damage',
                                    value: 25,
                                    duration: 0,
                                    target: 'enemy'
                                }
                            ]
                        }
                    ],
                    ai: 'aggressive',
                    position: { x: 0, y: 0 },
                    sprite: 'enemy_002'
                }
            ],
            tactics: [
                {
                    id: 'tactics_002',
                    name: '水计',
                    description: '降低敌人攻击力',
                    rarity: 'common',
                    effect: {
                        type: 'debuff',
                        value: -10,
                        duration: 3,
                        target: 'enemy'
                    }
                }
            ],
            background: 'bg_level_002',
            music: 'bgm_level_002'
        });
    }

    // 获取关卡数据
    public getLevel(levelId: number): LevelData | null {
        return this.levels.get(levelId) || null;
    }

    // 获取所有关卡
    public getAllLevels(): LevelData[] {
        return Array.from(this.levels.values());
    }

    // 获取用户可解锁的关卡
    public getUnlockedLevels(userLevel: number, userPower: number): LevelData[] {
        return this.getAllLevels().filter(level => 
            level.requiredLevel <= userLevel && level.requiredPower <= userPower
        );
    }

    // 检查关卡是否可解锁
    public canUnlockLevel(levelId: number, userLevel: number, userPower: number): boolean {
        const level = this.getLevel(levelId);
        if (!level) return false;
        
        return level.requiredLevel <= userLevel && level.requiredPower <= userPower;
    }

    // 获取关卡奖励
    public getLevelRewards(levelId: number): Reward[] {
        const level = this.getLevel(levelId);
        return level ? level.rewards : [];
    }

    // 获取关卡敌人
    public getLevelEnemies(levelId: number): EnemyData[] {
        const level = this.getLevel(levelId);
        return level ? level.enemies : [];
    }

    // 获取关卡锦囊
    public getLevelTactics(levelId: number): TacticsData[] {
        const level = this.getLevel(levelId);
        return level ? level.tactics : [];
    }
}
