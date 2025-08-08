# 战斗回放系统指南

## 概述

战斗回放系统是谋定三国游戏的一个重要功能，允许玩家记录、观看、分享和分析战斗过程。该系统提供了完整的回放录制、播放、管理和分享功能。

## 系统架构

### 核心组件

1. **BattleReplayData.ts** - 回放数据结构定义
2. **BattleReplayManager.ts** - 回放核心管理逻辑
3. **BattleReplayUI.ts** - 回放播放控制界面
4. **ReplayListUI.ts** - 回放列表管理界面

### 数据流程

```
战斗开始 → 录制动作 → 保存回放 → 播放回放 → 分享/导出
```

## 功能特性

### 1. 回放录制

- **自动录制**: 战斗过程中自动记录所有动作
- **动作类型**: 支持回合开始/结束、技能使用、伤害计算、单位死亡等
- **时间戳**: 精确记录每个动作的时间点
- **数据完整性**: 保存完整的战斗状态和结果

### 2. 回放播放

- **播放控制**: 播放、暂停、停止、快进、快退
- **速度调节**: 支持0.1x到5.0x的播放速度
- **进度控制**: 可拖拽进度条跳转到任意时间点
- **步进播放**: 支持逐帧前进和后退

### 3. 回放管理

- **本地存储**: 回放数据保存在本地localStorage
- **服务器同步**: 支持上传到服务器和从服务器下载
- **搜索过滤**: 按类型、结果、时长等条件搜索
- **排序功能**: 按日期、时长、热度、评分排序

### 4. 回放分享

- **分享链接**: 生成可分享的回放链接
- **导出功能**: 支持导出为JSON格式
- **收藏功能**: 支持收藏重要回放
- **评论系统**: 支持对回放进行评论和评分

## 技术实现

### 回放数据结构

```typescript
interface BattleReplayData {
    replayId: string;           // 回放唯一ID
    battleId: string;           // 战斗ID
    battleType: 'pve' | 'pvp'; // 战斗类型
    playerData: any;            // 玩家数据
    enemyData: any;             // 敌人数据
    initialUnits: BattleUnit[]; // 初始单位状态
    actions: ReplayAction[];    // 动作序列
    result: BattleResult;       // 战斗结果
    duration: number;           // 战斗时长
    createdAt: number;          // 创建时间
    version: string;            // 版本号
}
```

### 动作类型

```typescript
enum ReplayActionType {
    ROUND_START = 'round_start',           // 回合开始
    ACTION_EXECUTE = 'action_execute',     // 动作执行
    SKILL_USE = 'skill_use',              // 技能使用
    DAMAGE_DEALT = 'damage_dealt',        // 伤害造成
    HEAL_RECEIVED = 'heal_received',      // 治疗接收
    BUFF_APPLIED = 'buff_applied',        // 增益应用
    DEBUFF_APPLIED = 'debuff_applied',    // 减益应用
    UNIT_DEATH = 'unit_death',            // 单位死亡
    ROUND_END = 'round_end',              // 回合结束
    BATTLE_END = 'battle_end'             // 战斗结束
}
```

### 回放管理器

```typescript
class BattleReplayManager {
    // 开始录制
    startRecording(battleId: string, battleType: string, ...): string
    
    // 记录动作
    recordAction(type: ReplayActionType, data: any, round: number): void
    
    // 停止录制
    stopRecording(result: BattleResult): BattleReplayData
    
    // 加载回放
    loadReplay(replayId: string): Promise<boolean>
    
    // 播放控制
    play(): void
    pause(): void
    stop(): void
    seek(timestamp: number): void
    setSpeed(speed: number): void
}
```

## 使用指南

### 开发者使用

#### 1. 集成回放系统

```typescript
// 在战斗系统中添加回放管理器
@property(BattleReplayManager)
replayManager: BattleReplayManager = null;

// 在战斗开始时开始录制
if (this.replayManager) {
    this.replayManager.startRecording(battleId, battleType, playerData, enemyData, initialUnits);
}
```

#### 2. 记录战斗动作

