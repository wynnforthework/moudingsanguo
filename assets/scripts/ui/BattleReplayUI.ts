import { _decorator, Component, Node, Label, Button, ProgressBar, Slider, Toggle, ScrollView, Layout, Sprite, Color } from 'cc';
import { BattleReplayManager } from '../data/BattleReplayManager';
import { BattleReplayData, ReplayState, ReplayConfig, ReplayStats, ReplayActionType } from '../data/BattleReplayData';
import { ToastUI } from './ToastUI';

const { ccclass, property } = _decorator;

@ccclass('BattleReplayUI')
export class BattleReplayUI extends Component {
    @property(BattleReplayManager)
    replayManager: BattleReplayManager = null;

    @property(ToastUI)
    toastUI: ToastUI = null;

    // 控制按钮
    @property(Button)
    playButton: Button = null;

    @property(Button)
    pauseButton: Button = null;

    @property(Button)
    stopButton: Button = null;

    @property(Button)
    stepForwardButton: Button = null;

    @property(Button)
    stepBackwardButton: Button = null;

    @property(Button)
    speedUpButton: Button = null;

    @property(Button)
    speedDownButton: Button = null;

    // 进度条
    @property(ProgressBar)
    progressBar: ProgressBar = null;

    @property(Slider)
    progressSlider: Slider = null;

    // 时间显示
    @property(Label)
    currentTimeLabel: Label = null;

    @property(Label)
    totalTimeLabel: Label = null;

    @property(Label)
    speedLabel: Label = null;

    // 状态显示
    @property(Label)
    statusLabel: Label = null;

    @property(Label)
    roundLabel: Label = null;

    @property(Label)
    actionLabel: Label = null;

    // 配置面板
    @property(Node)
    configPanel: Node = null;

    @property(Toggle)
    showDamageToggle: Toggle = null;

    @property(Toggle)
    showEffectsToggle: Toggle = null;

    @property(Toggle)
    skipAnimationsToggle: Toggle = null;

    @property(Toggle)
    highlightActionsToggle: Toggle = null;

    // 统计面板
    @property(Node)
    statsPanel: Node = null;

    @property(Label)
    totalActionsLabel: Label = null;

    @property(Label)
    totalRoundsLabel: Label = null;

    @property(Label)
    totalDamageLabel: Label = null;

    @property(Label)
    criticalHitsLabel: Label = null;

    @property(Label)
    skillsUsedLabel: Label = null;

    // 动作列表
    @property(ScrollView)
    actionListScrollView: ScrollView = null;

    @property(Node)
    actionListContent: Node = null;

    // 回放信息
    @property(Node)
    replayInfoPanel: Node = null;

    @property(Label)
    replayIdLabel: Label = null;

    @property(Label)
    battleTypeLabel: Label = null;

    @property(Label)
    durationLabel: Label = null;

    @property(Label)
    resultLabel: Label = null;

    // 分享按钮
    @property(Button)
    shareButton: Button = null;

    @property(Button)
    exportButton: Button = null;

    @property(Button)
    favoriteButton: Button = null;

    // 私有变量
    private currentReplay: BattleReplayData = null;
    private replayState: ReplayState = ReplayState.READY;
    private currentTime: number = 0;
    private totalTime: number = 0;
    private currentSpeed: number = 1.0;
    private isDraggingProgress: boolean = false;

    onLoad() {
        this.initReplayUI();
    }

    onEnable() {
        this.bindEvents();
    }

    onDisable() {
        this.unbindEvents();
    }

    private initReplayUI() {
        console.log('BattleReplayUI: 初始化回放UI');
        this.updateUI();
    }

