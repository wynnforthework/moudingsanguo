import { _decorator, Component, Node, Label, Button, ScrollView, Layout, Sprite, Color, EditBox, Toggle, Dropdown } from 'cc';
import { BattleReplayData, ReplayFilter, ReplaySearch, ReplayState } from '../data/BattleReplayData';
import { BattleReplayManager } from '../data/BattleReplayManager';
import { ToastUI } from './ToastUI';

const { ccclass, property } = _decorator;

@ccclass('ReplayListUI')
export class ReplayListUI extends Component {
    @property(BattleReplayManager)
    replayManager: BattleReplayManager = null;

    @property(ToastUI)
    toastUI: ToastUI = null;

    // 搜索和过滤
    @property(EditBox)
    searchEditBox: EditBox = null;

    @property(Dropdown)
    battleTypeDropdown: Dropdown = null;

    @property(Dropdown)
    resultDropdown: Dropdown = null;

    @property(Dropdown)
    sortByDropdown: Dropdown = null;

    @property(Dropdown)
    sortOrderDropdown: Dropdown = null;

    // 分页
    @property(Button)
    prevPageButton: Button = null;

    @property(Button)
    nextPageButton: Button = null;

    @property(Label)
    pageInfoLabel: Label = null;

    // 回放列表
    @property(ScrollView)
    replayListScrollView: ScrollView = null;

    @property(Node)
    replayListContent: Node = null;

    @property(Node)
    replayItemPrefab: Node = null;

    // 统计信息
    @property(Label)
    totalReplaysLabel: Label = null;

    @property(Label)
    filteredReplaysLabel: Label = null;

    // 私有变量
    private replays: BattleReplayData[] = [];
    private filteredReplays: BattleReplayData[] = [];
    private currentPage: number = 1;
    private pageSize: number = 10;
    private totalPages: number = 1;
    private searchQuery: string = '';
    private filters: ReplayFilter = {};
    private sortBy: 'date' | 'duration' | 'popularity' | 'rating' = 'date';
    private sortOrder: 'asc' | 'desc' = 'desc';

    onLoad() {
        this.initReplayListUI();
    }

    onEnable() {
        this.loadReplays();
    }

    private initReplayListUI() {
        console.log('ReplayListUI: 初始化回放列表UI');
        this.setupDropdowns();
        this.bindEvents();
    }

    private setupDropdowns() {
        // 设置战斗类型下拉框
        if (this.battleTypeDropdown) {
            this.battleTypeDropdown.options = [
                { label: '全部类型', value: '' },
                { label: 'PVE', value: 'pve' },
                { label: 'PVP', value: 'pvp' }
            ];
        }

        // 设置结果下拉框
        if (this.resultDropdown) {
            this.resultDropdown.options = [
                { label: '全部结果', value: '' },
                { label: '胜利', value: 'win' },
                { label: '失败', value: 'lose' },
                { label: '平局', value: 'draw' }
            ];
        }

        // 设置排序下拉框
        if (this.sortByDropdown) {
            this.sortByDropdown.options = [
                { label: '日期', value: 'date' },
                { label: '时长', value: 'duration' },
                { label: '热度', value: 'popularity' },
                { label: '评分', value: 'rating' }
            ];
        }

        // 设置排序顺序下拉框
        if (this.sortOrderDropdown) {
            this.sortOrderDropdown.options = [
                { label: '降序', value: 'desc' },
                { label: '升序', value: 'asc' }
            ];
        }
    }

    private bindEvents() {
        if (this.searchEditBox) {
            this.searchEditBox.node.on('editing-did-ended', this.onSearchChanged.bind(this));
        }

        if (this.battleTypeDropdown) {
            this.battleTypeDropdown.node.on('dropdown-selected', this.onFilterChanged.bind(this));
        }

        if (this.resultDropdown) {
            this.resultDropdown.node.on('dropdown-selected', this.onFilterChanged.bind(this));
        }

        if (this.sortByDropdown) {
            this.sortByDropdown.node.on('dropdown-selected', this.onSortChanged.bind(this));
        }

        if (this.sortOrderDropdown) {
            this.sortOrderDropdown.node.on('dropdown-selected', this.onSortChanged.bind(this));
        }
    }

