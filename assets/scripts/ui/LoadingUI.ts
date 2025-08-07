import { _decorator, Component, Node, Label, ProgressBar } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('LoadingUI')
export class LoadingUI extends Component {
    @property(Label)
    progressLabel: Label = null;

    @property(ProgressBar)
    progressBar: ProgressBar = null;

    @property(Label)
    tipLabel: Label = null;

    private progress: number = 0;
    private tips: string[] = [
        '正在加载游戏资源...',
        '正在连接服务器...',
        '正在初始化用户数据...',
        '正在加载关卡配置...',
        '正在准备战斗系统...',
        '正在加载锦囊数据...',
        '游戏加载完成！'
    ];

    onLoad() {
        this.initUI();
    }

    private initUI() {
        this.progress = 0;
        this.updateProgress(0);
        this.showRandomTip();
    }

    // 更新进度
    public updateProgress(progress: number) {
        this.progress = Math.min(progress, 100);
        
        if (this.progressLabel) {
            this.progressLabel.string = `${Math.floor(this.progress)}%`;
        }
        
        if (this.progressBar) {
            this.progressBar.progress = this.progress / 100;
        }
    }

    // 显示随机提示
    public showRandomTip() {
        if (this.tipLabel && this.tips.length > 0) {
            const randomIndex = Math.floor(Math.random() * this.tips.length);
            this.tipLabel.string = this.tips[randomIndex];
        }
    }

    // 显示指定提示
    public showTip(tip: string) {
        if (this.tipLabel) {
            this.tipLabel.string = tip;
        }
    }

    // 模拟加载过程
    public async simulateLoading(): Promise<void> {
        return new Promise((resolve) => {
            let currentProgress = 0;
            const interval = setInterval(() => {
                currentProgress += Math.random() * 10;
                this.updateProgress(currentProgress);
                
                if (currentProgress >= 100) {
                    clearInterval(interval);
                    setTimeout(() => {
                        resolve();
                    }, 500);
                }
            }, 100);
        });
    }

    // 隐藏加载界面
    public hide() {
        this.node.active = false;
    }

    // 显示加载界面
    public show() {
        this.node.active = true;
        this.initUI();
    }
}
