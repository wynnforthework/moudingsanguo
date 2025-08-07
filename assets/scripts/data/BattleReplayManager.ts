import { _decorator, Component, Node } from 'cc';
import { BattleUnit, BattleSkill, BattleRound, BattleResult, BattleSystem } from '../battle/BattleSystem';
import { BattleAnimation } from '../ui/BattleAnimation';
import { BattleReplayData, ReplayAction, ReplayActionType, ReplayState, ReplayConfig, ReplayStats, ReplayControls, ReplayEvent } from './BattleReplayData';
import { GameManager } from '../core/GameManager';
import { NetworkManager } from '../core/NetworkManager';
import { ToastUI } from '../ui/ToastUI';

const { ccclass, property } = _decorator;

@ccclass('BattleReplayManager')
export class BattleReplayManager extends Component {
    @property(BattleAnimation)
    battleAnimation: BattleAnimation = null;

    @property(ToastUI)
    toastUI: ToastUI = null;

    private gameManager: GameManager = null;
    private networkManager: NetworkManager = null;

    // 回放数据
    private currentReplay: BattleReplayData = null;
    private replayState: ReplayState = ReplayState.READY;
    private currentActionIndex: number = 0;
    private replayTimer: number = 0;
    private replaySpeed: number = 1.0;

    // 回放配置
    private config: ReplayConfig = {
        autoPlay: false,
        speed: 1.0,
        showDamageNumbers: true,
        showSkillEffects: true,
        showBuffEffects: true,
        skipAnimations: false,
        highlightActions: true
    };

    // 回放统计
    private stats: ReplayStats = {
        totalActions: 0,
        totalRounds: 0,
        totalDamage: 0,
        criticalHits: 0,
        skillsUsed: 0,
        buffsApplied: 0,
        debuffsApplied: 0,
        unitsKilled: 0
    };

    // 事件回调
    private eventCallbacks: Map<string, Function[]> = new Map();

    // 回放控制接口
    public controls: ReplayControls = {
        play: () => this.play(),
        pause: () => this.pause(),
        stop: () => this.stop(),
        seek: (timestamp: number) => this.seek(timestamp),
        setSpeed: (speed: number) => this.setSpeed(speed),
        stepForward: () => this.stepForward(),
        stepBackward: () => this.stepBackward()
    };

    onLoad() {
        this.initReplayManager();
    }

    private initReplayManager() {
        this.gameManager = GameManager.instance;
        this.networkManager = NetworkManager.instance;
        console.log('BattleReplayManager: 初始化回放管理器');
    }

    // 开始录制战斗
    public startRecording(battleId: string, battleType: 'pve' | 'pvp', playerData: any, enemyData: any, initialUnits: BattleUnit[]): string {
        const replayId = this.generateReplayId();
        
        this.currentReplay = {
            replayId: replayId,
            battleId: battleId,
            battleType: battleType,
            playerData: playerData,
            enemyData: enemyData,
            initialUnits: JSON.parse(JSON.stringify(initialUnits)), // 深拷贝
            actions: [],
            result: null,
            duration: 0,
            createdAt: Date.now(),
            version: '1.0.0'
        };

        console.log(`BattleReplayManager: 开始录制战斗 ${replayId}`);
        this.emitEvent('recording_started', { replayId, battleId });
        
        return replayId;
    }

    // 记录回放动作
    public recordAction(type: ReplayActionType, data: any, round: number = 0, duration: number = 0): void {
        if (!this.currentReplay) {
            console.warn('BattleReplayManager: 没有正在进行的录制');
            return;
        }

        const action: ReplayAction = {
            type: type,
            timestamp: Date.now(),
            round: round,
            data: data,
            duration: duration
        };

        this.currentReplay.actions.push(action);
        this.updateStats(action);
        
        console.log(`BattleReplayManager: 记录动作 ${type}`, action);
    }

    // 结束录制
    public stopRecording(result: BattleResult): BattleReplayData {
        if (!this.currentReplay) {
            console.warn('BattleReplayManager: 没有正在进行的录制');
            return null;
        }

        this.currentReplay.result = result;
        this.currentReplay.duration = Date.now() - this.currentReplay.createdAt;

        // 保存回放到本地存储
        this.saveReplay(this.currentReplay);

        // 上传到服务器
        this.uploadReplay(this.currentReplay);

        console.log(`BattleReplayManager: 录制完成 ${this.currentReplay.replayId}`, this.currentReplay);
        this.emitEvent('recording_finished', { replay: this.currentReplay });

        const replay = this.currentReplay;
        this.currentReplay = null;
        return replay;
    }

