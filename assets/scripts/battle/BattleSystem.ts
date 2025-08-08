import { _decorator, Component, Node, Label, Button, ProgressBar, Sprite } from 'cc';
import { GameManager } from '../core/GameManager';
import { NetworkManager } from '../core/NetworkManager';
import { AttributeManager, BaseAttributes } from '../data/AttributeCalculator';
import { ToastUI } from '../ui/ToastUI';
import { BattleAnimation } from '../ui/BattleAnimation';
import { BattleReplayManager } from '../data/BattleReplayManager';
import { ReplayActionType } from '../data/BattleReplayData';
import { GameBalanceManager } from '../data/GameBalanceData';
const { ccclass, property } = _decorator;

// 战斗单位接口
export interface BattleUnit {
    id: string;
    name: string;
    level: number;
    hp: number;
    maxHp: number;
    attack: number;
    defense: number;
    speed: number;
    critical: number;
    criticalDamage: number;
    dodge: number;
    hit: number;
    skills: BattleSkill[];
    position: { x: number; y: number };
    sprite: string;
    isPlayer: boolean;
}

// 战斗技能接口
export interface BattleSkill {
    id: string;
    name: string;
    description: string;
    type: 'attack' | 'defense' | 'buff' | 'debuff' | 'heal';
    power: number;
    accuracy: number;
    cooldown: number;
    currentCooldown: number;
    range: number;
    effects: BattleEffect[];
}

// 战斗效果接口
export interface BattleEffect {
    type: 'damage' | 'heal' | 'buff' | 'debuff' | 'status';
    value: number;
    duration: number;
    target: 'self' | 'enemy' | 'all';
    attribute?: string;
    condition?: string;
}

// 战斗回合接口
export interface BattleRound {
    round: number;
    attacker: string;
    target: string;
    skill: string;
    damage: number;
    isCritical: boolean;
    isDodged: boolean;
    isMissed: boolean;
    effects: BattleEffect[];
    timestamp: number;
}

// 战斗结果接口
export interface BattleResult {
    winner: string;
    loser: string;
    rounds: BattleRound[];
    duration: number;
    rewards: any[];
}

// 战斗状态枚举
export enum BattleState {
    PREPARING = 'preparing',
    PLAYING = 'playing',
    PAUSED = 'paused',
    FINISHED = 'finished'
}

@ccclass('BattleSystem')
export class BattleSystem extends Component {
    @property(Label)
    roundLabel: Label = null;

    @property(Label)
    statusLabel: Label = null;

    @property(Button)
    autoButton: Button = null;

    @property(Button)
    pauseButton: Button = null;

    @property(Button)
    skipButton: Button = null;

            @property(ToastUI)
        toastUI: ToastUI = null;

            @property(BattleAnimation)
    battleAnimation: BattleAnimation = null;

    @property(BattleReplayManager)
    replayManager: BattleReplayManager = null;

    private networkManager: NetworkManager = null;
    private gameManager: GameManager = null;
    private attributeManager: AttributeManager = null;

    // 战斗数据
    private battleState: BattleState = BattleState.PREPARING;
    private battleId: string = '';
    private playerUnit: BattleUnit = null;
    private enemyUnits: BattleUnit[] = [];
    private currentRound: number = 0;
    private battleRounds: BattleRound[] = [];
    private isAutoMode: boolean = false;
    private isPaused: boolean = false;

    // 战斗配置
    private readonly MAX_ROUNDS = 50;
    private readonly ROUND_INTERVAL = 1.0; // 回合间隔时间
    private roundTimer: number = 0;

    onLoad() {
        this.initBattleSystem();
    }

    onEnable() {
        this.startBattle();
    }

    update(dt: number) {
        if (this.battleState === BattleState.PLAYING && !this.isPaused) {
            this.updateBattle(dt);
        }
    }

    private initBattleSystem() {
        this.networkManager = NetworkManager.instance;
        this.gameManager = GameManager.instance;
        this.attributeManager = AttributeManager.instance;
        
        // 初始化回放管理器
        if (!this.replayManager) {
            this.replayManager = this.getComponent(BattleReplayManager);
        }
        
        console.log('BattleSystem: 初始化战斗系统');
    }

