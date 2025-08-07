import { _decorator, Component } from 'cc';

export enum TutorialStep {
    WELCOME = 'welcome',
    MAIN_MENU = 'main_menu',
    BATTLE = 'battle',
    TACTICS = 'tactics',
    PVP = 'pvp',
    SHOP = 'shop',
    FRIEND = 'friend',
    COMPLETE = 'complete'
}

export enum TutorialType {
    FIRST_TIME = 'first_time',
    FEATURE_INTRO = 'feature_intro',
    TIP = 'tip',
    HELP = 'help'
}

export interface TutorialStepData {
    id: string;
    step: TutorialStep;
    type: TutorialType;
    title: string;
    description: string;
    targetNode?: string;
    highlightArea?: { x: number, y: number, width: number, height: number };
    arrowDirection?: 'up' | 'down' | 'left' | 'right';
    required?: boolean;
    skipable?: boolean;
    nextStep?: string;
    prevStep?: string;
    conditions?: string[]; // 触发条件
    rewards?: any[]; // 完成奖励
}

export interface HelpItem {
    id: string;
    category: string;
    title: string;
    content: string;
    icon?: string;
    keywords: string[];
}

export interface FAQItem {
    id: string;
    question: string;
    answer: string;
    category: string;
    tags: string[];
}

@ccclass('TutorialManager')
export class TutorialManager extends Component {
    private static instance: TutorialManager = null;
    private tutorialSteps: Map<string, TutorialStepData> = new Map();
    private helpItems: Map<string, HelpItem> = new Map();
    private faqItems: Map<string, FAQItem> = new Map();
    private completedSteps: Set<string> = new Set();
    private currentStep: string = null;
    private isTutorialActive: boolean = false;

    public static getInstance(): TutorialManager {
        if (!TutorialManager.instance) {
            TutorialManager.instance = new TutorialManager();
        }
        return TutorialManager.instance;
    }

    onLoad() {
        if (TutorialManager.instance === null) {
            TutorialManager.instance = this;
            this.initTutorialData();
        }
    }

    private initTutorialData() {
        // 初始化新手引导步骤
        this.initTutorialSteps();
        // 初始化帮助说明
        this.initHelpItems();
        // 初始化FAQ
        this.initFAQItems();
    }

    private initTutorialSteps() {
        // 欢迎步骤
        this.tutorialSteps.set('welcome', {
            id: 'welcome',
            step: TutorialStep.WELCOME,
            type: TutorialType.FIRST_TIME,
            title: '欢迎来到谋定三国',
            description: '这是一个策略战斗游戏，您将扮演三国时期的谋士，通过收集锦囊、提升战力来征服天下。',
            required: true,
            skipable: false,
            nextStep: 'main_menu'
        });

        // 主界面介绍
        this.tutorialSteps.set('main_menu', {
            id: 'main_menu',
            step: TutorialStep.MAIN_MENU,
            type: TutorialType.FIRST_TIME,
            title: '主界面介绍',
            description: '顶部显示您的等级、粮草、金币等信息。下方是各个功能入口：关卡挑战、锦囊簿、PVP对战、商城等。',
            targetNode: 'MainMenuUI',
            required: true,
            skipable: true,
            nextStep: 'battle',
            prevStep: 'welcome'
        });

        // 战斗系统介绍
        this.tutorialSteps.set('battle', {
            id: 'battle',
            step: TutorialStep.BATTLE,
            type: TutorialType.FIRST_TIME,
            title: '战斗系统',
            description: '点击关卡挑战进入战斗。战斗采用自动模式，您的兵力、属性、锦囊将决定战斗结果。',
            targetNode: 'LevelSelectUI',
            required: true,
            skipable: true,
            nextStep: 'tactics',
            prevStep: 'main_menu'
        });

        // 锦囊系统介绍
        this.tutorialSteps.set('tactics', {
            id: 'tactics',
            step: TutorialStep.TACTICS,
            type: TutorialType.FIRST_TIME,
            title: '锦囊系统',
            description: '锦囊是游戏的核心策略元素。收集不同锦囊，在战斗中自动触发，影响战斗结果。',
            targetNode: 'TacticsUI',
            required: true,
            skipable: true,
            nextStep: 'pvp',
            prevStep: 'battle'
        });

        // PVP系统介绍
        this.tutorialSteps.set('pvp', {
            id: 'pvp',
            step: TutorialStep.PVP,
            type: TutorialType.FIRST_TIME,
            title: 'PVP对战',
            description: '与好友进行实时对战。创建房间邀请好友，或加入好友的房间进行战斗。',
            targetNode: 'PvpMenuUI',
            required: false,
            skipable: true,
            nextStep: 'shop',
            prevStep: 'tactics'
        });

        // 商城系统介绍
        this.tutorialSteps.set('shop', {
            id: 'shop',
            step: TutorialStep.SHOP,
            type: TutorialType.FIRST_TIME,
            title: '商城系统',
            description: '在商城中购买各种道具、锦囊、粮草等资源，提升您的战力。',
            targetNode: 'ShopUI',
            required: false,
            skipable: true,
            nextStep: 'friend',
            prevStep: 'pvp'
        });

        // 好友系统介绍
        this.tutorialSteps.set('friend', {
            id: 'friend',
            step: TutorialStep.FRIEND,
            type: TutorialType.FIRST_TIME,
            title: '好友系统',
            description: '添加好友，邀请好友进行PVP对战，一起征战三国。',
            targetNode: 'FriendUI',
            required: false,
            skipable: true,
            nextStep: 'complete',
            prevStep: 'shop'
        });

        // 完成引导
        this.tutorialSteps.set('complete', {
            id: 'complete',
            step: TutorialStep.COMPLETE,
            type: TutorialType.FIRST_TIME,
            title: '引导完成',
            description: '恭喜您完成了新手引导！现在您可以开始您的三国征程了。',
            required: true,
            skipable: false,
            prevStep: 'friend'
        });
    }