    private bindEvents() {
        if (this.replayManager) {
            this.replayManager.on('loading_started', this.onLoadingStarted.bind(this));
            this.replayManager.on('loading_finished', this.onLoadingFinished.bind(this));
            this.replayManager.on('loading_error', this.onLoadingError.bind(this));
            this.replayManager.on('playback_started', this.onPlaybackStarted.bind(this));
            this.replayManager.on('playback_paused', this.onPlaybackPaused.bind(this));
            this.replayManager.on('playback_stopped', this.onPlaybackStopped.bind(this));
            this.replayManager.on('playback_finished', this.onPlaybackFinished.bind(this));
            this.replayManager.on('action_executed', this.onActionExecuted.bind(this));
            this.replayManager.on('round_started', this.onRoundStarted.bind(this));
            this.replayManager.on('round_ended', this.onRoundEnded.bind(this));
            this.replayManager.on('battle_ended', this.onBattleEnded.bind(this));
            this.replayManager.on('speed_changed', this.onSpeedChanged.bind(this));
            this.replayManager.on('config_changed', this.onConfigChanged.bind(this));
        }
    }

    private unbindEvents() {
        if (this.replayManager) {
            this.replayManager.off('loading_started', this.onLoadingStarted.bind(this));
            this.replayManager.off('loading_finished', this.onLoadingFinished.bind(this));
            this.replayManager.off('loading_error', this.onLoadingError.bind(this));
            this.replayManager.off('playback_started', this.onPlaybackStarted.bind(this));
            this.replayManager.off('playback_paused', this.onPlaybackPaused.bind(this));
            this.replayManager.off('playback_stopped', this.onPlaybackStopped.bind(this));
            this.replayManager.off('playback_finished', this.onPlaybackFinished.bind(this));
            this.replayManager.off('action_executed', this.onActionExecuted.bind(this));
            this.replayManager.off('round_started', this.onRoundStarted.bind(this));
            this.replayManager.off('round_ended', this.onRoundEnded.bind(this));
            this.replayManager.off('battle_ended', this.onBattleEnded.bind(this));
            this.replayManager.off('speed_changed', this.onSpeedChanged.bind(this));
            this.replayManager.off('config_changed', this.onConfigChanged.bind(this));
        }
    }

    // 事件处理
    private onLoadingStarted(data: any) {
        this.updateStatus('加载中...');
        this.showToast('正在加载回放...', 'info');
    }

    private onLoadingFinished(data: any) {
        this.currentReplay = data.replay;
        this.totalTime = this.currentReplay.duration;
        this.updateReplayInfo();
        this.updateStatus('就绪');
        this.showToast('回放加载完成', 'success');
    }

    private onLoadingError(data: any) {
        this.updateStatus('加载失败');
        this.showToast(`加载失败: ${data.error}`, 'error');
    }

    private onPlaybackStarted(data: any) {
        this.replayState = ReplayState.PLAYING;
        this.updateStatus('播放中');
        this.updatePlayButtonState();
    }

    private onPlaybackPaused(data: any) {
        this.replayState = ReplayState.PAUSED;
        this.updateStatus('已暂停');
        this.updatePlayButtonState();
    }

    private onPlaybackStopped(data: any) {
        this.replayState = ReplayState.READY;
        this.currentTime = 0;
        this.updateStatus('已停止');
        this.updatePlayButtonState();
        this.updateProgress();
    }

    private onPlaybackFinished(data: any) {
        this.replayState = ReplayState.FINISHED;
        this.updateStatus('播放完成');
        this.updatePlayButtonState();
        this.showToast('回放播放完成', 'success');
    }

    private onActionExecuted(data: any) {
        this.updateActionList(data.action);
        this.updateStats();
    }

    private onRoundStarted(data: any) {
        this.updateRoundLabel(data.round);
    }

    private onRoundEnded(data: any) {
        // 回合结束处理
    }

    private onBattleEnded(data: any) {
        this.updateResultLabel(data.result);
    }

    private onSpeedChanged(data: any) {
        this.currentSpeed = data.speed;
        this.updateSpeedLabel();
    }

    private onConfigChanged(data: any) {
        this.updateConfigUI();
    }

    // 按钮事件
    public onPlayClick() {
        if (this.replayManager) {
            this.replayManager.controls.play();
        }
    }

    public onPauseClick() {
        if (this.replayManager) {
            this.replayManager.controls.pause();
        }
    }

    public onStopClick() {
        if (this.replayManager) {
            this.replayManager.controls.stop();
        }
    }