    // 开始战斗
    public async startBattle() {
        console.log('BattleSystem: 开始战斗');
        
        this.battleState = BattleState.PREPARING;
        this.updateUI();

        try {
            // 初始化战斗数据
            await this.initializeBattleData();
            
            // 开始录制回放
            if (this.replayManager) {
                const battleType = this.isPvpBattle() ? 'pvp' : 'pve';
                const initialUnits = [this.playerUnit, ...this.enemyUnits];
                this.replayManager.startRecording(this.battleId, battleType, this.playerUnit, this.enemyUnits, initialUnits);
            }
            
            // 开始战斗
            this.battleState = BattleState.PLAYING;
            this.currentRound = 1;
            this.updateUI();
            
            this.showToast('战斗开始！', 'success');
        } catch (error) {
            console.error('BattleSystem: 开始战斗失败', error);
            this.showToast('开始战斗失败', 'error');
        }
    }

    // 初始化战斗数据
    private async initializeBattleData() {
        // TODO: 从场景参数获取战斗数据
        const battleData = this.getBattleDataFromParams();
        
        if (!battleData) {
            throw new Error('无法获取战斗数据');
        }

        this.battleId = battleData.battle_id;
        
        // 初始化玩家单位
        this.playerUnit = this.createBattleUnit(battleData.player, true);
        
        // 初始化敌人单位
        this.enemyUnits = battleData.enemies.map((enemy: any) => 
            this.createBattleUnit(enemy, false)
        );

        console.log('BattleSystem: 战斗数据初始化完成', {
            battleId: this.battleId,
            player: this.playerUnit,
            enemies: this.enemyUnits
        });
    }

    // 从参数获取战斗数据
    private getBattleDataFromParams(): any {
        // TODO: 从场景参数获取战斗数据
        // const params = director.getScene().getComponent('SceneParams');
        // return params?.battleData;
        
        // 临时测试数据
        return {
            battle_id: 'battle_test_001',
            player: {
                id: 'player_001',
                name: '玩家',
                level: 5,
                hp: 200,
                attack: 50,
                defense: 30,
                speed: 25,
                critical: 0.1,
                criticalDamage: 1.8,
                dodge: 0.05,
                hit: 0.9,
                skills: [
                    {
                        id: 'skill_001',
                        name: '基础攻击',
                        type: 'attack',
                        power: 100,
                        accuracy: 90,
                        cooldown: 0,
                        range: 1
                    }
                ]
            },
            enemies: [
                {
                    id: 'enemy_001',
                    name: '敌人',
                    level: 3,
                    hp: 150,
                    attack: 40,
                    defense: 20,
                    speed: 20,
                    critical: 0.08,
                    criticalDamage: 1.6,
                    dodge: 0.03,
                    hit: 0.85,
                    skills: [
                        {
                            id: 'skill_002',
                            name: '基础攻击',
                            type: 'attack',
                            power: 100,
                            accuracy: 85,
                            cooldown: 0,
                            range: 1
                        }
                    ]
                }
            ]
        };
    }

    // 创建战斗单位
    private createBattleUnit(data: any, isPlayer: boolean): BattleUnit {
        return {
            id: data.id,
            name: data.name,
            level: data.level,
            hp: data.hp,
            maxHp: data.hp,
            attack: data.attack,
            defense: data.defense,
            speed: data.speed,
            critical: data.critical,
            criticalDamage: data.criticalDamage,
            dodge: data.dodge,
            hit: data.hit,
            skills: data.skills.map((skill: any) => ({
                ...skill,
                currentCooldown: 0,
                effects: []
            })),
            position: { x: 0, y: 0 },
            sprite: data.sprite || '',
            isPlayer: isPlayer
        };
    }

    // 更新战斗
    private updateBattle(dt: number) {
        this.roundTimer += dt;
        
        if (this.roundTimer >= this.ROUND_INTERVAL) {
            this.roundTimer = 0;
            this.executeRound();
        }
    }

    // 执行回合
    private executeRound() {
        if (this.currentRound > this.MAX_ROUNDS) {
            this.endBattle('draw');
            return;
        }

        console.log(`BattleSystem: 执行第 ${this.currentRound} 回合`);

        // 记录回合开始
        if (this.replayManager) {
            this.replayManager.recordAction(ReplayActionType.ROUND_START, { round: this.currentRound }, this.currentRound);
        }

        // 确定行动顺序
        const actionOrder = this.determineActionOrder();
        
        // 执行行动
        for (const unitId of actionOrder) {
            if (this.battleState !== BattleState.PLAYING) break;
            
            const unit = this.getUnitById(unitId);
            if (unit && unit.hp > 0) {
                this.executeAction(unit);
            }
        }

        // 记录回合结束
        if (this.replayManager) {
            this.replayManager.recordAction(ReplayActionType.ROUND_END, { round: this.currentRound }, this.currentRound);
        }

        this.currentRound++;
        this.updateUI();

        // 检查战斗是否结束
        this.checkBattleEnd();
    }