    private initHelpItems() {
        // 战斗相关帮助
        this.helpItems.set('battle_basics', {
            id: 'battle_basics',
            category: 'battle',
            title: '战斗基础',
            content: '战斗采用自动模式，您的兵力、属性、锦囊将决定战斗结果。提升等级、收集锦囊、强化属性都能提高胜率。',
            keywords: ['战斗', '自动', '兵力', '属性', '锦囊']
        });

        this.helpItems.set('tactics_usage', {
            id: 'tactics_usage',
            category: 'tactics',
            title: '锦囊使用',
            content: '锦囊在战斗中自动触发，不同锦囊有不同效果。收集更多锦囊，提升锦囊等级，能显著增强战斗力。',
            keywords: ['锦囊', '自动触发', '效果', '收集', '升级']
        });

        this.helpItems.set('pvp_rules', {
            id: 'pvp_rules',
            category: 'pvp',
            title: 'PVP规则',
            content: 'PVP对战需要创建或加入房间。战斗结束后，胜利者获得奖励，失败者也会获得少量安慰奖。',
            keywords: ['PVP', '房间', '对战', '奖励', '失败']
        });

        this.helpItems.set('resource_management', {
            id: 'resource_management',
            category: 'resource',
            title: '资源管理',
            content: '粮草是挑战关卡的必要资源，可通过广告、商城购买获得。金币用于购买道具，通过战斗和活动获得。',
            keywords: ['粮草', '金币', '资源', '广告', '商城']
        });

        this.helpItems.set('level_progression', {
            id: 'level_progression',
            category: 'progression',
            title: '等级提升',
            content: '通过战斗获得经验值，达到一定经验值后自动升级。升级后兵力、属性都会提升，解锁更多关卡。',
            keywords: ['等级', '经验', '升级', '兵力', '属性']
        });
    }

    private initFAQItems() {
        // 常见问题
        this.faqItems.set('how_to_play', {
            id: 'how_to_play',
            question: '如何开始游戏？',
            answer: '点击关卡挑战，选择关卡进行战斗。战斗采用自动模式，您需要收集锦囊、提升属性来增强战斗力。',
            category: 'basic',
            tags: ['新手', '开始', '战斗']
        });

        this.faqItems.set('tactics_collection', {
            id: 'tactics_collection',
            question: '如何获得锦囊？',
            answer: '通过战斗胜利、商城购买、活动奖励等方式获得锦囊。不同关卡和活动会掉落不同锦囊。',
            category: 'tactics',
            tags: ['锦囊', '获得', '收集']
        });

        this.faqItems.set('pvp_invitation', {
            id: 'pvp_invitation',
            question: '如何邀请好友PVP？',
            answer: '在PVP界面创建房间，通过微信分享房间链接邀请好友。好友点击链接即可加入房间进行对战。',
            category: 'pvp',
            tags: ['PVP', '邀请', '好友', '房间']
        });

        this.faqItems.set('energy_recovery', {
            id: 'energy_recovery',
            question: '粮草不足怎么办？',
            answer: '粮草会随时间自动恢复，也可通过观看广告、商城购买、活动奖励等方式获得。',
            category: 'resource',
            tags: ['粮草', '恢复', '广告', '商城']
        });

        this.faqItems.set('level_difficulty', {
            id: 'level_difficulty',
            question: '关卡太难打不过？',
            answer: '建议先提升等级、收集更多锦囊、强化属性。也可以重复挑战已通关的关卡来获得资源。',
            category: 'progression',
            tags: ['关卡', '难度', '提升', '锦囊']
        });
    }