```typescript
// 记录回合开始
this.replayManager.recordAction(ReplayActionType.ROUND_START, { round: this.currentRound }, this.currentRound);

// 记录技能使用
this.replayManager.recordAction(ReplayActionType.SKILL_USE, {
    caster: attacker,
    targets: [target],
    skill: skill
}, this.currentRound);

// 记录伤害
this.replayManager.recordAction(ReplayActionType.DAMAGE_DEALT, {
    target: target,
    damage: damage,
    isCritical: isCritical
}, this.currentRound);
```

#### 3. 结束录制

```typescript
// 在战斗结束时停止录制
const battleResult: BattleResult = {
    winner: winner?.name || 'draw',
    loser: loser?.name || 'draw',
    rounds: this.battleRounds,
    duration: Date.now(),
    rewards: []
};

this.replayManager.stopRecording(battleResult);
```

### 玩家使用

#### 1. 观看回放

1. 打开回放列表界面
2. 选择要观看的回放
3. 点击"播放"按钮
4. 使用播放控制按钮控制播放

#### 2. 回放控制

- **播放/暂停**: 控制回放播放状态
- **停止**: 停止播放并回到开始
- **快进/快退**: 调整播放速度
- **进度条**: 拖拽跳转到指定时间
- **步进**: 逐帧前进或后退

#### 3. 回放管理

- **搜索**: 输入关键词搜索回放
- **过滤**: 按战斗类型、结果等过滤
- **排序**: 按时间、时长等排序
- **分享**: 生成分享链接
- **导出**: 导出回放数据
- **删除**: 删除不需要的回放

## 配置选项

### 回放配置

```typescript
interface ReplayConfig {
    autoPlay: boolean;           // 自动播放
    speed: number;               // 播放速度
    showDamageNumbers: boolean;  // 显示伤害数字
    showSkillEffects: boolean;   // 显示技能效果
    showBuffEffects: boolean;    // 显示增益效果
    skipAnimations: boolean;     // 跳过动画
    highlightActions: boolean;    // 高亮动作
}
```

### 性能优化

- **动作压缩**: 对重复动作进行压缩
- **延迟加载**: 大型回放数据延迟加载
- **缓存机制**: 缓存常用回放数据
- **内存管理**: 及时清理不需要的数据

## 扩展功能

### 1. 回放分析

- **战斗统计**: 分析伤害、治疗、技能使用等
- **策略分析**: 识别关键决策点
- **性能评估**: 评估战斗效率
- **改进建议**: 提供改进建议

### 2. 回放社区

- **回放分享**: 分享精彩回放
- **评论系统**: 对回放进行评论
- **点赞功能**: 为精彩回放点赞
- **排行榜**: 热门回放排行榜

### 3. 回放编辑

- **剪辑功能**: 剪辑回放片段
- **添加注释**: 在回放中添加注释
- **高亮标记**: 标记重要时刻
- **导出视频**: 导出为视频格式

## 故障排除

### 常见问题

1. **回放无法播放**
   - 检查回放数据是否完整
   - 确认回放版本兼容性
   - 检查本地存储空间

2. **播放卡顿**
   - 降低播放速度
   - 关闭动画效果
   - 检查设备性能

3. **数据丢失**
   - 检查网络连接
   - 确认服务器同步状态
   - 恢复本地备份

### 调试工具

```typescript
// 启用调试模式
replayManager.setDebugMode(true);

// 查看回放统计
const stats = replayManager.getReplayStats();
console.log('回放统计:', stats);

// 验证回放数据
const isValid = replayManager.validateReplay(replayData);
console.log('数据有效性:', isValid);
```

## 最佳实践

### 1. 数据管理

- 定期清理过期回放
- 压缩大型回放数据
- 实现数据备份机制
- 监控存储空间使用

### 2. 性能优化

- 使用对象池减少GC
- 实现懒加载机制
- 优化动画性能
- 控制内存使用

### 3. 用户体验

- 提供清晰的操作反馈
- 实现平滑的动画过渡
- 支持快捷键操作
- 提供详细的使用说明

## 未来规划

### 短期目标

- [ ] 实现回放压缩算法
- [ ] 添加回放标签功能
- [ ] 优化播放性能
- [ ] 完善错误处理

### 长期目标

- [ ] 支持回放编辑功能
- [ ] 实现AI回放分析
- [ ] 添加回放社区功能
- [ ] 支持多平台同步

---

**战斗回放系统** - 记录精彩瞬间，分享战斗智慧！ 🎮📺
