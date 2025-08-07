// 游戏数值平衡配置
export interface GameBalanceConfig {
    // 基础属性配置
    baseAttributes: BaseAttributeConfig;
    
    // 等级成长配置
    levelGrowth: LevelGrowthConfig;
    
    // 战斗公式配置
    battleFormulas: BattleFormulaConfig;
    
    // 锦囊效果配置
    tacticsEffects: TacticsEffectConfig;
    
    // 关卡难度配置
    levelDifficulty: LevelDifficultyConfig;
    
    // 奖励配置
    rewards: RewardConfig;
    
    // 经济系统配置
    economy: EconomyConfig;
}

// 基础属性配置
export interface BaseAttributeConfig {
    // 初始属性
    initialStats: {
        hp: number;
        attack: number;
        defense: number;
        speed: number;
        critical: number;
        criticalDamage: number;
        dodge: number;
        hit: number;
    };
    
    // 属性上限
    maxStats: {
        hp: number;
        attack: number;
        defense: number;
        speed: number;
        critical: number;
        criticalDamage: number;
        dodge: number;
        hit: number;
    };
    
    // 战力计算公式权重
    powerWeights: {
        hp: number;
        attack: number;
        defense: number;
        speed: number;
        critical: number;
        criticalDamage: number;
        dodge: number;
        hit: number;
    };
}

// 等级成长配置
export interface LevelGrowthConfig {
    // 每级属性增长
    statGains: {
        hp: number;
        attack: number;
        defense: number;
        speed: number;
        critical: number;
        criticalDamage: number;
        dodge: number;
        hit: number;
    };
    
    // 经验值需求
    expRequirements: number[];
    
    // 最大等级
    maxLevel: number;
}

// 战斗公式配置
export interface BattleFormulaConfig {
    // 基础伤害公式
    baseDamage: {
        minDamage: number;
        attackWeight: number;
        defenseWeight: number;
    };
    
    // 暴击系统
    critical: {
        baseCriticalRate: number;
        baseCriticalDamage: number;
        maxCriticalRate: number;
        maxCriticalDamage: number;
    };
    
    // 闪避系统
    dodge: {
        baseDodgeRate: number;
        maxDodgeRate: number;
        hitPenalty: number;
    };
    
    // 命中系统
    hit: {
        baseHitRate: number;
        maxHitRate: number;
        dodgePenalty: number;
    };
    
    // 技能效果
    skill: {
        powerMultiplier: number;
        accuracyMultiplier: number;
        cooldownReduction: number;
    };
}

// 锦囊效果配置
export interface TacticsEffectConfig {
    // 效果强度系数
    effectMultipliers: {
        damage: number;
        heal: number;
        buff: number;
        debuff: number;
        status: number;
    };
    
    // 稀有度加成
    rarityMultipliers: {
        common: number;
        rare: number;
        epic: number;
        legendary: number;
    };
    
    // 等级加成
    levelMultipliers: number[];
    
    // 效果持续时间
    durationLimits: {
        min: number;
        max: number;
    };
}

// 关卡难度配置
export interface LevelDifficultyConfig {
    // 难度系数
    difficultyMultipliers: {
        easy: number;
        normal: number;
        hard: number;
        expert: number;
    };
    
    // 敌人属性增长
    enemyStatGrowth: {
        hp: number;
        attack: number;
        defense: number;
        speed: number;
    };
    
    // 关卡奖励系数
    rewardMultipliers: {
        easy: number;
        normal: number;
        hard: number;
        expert: number;
    };
}

// 奖励配置
export interface RewardConfig {
    // 基础奖励
    baseRewards: {
        gold: number;
        exp: number;
        grain: number;
    };
    
    // 奖励增长
    rewardGrowth: {
        gold: number;
        exp: number;
        grain: number;
    };
    
    // 锦囊掉落率
    tacticsDropRates: {
        common: number;
        rare: number;
        epic: number;
        legendary: number;
    };
}

// 经济系统配置
export interface EconomyConfig {
    // 体力系统
    energy: {
        maxEnergy: number;
        recoveryTime: number; // 秒
        recoveryAmount: number;
    };
    
    // 粮草系统
    grain: {
        maxGrain: number;
        dailyLimit: number;
        battleCost: number;
    };
    