    // 确定行动顺序
    private determineActionOrder(): string[] {
        const allUnits = [this.playerUnit, ...this.enemyUnits].filter(unit => unit.hp > 0);
        
        // 按速度排序
        allUnits.sort((a, b) => b.speed - a.speed);
        
        return allUnits.map(unit => unit.id);
    }

    // 执行行动
    private executeAction(unit: BattleUnit) {
        console.log(`BattleSystem: ${unit.name} 执行行动`);

        // 选择技能
        const skill = this.selectSkill(unit);
        if (!skill) {
            console.log(`BattleSystem: ${unit.name} 没有可用技能`);
            return;
        }

        // 选择目标
        const target = this.selectTarget(unit, skill);
        if (!target) {
            console.log(`BattleSystem: ${unit.name} 没有有效目标`);
            return;
        }

        // 执行技能
        this.executeSkill(unit, target, skill);
    }

    // 选择技能
    private selectSkill(unit: BattleUnit): BattleSkill | null {
        const availableSkills = unit.skills.filter(skill => skill.currentCooldown === 0);
        
        if (availableSkills.length === 0) {
            return null;
        }

        // 简单AI：选择第一个可用技能
        return availableSkills[0];
    }

    // 选择目标
    private selectTarget(unit: BattleUnit, skill: BattleSkill): BattleUnit | null {
        const targets = unit.isPlayer ? this.enemyUnits : [this.playerUnit];
        const aliveTargets = targets.filter(target => target.hp > 0);
        
        if (aliveTargets.length === 0) {
            return null;
        }

        // 简单AI：选择第一个存活目标
        return aliveTargets[0];
    }

    // 执行技能
    private executeSkill(attacker: BattleUnit, target: BattleUnit, skill: BattleSkill) {
        console.log(`BattleSystem: ${attacker.name} 对 ${target.name} 使用 ${skill.name}`);

        // 记录动作执行
        if (this.replayManager) {
            this.replayManager.recordAction(ReplayActionType.ACTION_EXECUTE, {
                attacker: attacker,
                target: target,
                skill: skill
            }, this.currentRound);
        }

        // 记录技能使用
        if (this.replayManager) {
            this.replayManager.recordAction(ReplayActionType.SKILL_USE, {
                caster: attacker,
                targets: [target],
                skill: skill
            }, this.currentRound);
        }

        // 计算伤害
        const damage = this.calculateDamage(attacker, target, skill);
        
        // 记录伤害
        if (this.replayManager) {
            this.replayManager.recordAction(ReplayActionType.DAMAGE_DEALT, {
                target: target,
                damage: damage,
                isCritical: false // TODO: 实现暴击判定
            }, this.currentRound);
        }
        
        // 播放战斗动画
        this.playBattleAnimation(attacker, target, skill, damage);
        
        // 应用伤害
        const oldHp = target.hp;
        target.hp = Math.max(0, target.hp - damage);
        
        // 检查单位死亡
        if (target.hp <= 0 && oldHp > 0) {
            if (this.replayManager) {
                this.replayManager.recordAction(ReplayActionType.UNIT_DEATH, {
                    target: target
                }, this.currentRound);
            }
        }
        
        // 记录回合
        const round: BattleRound = {
            round: this.currentRound,
            attacker: attacker.id,
            target: target.id,
            skill: skill.id,
            damage: damage,
            isCritical: false, // TODO: 实现暴击判定
            isDodged: false,   // TODO: 实现闪避判定
            isMissed: false,   // TODO: 实现命中判定
            effects: [],
            timestamp: Date.now()
        };
        
        this.battleRounds.push(round);

        // 更新技能冷却
        skill.currentCooldown = skill.cooldown;

        console.log(`BattleSystem: ${attacker.name} 对 ${target.name} 造成 ${damage} 点伤害`);
    }

    // 播放战斗动画
    private playBattleAnimation(attacker: BattleUnit, target: BattleUnit, skill: BattleSkill, damage: number) {
        if (this.battleAnimation) {
            // 播放攻击动画
            this.battleAnimation.playAttackAnimation(attacker, target, skill, damage);
            
            // 播放伤害动画
            setTimeout(() => {
                this.battleAnimation.playDamageAnimation(target, damage, false);
            }, 300);
        }
    }

