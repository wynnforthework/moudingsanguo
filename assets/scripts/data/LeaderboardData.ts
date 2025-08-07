import { _decorator, Component } from 'cc';

export enum LeaderboardType {
    LEVEL = 'level',           // 等级排行榜
    BATTLE_WINS = 'battle_wins', // 战斗胜利排行榜
    PVP_WINS = 'pvp_wins',    // PVP胜利排行榜
    ACHIEVEMENT_POINTS = 'achievement_points', // 成就点数排行榜
    TOTAL_POWER = 'total_power', // 总战力排行榜
    DAILY_LOGIN = 'daily_login' // 连续登录排行榜
}

export enum LeaderboardPeriod {
    DAILY = 'daily',      // 日榜
    WEEKLY = 'weekly',    // 周榜
    MONTHLY = 'monthly',  // 月榜
    ALL_TIME = 'all_time' // 总榜
}

export interface LeaderboardEntry {
    rank: number;         // 排名
    userId: string;       // 用户ID
    nickname: string;     // 昵称
    avatar: string;       // 头像
    score: number;        // 分数
    level: number;        // 等级
    guild?: string;       // 公会（可选）
    lastUpdate: number;   // 最后更新时间
}

export interface LeaderboardData {
    type: LeaderboardType;
    period: LeaderboardPeriod;
    entries: LeaderboardEntry[];
    totalCount: number;
    myRank?: number;
    myScore?: number;
    lastUpdate: number;
}

@ccclass('LeaderboardManager')
export class LeaderboardManager extends Component {
    private static instance: LeaderboardManager = null;
    private leaderboards: Map<string, LeaderboardData> = new Map();
    private currentType: LeaderboardType = LeaderboardType.LEVEL;
    private currentPeriod: LeaderboardPeriod = LeaderboardPeriod.ALL_TIME;

    public static getInstance(): LeaderboardManager {
        if (!LeaderboardManager.instance) {
            LeaderboardManager.instance = new LeaderboardManager();
        }
        return LeaderboardManager.instance;
    }

    onLoad() {
        if (LeaderboardManager.instance === null) {
            LeaderboardManager.instance = this;
        }
    }

    public getLeaderboard(type: LeaderboardType, period: LeaderboardPeriod): LeaderboardData | null {
        const key = `${type}_${period}`;
        return this.leaderboards.get(key) || null;
    }

    public setLeaderboard(type: LeaderboardType, period: LeaderboardPeriod, data: LeaderboardData) {
        const key = `${type}_${period}`;
        this.leaderboards.set(key, data);
    }

    public getCurrentType(): LeaderboardType {
        return this.currentType;
    }

    public setCurrentType(type: LeaderboardType) {
        this.currentType = type;
    }

    public getCurrentPeriod(): LeaderboardPeriod {
        return this.currentPeriod;
    }

    public setCurrentPeriod(period: LeaderboardPeriod) {
        this.currentPeriod = period;
    }

    public getCurrentLeaderboard(): LeaderboardData | null {
        return this.getLeaderboard(this.currentType, this.currentPeriod);
    }

    public getLeaderboardTypes(): LeaderboardType[] {
        return Object.values(LeaderboardType);
    }

    public getLeaderboardPeriods(): LeaderboardPeriod[] {
        return Object.values(LeaderboardPeriod);
    }

    public getTypeDisplayName(type: LeaderboardType): string {
        switch (type) {
            case LeaderboardType.LEVEL: return '等级榜';
            case LeaderboardType.BATTLE_WINS: return '战斗榜';
            case LeaderboardType.PVP_WINS: return 'PVP榜';
            case LeaderboardType.ACHIEVEMENT_POINTS: return '成就榜';
            case LeaderboardType.TOTAL_POWER: return '战力榜';
            case LeaderboardType.DAILY_LOGIN: return '登录榜';
            default: return '未知';
        }
    }

    public getPeriodDisplayName(period: LeaderboardPeriod): string {
        switch (period) {
            case LeaderboardPeriod.DAILY: return '日榜';
            case LeaderboardPeriod.WEEKLY: return '周榜';
            case LeaderboardPeriod.MONTHLY: return '月榜';
            case LeaderboardPeriod.ALL_TIME: return '总榜';
            default: return '未知';
        }
    }

    public getTypeIcon(type: LeaderboardType): string {
        switch (type) {
            case LeaderboardType.LEVEL: return 'level_icon';
            case LeaderboardType.BATTLE_WINS: return 'battle_icon';
            case LeaderboardType.PVP_WINS: return 'pvp_icon';
            case LeaderboardType.ACHIEVEMENT_POINTS: return 'achievement_icon';
            case LeaderboardType.TOTAL_POWER: return 'power_icon';
            case LeaderboardType.DAILY_LOGIN: return 'login_icon';
            default: return 'default_icon';
        }
    }

    public getMyRank(type: LeaderboardType, period: LeaderboardPeriod): number {
        const leaderboard = this.getLeaderboard(type, period);
        return leaderboard?.myRank || 0;
    }

    public getMyScore(type: LeaderboardType, period: LeaderboardPeriod): number {
        const leaderboard = this.getLeaderboard(type, period);
        return leaderboard?.myScore || 0;
    }

    public isInTopRank(rank: number, topCount: number = 10): boolean {
        return rank > 0 && rank <= topCount;
    }

    public getRankDisplay(rank: number): string {
        if (rank <= 0) return '未上榜';
        if (rank === 1) return '🥇';
        if (rank === 2) return '🥈';
        if (rank === 3) return '🥉';
        return `${rank}`;
    }

    public getScoreDisplay(type: LeaderboardType, score: number): string {
        switch (type) {
            case LeaderboardType.LEVEL:
                return `Lv.${score}`;
            case LeaderboardType.BATTLE_WINS:
            case LeaderboardType.PVP_WINS:
                return `${score}胜`;
            case LeaderboardType.ACHIEVEMENT_POINTS:
                return `${score}点`;
            case LeaderboardType.TOTAL_POWER:
                return `${score.toLocaleString()}`;
            case LeaderboardType.DAILY_LOGIN:
                return `${score}天`;
            default:
                return score.toString();
        }
    }

    public clearCache() {
        this.leaderboards.clear();
    }

    public clearCacheByType(type: LeaderboardType) {
        const keysToDelete: string[] = [];
        for (const [key, data] of this.leaderboards.entries()) {
            if (data.type === type) {
                keysToDelete.push(key);
            }
        }
        keysToDelete.forEach(key => this.leaderboards.delete(key));
    }

    public clearCacheByPeriod(period: LeaderboardPeriod) {
        const keysToDelete: string[] = [];
        for (const [key, data] of this.leaderboards.entries()) {
            if (data.period === period) {
                keysToDelete.push(key);
            }
        }
        keysToDelete.forEach(key => this.leaderboards.delete(key));
    }
}