    // 商城价格
    shop: {
        energyPrice: number;
        grainPrice: number;
        tacticsPrice: number;
    };
}

// 游戏平衡管理器
export class GameBalanceManager {
    private static _instance: GameBalanceManager = null;
    private config: GameBalanceConfig;

    public static get instance(): GameBalanceManager {
        if (!GameBalanceManager._instance) {
            GameBalanceManager._instance = new GameBalanceManager();
        }
        return GameBalanceManager._instance;
    }

    constructor() {
        this.initConfig();
    }

    // 初始化配置
    private initConfig() {
        this.config = {
            baseAttributes: {
                initialStats: {
                    hp: 100,
                    attack: 20,
                    defense: 10,
                    speed: 15,
                    critical: 0.05,
                    criticalDamage: 1.5,
                    dodge: 0.02,
                    hit: 0.8
                },
                maxStats: {
                    hp: 10000,
                    attack: 1000,
                    defense: 500,
                    speed: 200,
                    critical: 0.5,
                    criticalDamage: 3.0,
                    dodge: 0.3,
                    hit: 0.95
                },
                powerWeights: {
                    hp: 0.1,
                    attack: 2.0,
                    defense: 1.5,
                    speed: 1.0,
                    critical: 100,
                    criticalDamage: 50,
                    dodge: 100,
                    hit: 50
                }
            },
            levelGrowth: {
                statGains: {
                    hp: 20,
                    attack: 5,
                    defense: 3,
                    speed: 2,
                    critical: 0.005,
                    criticalDamage: 0.01,
                    dodge: 0.003,
                    hit: 0.002
                },
                expRequirements: [0, 100, 250, 450, 700, 1000, 1350, 1750, 2200, 2700],
                maxLevel: 100
            },
            battleFormulas: {
                baseDamage: {
                    minDamage: 1,
                    attackWeight: 1.0,
                    defenseWeight: 0.5
                },
                critical: {
                    baseCriticalRate: 0.05,
                    baseCriticalDamage: 1.5,
                    maxCriticalRate: 0.5,
                    maxCriticalDamage: 3.0
                },
                dodge: {
                    baseDodgeRate: 0.02,
                    maxDodgeRate: 0.3,
                    hitPenalty: 0.1
                },
                hit: {
                    baseHitRate: 0.8,
                    maxHitRate: 0.95,
                    dodgePenalty: 0.05
                },
                skill: {
                    powerMultiplier: 1.0,
                    accuracyMultiplier: 1.0,
                    cooldownReduction: 0.1
                }
            },
            tacticsEffects: {
                effectMultipliers: {
                    damage: 1.0,
                    heal: 1.0,
                    buff: 1.0,
                    debuff: 1.0,
                    status: 1.0
                },
                rarityMultipliers: {
                    common: 1.0,
                    rare: 1.5,
                    epic: 2.0,
                    legendary: 3.0
                },
                levelMultipliers: [1.0, 1.2, 1.4, 1.6, 1.8],
                durationLimits: {
                    min: 1,
                    max: 5
                }
            },
            levelDifficulty: {
                difficultyMultipliers: {
                    easy: 0.8,
                    normal: 1.0,
                    hard: 1.3,
                    expert: 1.6
                },
                enemyStatGrowth: {
                    hp: 1.2,
                    attack: 1.15,
                    defense: 1.1,
                    speed: 1.05
                },
                rewardMultipliers: {
                    easy: 0.8,
                    normal: 1.0,
                    hard: 1.3,
                    expert: 1.6
                }
            },
            rewards: {
                baseRewards: {
                    gold: 100,
                    exp: 50,
                    grain: 5
                },
                rewardGrowth: {
                    gold: 20,
                    exp: 10,
                    grain: 1
                },
                tacticsDropRates: {
                    common: 0.3,
                    rare: 0.15,
                    epic: 0.05,
                    legendary: 0.01
                }
            },
            economy: {
                energy: {
                    maxEnergy: 100,
                    recoveryTime: 300, // 5分钟
                    recoveryAmount: 1
                },
                grain: {
                    maxGrain: 1000,
                    dailyLimit: 100,
                    battleCost: 5
                },
                shop: {
                    energyPrice: 10,
                    grainPrice: 5,
                    tacticsPrice: 100
                }
            }
        };
    }

