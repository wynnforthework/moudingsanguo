import { _decorator, Component, Node, Label, tween, Vec3 } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('ToastUI')
export class ToastUI extends Component {
    @property(Label)
    messageLabel: Label = null;

    @property(Node)
    toastNode: Node = null;

    private static _instance: ToastUI = null;
    
    public static get instance(): ToastUI {
        return ToastUI._instance;
    }

    onLoad() {
        if (ToastUI._instance === null) {
            ToastUI._instance = this;
        } else {
            this.node.destroy();
        }
    }

    // 显示Toast提示
    public showToast(message: string, duration: number = 2000) {
        if (!this.toastNode || !this.messageLabel) {
            console.error('ToastUI: Toast组件未正确配置');
            return;
        }

        // 设置消息文本
        this.messageLabel.string = message;

        // 显示Toast
        this.toastNode.active = true;

        // 重置位置
        this.toastNode.setPosition(new Vec3(0, 0, 0));

        // 创建动画
        const startPos = new Vec3(0, -100, 0);
        const endPos = new Vec3(0, 100, 0);
        const hidePos = new Vec3(0, 200, 0);

        // 显示动画
        tween(this.toastNode)
            .set({ position: startPos })
            .to(0.3, { position: endPos })
            .delay(duration / 1000)
            .to(0.3, { position: hidePos })
            .call(() => {
                this.toastNode.active = false;
            })
            .start();
    }

    // 显示成功提示
    public showSuccess(message: string, duration: number = 2000) {
        this.showToast(`✅ ${message}`, duration);
    }

    // 显示错误提示
    public showError(message: string, duration: number = 3000) {
        this.showToast(`❌ ${message}`, duration);
    }

    // 显示警告提示
    public showWarning(message: string, duration: number = 2500) {
        this.showToast(`⚠️ ${message}`, duration);
    }

    // 显示信息提示
    public showInfo(message: string, duration: number = 2000) {
        this.showToast(`ℹ️ ${message}`, duration);
    }
}
