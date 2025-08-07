import { _decorator, Component } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('WechatManager')
export class WechatManager extends Component {
    private static _instance: WechatManager = null;
    
    public static get instance(): WechatManager {
        return WechatManager._instance;
    }

    // 微信用户信息
    public userInfo: WechatUserInfo = null;
    
    // 登录状态
    public isLoggedIn: boolean = false;

    onLoad() {
        if (WechatManager._instance === null) {
            WechatManager._instance = this;
        } else {
            this.node.destroy();
        }
    }

    // 初始化微信登录
    public async initWechatLogin(): Promise<boolean> {
        try {
            console.log('WechatManager: 开始微信登录...');
            
            // 检查是否在微信环境中
            if (!this.isWechatEnvironment()) {
                console.log('WechatManager: 非微信环境，使用测试模式');
                this.userInfo = {
                    openId: 'test_openid',
                    nickName: '测试用户',
                    avatarUrl: '',
                    gender: 1,
                    country: 'China',
                    province: 'Beijing',
                    city: 'Beijing',
                    language: 'zh_CN'
                };
                this.isLoggedIn = true;
                return true;
            }

            // 微信登录
            const loginResult = await this.wechatLogin();
            if (!loginResult.success) {
                console.error('WechatManager: 微信登录失败', loginResult.error);
                return false;
            }

            // 获取用户信息
            const userInfoResult = await this.getUserInfo();
            if (!userInfoResult.success) {
                console.error('WechatManager: 获取用户信息失败', userInfoResult.error);
                return false;
            }

            this.userInfo = userInfoResult.data;
            this.isLoggedIn = true;
            
            console.log('WechatManager: 微信登录成功', this.userInfo);
            return true;
            
        } catch (error) {
            console.error('WechatManager: 微信登录异常', error);
            return false;
        }
    }

    // 检查是否在微信环境中
    private isWechatEnvironment(): boolean {
        // @ts-ignore
        return typeof wx !== 'undefined';
    }

    // 微信登录
    private async wechatLogin(): Promise<{ success: boolean; data?: any; error?: string }> {
        return new Promise((resolve) => {
            // @ts-ignore
            wx.login({
                success: (res) => {
                    console.log('WechatManager: 微信登录成功', res);
                    resolve({ success: true, data: res });
                },
                fail: (err) => {
                    console.error('WechatManager: 微信登录失败', err);
                    resolve({ success: false, error: err.errMsg });
                }
            });
        });
    }

    // 获取用户信息
    private async getUserInfo(): Promise<{ success: boolean; data?: WechatUserInfo; error?: string }> {
        return new Promise((resolve) => {
            // @ts-ignore
            wx.getUserInfo({
                success: (res) => {
                    console.log('WechatManager: 获取用户信息成功', res);
                    resolve({ success: true, data: res.userInfo });
                },
                fail: (err) => {
                    console.error('WechatManager: 获取用户信息失败', err);
                    resolve({ success: false, error: err.errMsg });
                }
            });
        });
    }

    // 分享游戏
    public shareGame(title: string = '谋定三国', imageUrl: string = ''): Promise<boolean> {
        return new Promise((resolve) => {
            if (!this.isWechatEnvironment()) {
                console.log('WechatManager: 非微信环境，跳过分享');
                resolve(true);
                return;
            }

            // @ts-ignore
            wx.shareAppMessage({
                title: title,
                imageUrl: imageUrl,
                success: () => {
                    console.log('WechatManager: 分享成功');
                    resolve(true);
                },
                fail: (err) => {
                    console.error('WechatManager: 分享失败', err);
                    resolve(false);
                }
            });
        });
    }

    // 邀请好友
    public inviteFriend(roomId: string): Promise<boolean> {
        return new Promise((resolve) => {
            if (!this.isWechatEnvironment()) {
                console.log('WechatManager: 非微信环境，跳过邀请');
                resolve(true);
                return;
            }

            // @ts-ignore
            wx.shareAppMessage({
                title: '邀请好友一起玩谋定三国',
                imageUrl: '',
                query: `roomId=${roomId}`,
                success: () => {
                    console.log('WechatManager: 邀请成功');
                    resolve(true);
                },
                fail: (err) => {
                    console.error('WechatManager: 邀请失败', err);
                    resolve(false);
                }
            });
        });
    }

    // 显示分享菜单
    public showShareMenu(): void {
        if (!this.isWechatEnvironment()) {
            return;
        }

        // @ts-ignore
        wx.showShareMenu({
            withShareTicket: true,
            menus: ['shareAppMessage', 'shareTimeline']
        });
    }

    // 隐藏分享菜单
    public hideShareMenu(): void {
        if (!this.isWechatEnvironment()) {
            return;
        }

        // @ts-ignore
        wx.hideShareMenu();
    }

    // 获取系统信息
    public getSystemInfo(): Promise<any> {
        return new Promise((resolve) => {
            if (!this.isWechatEnvironment()) {
                resolve({
                    platform: 'test',
                    system: 'test',
                    version: '1.0.0'
                });
                return;
            }

            // @ts-ignore
            wx.getSystemInfo({
                success: (res) => {
                    resolve(res);
                },
                fail: (err) => {
                    console.error('WechatManager: 获取系统信息失败', err);
                    resolve(null);
                }
            });
        });
    }
}

// 微信用户信息接口
export interface WechatUserInfo {
    openId: string;
    nickName: string;
    avatarUrl: string;
    gender: number; // 0: 未知, 1: 男, 2: 女
    country: string;
    province: string;
    city: string;
    language: string;
}
