import { _decorator, Component, Node, Label, Button, ScrollView, Layout, Sprite, EditBox, Prefab, instantiate, Color, Vec3, tween, UITransform } from 'cc';
import { TutorialManager, TutorialStepData, HelpItem, FAQItem } from '../data/TutorialData';
import { ToastUI } from './ToastUI';
const { ccclass, property } = _decorator;

@ccclass('TutorialUI')
export class TutorialUI extends Component {
    @property(Node) tutorialPanel: Node = null;
    @property(Label) tutorialTitleLabel: Label = null;
    @property(Label) tutorialDescriptionLabel: Label = null;
    @property(Button) nextButton: Button = null;
    @property(Button) prevButton: Button = null;
    @property(Button) skipButton: Button = null;
    @property(Button) closeButton: Button = null;
    @property(Node) highlightMask: Node = null;
    @property(Sprite) arrowSprite: Sprite = null;
    @property(Node) helpPanel: Node = null;
    @property(Label) helpTitleLabel: Label = null;
    @property(ScrollView) helpScrollView: ScrollView = null;
    @property(Node) helpContent: Node = null;
    @property(Prefab) helpItemPrefab: Prefab = null;
    @property(EditBox) helpSearchInput: EditBox = null;
    @property(Button) helpSearchButton: Button = null;
    @property(Node) faqPanel: Node = null;
    @property(Label) faqTitleLabel: Label = null;
    @property(ScrollView) faqScrollView: ScrollView = null;
    @property(Node) faqContent: Node = null;
    @property(Prefab) faqItemPrefab: Prefab = null;
    @property(EditBox) faqSearchInput: EditBox = null;
    @property(Button) faqSearchButton: Button = null;
    @property(Button) helpBackButton: Button = null;
    @property(Button) faqBackButton: Button = null;
    @property(ToastUI) toastUI: ToastUI = null;

    private tutorialManager: TutorialManager = null;
    private currentStepData: TutorialStepData = null;
    private currentHelpItems: HelpItem[] = [];
    private currentFAQItems: FAQItem[] = [];

    onLoad() {
        this.tutorialManager = TutorialManager.getInstance();
        this.bindEvents();
    }

    onEnable() {
        this.initUI();
        this.loadTutorialProgress();
    }

    private initUI() {
        this.tutorialPanel.active = false;
        this.helpPanel.active = false;
        this.faqPanel.active = false;
        this.highlightMask.active = false;
    }

    private bindEvents() {
        this.nextButton.node.on(Button.EventType.CLICK, this.onNextClick, this);
        this.prevButton.node.on(Button.EventType.CLICK, this.onPrevClick, this);
        this.skipButton.node.on(Button.EventType.CLICK, this.onSkipClick, this);
        this.closeButton.node.on(Button.EventType.CLICK, this.onCloseClick, this);
        this.helpSearchButton.node.on(Button.EventType.CLICK, this.onHelpSearchClick, this);
        this.faqSearchButton.node.on(Button.EventType.CLICK, this.onFAQSearchClick, this);
        this.helpBackButton.node.on(Button.EventType.CLICK, this.onHelpBackClick, this);
        this.faqBackButton.node.on(Button.EventType.CLICK, this.onFAQBackClick, this);

        // 监听引导步骤事件
        this.node.on('tutorial-step', this.onTutorialStep, this);
        this.node.on('tutorial-complete', this.onTutorialComplete, this);
    }

    private loadTutorialProgress() {
        this.tutorialManager.loadTutorialProgress();
        
        // 如果是新用户且未完成引导，自动开始引导
        if (!this.tutorialManager.isTutorialCompleted()) {
            this.startTutorial();
        }
    }

    public startTutorial() {
        this.tutorialManager.startTutorial();
    }

    private onTutorialStep(stepData: TutorialStepData) {
        this.currentStepData = stepData;
        this.showTutorialStep(stepData);
    }

    private showTutorialStep(stepData: TutorialStepData) {
        this.tutorialPanel.active = true;
        this.tutorialTitleLabel.string = stepData.title;
        this.tutorialDescriptionLabel.string = stepData.description;

        // 更新按钮状态
        this.prevButton.interactable = !!stepData.prevStep;
        this.skipButton.interactable = stepData.skipable;

        // 如果有目标节点，高亮显示
        if (stepData.targetNode) {
            this.highlightTarget(stepData.targetNode);
        } else {
            this.highlightMask.active = false;
        }

        // 设置箭头方向
        if (stepData.arrowDirection) {
            this.setArrowDirection(stepData.arrowDirection);
        }
    }

    private highlightTarget(targetNodeName: string) {
        const targetNode = this.node.getChildByName(targetNodeName);
        if (targetNode) {
            this.highlightMask.active = true;
            const targetPos = targetNode.getWorldPosition();
            const targetSize = targetNode.getComponent(UITransform).contentSize;
            
            // 设置高亮遮罩位置和大小
            this.highlightMask.setWorldPosition(targetPos);
            this.highlightMask.getComponent(UITransform).contentSize = targetSize;
            
            // 设置箭头位置
            this.arrowSprite.node.setWorldPosition(
                targetPos.x,
                targetPos.y + targetSize.height / 2 + 50,
                0
            );
        }
    }

    private setArrowDirection(direction: 'up' | 'down' | 'left' | 'right') {
        const rotation = {
            'up': 0,
            'down': 180,
            'left': 90,
            'right': -90
        };
        
        this.arrowSprite.node.angle = rotation[direction];
    }

