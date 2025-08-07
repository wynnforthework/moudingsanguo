import { _decorator, Component, Node, director } from 'cc';
import { NetworkManager } from './NetworkManager';
import { WechatManager } from './WechatManager';
const { ccclass, property } = _decorator;

@ccclass('GameManager')
export class GameManager extends Component {
    private static _instance: GameManager = null;
    
    public static get instance(): GameManager {
        return GameManager._instance;
    }

    // 游戏状态
    public gameState: GameState = GameState.LOADING;
    
    // 用户数据
    public userData: UserData = null;
    
    // 游戏配置
    public gameConfig: GameConfig = null;

    // 网络管理器
    public networkManager: NetworkManager = null;
    
    // 微信管理器
    public wechatManager: WechatManager = null;

    onLoad() {
        if (GameManager._instance === null) {
            GameManager._instance = this;
            director.addPersistRootNode(this.node);
            this.initGame();
        } else {
            this.node.destroy();
        }
    }

    private async initGame() {
        console.log('GameManager: 初始化游戏...');
        
        // 加载游戏配置
        await this.loadGameConfig();
        
        // 初始化微信登录
        await this.initWechatLogin();
        
        // 初始化网络管理器
        await this.initNetworkManager();
        
        // 加载用户数据
        await this.loadUserData();
        
        // 切换到主界面
        this.gameState = GameState.MAIN_MENU;
        director.loadScene('MainMenu');
    }

    private async loadGameConfig() {
        // 使用平衡管理器加载游戏配置
        const balanceManager = GameBalanceManager.instance;
        const config = balanceManager.getConfig();
        
        this.gameConfig = {
            version: '1.0.0',
            maxLevel: config.levelGrowth.maxLevel,
            maxEnergy: config.economy.energy.maxEnergy,
            energyRecoveryTime: config.economy.energy.recoveryTime
        };
    }

    private async initWechatLogin() {
        console.log('GameManager: 初始化微信登录...');
        
        // 获取微信管理器实例
        this.wechatManager = WechatManager.instance;
        if (this.wechatManager) {
            const success = await this.wechatManager.initWechatLogin();
            if (!success) {
                console.error('GameManager: 微信登录失败');
            }
        }
    }

    private async initNetworkManager() {
        console.log('GameManager: 初始化网络管理器...');
        
        // 获取网络管理器实例
        this.networkManager = NetworkManager.instance;
        if (this.networkManager) {
            // 设置服务器地址
            this.networkManager.setBaseUrl('http://localhost:8080/api/v1');
            
            // 测试服务器连接
            try {
                const health = await this.networkManager.healthCheck();
                console.log('GameManager: 服务器连接成功', health);
            } catch (error) {
                console.error('GameManager: 服务器连接失败', error);
            }
        }
    }

    private async loadUserData() {
        console.log('GameManager: 加载用户数据...');
        
        try {
            if (this.networkManager && this.wechatManager?.isLoggedIn) {
                // 从服务器加载用户数据
                const response = await this.networkManager.getUserData();
                this.userData = response.data;
                console.log('GameManager: 用户数据加载成功', this.userData);
            } else {
                // 使用测试数据
                this.userData = {
                    userId: 'test_user_001',
                    nickname: '测试用户',
                    level: 1,
                    exp: 0,
                    energy: 100,
                    gold: 1000,
                    grain: 50, // 粮草
                    power: 100, // 战力
                    troops: 1000, // 兵力
                    unlockedLevels: [1],
                    collectedTactics: [], // 已收集的锦囊
                    battleHistory: []
                };
                console.log('GameManager: 使用测试用户数据');
            }
        } catch (error) {
            console.error('GameManager: 加载用户数据失败', error);
            // 使用默认数据
            this.userData = {
                userId: 'default_user',
                nickname: '默认用户',
                level: 1,
                exp: 0,
                energy: 100,
                gold: 1000,
                grain: 50,
                power: 100,
                troops: 1000,
                unlockedLevels: [1],
                collectedTactics: [],
                battleHistory: []
            };
        }
    }

    // 保存用户数据
    public async saveUserData() {
        if (!this.userData) return;
        
        try {
            if (this.networkManager) {
                await this.networkManager.updateUserData(this.userData);
                console.log('GameManager: 用户数据保存成功');
            }
        } catch (error) {
            console.error('GameManager: 保存用户数据失败', error);
        }
    }

    // 更新用户数据
    public async updateUserData(updates: Partial<UserData>) {
        Object.assign(this.userData, updates);
        await this.saveUserData();
    }

    // 获取网络管理器
    public getNetworkManager(): NetworkManager {
        return this.networkManager;
    }

    // 获取微信管理器
    public getWechatManager(): WechatManager {
        return this.wechatManager;
    }
}

// 游戏状态枚举
export enum GameState {
    LOADING = 'loading',
    MAIN_MENU = 'main_menu',
    BATTLE = 'battle',
    PVP = 'pvp',
    LEVEL_SELECT = 'level_select',
    TACTICS = 'tactics',
    SHOP = 'shop',
    FRIEND = 'friend',
    ACHIEVEMENT = 'achievement',
    LEADERBOARD = 'leaderboard'
}

// 用户数据接口
export interface UserData {
    userId: string;
    nickname: string;
    level: number;
    exp: number;
    energy: number;
    gold: number;
    grain: number;
    power: number;
    troops: number;
    unlockedLevels: number[];
    collectedTactics: string[];
    battleHistory: BattleRecord[];
}

// 游戏配置接口
export interface GameConfig {
    version: string;
    maxLevel: number;
    maxEnergy: number;
    energyRecoveryTime: number;
}

// 战斗记录接口
export interface BattleRecord {
    id: string;
    type: 'pve' | 'pvp';
    levelId?: number;
    opponentId?: string;
    result: 'win' | 'lose' | 'draw';
    timestamp: number;
    rewards: Reward[];
}

// 奖励接口
export interface Reward {
    type: 'gold' | 'exp' | 'grain' | 'tactics';
    amount: number;
    itemId?: string;
}
