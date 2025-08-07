import { _decorator, Component } from 'cc';

export enum FriendStatus {
    PENDING = 'pending',
    ACCEPTED = 'accepted',
    REJECTED = 'rejected',
    BLOCKED = 'blocked'
}

export enum FriendRequestType {
    SEND = 'send',
    RECEIVE = 'receive'
}

export interface FriendData {
    id: string;
    userId: string;
    friendId: string;
    nickname: string;
    avatar: string;
    level: number;
    power: number;
    lastLoginTime: number;
    status: FriendStatus;
    createdAt: number;
    updatedAt: number;
}

export interface FriendRequest {
    id: string;
    fromUserId: string;
    toUserId: string;
    fromNickname: string;
    fromAvatar: string;
    fromLevel: number;
    message: string;
    type: FriendRequestType;
    status: FriendStatus;
    createdAt: number;
}

export interface FriendStatistics {
    totalFriends: number;
    onlineFriends: number;
    pendingRequests: number;
    recentActivity: number;
}

@ccclass('FriendManager')
export class FriendManager extends Component {
    private static instance: FriendManager = null;
    private friends: Map<string, FriendData> = new Map();
    private friendRequests: Map<string, FriendRequest> = new Map();
    private statistics: FriendStatistics = {
        totalFriends: 0,
        onlineFriends: 0,
        pendingRequests: 0,
        recentActivity: 0
    };

    public static getInstance(): FriendManager {
        if (!FriendManager.instance) {
            FriendManager.instance = new FriendManager();
        }
        return FriendManager.instance;
    }

    onLoad() {
        if (FriendManager.instance === null) {
            FriendManager.instance = this;
        }
    }

    // 好友管理
    public addFriend(friend: FriendData) {
        this.friends.set(friend.id, friend);
        this.updateStatistics();
    }

    public getFriend(friendId: string): FriendData | null {
        return this.friends.get(friendId) || null;
    }

    public getAllFriends(): FriendData[] {
        return Array.from(this.friends.values());
    }

    public getOnlineFriends(): FriendData[] {
        const now = Date.now();
        const onlineThreshold = 5 * 60 * 1000; // 5分钟内在线
        return this.getAllFriends().filter(friend => 
            (now - friend.lastLoginTime) < onlineThreshold
        );
    }

    public removeFriend(friendId: string) {
        this.friends.delete(friendId);
        this.updateStatistics();
    }

    public updateFriendStatus(friendId: string, status: FriendStatus) {
        const friend = this.friends.get(friendId);
        if (friend) {
            friend.status = status;
            friend.updatedAt = Date.now();
            this.updateStatistics();
        }
    }

    // 好友申请管理
    public addFriendRequest(request: FriendRequest) {
        this.friendRequests.set(request.id, request);
        this.updateStatistics();
    }

    public getFriendRequest(requestId: string): FriendRequest | null {
        return this.friendRequests.get(requestId) || null;
    }

    public getAllFriendRequests(): FriendRequest[] {
        return Array.from(this.friendRequests.values());
    }

    public getPendingRequests(): FriendRequest[] {
        return this.getAllFriendRequests().filter(req => 
            req.status === FriendStatus.PENDING
        );
    }

    public getReceivedRequests(): FriendRequest[] {
        return this.getAllFriendRequests().filter(req => 
            req.type === FriendRequestType.RECEIVE && req.status === FriendStatus.PENDING
        );
    }

    public getSentRequests(): FriendRequest[] {
        return this.getAllFriendRequests().filter(req => 
            req.type === FriendRequestType.SEND && req.status === FriendStatus.PENDING
        );
    }

    public updateRequestStatus(requestId: string, status: FriendStatus) {
        const request = this.friendRequests.get(requestId);
        if (request) {
            request.status = status;
            this.updateStatistics();
        }
    }

    public removeFriendRequest(requestId: string) {
        this.friendRequests.delete(requestId);
        this.updateStatistics();
    }

    // 统计信息
    public getStatistics(): FriendStatistics {
        return this.statistics;
    }

    private updateStatistics() {
        const allFriends = this.getAllFriends();
        const onlineFriends = this.getOnlineFriends();
        const pendingRequests = this.getPendingRequests();

        this.statistics = {
            totalFriends: allFriends.length,
            onlineFriends: onlineFriends.length,
            pendingRequests: pendingRequests.length,
            recentActivity: this.getRecentActivityCount()
        };
    }

    private getRecentActivityCount(): number {
        const now = Date.now();
        const recentThreshold = 24 * 60 * 60 * 1000; // 24小时内
        return this.getAllFriends().filter(friend => 
            (now - friend.lastLoginTime) < recentThreshold
        ).length;
    }

    // 搜索功能
    public searchFriends(keyword: string): FriendData[] {
        const friends = this.getAllFriends();
        return friends.filter(friend => 
            friend.nickname.toLowerCase().includes(keyword.toLowerCase())
        );
    }

    public searchUsers(keyword: string): any[] {
        // 模拟搜索用户功能
        return [];
    }

    // 好友推荐
    public getRecommendedFriends(): any[] {
        // 模拟好友推荐功能
        return [];
    }

    // 数据同步
    public loadFriendsData(friends: FriendData[]) {
        this.friends.clear();
        friends.forEach(friend => this.addFriend(friend));
    }

    public loadFriendRequests(requests: FriendRequest[]) {
        this.friendRequests.clear();
        requests.forEach(request => this.addFriendRequest(request));
    }

    // 工具方法
    public isFriend(userId: string): boolean {
        return this.getAllFriends().some(friend => 
            friend.friendId === userId && friend.status === FriendStatus.ACCEPTED
        );
    }

    public hasPendingRequest(userId: string): boolean {
        return this.getAllFriendRequests().some(request => 
            (request.fromUserId === userId || request.toUserId === userId) && 
            request.status === FriendStatus.PENDING
        );
    }

    public getFriendByUserId(userId: string): FriendData | null {
        return this.getAllFriends().find(friend => 
            friend.friendId === userId
        ) || null;
    }

    public clearAllData() {
        this.friends.clear();
        this.friendRequests.clear();
        this.updateStatistics();
    }
}
