import { _decorator, Component, Node, Label, Sprite, Animation, Tween, Vec3, Color } from 'cc';
import { BattleUnit, BattleSkill } from '../battle/BattleSystem';
const { ccclass, property } = _decorator;

// 动画类型枚举
export enum AnimationType {
    ATTACK = 'attack',
    DEFENSE = 'defense',
    SKILL = 'skill',
    DAMAGE = 'damage',
    HEAL = 'heal',
    BUFF = 'buff',
    DEBUFF = 'debuff',
    DEATH = 'death',
    VICTORY = 'victory'
}

// 动画配置接口
export interface AnimationConfig {
    type: AnimationType;
    duration: number;
    delay: number;
    easing: string;
    target?: Node;
    data?: any;
}

@ccclass('BattleAnimation')
export class BattleAnimation extends Component {
    @property(Node)
    battleScene: Node = null;

    @property(Node)
    effectLayer: Node = null;

    @property(Prefab)
    damageTextPrefab: Prefab = null;

    @property(Prefab)
    healTextPrefab: Prefab = null;

    @property(Prefab)
    skillEffectPrefab: Prefab = null;

    @property(Prefab)
    buffEffectPrefab: Prefab = null;

    private animationQueue: AnimationConfig[] = [];
    private isPlaying: boolean = false;

    onLoad() {
        this.initAnimation();
    }

    private initAnimation() {
        // 初始化动画系统
        console.log('BattleAnimation: 初始化动画系统');
    }

    // 播放攻击动画
    public playAttackAnimation(attacker: BattleUnit, target: BattleUnit, skill: BattleSkill, damage: number) {
        const config: AnimationConfig = {
            type: AnimationType.ATTACK,
            duration: 0.8,
            delay: 0,
            easing: 'backOut',
            data: { attacker, target, skill, damage }
        };

        this.addToQueue(config);
    }

    // 播放技能动画
    public playSkillAnimation(caster: BattleUnit, targets: BattleUnit[], skill: BattleSkill) {
        const config: AnimationConfig = {
            type: AnimationType.SKILL,
            duration: 1.2,
            delay: 0,
            easing: 'backOut',
            data: { caster, targets, skill }
        };

        this.addToQueue(config);
    }

    // 播放伤害动画
    public playDamageAnimation(target: BattleUnit, damage: number, isCritical: boolean = false) {
        const config: AnimationConfig = {
            type: AnimationType.DAMAGE,
            duration: 1.0,
            delay: 0.2,
            easing: 'backOut',
            data: { target, damage, isCritical }
        };

        this.addToQueue(config);
    }

    // 播放治疗动画
    public playHealAnimation(target: BattleUnit, heal: number) {
        const config: AnimationConfig = {
            type: AnimationType.HEAL,
            duration: 1.0,
            delay: 0.2,
            easing: 'backOut',
            data: { target, heal }
        };

        this.addToQueue(config);
    }

    // 播放Buff动画
    public playBuffAnimation(target: BattleUnit, buffType: string, value: number) {
        const config: AnimationConfig = {
            type: AnimationType.BUFF,
            duration: 0.8,
            delay: 0,
            easing: 'backOut',
            data: { target, buffType, value }
        };

        this.addToQueue(config);
    }

    // 播放Debuff动画
    public playDebuffAnimation(target: BattleUnit, debuffType: string, value: number) {
        const config: AnimationConfig = {
            type: AnimationType.DEBUFF,
            duration: 0.8,
            delay: 0,
            easing: 'backOut',
            data: { target, debuffType, value }
        };

        this.addToQueue(config);
    }

    // 播放死亡动画
    public playDeathAnimation(target: BattleUnit) {
        const config: AnimationConfig = {
            type: AnimationType.DEATH,
            duration: 1.5,
            delay: 0,
            easing: 'backOut',
            data: { target }
        };

        this.addToQueue(config);
    }

    // 播放胜利动画
    public playVictoryAnimation(winner: BattleUnit) {
        const config: AnimationConfig = {
            type: AnimationType.VICTORY,
            duration: 2.0,
            delay: 0,
            easing: 'backOut',
            data: { winner }
        };

        this.addToQueue(config);
    }

    // 添加到动画队列
    private addToQueue(config: AnimationConfig) {
        this.animationQueue.push(config);
        this.processQueue();
    }

    // 处理动画队列
    private processQueue() {
        if (this.isPlaying || this.animationQueue.length === 0) {
            return;
        }

        this.isPlaying = true;
        const config = this.animationQueue.shift();
        
        if (config) {
            this.playAnimation(config);
        }
    }

    // 播放动画
    private playAnimation(config: AnimationConfig) {
        console.log(`BattleAnimation: 播放动画 ${config.type}`);

        switch (config.type) {
            case AnimationType.ATTACK:
                this.playAttackAnim(config);
                break;
            case AnimationType.SKILL:
                this.playSkillAnim(config);
                break;
            case AnimationType.DAMAGE:
                this.playDamageAnim(config);
                break;
            case AnimationType.HEAL:
                this.playHealAnim(config);
                break;
            case AnimationType.BUFF:
                this.playBuffAnim(config);
                break;
            case AnimationType.DEBUFF:
                this.playDebuffAnim(config);
                break;
            case AnimationType.DEATH:
                this.playDeathAnim(config);
                break;
            case AnimationType.VICTORY:
                this.playVictoryAnim(config);
                break;
        }
    }