    // 加载回放
    public async loadReplay(replayId: string): Promise<boolean> {
        try {
            this.replayState = ReplayState.LOADING;
            this.emitEvent('loading_started', { replayId });

            // 从本地存储加载
            let replay = this.loadReplayFromLocal(replayId);
            
            if (!replay) {
                // 从服务器加载
                replay = await this.loadReplayFromServer(replayId);
            }

            if (!replay) {
                throw new Error(`回放 ${replayId} 不存在`);
            }

            this.currentReplay = replay;
            this.currentActionIndex = 0;
            this.replayTimer = 0;
            this.replayState = ReplayState.READY;

            console.log(`BattleReplayManager: 加载回放 ${replayId}`, replay);
            this.emitEvent('loading_finished', { replay });

            return true;
        } catch (error) {
            console.error('BattleReplayManager: 加载回放失败', error);
            this.replayState = ReplayState.ERROR;
            this.emitEvent('loading_error', { error: error.message });
            return false;
        }
    }

    // 播放回放
    public play(): void {
        if (!this.currentReplay || this.replayState !== ReplayState.READY && this.replayState !== ReplayState.PAUSED) {
            console.warn('BattleReplayManager: 无法播放回放');
            return;
        }

        this.replayState = ReplayState.PLAYING;
        this.emitEvent('playback_started', { replay: this.currentReplay });
        
        console.log('BattleReplayManager: 开始播放回放');
    }

    // 暂停回放
    public pause(): void {
        if (this.replayState !== ReplayState.PLAYING) {
            return;
        }

        this.replayState = ReplayState.PAUSED;
        this.emitEvent('playback_paused', { replay: this.currentReplay });
        
        console.log('BattleReplayManager: 暂停回放');
    }

    // 停止回放
    public stop(): void {
        this.replayState = ReplayState.READY;
        this.currentActionIndex = 0;
        this.replayTimer = 0;
        this.emitEvent('playback_stopped', { replay: this.currentReplay });
        
        console.log('BattleReplayManager: 停止回放');
    }

    // 跳转到指定时间
    public seek(timestamp: number): void {
        if (!this.currentReplay) {
            return;
        }

        // 找到对应时间点的动作
        const targetAction = this.currentReplay.actions.find(action => action.timestamp >= timestamp);
        if (targetAction) {
            this.currentActionIndex = this.currentReplay.actions.indexOf(targetAction);
        }

        this.emitEvent('playback_seeked', { timestamp, actionIndex: this.currentActionIndex });
        console.log(`BattleReplayManager: 跳转到时间 ${timestamp}`);
    }

    // 设置播放速度
    public setSpeed(speed: number): void {
        this.replaySpeed = Math.max(0.1, Math.min(5.0, speed));
        this.config.speed = this.replaySpeed;
        this.emitEvent('speed_changed', { speed: this.replaySpeed });
        
        console.log(`BattleReplayManager: 设置播放速度 ${this.replaySpeed}`);
    }

    // 前进一步
    public stepForward(): void {
        if (!this.currentReplay || this.currentActionIndex >= this.currentReplay.actions.length) {
            return;
        }

        this.currentActionIndex++;
        this.executeCurrentAction();
        this.emitEvent('step_forward', { actionIndex: this.currentActionIndex });
    }

    // 后退一步
    public stepBackward(): void {
        if (!this.currentReplay || this.currentActionIndex <= 0) {
            return;
        }

        this.currentActionIndex--;
        this.executeCurrentAction();
        this.emitEvent('step_backward', { actionIndex: this.currentActionIndex });
    }

    // 更新回放
    update(dt: number) {
        if (this.replayState !== ReplayState.PLAYING || !this.currentReplay) {
            return;
        }

        this.replayTimer += dt * this.replaySpeed;

        // 检查是否需要执行下一个动作
        while (this.currentActionIndex < this.currentReplay.actions.length) {
            const action = this.currentReplay.actions[this.currentActionIndex];
            
            if (this.replayTimer >= action.timestamp - this.currentReplay.actions[0].timestamp) {
                this.executeAction(action);
                this.currentActionIndex++;
            } else {
                break;
            }
        }

        // 检查是否播放完成
        if (this.currentActionIndex >= this.currentReplay.actions.length) {
            this.onReplayFinished();
        }
    }