    // 获取配置
    public getConfig(): GameBalanceConfig {
        return this.config;
    }

    // 计算等级属性
    public calculateLevelStats(level: number): any {
        const { initialStats, statGains } = this.config.baseAttributes;
        const { maxStats } = this.config.baseAttributes;
        
        const stats = {};
        Object.keys(initialStats).forEach(key => {
            const baseValue = initialStats[key];
            const growth = statGains[key];
            const maxValue = maxStats[key];
            
            let value = baseValue + (level - 1) * growth;
            value = Math.min(value, maxValue);
            
            stats[key] = value;
        });
        
        return stats;
    }

    // 计算战力值
    public calculatePower(stats: any): number {
        const { powerWeights } = this.config.baseAttributes;
        let power = 0;
        
        Object.keys(stats).forEach(key => {
            if (powerWeights[key]) {
                power += stats[key] * powerWeights[key];
            }
        });
        
        return Math.floor(power);
    }

    // 计算战斗伤害
    public calculateDamage(attacker: any, defender: any, skill?: any): number {
        const { baseDamage } = this.config.battleFormulas;
        
        let damage = attacker.attack * baseDamage.attackWeight - 
                    defender.defense * baseDamage.defenseWeight;
        
        damage = Math.max(baseDamage.minDamage, damage);
        
        // 技能加成
        if (skill) {
            damage *= skill.power / 100;
        }
        
        return Math.floor(damage);
    }

    // 计算锦囊效果
    public calculateTacticsEffect(tactics: any, userLevel: number): any {
        const { effectMultipliers, rarityMultipliers, levelMultipliers } = this.config.tacticsEffects;
        
        const effect = { ...tactics.effect };
        const rarityMultiplier = rarityMultipliers[tactics.rarity] || 1.0;
        const levelMultiplier = levelMultipliers[tactics.level - 1] || 1.0;
        const effectMultiplier = effectMultipliers[effect.type] || 1.0;
        
        effect.value = Math.floor(effect.value * rarityMultiplier * levelMultiplier * effectMultiplier);
        
        return effect;
    }

    // 计算关卡奖励
    public calculateLevelRewards(levelId: number, difficulty: string): any {
        const { baseRewards, rewardGrowth } = this.config.rewards;
        const { rewardMultipliers } = this.config.levelDifficulty;
        
        const multiplier = rewardMultipliers[difficulty] || 1.0;
        const levelBonus = (levelId - 1) * 0.1;
        
        const rewards = {};
        Object.keys(baseRewards).forEach(key => {
            const baseValue = baseRewards[key];
            const growth = rewardGrowth[key];
            const value = (baseValue + (levelId - 1) * growth) * multiplier * (1 + levelBonus);
            rewards[key] = Math.floor(value);
        });
        
        return rewards;
    }

    // 验证数值平衡
    public validateBalance(): string[] {
        const issues = [];
        
        // 检查属性上限
        const { maxStats } = this.config.baseAttributes;
        Object.keys(maxStats).forEach(key => {
            if (maxStats[key] <= 0) {
                issues.push(`属性上限错误: ${key} = ${maxStats[key]}`);
            }
        });
        
        // 检查成长系数
        const { statGains } = this.config.levelGrowth;
        Object.keys(statGains).forEach(key => {
            if (statGains[key] < 0) {
                issues.push(`属性成长错误: ${key} = ${statGains[key]}`);
            }
        });
        
        // 检查战斗公式
        const { battleFormulas } = this.config;
        if (battleFormulas.baseDamage.minDamage <= 0) {
            issues.push('最小伤害必须大于0');
        }
        
        // 检查锦囊效果
        const { tacticsEffects } = this.config;
        Object.keys(tacticsEffects.effectMultipliers).forEach(key => {
            if (tacticsEffects.effectMultipliers[key] <= 0) {
                issues.push(`锦囊效果系数错误: ${key} = ${tacticsEffects.effectMultipliers[key]}`);
            }
        });
        
        return issues;
    }

    // 导出配置
    public exportConfig(): string {
        return JSON.stringify(this.config, null, 2);
    }

    // 导入配置
    public importConfig(configJson: string): boolean {
        try {
            const config = JSON.parse(configJson);
            this.config = config;
            return true;
        } catch (error) {
            console.error('配置导入失败:', error);
            return false;
        }
    }
}
