import { _decorator, Component, Node, Label, Button, Toggle, Slider } from 'cc';
import { GameManager } from '../core/GameManager';
const { ccclass, property } = _decorator;

@ccclass('SettingsPanel')
export class SettingsPanel extends Component {
    @property(Node)
    settingsNode: Node = null;

    @property(Button)
    closeButton: Button = null;

    @property(Toggle)
    soundToggle: Toggle = null;

    @property(Toggle)
    musicToggle: Toggle = null;

    @property(Toggle)
    vibrationToggle: Toggle = null;

    @property(Slider)
    soundSlider: Slider = null;

    @property(Slider)
    musicSlider: Slider = null;

    @property(Label)
    soundLabel: Label = null;

    @property(Label)
    musicLabel: Label = null;

    @property(Button)
    logoutButton: Button = null;

    @property(Button)
    aboutButton: Button = null;

    @property(Button)
    helpButton: Button = null;

    private settings: any = {
        sound: true,
        music: true,
        vibration: true,
        soundVolume: 0.8,
        musicVolume: 0.6
    };

    onLoad() {
        this.initUI();
        this.bindEvents();
        this.loadSettings();
    }

    private initUI() {
        // 默认隐藏设置面板
        if (this.settingsNode) {
            this.settingsNode.active = false;
        }
    }

    private bindEvents() {
        // 关闭按钮
        this.closeButton?.node.on(Button.EventType.CLICK, this.hide, this);

        // 音效开关
        this.soundToggle?.node.on(Toggle.EventType.TOGGLE, this.onSoundToggle, this);

        // 音乐开关
        this.musicToggle?.node.on(Toggle.EventType.TOGGLE, this.onMusicToggle, this);

        // 震动开关
        this.vibrationToggle?.node.on(Toggle.EventType.TOGGLE, this.onVibrationToggle, this);

        // 音量滑块
        this.soundSlider?.node.on(Slider.EventType.SLIDE, this.onSoundSlider, this);
        this.musicSlider?.node.on(Slider.EventType.SLIDE, this.onMusicSlider, this);

        // 其他按钮
        this.logoutButton?.node.on(Button.EventType.CLICK, this.onLogoutClick, this);
        this.aboutButton?.node.on(Button.EventType.CLICK, this.onAboutClick, this);
        this.helpButton?.node.on(Button.EventType.CLICK, this.onHelpClick, this);
    }

    private loadSettings() {
        // 从本地存储加载设置
        const savedSettings = localStorage.getItem('game_settings');
        if (savedSettings) {
            this.settings = { ...this.settings, ...JSON.parse(savedSettings) };
        }

        this.updateUI();
    }

    private updateUI() {
        // 更新开关状态
        if (this.soundToggle) {
            this.soundToggle.isChecked = this.settings.sound;
        }
        if (this.musicToggle) {
            this.musicToggle.isChecked = this.settings.music;
        }
        if (this.vibrationToggle) {
            this.vibrationToggle.isChecked = this.settings.vibration;
        }

        // 更新滑块值
        if (this.soundSlider) {
            this.soundSlider.progress = this.settings.soundVolume;
        }
        if (this.musicSlider) {
            this.musicSlider.progress = this.settings.musicVolume;
        }

        // 更新标签
        this.updateLabels();
    }

    private updateLabels() {
        if (this.soundLabel) {
            this.soundLabel.string = `音效: ${Math.floor(this.settings.soundVolume * 100)}%`;
        }
        if (this.musicLabel) {
            this.musicLabel.string = `音乐: ${Math.floor(this.settings.musicVolume * 100)}%`;
        }
    }

    // 音效开关
    private onSoundToggle(toggle: Toggle) {
        this.settings.sound = toggle.isChecked;
        this.saveSettings();
        console.log('SettingsPanel: 音效开关', this.settings.sound);
    }

    // 音乐开关
    private onMusicToggle(toggle: Toggle) {
        this.settings.music = toggle.isChecked;
        this.saveSettings();
        console.log('SettingsPanel: 音乐开关', this.settings.music);
    }

    // 震动开关
    private onVibrationToggle(toggle: Toggle) {
        this.settings.vibration = toggle.isChecked;
        this.saveSettings();
        console.log('SettingsPanel: 震动开关', this.settings.vibration);
    }

    // 音效音量
    private onSoundSlider(slider: Slider) {
        this.settings.soundVolume = slider.progress;
        this.updateLabels();
        this.saveSettings();
        console.log('SettingsPanel: 音效音量', this.settings.soundVolume);
    }

    // 音乐音量
    private onMusicSlider(slider: Slider) {
        this.settings.musicVolume = slider.progress;
        this.updateLabels();
        this.saveSettings();
        console.log('SettingsPanel: 音乐音量', this.settings.musicVolume);
    }

    // 保存设置
    private saveSettings() {
        localStorage.setItem('game_settings', JSON.stringify(this.settings));
    }

    // 显示设置面板
    public show() {
        if (this.settingsNode) {
            this.settingsNode.active = true;
            this.loadSettings();
        }
    }

    // 隐藏设置面板
    public hide() {
        if (this.settingsNode) {
            this.settingsNode.active = false;
        }
    }

    // 登出按钮点击
    private onLogoutClick() {
        console.log('SettingsPanel: 点击登出按钮');
        this.showLogoutConfirm();
    }

    // 关于按钮点击
    private onAboutClick() {
        console.log('SettingsPanel: 点击关于按钮');
        this.showAboutDialog();
    }

    // 帮助按钮点击
    private onHelpClick() {
        console.log('SettingsPanel: 点击帮助按钮');
        this.showHelpDialog();
    }

    // 显示登出确认
    private showLogoutConfirm() {
        // TODO: 显示确认对话框
        console.log('SettingsPanel: 显示登出确认对话框');
        
        // 模拟确认登出
        this.logout();
    }

    // 登出
    private async logout() {
        try {
            const gameManager = GameManager.instance;
            if (gameManager) {
                // 清除本地数据
                localStorage.removeItem('game_settings');
                localStorage.removeItem('user_data');
                
                // 重置游戏状态
                gameManager.gameState = GameManager.GameState.LOADING;
                
                console.log('SettingsPanel: 登出成功');
                
                // 重新加载游戏
                // director.loadScene('Loading');
            }
        } catch (error) {
            console.error('SettingsPanel: 登出失败', error);
        }
    }

    // 显示关于对话框
    private showAboutDialog() {
        // TODO: 显示关于信息
        console.log('SettingsPanel: 显示关于对话框');
    }

    // 显示帮助对话框
    private showHelpDialog() {
        // TODO: 显示帮助信息
        console.log('SettingsPanel: 显示帮助对话框');
    }

    // 获取设置
    public getSettings(): any {
        return this.settings;
    }

    // 设置音效音量
    public setSoundVolume(volume: number) {
        this.settings.soundVolume = Math.max(0, Math.min(1, volume));
        this.updateUI();
        this.saveSettings();
    }

    // 设置音乐音量
    public setMusicVolume(volume: number) {
        this.settings.musicVolume = Math.max(0, Math.min(1, volume));
        this.updateUI();
        this.saveSettings();
    }
}
