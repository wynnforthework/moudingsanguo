import { BattleUnit, BattleSkill, BattleRound, BattleResult } from '../battle/BattleSystem';

// 回放动作类型枚举
export enum ReplayActionType {
    ROUND_START = 'round_start',
    ACTION_EXECUTE = 'action_execute',
    SKILL_USE = 'skill_use',
    DAMAGE_DEALT = 'damage_dealt',
    HEAL_RECEIVED = 'heal_received',
    BUFF_APPLIED = 'buff_applied',
    DEBUFF_APPLIED = 'debuff_applied',
    UNIT_DEATH = 'unit_death',
    ROUND_END = 'round_end',
    BATTLE_END = 'battle_end'
}

// 回放动作接口
export interface ReplayAction {
    type: ReplayActionType;
    timestamp: number;
    round: number;
    data: any;
    duration: number;
}

// 回放数据接口
export interface BattleReplayData {
    replayId: string;
    battleId: string;
    battleType: 'pve' | 'pvp';
    playerData: any;
    enemyData: any;
    initialUnits: BattleUnit[];
    actions: ReplayAction[];
    result: BattleResult;
    duration: number;
    createdAt: number;
    version: string;
}

// 回放状态枚举
export enum ReplayState {
    LOADING = 'loading',
    READY = 'ready',
    PLAYING = 'playing',
    PAUSED = 'paused',
    FINISHED = 'finished',
    ERROR = 'error'
}

// 回放控制接口
export interface ReplayControls {
    play: () => void;
    pause: () => void;
    stop: () => void;
    seek: (timestamp: number) => void;
    setSpeed: (speed: number) => void;
    stepForward: () => void;
    stepBackward: () => void;
}

// 回放统计接口
export interface ReplayStats {
    totalActions: number;
    totalRounds: number;
    totalDamage: number;
    criticalHits: number;
    skillsUsed: number;
    buffsApplied: number;
    debuffsApplied: number;
    unitsKilled: number;
}

// 回放配置接口
export interface ReplayConfig {
    autoPlay: boolean;
    speed: number;
    showDamageNumbers: boolean;
    showSkillEffects: boolean;
    showBuffEffects: boolean;
    skipAnimations: boolean;
    highlightActions: boolean;
}

// 回放事件接口
export interface ReplayEvent {
    type: string;
    data: any;
    timestamp: number;
}

// 回放分析接口
export interface ReplayAnalysis {
    replayId: string;
    stats: ReplayStats;
    highlights: ReplayAction[];
    keyMoments: ReplayAction[];
    performance: {
        playerDamage: number;
        enemyDamage: number;
        efficiency: number;
        strategy: string;
    };
    suggestions: string[];
}

// 回放分享接口
export interface ReplayShare {
    replayId: string;
    title: string;
    description: string;
    thumbnail: string;
    duration: number;
    tags: string[];
    isPublic: boolean;
    shareUrl: string;
}

// 回放过滤器接口
export interface ReplayFilter {
    battleType?: 'pve' | 'pvp';
    minDuration?: number;
    maxDuration?: number;
    result?: 'win' | 'lose' | 'draw';
    dateRange?: {
        start: number;
        end: number;
    };
    playerLevel?: {
        min: number;
        max: number;
    };
    tags?: string[];
}

// 回放搜索接口
export interface ReplaySearch {
    query: string;
    filters: ReplayFilter;
    sortBy: 'date' | 'duration' | 'popularity' | 'rating';
    sortOrder: 'asc' | 'desc';
    page: number;
    pageSize: number;
}

// 回放评分接口
export interface ReplayRating {
    replayId: string;
    userId: string;
    rating: number;
    comment: string;
    createdAt: number;
}

// 回放评论接口
export interface ReplayComment {
    replayId: string;
    userId: string;
    username: string;
    comment: string;
    timestamp: number;
    createdAt: number;
    likes: number;
    replies: ReplayComment[];
}

// 回放标签接口
export interface ReplayTag {
    id: string;
    name: string;
    color: string;
    description: string;
    usageCount: number;
}

// 回放收藏接口
export interface ReplayFavorite {
    replayId: string;
    userId: string;
    createdAt: number;
    notes: string;
}

// 回放历史接口
export interface ReplayHistory {
    replayId: string;
    userId: string;
    lastPlayed: number;
    playCount: number;
    totalWatchTime: number;
    bookmarks: number[];
}

// 回放导出接口
export interface ReplayExport {
    format: 'json' | 'video' | 'gif';
    quality: 'low' | 'medium' | 'high';
    includeAudio: boolean;
    includeUI: boolean;
    watermark: boolean;
    customSettings: any;
}

// 回放导入接口
export interface ReplayImport {
    source: 'file' | 'url' | 'share';
    data: any;
    validate: boolean;
    autoFix: boolean;
}

// 回放同步接口
export interface ReplaySync {
    replayId: string;
    userId: string;
    deviceId: string;
    lastSync: number;
    syncStatus: 'pending' | 'synced' | 'failed';
    conflictResolution: 'local' | 'remote' | 'merge';
}