    // 计算伤害
    private calculateDamage(attacker: BattleUnit, target: BattleUnit, skill: BattleSkill): number {
        const balanceManager = GameBalanceManager.instance;
        return balanceManager.calculateDamage(attacker, target, skill);
    }

    // 检查战斗结束
    private checkBattleEnd() {
        const playerAlive = this.playerUnit.hp > 0;
        const enemiesAlive = this.enemyUnits.some(enemy => enemy.hp > 0);

        if (!playerAlive) {
            this.endBattle('lose');
        } else if (!enemiesAlive) {
            this.endBattle('win');
        }
    }

    // 结束战斗
    private async endBattle(result: 'win' | 'lose' | 'draw') {
        console.log(`BattleSystem: 战斗结束，结果: ${result}`);
        
        this.battleState = BattleState.FINISHED;
        this.updateUI();

        // 记录战斗结束
        if (this.replayManager) {
            const winner = result === 'win' ? this.playerUnit : (result === 'lose' ? this.enemyUnits[0] : null);
            this.replayManager.recordAction(ReplayActionType.BATTLE_END, {
                winner: winner,
                result: result
            }, this.currentRound);
            
            // 停止录制并保存回放
            const battleResult: BattleResult = {
                winner: winner?.name || 'draw',
                loser: result === 'win' ? this.enemyUnits[0]?.name : (result === 'lose' ? this.playerUnit?.name : 'draw'),
                rounds: this.battleRounds,
                duration: Date.now(), // TODO: 计算实际战斗时长
                rewards: []
            };
            
            this.replayManager.stopRecording(battleResult);
        }

        try {
            // 发送战斗结果到服务器
            await this.sendBattleResult(result);
            
            this.showToast(`战斗结束，结果: ${result}`, 'success');
            
            // 延迟返回
            setTimeout(() => {
                this.returnToPreviousScene();
            }, 2000);
        } catch (error) {
            console.error('BattleSystem: 发送战斗结果失败', error);
            this.showToast('发送战斗结果失败', 'error');
        }
    }

    // 发送战斗结果
    private async sendBattleResult(result: string) {
        const battleData = {
            battle_id: this.battleId,
            result: result,
            rounds: this.battleRounds,
            duration: Date.now() // TODO: 计算实际战斗时长
        };

        // 根据战斗类型发送到不同的API
        if (this.isPvpBattle()) {
            await this.networkManager.endPvpBattle(this.battleId, battleData);
        } else {
            await this.networkManager.endBattle(battleData);
        }
    }

    // 检查是否为PVP战斗
    private isPvpBattle(): boolean {
        return this.battleId.includes('pvp');
    }

    // 获取单位
    private getUnitById(unitId: string): BattleUnit | null {
        if (this.playerUnit.id === unitId) {
            return this.playerUnit;
        }
        
        return this.enemyUnits.find(enemy => enemy.id === unitId) || null;
    }

    // 更新UI
    private updateUI() {
        if (this.roundLabel) {
            this.roundLabel.string = `回合 ${this.currentRound}`;
        }

        if (this.statusLabel) {
            const statusText = {
                [BattleState.PREPARING]: '准备中',
                [BattleState.PLAYING]: '战斗中',
                [BattleState.PAUSED]: '已暂停',
                [BattleState.FINISHED]: '已结束'
            };
            this.statusLabel.string = statusText[this.battleState] || '未知';
        }

        if (this.autoButton) {
            this.autoButton.interactable = this.battleState === BattleState.PLAYING;
        }

        if (this.pauseButton) {
            this.pauseButton.interactable = this.battleState === BattleState.PLAYING;
        }

        if (this.skipButton) {
            this.skipButton.interactable = this.battleState === BattleState.PLAYING;
        }
    }

    // 按钮事件
    public onAutoClick() {
        this.isAutoMode = !this.isAutoMode;
        this.showToast(this.isAutoMode ? '自动模式开启' : '自动模式关闭', 'info');
    }

    public onPauseClick() {
        this.isPaused = !this.isPaused;
        this.showToast(this.isPaused ? '战斗已暂停' : '战斗已恢复', 'info');
    }

    public onSkipClick() {
        // 跳过当前回合
        this.roundTimer = this.ROUND_INTERVAL;
        this.showToast('跳过当前回合', 'info');
    }

    // 返回上一个场景
    private returnToPreviousScene() {
        console.log('BattleSystem: 返回上一个场景');
        // TODO: 根据战斗类型返回不同场景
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
            console.log(`BattleSystem: ${message}`);
        }
    }
}
