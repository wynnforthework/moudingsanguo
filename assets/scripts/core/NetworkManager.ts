import { _decorator, Component } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('NetworkManager')
export class NetworkManager extends Component {
    private static _instance: NetworkManager = null;
    
    public static get instance(): NetworkManager {
        return NetworkManager._instance;
    }

    // 服务器配置
    private baseUrl: string = 'http://localhost:8080/api/v1';
    private token: string = '';

    onLoad() {
        if (NetworkManager._instance === null) {
            NetworkManager._instance = this;
        } else {
            this.node.destroy();
        }
    }

    // 设置服务器地址
    public setBaseUrl(url: string) {
        this.baseUrl = url;
    }

    // 设置认证token
    public setToken(token: string) {
        this.token = token;
    }

    // 通用GET请求
    public async get<T>(endpoint: string, params?: any): Promise<T> {
        const url = this.buildUrl(endpoint, params);
        const headers = this.buildHeaders();

        try {
            const response = await fetch(url, {
                method: 'GET',
                headers: headers
            });

            return await this.handleResponse<T>(response);
        } catch (error) {
            console.error('NetworkManager: GET请求失败', error);
            throw error;
        }
    }

    // 通用POST请求
    public async post<T>(endpoint: string, data?: any): Promise<T> {
        const url = this.buildUrl(endpoint);
        const headers = this.buildHeaders();

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: headers,
                body: data ? JSON.stringify(data) : undefined
            });

            return await this.handleResponse<T>(response);
        } catch (error) {
            console.error('NetworkManager: POST请求失败', error);
            throw error;
        }
    }

    // 通用PUT请求
    public async put<T>(endpoint: string, data?: any): Promise<T> {
        const url = this.buildUrl(endpoint);
        const headers = this.buildHeaders();

        try {
            const response = await fetch(url, {
                method: 'PUT',
                headers: headers,
                body: data ? JSON.stringify(data) : undefined
            });

            return await this.handleResponse<T>(response);
        } catch (error) {
            console.error('NetworkManager: PUT请求失败', error);
            throw error;
        }
    }

    // 通用DELETE请求
    public async delete<T>(endpoint: string): Promise<T> {
        const url = this.buildUrl(endpoint);
        const headers = this.buildHeaders();

        try {
            const response = await fetch(url, {
                method: 'DELETE',
                headers: headers
            });

            return await this.handleResponse<T>(response);
        } catch (error) {
            console.error('NetworkManager: DELETE请求失败', error);
            throw error;
        }
    }

    // 构建URL
    private buildUrl(endpoint: string, params?: any): string {
        let url = `${this.baseUrl}${endpoint}`;
        
        if (params) {
            const queryParams = new URLSearchParams();
            for (const key in params) {
                if (params.hasOwnProperty(key)) {
                    queryParams.append(key, params[key]);
                }
            }
            url += `?${queryParams.toString()}`;
        }
        
        return url;
    }

    // 构建请求头
    private buildHeaders(): HeadersInit {
        const headers: HeadersInit = {
            'Content-Type': 'application/json'
        };

        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        return headers;
    }

    // 处理响应
    private async handleResponse<T>(response: Response): Promise<T> {
        if (!response.ok) {
            const errorText = await response.text();
            console.error('NetworkManager: 请求失败', response.status, errorText);
            throw new Error(`HTTP ${response.status}: ${errorText}`);
        }

        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            return await response.json();
        } else {
            return await response.text() as T;
        }
    }

    // 用户相关API
    public async login(openId: string, userInfo: any): Promise<any> {
        return this.post('/user/login', { openId, userInfo });
    }

    public async getUserData(): Promise<any> {
        return this.get('/user/data');
    }

    public async updateUserData(data: any): Promise<any> {
        return this.put('/user/data', data);
    }

    // 战斗相关API
    public async getLevels(): Promise<any> {
        return this.get('/battle/levels');
    }

    public async getLevel(levelId: number): Promise<any> {
        return this.get(`/battle/level/${levelId}`);
    }

    public async startBattle(levelId: number): Promise<any> {
        return this.post('/battle/start', { levelId });
    }

    public async endBattle(battleData: any): Promise<any> {
        return this.post('/battle/end', battleData);
    }

    // PVP相关API
    public async createPvpRoom(): Promise<any> {
        return this.post('/pvp/room/create');
    }

    public async joinPvpRoom(roomId: string): Promise<any> {
        return this.post('/pvp/room/join', { roomId });
    }

    public async getPvpRoom(roomId: string): Promise<any> {
        return this.get(`/pvp/room/${roomId}`);
    }

    public async closePvpRoom(roomId: string): Promise<any> {
        return this.delete(`/pvp/room/${roomId}`);
    }

    public async startPvpBattle(roomId: string): Promise<any> {
        return this.post('/pvp/battle/start', { roomId });
    }

    public async endPvpBattle(roomId: string, battleResult: any): Promise<any> {
        return this.post('/pvp/battle/end', { roomId, battleResult });
    }

    public async getPvpHistory(): Promise<any> {
        return this.get('/pvp/history');
    }

    // 锦囊相关API
    public async getTacticsList(): Promise<any> {
        return this.get('/tactics/list');
    }

    public async getTactics(tacticsId: string): Promise<any> {
        return this.get(`/tactics/${tacticsId}`);
    }

    public async collectTactics(tacticsId: string): Promise<any> {
        return this.post('/tactics/collect', { tacticsId });
    }

    public async getCollectedTactics(): Promise<any> {
        return this.get('/tactics/collected');
    }

    // 商城相关API
    public async getProducts(): Promise<any> {
        return this.get('/shop/products');
    }

    public async getProduct(productId: string): Promise<any> {
        return this.get(`/shop/products/${productId}`);
    }

    public async createOrder(orderData: any): Promise<any> {
        return this.post('/shop/orders', orderData);
    }

    public async getOrder(orderId: string): Promise<any> {
        return this.get(`/shop/orders/${orderId}`);
    }

    public async getUserOrders(): Promise<any> {
        return this.get('/shop/orders');
    }

    public async processPayment(paymentData: any): Promise<any> {
        return this.post('/shop/payment', paymentData);
    }

    public async verifyPayment(transactionId: string): Promise<any> {
        return this.get(`/shop/payment/verify/${transactionId}`);
    }

    // 成就相关API
    public async getAchievements(): Promise<any> {
        return this.get('/achievements');
    }

    public async getAchievement(achievementId: string): Promise<any> {
        return this.get(`/achievements/${achievementId}`);
    }

    public async updateAchievementProgress(achievementId: string, progressData: any): Promise<any> {
        return this.put(`/achievements/${achievementId}/progress`, progressData);
    }

    public async completeAchievement(achievementId: string): Promise<any> {
        return this.post(`/achievements/${achievementId}/complete`);
    }

    public async getUserAchievements(): Promise<any> {
        return this.get('/achievements/user');
    }

    public async getAchievementStatistics(): Promise<any> {
        return this.get('/achievements/statistics');
    }

    // 排行榜相关API
    public async getLeaderboard(type: string, period: string): Promise<any> {
        return this.get(`/leaderboard/${type}/${period}`);
    }

    public async getLeaderboardByType(type: string): Promise<any> {
        return this.get(`/leaderboard/type/${type}`);
    }

    public async getLeaderboardByPeriod(period: string): Promise<any> {
        return this.get(`/leaderboard/period/${period}`);
    }

    public async getMyRank(type: string, period: string): Promise<any> {
        return this.get(`/leaderboard/${type}/${period}/my-rank`);
    }

    public async getLeaderboardStatistics(): Promise<any> {
        return this.get('/leaderboard/statistics');
    }

    // 健康检查
    public async healthCheck(): Promise<any> {
        return this.get('/health');
    }
}