    public onStepForwardClick() {
        if (this.replayManager) {
            this.replayManager.controls.stepForward();
        }
    }

    public onStepBackwardClick() {
        if (this.replayManager) {
            this.replayManager.controls.stepBackward();
        }
    }

    public onSpeedUpClick() {
        if (this.replayManager) {
            const newSpeed = Math.min(5.0, this.currentSpeed + 0.5);
            this.replayManager.controls.setSpeed(newSpeed);
        }
    }

    public onSpeedDownClick() {
        if (this.replayManager) {
            const newSpeed = Math.max(0.1, this.currentSpeed - 0.5);
            this.replayManager.controls.setSpeed(newSpeed);
        }
    }

    public onProgressSliderChanged(slider: any) {
        if (this.isDraggingProgress) {
            const progress = slider.progress;
            const targetTime = progress * this.totalTime;
            this.currentTime = targetTime;
            this.updateTimeLabels();
        }
    }

    public onProgressSliderTouchStart() {
        this.isDraggingProgress = true;
    }

    public onProgressSliderTouchEnd() {
        this.isDraggingProgress = false;
        if (this.replayManager && this.currentTime > 0) {
            this.replayManager.controls.seek(this.currentTime);
        }
    }

    // 配置切换事件
    public onShowDamageToggleChanged(toggle: any) {
        if (this.replayManager) {
            this.replayManager.setReplayConfig({ showDamageNumbers: toggle.isChecked });
        }
    }

    public onShowEffectsToggleChanged(toggle: any) {
        if (this.replayManager) {
            this.replayManager.setReplayConfig({ 
                showSkillEffects: toggle.isChecked,
                showBuffEffects: toggle.isChecked 
            });
        }
    }

    public onSkipAnimationsToggleChanged(toggle: any) {
        if (this.replayManager) {
            this.replayManager.setReplayConfig({ skipAnimations: toggle.isChecked });
        }
    }

    public onHighlightActionsToggleChanged(toggle: any) {
        if (this.replayManager) {
            this.replayManager.setReplayConfig({ highlightActions: toggle.isChecked });
        }
    }

    // 分享按钮事件
    public onShareClick() {
        if (this.currentReplay) {
            this.shareReplay();
        }
    }

    public onExportClick() {
        if (this.currentReplay) {
            this.exportReplay();
        }
    }

    public onFavoriteClick() {
        if (this.currentReplay) {
            this.favoriteReplay();
        }
    }

    // UI更新方法
    private updateUI() {
        this.updatePlayButtonState();
        this.updateProgress();
        this.updateTimeLabels();
        this.updateSpeedLabel();
        this.updateStatus();
        this.updateConfigUI();
        this.updateStats();
    }

    private updatePlayButtonState() {
        if (this.playButton) {
            this.playButton.interactable = this.replayState === ReplayState.READY || this.replayState === ReplayState.PAUSED;
        }
        if (this.pauseButton) {
            this.pauseButton.interactable = this.replayState === ReplayState.PLAYING;
        }
        if (this.stopButton) {
            this.stopButton.interactable = this.replayState !== ReplayState.READY;
        }
    }

    private updateProgress() {
        if (this.progressBar && this.totalTime > 0) {
            this.progressBar.progress = this.currentTime / this.totalTime;
        }
        if (this.progressSlider && this.totalTime > 0) {
            this.progressSlider.progress = this.currentTime / this.totalTime;
        }
    }

    private updateTimeLabels() {
        if (this.currentTimeLabel) {
            this.currentTimeLabel.string = this.formatTime(this.currentTime);
        }
        if (this.totalTimeLabel) {
            this.totalTimeLabel.string = this.formatTime(this.totalTime);
        }
    }

    private updateSpeedLabel() {
        if (this.speedLabel) {
            this.speedLabel.string = `${this.currentSpeed}x`;
        }
    }

    private updateStatus(status?: string) {
        if (this.statusLabel) {
            this.statusLabel.string = status || this.getStatusText();
        }
    }

    private updateRoundLabel(round: number) {
        if (this.roundLabel) {
            this.roundLabel.string = `回合 ${round}`;
        }
    }