    // 新手引导管理
    public startTutorial(stepId?: string) {
        this.isTutorialActive = true;
        if (stepId) {
            this.currentStep = stepId;
        } else {
            this.currentStep = 'welcome';
        }
        this.showCurrentStep();
    }

    public nextStep() {
        const currentStepData = this.getCurrentStepData();
        if (currentStepData && currentStepData.nextStep) {
            this.completeStep(this.currentStep);
            this.currentStep = currentStepData.nextStep;
            this.showCurrentStep();
        } else {
            this.completeTutorial();
        }
    }

    public prevStep() {
        const currentStepData = this.getCurrentStepData();
        if (currentStepData && currentStepData.prevStep) {
            this.currentStep = currentStepData.prevStep;
            this.showCurrentStep();
        }
    }

    public skipTutorial() {
        this.isTutorialActive = false;
        this.currentStep = null;
        // 标记所有步骤为已完成
        this.tutorialSteps.forEach((step, id) => {
            this.completedSteps.add(id);
        });
    }

    public completeStep(stepId: string) {
        this.completedSteps.add(stepId);
        // 保存到本地存储
        this.saveTutorialProgress();
    }

    public isStepCompleted(stepId: string): boolean {
        return this.completedSteps.has(stepId);
    }

    public isTutorialCompleted(): boolean {
        return this.completedSteps.has('complete');
    }

    private showCurrentStep() {
        const stepData = this.getCurrentStepData();
        if (stepData) {
            // 触发UI显示当前引导步骤
            this.node.emit('tutorial-step', stepData);
        }
    }

    private completeTutorial() {
        this.isTutorialActive = false;
        this.currentStep = null;
        this.completeStep('complete');
        this.node.emit('tutorial-complete');
    }

    private getCurrentStepData(): TutorialStepData | null {
        return this.tutorialSteps.get(this.currentStep) || null;
    }

    // 帮助系统管理
    public getHelpItems(category?: string): HelpItem[] {
        const items = Array.from(this.helpItems.values());
        if (category) {
            return items.filter(item => item.category === category);
        }
        return items;
    }

    public searchHelp(keyword: string): HelpItem[] {
        const items = Array.from(this.helpItems.values());
        return items.filter(item => 
            item.title.toLowerCase().includes(keyword.toLowerCase()) ||
            item.content.toLowerCase().includes(keyword.toLowerCase()) ||
            item.keywords.some(k => k.toLowerCase().includes(keyword.toLowerCase()))
        );
    }

    // FAQ管理
    public getFAQItems(category?: string): FAQItem[] {
        const items = Array.from(this.faqItems.values());
        if (category) {
            return items.filter(item => item.category === category);
        }
        return items;
    }

    public searchFAQ(keyword: string): FAQItem[] {
        const items = Array.from(this.faqItems.values());
        return items.filter(item => 
            item.question.toLowerCase().includes(keyword.toLowerCase()) ||
            item.answer.toLowerCase().includes(keyword.toLowerCase()) ||
            item.tags.some(tag => tag.toLowerCase().includes(keyword.toLowerCase()))
        );
    }

    // 数据持久化
    private saveTutorialProgress() {
        const progress = Array.from(this.completedSteps);
        localStorage.setItem('tutorial_progress', JSON.stringify(progress));
    }

    public loadTutorialProgress() {
        const progress = localStorage.getItem('tutorial_progress');
        if (progress) {
            this.completedSteps = new Set(JSON.parse(progress));
        }
    }

    // 工具方法
    public getTutorialStep(stepId: string): TutorialStepData | null {
        return this.tutorialSteps.get(stepId) || null;
    }

    public getAllTutorialSteps(): TutorialStepData[] {
        return Array.from(this.tutorialSteps.values());
    }

    public getCurrentStep(): string | null {
        return this.currentStep;
    }

    public isTutorialActive(): boolean {
        return this.isTutorialActive;
    }

    public resetTutorial() {
        this.completedSteps.clear();
        this.currentStep = null;
        this.isTutorialActive = false;
        localStorage.removeItem('tutorial_progress');
    }
}