    // 播放攻击动画
    private playAttackAnim(config: AnimationConfig) {
        const { attacker, target, skill, damage } = config.data;
        
        // 获取攻击者节点
        const attackerNode = this.getUnitNode(attacker);
        if (!attackerNode) return;

        // 攻击者移动到目标位置
        const targetPos = this.getUnitNode(target)?.position || new Vec3();
        const originalPos = attackerNode.position.clone();

        // 移动动画
        Tween.stopAllByTarget(attackerNode);
        Tween.target(attackerNode)
            .to(0.3, { position: targetPos })
            .call(() => {
                // 播放攻击效果
                this.playAttackEffect(attackerNode, target);
                
                // 显示伤害
                setTimeout(() => {
                    this.showDamageText(target, damage, false);
                }, 200);
            })
            .to(0.3, { position: originalPos })
            .call(() => {
                this.onAnimationComplete();
            })
            .start();
    }

    // 播放技能动画
    private playSkillAnim(config: AnimationConfig) {
        const { caster, targets, skill } = config.data;
        
        // 获取施法者节点
        const casterNode = this.getUnitNode(caster);
        if (!casterNode) return;

        // 播放技能特效
        this.playSkillEffect(casterNode, targets, skill);
        
        // 延迟显示效果
        setTimeout(() => {
            targets.forEach(target => {
                this.showSkillEffect(target, skill);
            });
            this.onAnimationComplete();
        }, config.duration * 1000);
    }

    // 播放伤害动画
    private playDamageAnim(config: AnimationConfig) {
        const { target, damage, isCritical } = config.data;
        
        this.showDamageText(target, damage, isCritical);
        
        setTimeout(() => {
            this.onAnimationComplete();
        }, config.duration * 1000);
    }

    // 播放治疗动画
    private playHealAnim(config: AnimationConfig) {
        const { target, heal } = config.data;
        
        this.showHealText(target, heal);
        
        setTimeout(() => {
            this.onAnimationComplete();
        }, config.duration * 1000);
    }

    // 播放Buff动画
    private playBuffAnim(config: AnimationConfig) {
        const { target, buffType, value } = config.data;
        
        this.showBuffEffect(target, buffType, value);
        
        setTimeout(() => {
            this.onAnimationComplete();
        }, config.duration * 1000);
    }

    // 播放Debuff动画
    private playDebuffAnim(config: AnimationConfig) {
        const { target, debuffType, value } = config.data;
        
        this.showDebuffEffect(target, debuffType, value);
        
        setTimeout(() => {
            this.onAnimationComplete();
        }, config.duration * 1000);
    }

    // 播放死亡动画
    private playDeathAnim(config: AnimationConfig) {
        const { target } = config.data;
        
        const targetNode = this.getUnitNode(target);
        if (!targetNode) return;

        // 死亡动画：淡出并缩小
        Tween.stopAllByTarget(targetNode);
        Tween.target(targetNode)
            .to(0.5, { scale: new Vec3(0.5, 0.5, 1) })
            .to(0.5, { opacity: 0 })
            .call(() => {
                targetNode.active = false;
                this.onAnimationComplete();
            })
            .start();
    }

    // 播放胜利动画
    private playVictoryAnim(config: AnimationConfig) {
        const { winner } = config.data;
        
        const winnerNode = this.getUnitNode(winner);
        if (!winnerNode) return;

        // 胜利动画：跳跃和旋转
        Tween.stopAllByTarget(winnerNode);
        Tween.target(winnerNode)
            .to(0.3, { position: new Vec3(winnerNode.position.x, winnerNode.position.y + 50, 0) })
            .to(0.3, { position: new Vec3(winnerNode.position.x, winnerNode.position.y, 0) })
            .call(() => {
                this.onAnimationComplete();
            })
            .start();
    }

    // 显示伤害文本
    private showDamageText(target: BattleUnit, damage: number, isCritical: boolean) {
        if (!this.damageTextPrefab) return;

        const targetNode = this.getUnitNode(target);
        if (!targetNode) return;

        const damageNode = instantiate(this.damageTextPrefab);
        this.effectLayer.addChild(damageNode);
        damageNode.position = targetNode.position.clone();

        const damageLabel = damageNode.getComponent(Label);
        if (damageLabel) {
            damageLabel.string = `-${damage}`;
            damageLabel.color = isCritical ? Color.RED : Color.YELLOW;
            damageLabel.fontSize = isCritical ? 40 : 30;
        }

        // 动画效果
        Tween.stopAllByTarget(damageNode);
        Tween.target(damageNode)
            .to(0.5, { position: new Vec3(damageNode.position.x, damageNode.position.y + 100, 0), opacity: 0 })
            .call(() => {
                damageNode.destroy();
            })
            .start();
    }