    // 执行动作
    private executeAction(action: ReplayAction): void {
        console.log(`BattleReplayManager: 执行动作 ${action.type}`, action);

        switch (action.type) {
            case ReplayActionType.ROUND_START:
                this.executeRoundStart(action);
                break;
            case ReplayActionType.ACTION_EXECUTE:
                this.executeActionExecute(action);
                break;
            case ReplayActionType.SKILL_USE:
                this.executeSkillUse(action);
                break;
            case ReplayActionType.DAMAGE_DEALT:
                this.executeDamageDealt(action);
                break;
            case ReplayActionType.HEAL_RECEIVED:
                this.executeHealReceived(action);
                break;
            case ReplayActionType.BUFF_APPLIED:
                this.executeBuffApplied(action);
                break;
            case ReplayActionType.DEBUFF_APPLIED:
                this.executeDebuffApplied(action);
                break;
            case ReplayActionType.UNIT_DEATH:
                this.executeUnitDeath(action);
                break;
            case ReplayActionType.ROUND_END:
                this.executeRoundEnd(action);
                break;
            case ReplayActionType.BATTLE_END:
                this.executeBattleEnd(action);
                break;
        }

        this.emitEvent('action_executed', { action });
    }

    // 执行回合开始
    private executeRoundStart(action: ReplayAction): void {
        // 更新UI显示回合信息
        this.emitEvent('round_started', { round: action.data.round });
    }

    // 执行动作
    private executeActionExecute(action: ReplayAction): void {
        const { attacker, target, skill } = action.data;
        
        if (this.battleAnimation && !this.config.skipAnimations) {
            this.battleAnimation.playAttackAnimation(attacker, target, skill, 0);
        }
    }

    // 执行技能使用
    private executeSkillUse(action: ReplayAction): void {
        const { caster, targets, skill } = action.data;
        
        if (this.battleAnimation && !this.config.skipAnimations) {
            this.battleAnimation.playSkillAnimation(caster, targets, skill);
        }
    }

    // 执行伤害
    private executeDamageDealt(action: ReplayAction): void {
        const { target, damage, isCritical } = action.data;
        
        if (this.battleAnimation && this.config.showDamageNumbers) {
            this.battleAnimation.playDamageAnimation(target, damage, isCritical);
        }
    }

    // 执行治疗
    private executeHealReceived(action: ReplayAction): void {
        const { target, heal } = action.data;
        
        if (this.battleAnimation && this.config.showDamageNumbers) {
            this.battleAnimation.playHealAnimation(target, heal);
        }
    }

    // 执行增益效果
    private executeBuffApplied(action: ReplayAction): void {
        const { target, buffType, value } = action.data;
        
        if (this.battleAnimation && this.config.showBuffEffects) {
            this.battleAnimation.playBuffAnimation(target, buffType, value);
        }
    }

    // 执行减益效果
    private executeDebuffApplied(action: ReplayAction): void {
        const { target, debuffType, value } = action.data;
        
        if (this.battleAnimation && this.config.showBuffEffects) {
            this.battleAnimation.playDebuffAnimation(target, debuffType, value);
        }
    }

    // 执行单位死亡
    private executeUnitDeath(action: ReplayAction): void {
        const { target } = action.data;
        
        if (this.battleAnimation && !this.config.skipAnimations) {
            this.battleAnimation.playDeathAnimation(target);
        }
    }

    // 执行回合结束
    private executeRoundEnd(action: ReplayAction): void {
        this.emitEvent('round_ended', { round: action.data.round });
    }

    // 执行战斗结束
    private executeBattleEnd(action: ReplayAction): void {
        const { winner, result } = action.data;
        
        if (this.battleAnimation && !this.config.skipAnimations) {
            this.battleAnimation.playVictoryAnimation(winner);
        }
        
        this.emitEvent('battle_ended', { winner, result });
    }

    // 执行当前动作
    private executeCurrentAction(): void {
        if (this.currentActionIndex < this.currentReplay.actions.length) {
            const action = this.currentReplay.actions[this.currentActionIndex];
            this.executeAction(action);
        }
    }

    // 回放完成
    private onReplayFinished(): void {
        this.replayState = ReplayState.FINISHED;
        this.emitEvent('playback_finished', { replay: this.currentReplay });
        
        console.log('BattleReplayManager: 回放完成');
    }