    private updateActionLabel(action: any) {
        if (this.actionLabel) {
            this.actionLabel.string = this.getActionText(action);
        }
    }

    private updateReplayInfo() {
        if (!this.currentReplay) return;

        if (this.replayIdLabel) {
            this.replayIdLabel.string = `ID: ${this.currentReplay.replayId}`;
        }
        if (this.battleTypeLabel) {
            this.battleTypeLabel.string = `类型: ${this.currentReplay.battleType.toUpperCase()}`;
        }
        if (this.durationLabel) {
            this.durationLabel.string = `时长: ${this.formatTime(this.currentReplay.duration)}`;
        }
        if (this.resultLabel) {
            this.resultLabel.string = `结果: ${this.currentReplay.result?.winner || '未知'}`;
        }
    }

    private updateConfigUI() {
        if (!this.replayManager) return;

        const config = this.replayManager.getReplayConfig();
        
        if (this.showDamageToggle) {
            this.showDamageToggle.isChecked = config.showDamageNumbers;
        }
        if (this.showEffectsToggle) {
            this.showEffectsToggle.isChecked = config.showSkillEffects && config.showBuffEffects;
        }
        if (this.skipAnimationsToggle) {
            this.skipAnimationsToggle.isChecked = config.skipAnimations;
        }
        if (this.highlightActionsToggle) {
            this.highlightActionsToggle.isChecked = config.highlightActions;
        }
    }

    private updateStats() {
        if (!this.replayManager) return;

        const stats = this.replayManager.getReplayStats();
        
        if (this.totalActionsLabel) {
            this.totalActionsLabel.string = `总动作: ${stats.totalActions}`;
        }
        if (this.totalRoundsLabel) {
            this.totalRoundsLabel.string = `总回合: ${stats.totalRounds}`;
        }
        if (this.totalDamageLabel) {
            this.totalDamageLabel.string = `总伤害: ${stats.totalDamage}`;
        }
        if (this.criticalHitsLabel) {
            this.criticalHitsLabel.string = `暴击: ${stats.criticalHits}`;
        }
        if (this.skillsUsedLabel) {
            this.skillsUsedLabel.string = `技能: ${stats.skillsUsed}`;
        }
    }

    private updateActionList(action: any) {
        if (!this.actionListContent) return;

        // 创建动作列表项
        const actionItem = this.createActionListItem(action);
        this.actionListContent.addChild(actionItem);
    }

    private createActionListItem(action: any): Node {
        const item = new Node('ActionItem');
        const label = item.addComponent(Label);
        label.string = this.getActionText(action);
        label.fontSize = 14;
        label.color = this.getActionColor(action.type);
        
        return item;
    }