    // 显示治疗文本
    private showHealText(target: BattleUnit, heal: number) {
        if (!this.healTextPrefab) return;

        const targetNode = this.getUnitNode(target);
        if (!targetNode) return;

        const healNode = instantiate(this.healTextPrefab);
        this.effectLayer.addChild(healNode);
        healNode.position = targetNode.position.clone();

        const healLabel = healNode.getComponent(Label);
        if (healLabel) {
            healLabel.string = `+${heal}`;
            healLabel.color = Color.GREEN;
        }

        // 动画效果
        Tween.stopAllByTarget(healNode);
        Tween.target(healNode)
            .to(0.5, { position: new Vec3(healNode.position.x, healNode.position.y + 100, 0), opacity: 0 })
            .call(() => {
                healNode.destroy();
            })
            .start();
    }

    // 播放攻击效果
    private playAttackEffect(attackerNode: Node, target: BattleUnit) {
        const targetNode = this.getUnitNode(target);
        if (!targetNode) return;

        // 简单的闪烁效果
        Tween.stopAllByTarget(targetNode);
        Tween.target(targetNode)
            .to(0.1, { opacity: 0.5 })
            .to(0.1, { opacity: 1 })
            .to(0.1, { opacity: 0.5 })
            .to(0.1, { opacity: 1 })
            .start();
    }

    // 播放技能特效
    private playSkillEffect(casterNode: Node, targets: BattleUnit[], skill: BattleSkill) {
        if (!this.skillEffectPrefab) return;

        targets.forEach(target => {
            const targetNode = this.getUnitNode(target);
            if (!targetNode) return;

            const effectNode = instantiate(this.skillEffectPrefab);
            this.effectLayer.addChild(effectNode);
            effectNode.position = targetNode.position.clone();

            // 技能特效动画
            Tween.stopAllByTarget(effectNode);
            Tween.target(effectNode)
                .to(0.5, { scale: new Vec3(1.5, 1.5, 1), opacity: 0 })
                .call(() => {
                    effectNode.destroy();
                })
                .start();
        });
    }

    // 显示技能效果
    private showSkillEffect(target: BattleUnit, skill: BattleSkill) {
        const targetNode = this.getUnitNode(target);
        if (!targetNode) return;

        // 根据技能类型显示不同效果
        switch (skill.type) {
            case 'attack':
                this.showDamageText(target, skill.power, false);
                break;
            case 'heal':
                this.showHealText(target, skill.power);
                break;
            case 'buff':
                this.showBuffEffect(target, 'attack', skill.power);
                break;
            case 'debuff':
                this.showDebuffEffect(target, 'attack', skill.power);
                break;
        }
    }

    // 显示Buff效果
    private showBuffEffect(target: BattleUnit, buffType: string, value: number) {
        if (!this.buffEffectPrefab) return;

        const targetNode = this.getUnitNode(target);
        if (!targetNode) return;

        const buffNode = instantiate(this.buffEffectPrefab);
        this.effectLayer.addChild(buffNode);
        buffNode.position = targetNode.position.clone();

        const buffLabel = buffNode.getComponent(Label);
        if (buffLabel) {
            buffLabel.string = `${buffType} +${value}`;
            buffLabel.color = Color.GREEN;
        }

        // Buff效果动画
        Tween.stopAllByTarget(buffNode);
        Tween.target(buffNode)
            .to(0.8, { position: new Vec3(buffNode.position.x, buffNode.position.y + 80, 0), opacity: 0 })
            .call(() => {
                buffNode.destroy();
            })
            .start();
    }

    // 显示Debuff效果
    private showDebuffEffect(target: BattleUnit, debuffType: string, value: number) {
        if (!this.buffEffectPrefab) return;

        const targetNode = this.getUnitNode(target);
        if (!targetNode) return;

        const debuffNode = instantiate(this.buffEffectPrefab);
        this.effectLayer.addChild(debuffNode);
        debuffNode.position = targetNode.position.clone();

        const debuffLabel = debuffNode.getComponent(Label);
        if (debuffLabel) {
            debuffLabel.string = `${debuffType} -${value}`;
            debuffLabel.color = Color.RED;
        }

        // Debuff效果动画
        Tween.stopAllByTarget(debuffNode);
        Tween.target(debuffNode)
            .to(0.8, { position: new Vec3(debuffNode.position.x, debuffNode.position.y + 80, 0), opacity: 0 })
            .call(() => {
                debuffNode.destroy();
            })
            .start();
    }

    // 获取单位节点
    private getUnitNode(unit: BattleUnit): Node | null {
        // TODO: 根据单位ID获取对应的节点
        // 这里需要根据实际的UI结构来实现
        return null;
    }

    // 动画完成回调
    private onAnimationComplete() {
        this.isPlaying = false;
        this.processQueue();
    }

    // 清空动画队列
    public clearQueue() {
        this.animationQueue = [];
        this.isPlaying = false;
    }

    // 停止所有动画
    public stopAllAnimations() {
        Tween.stopAll();
        this.clearQueue();
    }
}
