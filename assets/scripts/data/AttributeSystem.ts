import { GameBalanceManager } from './GameBalanceData';

// 基础属性接口
export interface BaseAttributes {
    hp: number;        // 生命值
    attack: number;    // 攻击力
    defense: number;   // 防御力
    speed: number;     // 速度
    critical: number;  // 暴击率
    criticalDamage: number; // 暴击伤害
    dodge: number;     // 闪避率
    hit: number;       // 命中率
}

// 扩展属性接口
export interface ExtendedAttributes extends BaseAttributes {
    level: number;     // 等级
    exp: number;       // 经验值
    maxHp: number;     // 最大生命值
    power: number;     // 战力值
    energy: number;    // 体力值
    maxEnergy: number; // 最大体力值
}

// 属性计算器
export class AttributeCalculator {
    // 计算战力值
    public static calculatePower(attributes: BaseAttributes): number {
        const balanceManager = GameBalanceManager.instance;
        return balanceManager.calculatePower(attributes);
    }

    // 计算等级提升后的属性
    public static calculateLevelUpAttributes(currentLevel: number, currentExp: number, expGain: number): {
        newLevel: number;
        newExp: number;
        attributeGain: Partial<BaseAttributes>;
    } {
        const expRequired = this.getExpRequired(currentLevel);
        let newLevel = currentLevel;
        let newExp = currentExp + expGain;
        const attributeGain: Partial<BaseAttributes> = {};

        // 检查是否可以升级
        while (newExp >= expRequired && newLevel < 100) {
            newExp -= expRequired;
            newLevel++;
            
            // 计算属性提升
            const levelGain = this.getLevelUpGain(newLevel);
            Object.keys(levelGain).forEach(key => {
                attributeGain[key] = (attributeGain[key] || 0) + levelGain[key];
            });
        }

        return {
            newLevel,
            newExp,
            attributeGain
        };
    }

    // 获取升级所需经验
    private static getExpRequired(level: number): number {
        return Math.floor(100 * Math.pow(1.2, level - 1));
    }

    // 获取升级属性提升
    private static getLevelUpGain(level: number): Partial<BaseAttributes> {
        return {
            hp: Math.floor(10 + level * 2),
            attack: Math.floor(5 + level * 1.5),
            defense: Math.floor(3 + level * 1.2),
            speed: Math.floor(2 + level * 0.8),
            critical: Math.min(0.5, 0.05 + level * 0.005),
            criticalDamage: Math.min(2.0, 1.5 + level * 0.01),
            dodge: Math.min(0.3, 0.02 + level * 0.003),
            hit: Math.min(0.95, 0.8 + level * 0.002)
        };
    }

    // 计算装备加成
    public static calculateEquipmentBonus(equipment: any[]): Partial<BaseAttributes> {
        const bonus: Partial<BaseAttributes> = {};
        
        equipment.forEach(item => {
            if (item.attributes) {
                Object.keys(item.attributes).forEach(key => {
                    bonus[key] = (bonus[key] || 0) + item.attributes[key];
                });
            }
        });
        
        return bonus;
    }

    // 计算锦囊加成
    public static calculateTacticsBonus(tactics: any[]): Partial<BaseAttributes> {
        const bonus: Partial<BaseAttributes> = {};
        
        tactics.forEach(tactic => {
            if (tactic.effect && tactic.effect.type === 'buff') {
                const target = tactic.effect.target;
                const value = tactic.effect.value;
                
                if (target === 'self' || target === 'all') {
                    bonus[tactic.effect.attribute] = (bonus[tactic.effect.attribute] || 0) + value;
                }
            }
        });
        
        return bonus;
    }

    // 计算最终属性
    public static calculateFinalAttributes(
        baseAttributes: BaseAttributes,
        equipmentBonus: Partial<BaseAttributes> = {},
        tacticsBonus: Partial<BaseAttributes> = {}
    ): BaseAttributes {
        const final: BaseAttributes = { ...baseAttributes };
        
        // 合并装备加成
        Object.keys(equipmentBonus).forEach(key => {
            final[key] = (final[key] || 0) + equipmentBonus[key];
        });
        
        // 合并锦囊加成
        Object.keys(tacticsBonus).forEach(key => {
            final[key] = (final[key] || 0) + tacticsBonus[key];
        });
        
        return final;
    }
}

// 属性管理器
export class AttributeManager {
    private static _instance: AttributeManager = null;
    
    public static get instance(): AttributeManager {
        if (!AttributeManager._instance) {
            AttributeManager._instance = new AttributeManager();
        }
        return AttributeManager._instance;
    }

    // 获取用户当前属性
    public getUserAttributes(userData: any): ExtendedAttributes {
        const balanceManager = GameBalanceManager.instance;
        const baseAttributes = balanceManager.calculateLevelStats(userData.level);

        // 计算装备和锦囊加成
        const equipmentBonus = AttributeCalculator.calculateEquipmentBonus(userData.equipment || []);
        const tacticsBonus = AttributeCalculator.calculateTacticsBonus(userData.tactics || []);
        
        // 计算最终属性
        const finalAttributes = AttributeCalculator.calculateFinalAttributes(
            baseAttributes,
            equipmentBonus,
            tacticsBonus
        );

        // 计算战力
        const power = AttributeCalculator.calculatePower(finalAttributes);

        return {
            ...finalAttributes,
            level: userData.level,
            exp: userData.exp,
            maxHp: finalAttributes.hp,
            power,
            energy: userData.energy,
            maxEnergy: balanceManager.getConfig().economy.energy.maxEnergy
        };
    }

    // 处理经验值获得
    public processExpGain(userData: any, expGain: number): {
        newLevel: number;
        newExp: number;
        attributeGain: Partial<BaseAttributes>;
        levelUp: boolean;
    } {
        const result = AttributeCalculator.calculateLevelUpAttributes(
            userData.level,
            userData.exp,
            expGain
        );

        return {
            newLevel: result.newLevel,
            newExp: result.newExp,
            attributeGain: result.attributeGain,
            levelUp: result.newLevel > userData.level
        };
    }

    // 计算战斗伤害
    public calculateDamage(attacker: BaseAttributes, defender: BaseAttributes, skill?: any): number {
        let baseDamage = attacker.attack - defender.defense;
        
        // 确保最小伤害
        baseDamage = Math.max(1, baseDamage);
        
        // 暴击判定
        const isCritical = Math.random() < attacker.critical;
        const criticalMultiplier = isCritical ? attacker.criticalDamage : 1;
        
        // 闪避判定
        const isDodged = Math.random() < defender.dodge;
        if (isDodged) {
            return 0;
        }
        
        // 命中判定
        const isHit = Math.random() < attacker.hit;
        if (!isHit) {
            return 0;
        }
        
        // 技能加成
        let skillMultiplier = 1;
        if (skill) {
            skillMultiplier = skill.power / 100;
        }
        
        const finalDamage = Math.floor(baseDamage * criticalMultiplier * skillMultiplier);
        
        return Math.max(1, finalDamage);
    }

    // 计算治疗效果
    public calculateHeal(healer: BaseAttributes, target: BaseAttributes, skill: any): number {
        let baseHeal = healer.attack * 0.5;
        
        // 技能加成
        const skillMultiplier = skill.power / 100;
        const finalHeal = Math.floor(baseHeal * skillMultiplier);
        
        // 不能超过最大生命值
        const maxHeal = target.maxHp - target.hp;
        
        return Math.min(finalHeal, maxHeal);
    }
}
