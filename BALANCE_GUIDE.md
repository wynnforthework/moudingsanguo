# 谋定三国 - 数值平衡指南

## 概述

本文档详细说明了《谋定三国》游戏的数值平衡系统，包括属性计算、战斗公式、锦囊效果等核心数值的设计理念和调整方法。

## 核心系统

### 1. 属性系统

#### 基础属性
- **HP (生命值)**: 角色的生存能力
- **Attack (攻击力)**: 造成伤害的基础属性
- **Defense (防御力)**: 减少受到的伤害
- **Speed (速度)**: 影响行动顺序和闪避
- **Critical (暴击率)**: 造成暴击的概率
- **CriticalDamage (暴击伤害)**: 暴击时的伤害倍数
- **Dodge (闪避率)**: 闪避攻击的概率
- **Hit (命中率)**: 攻击命中的概率

#### 属性成长
每个等级的属性增长：
```
HP: +20
Attack: +5
Defense: +3
Speed: +2
Critical: +0.005
CriticalDamage: +0.01
Dodge: +0.003
Hit: +0.002
```

#### 属性上限
```
HP: 10000
Attack: 1000
Defense: 500
Speed: 200
Critical: 0.5 (50%)
CriticalDamage: 3.0 (300%)
Dodge: 0.3 (30%)
Hit: 0.95 (95%)
```

### 2. 战力计算

战力计算公式：
```
战力 = HP × 0.1 + Attack × 2.0 + Defense × 1.5 + Speed × 1.0 + 
       Critical × 100 + CriticalDamage × 50 + Dodge × 100 + Hit × 50
```

### 3. 战斗公式

#### 基础伤害
```
伤害 = (攻击力 × 1.0 - 防御力 × 0.5) × 技能系数
最小伤害 = 1
```

#### 暴击系统
- 基础暴击率: 5%
- 基础暴击伤害: 150%
- 最大暴击率: 50%
- 最大暴击伤害: 300%

#### 闪避系统
- 基础闪避率: 2%
- 最大闪避率: 30%
- 命中惩罚: 10%

#### 命中系统
- 基础命中率: 80%
- 最大命中率: 95%
- 闪避惩罚: 5%

### 4. 锦囊系统

#### 稀有度加成
- **普通 (Common)**: 1.0x
- **稀有 (Rare)**: 1.5x
- **史诗 (Epic)**: 2.0x
- **传说 (Legendary)**: 3.0x

#### 等级加成
- 1级: 1.0x
- 2级: 1.2x
- 3级: 1.4x
- 4级: 1.6x
- 5级: 1.8x

#### 效果类型
- **伤害 (Damage)**: 直接造成伤害
- **治疗 (Heal)**: 恢复生命值
- **增益 (Buff)**: 提升属性
- **减益 (Debuff)**: 降低属性
- **状态 (Status)**: 特殊效果

### 5. 关卡系统

#### 难度系数
- **简单 (Easy)**: 0.8x
- **普通 (Normal)**: 1.0x
- **困难 (Hard)**: 1.3x
- **专家 (Expert)**: 1.6x

#### 敌人属性增长
- HP: 1.2x
- Attack: 1.15x
- Defense: 1.1x
- Speed: 1.05x

#### 奖励系数
- **简单**: 0.8x
- **普通**: 1.0x
- **困难**: 1.3x
- **专家**: 1.6x

### 6. 经济系统

#### 体力系统
- 最大体力: 100
- 恢复时间: 300秒 (5分钟)
- 恢复数量: 1点

#### 粮草系统
- 最大粮草: 1000
- 每日限制: 100
- 战斗消耗: 5

#### 商城价格
- 体力价格: 10金币
- 粮草价格: 5金币
- 锦囊价格: 100金币

## 平衡调整指南

### 1. 属性平衡

#### 调整建议
- **攻击力过高**: 降低攻击权重或增加防御权重
- **防御力过高**: 降低防御权重或增加攻击权重
- **速度过慢**: 增加速度权重
- **暴击过强**: 降低暴击权重或增加暴击伤害权重

#### 调整方法
```typescript
// 在 GameBalanceData.ts 中调整 powerWeights
powerWeights: {
    hp: 0.1,        // 生命值权重
    attack: 2.0,    // 攻击力权重
    defense: 1.5,   // 防御力权重
    speed: 1.0,     // 速度权重
    critical: 100,  // 暴击率权重
    criticalDamage: 50, // 暴击伤害权重
    dodge: 100,     // 闪避率权重
    hit: 50         // 命中率权重
}
```