    private onNextClick() {
        this.tutorialManager.nextStep();
    }

    private onPrevClick() {
        this.tutorialManager.prevStep();
    }

    private onSkipClick() {
        this.tutorialManager.skipTutorial();
        this.tutorialPanel.active = false;
        this.showToast('已跳过新手引导', 'info');
    }

    private onCloseClick() {
        this.tutorialPanel.active = false;
    }

    private onTutorialComplete() {
        this.tutorialPanel.active = false;
        this.showToast('恭喜完成新手引导！', 'success');
    }

    // 帮助系统
    public showHelpPanel() {
        this.helpPanel.active = true;
        this.helpTitleLabel.string = '帮助中心';
        this.loadHelpItems();
    }

    private loadHelpItems(category?: string) {
        this.currentHelpItems = this.tutorialManager.getHelpItems(category);
        this.renderHelpItems();
    }

    private renderHelpItems() {
        this.helpContent.removeAllChildren();

        this.currentHelpItems.forEach(item => {
            const helpItem = this.createHelpItem(item);
            this.helpContent.addChild(helpItem);
        });
    }

    private createHelpItem(item: HelpItem): Node {
        const node = instantiate(this.helpItemPrefab);
        
        const titleLabel = node.getChildByName('TitleLabel').getComponent(Label);
        const contentLabel = node.getChildByName('ContentLabel').getComponent(Label);
        const categoryLabel = node.getChildByName('CategoryLabel').getComponent(Label);

        titleLabel.string = item.title;
        contentLabel.string = item.content;
        categoryLabel.string = this.getCategoryDisplayName(item.category);

        return node;
    }

    private onHelpSearchClick() {
        const keyword = this.helpSearchInput.string.trim();
        if (keyword) {
            this.currentHelpItems = this.tutorialManager.searchHelp(keyword);
            this.renderHelpItems();
        } else {
            this.loadHelpItems();
        }
    }

    private onHelpBackClick() {
        this.helpPanel.active = false;
    }

    // FAQ系统
    public showFAQPanel() {
        this.faqPanel.active = true;
        this.faqTitleLabel.string = '常见问题';
        this.loadFAQItems();
    }

    private loadFAQItems(category?: string) {
        this.currentFAQItems = this.tutorialManager.getFAQItems(category);
        this.renderFAQItems();
    }

    private renderFAQItems() {
        this.faqContent.removeAllChildren();

        this.currentFAQItems.forEach(item => {
            const faqItem = this.createFAQItem(item);
            this.faqContent.addChild(faqItem);
        });
    }

    private createFAQItem(item: FAQItem): Node {
        const node = instantiate(this.faqItemPrefab);
        
        const questionLabel = node.getChildByName('QuestionLabel').getComponent(Label);
        const answerLabel = node.getChildByName('AnswerLabel').getComponent(Label);
        const categoryLabel = node.getChildByName('CategoryLabel').getComponent(Label);
        const expandButton = node.getChildByName('ExpandButton').getComponent(Button);
        const answerNode = node.getChildByName('AnswerNode');

        questionLabel.string = item.question;
        answerLabel.string = item.answer;
        categoryLabel.string = this.getCategoryDisplayName(item.category);

        // 默认收起答案
        answerNode.active = false;

        // 绑定展开/收起事件
        expandButton.node.on(Button.EventType.CLICK, () => {
            answerNode.active = !answerNode.active;
            expandButton.node.angle = answerNode.active ? 180 : 0;
        }, this);

        return node;
    }

    private onFAQSearchClick() {
        const keyword = this.faqSearchInput.string.trim();
        if (keyword) {
            this.currentFAQItems = this.tutorialManager.searchFAQ(keyword);
            this.renderFAQItems();
        } else {
            this.loadFAQItems();
        }
    }

    private onFAQBackClick() {
        this.faqPanel.active = false;
    }

    // 工具方法
    private getCategoryDisplayName(category: string): string {
        const categoryNames = {
            'battle': '战斗',
            'tactics': '锦囊',
            'pvp': 'PVP',
            'resource': '资源',
            'progression': '成长',
            'basic': '基础'
        };
        return categoryNames[category] || category;
    }

    private showToast(message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') {
        if (this.toastUI) {
            this.toastUI.showToast(message, type);
        }
    }

    // 公共方法
    public showTutorialTip(tip: string, duration: number = 3) {
        // 显示临时提示
        this.showToast(tip, 'info');
        
        // 自动隐藏
        this.scheduleOnce(() => {
            // 提示自动消失
        }, duration);
    }

    public showFeatureIntro(featureName: string, description: string) {
        // 显示功能介绍
        this.tutorialTitleLabel.string = featureName;
        this.tutorialDescriptionLabel.string = description;
        this.tutorialPanel.active = true;
        
        // 3秒后自动关闭
        this.scheduleOnce(() => {
            this.tutorialPanel.active = false;
        }, 3);
    }

    public isTutorialActive(): boolean {
        return this.tutorialManager.isTutorialActive();
    }

    public getCurrentStep(): string | null {
        return this.tutorialManager.getCurrentStep();
    }

    public completeCurrentStep() {
        if (this.currentStepData) {
            this.tutorialManager.completeStep(this.currentStepData.id);
        }
    }
}