    // 加载回放列表
    private async loadReplays() {
        try {
            // 从本地存储加载回放
            this.replays = this.loadReplaysFromLocal();
            
            // 从服务器加载回放（如果有网络）
            const serverReplays = await this.loadReplaysFromServer();
            if (serverReplays.length > 0) {
                this.replays = [...this.replays, ...serverReplays];
            }

            this.applyFiltersAndSort();
            this.updateUI();
            
            console.log(`ReplayListUI: 加载了 ${this.replays.length} 个回放`);
        } catch (error) {
            console.error('ReplayListUI: 加载回放失败', error);
            this.showToast('加载回放失败', 'error');
        }
    }

    // 从本地存储加载回放
    private loadReplaysFromLocal(): BattleReplayData[] {
        const replays: BattleReplayData[] = [];
        
        try {
            // 遍历localStorage查找回放数据
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && key.startsWith('replay_')) {
                    const data = localStorage.getItem(key);
                    if (data) {
                        try {
                            const replay = JSON.parse(data) as BattleReplayData;
                            replays.push(replay);
                        } catch (e) {
                            console.warn(`ReplayListUI: 解析回放数据失败 ${key}`, e);
                        }
                    }
                }
            }
        } catch (error) {
            console.error('ReplayListUI: 从本地加载回放失败', error);
        }

        return replays;
    }

    // 从服务器加载回放
    private async loadReplaysFromServer(): Promise<BattleReplayData[]> {
        try {
            // TODO: 实现服务器API调用
            // const response = await this.networkManager.request('GET', '/api/v1/replay/list');
            // return response.data || [];
            return [];
        } catch (error) {
            console.error('ReplayListUI: 从服务器加载回放失败', error);
            return [];
        }
    }

    // 应用过滤和排序
    private applyFiltersAndSort() {
        // 应用搜索过滤
        this.filteredReplays = this.replays.filter(replay => {
            // 搜索过滤
            if (this.searchQuery) {
                const searchLower = this.searchQuery.toLowerCase();
                const matchesSearch = 
                    replay.replayId.toLowerCase().includes(searchLower) ||
                    replay.battleType.toLowerCase().includes(searchLower) ||
                    (replay.result?.winner || '').toLowerCase().includes(searchLower);
                
                if (!matchesSearch) return false;
            }

            // 战斗类型过滤
            if (this.filters.battleType && replay.battleType !== this.filters.battleType) {
                return false;
            }

            // 结果过滤
            if (this.filters.result) {
                const replayResult = replay.result?.winner === replay.playerData?.name ? 'win' : 'lose';
                if (replayResult !== this.filters.result) {
                    return false;
                }
            }

            // 时长过滤
            if (this.filters.minDuration && replay.duration < this.filters.minDuration) {
                return false;
            }
            if (this.filters.maxDuration && replay.duration > this.filters.maxDuration) {
                return false;
            }

            return true;
        });

        // 应用排序
        this.filteredReplays.sort((a, b) => {
            let aValue: any, bValue: any;

            switch (this.sortBy) {
                case 'date':
                    aValue = a.createdAt;
                    bValue = b.createdAt;
                    break;
                case 'duration':
                    aValue = a.duration;
                    bValue = b.duration;
                    break;
                case 'popularity':
                    // TODO: 实现热度排序
                    aValue = 0;
                    bValue = 0;
                    break;
                case 'rating':
                    // TODO: 实现评分排序
                    aValue = 0;
                    bValue = 0;
                    break;
                default:
                    aValue = a.createdAt;
                    bValue = b.createdAt;
            }

            if (this.sortOrder === 'asc') {
                return aValue - bValue;
            } else {
                return bValue - aValue;
            }
        });

        // 计算总页数
        this.totalPages = Math.ceil(this.filteredReplays.length / this.pageSize);
        if (this.currentPage > this.totalPages) {
            this.currentPage = this.totalPages || 1;
        }
    }

    // 更新UI
    private updateUI() {
        this.updateReplayList();
        this.updatePagination();
        this.updateStats();
    }

    // 更新回放列表
    private updateReplayList() {
        if (!this.replayListContent) return;

        // 清空现有内容
        this.replayListContent.removeAllChildren();

        // 计算当前页的回放
        const startIndex = (this.currentPage - 1) * this.pageSize;
        const endIndex = startIndex + this.pageSize;
        const pageReplays = this.filteredReplays.slice(startIndex, endIndex);

        // 创建回放项
        pageReplays.forEach(replay => {
            const replayItem = this.createReplayItem(replay);
            this.replayListContent.addChild(replayItem);
        });
    }

    // 创建回放项
    private createReplayItem(replay: BattleReplayData): Node {
        const item = new Node('ReplayItem');
        
        // 创建背景
        const background = item.addComponent(Sprite);
        background.color = new Color(50, 50, 50, 255);

        // 创建布局
        const layout = item.addComponent(Layout);
        layout.type = Layout.Type.HORIZONTAL;
        layout.resizeMode = Layout.ResizeMode.CONTAINER;
        layout.spacingX = 10;

        // 回放信息
        const infoNode = new Node('Info');
        const infoLayout = infoNode.addComponent(Layout);
        infoLayout.type = Layout.Type.VERTICAL;
        infoLayout.spacingY = 5;

        // 回放ID
        const idLabel = infoNode.addComponent(Label);
        idLabel.string = `ID: ${replay.replayId}`;
        idLabel.fontSize = 12;
        idLabel.color = new Color(200, 200, 200, 255);

        // 战斗类型
        const typeLabel = infoNode.addComponent(Label);
        typeLabel.string = `类型: ${replay.battleType.toUpperCase()}`;
        typeLabel.fontSize = 12;
        typeLabel.color = new Color(150, 150, 150, 255);

        // 时长
        const durationLabel = infoNode.addComponent(Label);
        durationLabel.string = `时长: ${this.formatTime(replay.duration)}`;
        durationLabel.fontSize = 12;
        durationLabel.color = new Color(150, 150, 150, 255);

        // 结果
        const resultLabel = infoNode.addComponent(Label);
        resultLabel.string = `结果: ${replay.result?.winner || '未知'}`;
        resultLabel.fontSize = 12;
        resultLabel.color = this.getResultColor(replay.result?.winner);

        item.addChild(infoNode);

        // 操作按钮
        const actionsNode = new Node('Actions');
        const actionsLayout = actionsNode.addComponent(Layout);
        actionsLayout.type = Layout.Type.HORIZONTAL;
        actionsLayout.spacingX = 5;

        // 播放按钮
        const playButton = new Node('PlayButton');
        const playButtonComp = playButton.addComponent(Button);
        const playLabel = playButton.addComponent(Label);
        playLabel.string = '播放';
        playLabel.fontSize = 12;
        playButtonComp.node.on('click', () => this.onPlayReplay(replay));

        // 分享按钮
        const shareButton = new Node('ShareButton');
        const shareButtonComp = shareButton.addComponent(Button);
        const shareLabel = shareButton.addComponent(Label);
        shareLabel.string = '分享';
        shareLabel.fontSize = 12;
        shareButtonComp.node.on('click', () => this.onShareReplay(replay));

        // 删除按钮
        const deleteButton = new Node('DeleteButton');
        const deleteButtonComp = deleteButton.addComponent(Button);
        const deleteLabel = deleteButton.addComponent(Label);
        deleteLabel.string = '删除';
        deleteLabel.fontSize = 12;
        deleteButtonComp.node.on('click', () => this.onDeleteReplay(replay));

        actionsNode.addChild(playButton);
        actionsNode.addChild(shareButton);
        actionsNode.addChild(deleteButton);
        item.addChild(actionsNode);

        return item;
    }

    // 更新分页
    private updatePagination() {
        if (this.prevPageButton) {
            this.prevPageButton.interactable = this.currentPage > 1;
        }

        if (this.nextPageButton) {
            this.nextPageButton.interactable = this.currentPage < this.totalPages;
        }

        if (this.pageInfoLabel) {
            this.pageInfoLabel.string = `第 ${this.currentPage} 页，共 ${this.totalPages} 页`;
        }
    }

    // 更新统计
    private updateStats() {
        if (this.totalReplaysLabel) {
            this.totalReplaysLabel.string = `总回放: ${this.replays.length}`;
        }

        if (this.filteredReplaysLabel) {
            this.filteredReplaysLabel.string = `筛选结果: ${this.filteredReplays.length}`;
        }
    }

    // 事件处理
    private onSearchChanged() {
        if (this.searchEditBox) {
            this.searchQuery = this.searchEditBox.string;
            this.currentPage = 1;
            this.applyFiltersAndSort();
            this.updateUI();
        }
    }

    private onFilterChanged() {
        // 更新过滤器
        if (this.battleTypeDropdown) {
            const selectedIndex = this.battleTypeDropdown.selectedIndex;
            const selectedValue = this.battleTypeDropdown.options[selectedIndex]?.value;
            this.filters.battleType = selectedValue || undefined;
        }

        if (this.resultDropdown) {
            const selectedIndex = this.resultDropdown.selectedIndex;
            const selectedValue = this.resultDropdown.options[selectedIndex]?.value;
            this.filters.result = selectedValue || undefined;
        }

        this.currentPage = 1;
        this.applyFiltersAndSort();
        this.updateUI();
    }

    private onSortChanged() {
        // 更新排序
        if (this.sortByDropdown) {
            const selectedIndex = this.sortByDropdown.selectedIndex;
            const selectedValue = this.sortByDropdown.options[selectedIndex]?.value;
            this.sortBy = selectedValue || 'date';
        }

        if (this.sortOrderDropdown) {
            const selectedIndex = this.sortOrderDropdown.selectedIndex;
            const selectedValue = this.sortOrderDropdown.options[selectedIndex]?.value;
            this.sortOrder = selectedValue || 'desc';
        }

        this.applyFiltersAndSort();
        this.updateUI();
    }

    // 按钮事件
    public onPrevPageClick() {
        if (this.currentPage > 1) {
            this.currentPage--;
            this.updateUI();
        }
    }

    public onNextPageClick() {
        if (this.currentPage < this.totalPages) {
            this.currentPage++;
            this.updateUI();
        }
    }

    public onRefreshClick() {
        this.loadReplays();
    }

    public onClearFiltersClick() {
        this.searchQuery = '';
        this.filters = {};
        this.sortBy = 'date';
        this.sortOrder = 'desc';
        
        if (this.searchEditBox) {
            this.searchEditBox.string = '';
        }
        
        this.currentPage = 1;
        this.applyFiltersAndSort();
        this.updateUI();
    }

    // 回放操作
    private onPlayReplay(replay: BattleReplayData) {
        if (this.replayManager) {
            this.replayManager.loadReplay(replay.replayId);
            this.showToast('正在加载回放...', 'info');
        }
    }

    private onShareReplay(replay: BattleReplayData) {
        // 生成分享链接
        const shareUrl = `https://your-game-domain.com/replay/${replay.replayId}`;
        
        // 复制到剪贴板
        this.copyToClipboard(shareUrl);
        this.showToast('分享链接已复制到剪贴板', 'success');
    }

    private onDeleteReplay(replay: BattleReplayData) {
        // 从本地存储删除
        try {
            const key = `replay_${replay.replayId}`;
            localStorage.removeItem(key);
            
            // 从列表中移除
            this.replays = this.replays.filter(r => r.replayId !== replay.replayId);
            this.applyFiltersAndSort();
            this.updateUI();
            
            this.showToast('回放已删除', 'success');
        } catch (error) {
            console.error('ReplayListUI: 删除回放失败', error);
            this.showToast('删除回放失败', 'error');
        }
    }

    // 工具方法
    private formatTime(ms: number): string {
        const seconds = Math.floor(ms / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    private getResultColor(winner: string): Color {
        if (!winner) return new Color(150, 150, 150, 255);
        
        // 根据结果返回不同颜色
        if (winner === '玩家' || winner.includes('player')) {
            return new Color(100, 255, 100, 255); // 绿色 - 胜利
        } else {
            return new Color(255, 100, 100, 255); // 红色 - 失败
        }
    }

    private copyToClipboard(text: string) {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text);
        } else {
            // 降级方案
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
        }
    }

    private showToast(message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') {
        if (this.toastUI) {
            this.toastUI.showToast(message, type);
        } else {
            console.log(`Toast: ${message}`);
        }
    }

    // 公共方法
    public setReplayManager(manager: BattleReplayManager) {
        this.replayManager = manager;
    }

    public refresh() {
        this.loadReplays();
    }
}