### 2. 战斗平衡

#### 调整建议
- **伤害过高**: 降低攻击权重或增加防御权重
- **伤害过低**: 增加攻击权重或降低防御权重
- **战斗时间过长**: 增加攻击权重
- **战斗时间过短**: 降低攻击权重

#### 调整方法
```typescript
// 在 GameBalanceData.ts 中调整 baseDamage
baseDamage: {
    minDamage: 1,        // 最小伤害
    attackWeight: 1.0,   // 攻击权重
    defenseWeight: 0.5   // 防御权重
}
```

### 3. 锦囊平衡

#### 调整建议
- **锦囊过强**: 降低稀有度加成或效果系数
- **锦囊过弱**: 增加稀有度加成或效果系数
- **某些锦囊无人使用**: 增加效果值或降低稀有度

#### 调整方法
```typescript
// 在 GameBalanceData.ts 中调整 tacticsEffects
tacticsEffects: {
    effectMultipliers: {
        damage: 1.0,   // 伤害效果系数
        heal: 1.0,     // 治疗效果系数
        buff: 1.0,     // 增益效果系数
        debuff: 1.0,   // 减益效果系数
        status: 1.0    // 状态效果系数
    },
    rarityMultipliers: {
        common: 1.0,     // 普通锦囊系数
        rare: 1.5,       // 稀有锦囊系数
        epic: 2.0,       // 史诗锦囊系数
        legendary: 3.0   // 传说锦囊系数
    }
}
```

### 4. 关卡平衡

#### 调整建议
- **关卡过难**: 降低难度系数或敌人属性增长
- **关卡过易**: 增加难度系数或敌人属性增长
- **奖励过少**: 增加奖励系数
- **奖励过多**: 降低奖励系数

#### 调整方法
```typescript
// 在 GameBalanceData.ts 中调整 levelDifficulty
levelDifficulty: {
    difficultyMultipliers: {
        easy: 0.8,    // 简单难度系数
        normal: 1.0,  // 普通难度系数
        hard: 1.3,    // 困难难度系数
        expert: 1.6   // 专家难度系数
    },
    enemyStatGrowth: {
        hp: 1.2,      // 敌人HP增长
        attack: 1.15, // 敌人攻击增长
        defense: 1.1, // 敌人防御增长
        speed: 1.05   // 敌人速度增长
    }
}
```

## 测试工具使用

### 1. 运行平衡性测试
```typescript
const testTool = new BalanceTestTool();
const result = testTool.runAllTests();
console.log(testTool.generateBalanceReport());
```

### 2. 性能测试
```typescript
const performanceResult = testTool.runPerformanceTest();
console.log('性能测试结果:', performanceResult);
```

### 3. 数值预览
```typescript
// 在 BalanceManagerUI 中调用
this.generateValuePreview();
```

## 常见问题

### Q1: 如何调整游戏难度？
A1: 可以通过调整 `levelDifficulty.difficultyMultipliers` 来改变关卡难度，或调整 `enemyStatGrowth` 来改变敌人属性增长。

### Q2: 如何平衡锦囊效果？
A2: 可以通过调整 `tacticsEffects.effectMultipliers` 来改变效果强度，或调整 `rarityMultipliers` 来改变稀有度加成。

### Q3: 如何优化战斗体验？
A3: 可以通过调整 `battleFormulas.baseDamage` 来改变伤害计算，或调整暴击、闪避、命中系统的参数。

### Q4: 如何调整经济系统？
A4: 可以通过调整 `economy` 配置来改变体力、粮草、商城价格等经济参数。

## 最佳实践

1. **渐进式调整**: 每次只调整一个参数，观察效果后再进行下一步调整
2. **数据驱动**: 使用测试工具验证调整效果，确保数值合理性
3. **玩家反馈**: 结合玩家反馈进行微调，确保游戏体验
4. **版本控制**: 保存不同版本的配置文件，便于回滚和对比
5. **定期测试**: 定期运行平衡性测试，及时发现和修复问题

## 配置文件

所有数值配置都在 `assets/scripts/data/GameBalanceData.ts` 中，可以通过以下方式导出/导入：

```typescript
// 导出配置
const configJson = balanceManager.exportConfig();

// 导入配置
const success = balanceManager.importConfig(configJson);
```

---

**注意**: 数值平衡是一个持续的过程，需要根据游戏数据和玩家反馈不断调整。建议定期审查和优化数值配置。