    // 工具方法
    private formatTime(ms: number): string {
        const seconds = Math.floor(ms / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    private getStatusText(): string {
        switch (this.replayState) {
            case ReplayState.LOADING: return '加载中...';
            case ReplayState.READY: return '就绪';
            case ReplayState.PLAYING: return '播放中';
            case ReplayState.PAUSED: return '已暂停';
            case ReplayState.FINISHED: return '播放完成';
            case ReplayState.ERROR: return '错误';
            default: return '未知';
        }
    }

    private getActionText(action: any): string {
        const round = action.round || 0;
        const timestamp = this.formatTime(action.timestamp);
        
        switch (action.type) {
            case ReplayActionType.ROUND_START:
                return `[${timestamp}] 回合 ${round} 开始`;
            case ReplayActionType.ACTION_EXECUTE:
                return `[${timestamp}] ${action.data.attacker?.name || '未知'} 攻击 ${action.data.target?.name || '未知'}`;
            case ReplayActionType.SKILL_USE:
                return `[${timestamp}] ${action.data.caster?.name || '未知'} 使用技能 ${action.data.skill?.name || '未知'}`;
            case ReplayActionType.DAMAGE_DEALT:
                return `[${timestamp}] ${action.data.target?.name || '未知'} 受到 ${action.data.damage} 伤害`;
            case ReplayActionType.HEAL_RECEIVED:
                return `[${timestamp}] ${action.data.target?.name || '未知'} 恢复 ${action.data.heal} 生命`;
            case ReplayActionType.BUFF_APPLIED:
                return `[${timestamp}] ${action.data.target?.name || '未知'} 获得增益 ${action.data.buffType}`;
            case ReplayActionType.DEBUFF_APPLIED:
                return `[${timestamp}] ${action.data.target?.name || '未知'} 受到减益 ${action.data.debuffType}`;
            case ReplayActionType.UNIT_DEATH:
                return `[${timestamp}] ${action.data.target?.name || '未知'} 阵亡`;
            case ReplayActionType.ROUND_END:
                return `[${timestamp}] 回合 ${round} 结束`;
            case ReplayActionType.BATTLE_END:
                return `[${timestamp}] 战斗结束`;
            default:
                return `[${timestamp}] 未知动作`;
        }
    }

    private getActionColor(actionType: ReplayActionType): Color {
        switch (actionType) {
            case ReplayActionType.DAMAGE_DEALT:
                return new Color(255, 100, 100, 255); // 红色
            case ReplayActionType.HEAL_RECEIVED:
                return new Color(100, 255, 100, 255); // 绿色
            case ReplayActionType.SKILL_USE:
                return new Color(100, 100, 255, 255); // 蓝色
            case ReplayActionType.BUFF_APPLIED:
                return new Color(255, 255, 100, 255); // 黄色
            case ReplayActionType.DEBUFF_APPLIED:
                return new Color(255, 100, 255, 255); // 紫色
            case ReplayActionType.UNIT_DEATH:
                return new Color(128, 128, 128, 255); // 灰色
            default:
                return new Color(255, 255, 255, 255); // 白色
        }
    }

    private updateResultLabel(result: any) {
        if (this.resultLabel && result) {
            this.resultLabel.string = `结果: ${result.winner || '未知'}`;
        }
    }

    // 分享功能
    private shareReplay() {
        if (!this.currentReplay) return;

        // 生成分享链接
        const shareUrl = `https://your-game-domain.com/replay/${this.currentReplay.replayId}`;
        
        // 复制到剪贴板
        this.copyToClipboard(shareUrl);
        this.showToast('分享链接已复制到剪贴板', 'success');
    }

    private exportReplay() {
        if (!this.currentReplay) return;

        // 导出回放数据
        const data = JSON.stringify(this.currentReplay, null, 2);
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        // 下载文件
        const a = document.createElement('a');
        a.href = url;
        a.download = `replay_${this.currentReplay.replayId}.json`;
        a.click();
        
        URL.revokeObjectURL(url);
        this.showToast('回放已导出', 'success');
    }

    private favoriteReplay() {
        if (!this.currentReplay) return;

        // 添加到收藏
        const favorites = JSON.parse(localStorage.getItem('replay_favorites') || '[]');
        const exists = favorites.find((f: any) => f.replayId === this.currentReplay.replayId);
        
        if (!exists) {
            favorites.push({
                replayId: this.currentReplay.replayId,
                title: `回放 ${this.currentReplay.replayId}`,
                createdAt: Date.now()
            });
            localStorage.setItem('replay_favorites', JSON.stringify(favorites));
            this.showToast('已添加到收藏', 'success');
        } else {
            this.showToast('已在收藏中', 'info');
        }
    }

    private copyToClipboard(text: string) {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text);
        } else {
            // 降级方案
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
        }
    }

    private showToast(message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') {
        if (this.toastUI) {
            this.toastUI.showToast(message, type);
        } else {
            console.log(`Toast: ${message}`);
        }
    }

    // 公共方法
    public loadReplay(replayId: string) {
        if (this.replayManager) {
            this.replayManager.loadReplay(replayId);
        }
    }

    public setReplayManager(manager: BattleReplayManager) {
        this.replayManager = manager;
        this.bindEvents();
    }

    public cleanup() {
        this.unbindEvents();
        this.currentReplay = null;
        this.replayState = ReplayState.READY;
        this.currentTime = 0;
        this.totalTime = 0;
        this.currentSpeed = 1.0;
        this.isDraggingProgress = false;
    }
}