    // 更新统计
    private updateStats(action: ReplayAction): void {
        this.stats.totalActions++;
        
        switch (action.type) {
            case ReplayActionType.ROUND_START:
                this.stats.totalRounds++;
                break;
            case ReplayActionType.DAMAGE_DEALT:
                this.stats.totalDamage += action.data.damage || 0;
                if (action.data.isCritical) {
                    this.stats.criticalHits++;
                }
                break;
            case ReplayActionType.SKILL_USE:
                this.stats.skillsUsed++;
                break;
            case ReplayActionType.BUFF_APPLIED:
                this.stats.buffsApplied++;
                break;
            case ReplayActionType.DEBUFF_APPLIED:
                this.stats.debuffsApplied++;
                break;
            case ReplayActionType.UNIT_DEATH:
                this.stats.unitsKilled++;
                break;
        }
    }

    // 生成回放ID
    private generateReplayId(): string {
        return `replay_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    // 保存回放到本地
    private saveReplay(replay: BattleReplayData): void {
        try {
            const key = `replay_${replay.replayId}`;
            const data = JSON.stringify(replay);
            localStorage.setItem(key, data);
            console.log(`BattleReplayManager: 保存回放到本地 ${replay.replayId}`);
        } catch (error) {
            console.error('BattleReplayManager: 保存回放失败', error);
        }
    }

    // 从本地加载回放
    private loadReplayFromLocal(replayId: string): BattleReplayData | null {
        try {
            const key = `replay_${replayId}`;
            const data = localStorage.getItem(key);
            if (data) {
                const replay = JSON.parse(data) as BattleReplayData;
                console.log(`BattleReplayManager: 从本地加载回放 ${replayId}`);
                return replay;
            }
        } catch (error) {
            console.error('BattleReplayManager: 从本地加载回放失败', error);
        }
        return null;
    }

    // 从服务器加载回放
    private async loadReplayFromServer(replayId: string): Promise<BattleReplayData | null> {
        try {
            const response = await this.networkManager.request('GET', `/api/v1/replay/${replayId}`);
            if (response.success) {
                console.log(`BattleReplayManager: 从服务器加载回放 ${replayId}`);
                return response.data as BattleReplayData;
            }
        } catch (error) {
            console.error('BattleReplayManager: 从服务器加载回放失败', error);
        }
        return null;
    }

    // 上传回放到服务器
    private async uploadReplay(replay: BattleReplayData): Promise<void> {
        try {
            await this.networkManager.request('POST', '/api/v1/replay/upload', replay);
            console.log(`BattleReplayManager: 上传回放到服务器 ${replay.replayId}`);
        } catch (error) {
            console.error('BattleReplayManager: 上传回放失败', error);
        }
    }

    // 获取当前回放
    public getCurrentReplay(): BattleReplayData | null {
        return this.currentReplay;
    }

    // 获取回放状态
    public getReplayState(): ReplayState {
        return this.replayState;
    }

    // 获取回放统计
    public getReplayStats(): ReplayStats {
        return { ...this.stats };
    }

    // 获取回放配置
    public getReplayConfig(): ReplayConfig {
        return { ...this.config };
    }

    // 设置回放配置
    public setReplayConfig(config: Partial<ReplayConfig>): void {
        this.config = { ...this.config, ...config };
        this.emitEvent('config_changed', { config: this.config });
    }

    // 事件系统
    public on(event: string, callback: Function): void {
        if (!this.eventCallbacks.has(event)) {
            this.eventCallbacks.set(event, []);
        }
        this.eventCallbacks.get(event).push(callback);
    }

    public off(event: string, callback: Function): void {
        const callbacks = this.eventCallbacks.get(event);
        if (callbacks) {
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
        }
    }

    private emitEvent(event: string, data: any): void {
        const callbacks = this.eventCallbacks.get(event);
        if (callbacks) {
            callbacks.forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error(`BattleReplayManager: 事件回调错误 ${event}`, error);
                }
            });
        }
    }

    // 清理资源
    public cleanup(): void {
        this.currentReplay = null;
        this.replayState = ReplayState.READY;
        this.currentActionIndex = 0;
        this.replayTimer = 0;
        this.eventCallbacks.clear();
        
        console.log('BattleReplayManager: 清理资源');
    }
}
