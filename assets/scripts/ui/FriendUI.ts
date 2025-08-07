import { _decorator, Component, Node, Label, Button, ScrollView, Layout, Sprite, EditBox, Prefab, instantiate } from 'cc';
import { FriendManager, FriendData, FriendRequest, FriendStatus, FriendRequestType, FriendStatistics } from '../data/FriendData';
import { NetworkManager } from '../core/NetworkManager';
import { ToastUI } from './ToastUI';
const { ccclass, property } = _decorator;

@ccclass('FriendUI')
export class FriendUI extends Component {
    @property(Button) backButton: Button = null;
    @property(Label) titleLabel: Label = null;
    @property(Label) statisticsLabel: Label = null;
    @property(Button) friendsButton: Button = null;
    @property(Button) requestsButton: Button = null;
    @property(Button) searchButton: Button = null;
    @property(Button) recommendButton: Button = null;
    @property(Button) addFriendButton: Button = null;
    @property(ScrollView) contentScrollView: ScrollView = null;
    @property(Node) contentNode: Node = null;
    @property(Prefab) friendItemPrefab: Prefab = null;
    @property(Prefab) requestItemPrefab: Prefab = null;
    @property(Prefab) userItemPrefab: Prefab = null;
    @property(Node) searchPanel: Node = null;
    @property(EditBox) searchInput: EditBox = null;
    @property(Button) searchConfirmButton: Button = null;
    @property(Button) searchCancelButton: Button = null;
    @property(Node) friendDetailPanel: Node = null;
    @property(Label) friendNameLabel: Label = null;
    @property(Label) friendLevelLabel: Label = null;
    @property(Label) friendPowerLabel: Label = null;
    @property(Sprite) friendAvatar: Sprite = null;
    @property(Label) friendStatusLabel: Label = null;
    @property(Button) chatButton: Button = null;
    @property(Button) inviteButton: Button = null;
    @property(Button) removeFriendButton: Button = null;
    @property(Button) closeDetailButton: Button = null;
    @property(ToastUI) toastUI: ToastUI = null;

    private friendManager: FriendManager = null;
    private networkManager: NetworkManager = null;
    private currentTab: string = 'friends';
    private currentFriends: FriendData[] = [];
    private currentRequests: FriendRequest[] = [];
    private selectedFriend: FriendData = null;
    private isLoading: boolean = false;

    onLoad() {
        this.friendManager = FriendManager.getInstance();
        this.networkManager = NetworkManager.getInstance();
    }

    onEnable() {
        this.initUI();
        this.bindEvents();
        this.loadFriendsData();
    }

    private initUI() {
        this.titleLabel.string = '好友系统';
        this.updateStatistics();
        this.switchTab('friends');
    }

    private bindEvents() {
        this.backButton.node.on(Button.EventType.CLICK, this.onBackClick, this);
        this.friendsButton.node.on(Button.EventType.CLICK, this.onFriendsClick, this);
        this.requestsButton.node.on(Button.EventType.CLICK, this.onRequestsClick, this);
        this.searchButton.node.on(Button.EventType.CLICK, this.onSearchClick, this);
        this.recommendButton.node.on(Button.EventType.CLICK, this.onRecommendClick, this);
        this.addFriendButton.node.on(Button.EventType.CLICK, this.onAddFriendClick, this);
        this.searchConfirmButton.node.on(Button.EventType.CLICK, this.onSearchConfirm, this);
        this.searchCancelButton.node.on(Button.EventType.CLICK, this.onSearchCancel, this);
        this.chatButton.node.on(Button.EventType.CLICK, this.onChatClick, this);
        this.inviteButton.node.on(Button.EventType.CLICK, this.onInviteClick, this);
        this.removeFriendButton.node.on(Button.EventType.CLICK, this.onRemoveFriendClick, this);
        this.closeDetailButton.node.on(Button.EventType.CLICK, this.onCloseDetailClick, this);
    }

    private async loadFriendsData() {
        try {
            this.isLoading = true;
            this.showLoading(true);

            // 加载好友列表
            const friendsResponse = await this.networkManager.getFriends();
            if (friendsResponse.success) {
                this.friendManager.loadFriendsData(friendsResponse.data);
            }

            // 加载好友申请
            const requestsResponse = await this.networkManager.getFriendRequests();
            if (requestsResponse.success) {
                this.friendManager.loadFriendRequests(requestsResponse.data);
            }

            this.updateStatistics();
            this.renderCurrentTab();
        } catch (error) {
            this.showToast('加载好友数据失败', 'error');
        } finally {
            this.isLoading = false;
            this.showLoading(false);
        }
    }

    private switchTab(tab: string) {
        this.currentTab = tab;
        this.updateTabButtons();
        this.renderCurrentTab();
    }

    private updateTabButtons() {
        this.friendsButton.interactable = this.currentTab !== 'friends';
        this.requestsButton.interactable = this.currentTab !== 'requests';
    }

    private renderCurrentTab() {
        this.clearContent();
        
        switch (this.currentTab) {
            case 'friends':
                this.renderFriendsList();
                break;
            case 'requests':
                this.renderRequestsList();
                break;
            case 'search':
                this.showSearchPanel();
                break;
            case 'recommend':
                this.renderRecommendList();
                break;
        }
    }

    private renderFriendsList() {
        const friends = this.friendManager.getAllFriends();
        this.currentFriends = friends;

        if (friends.length === 0) {
            this.showEmptyMessage('暂无好友');
            return;
        }

        friends.forEach(friend => {
            const friendItem = this.createFriendItem(friend);
            this.contentNode.addChild(friendItem);
        });
    }

    private renderRequestsList() {
        const requests = this.friendManager.getReceivedRequests();
        this.currentRequests = requests;

        if (requests.length === 0) {
            this.showEmptyMessage('暂无好友申请');
            return;
        }

        requests.forEach(request => {
            const requestItem = this.createRequestItem(request);
            this.contentNode.addChild(requestItem);
        });
    }

    private renderRecommendList() {
        const recommendations = this.friendManager.getRecommendedFriends();
        
        if (recommendations.length === 0) {
            this.showEmptyMessage('暂无推荐好友');
            return;
        }

        recommendations.forEach(user => {
            const userItem = this.createUserItem(user);
            this.contentNode.addChild(userItem);
        });
    }

    private createFriendItem(friend: FriendData): Node {
        const item = instantiate(this.friendItemPrefab);
        
        // 设置好友信息
        const nameLabel = item.getChildByName('NameLabel').getComponent(Label);
        const levelLabel = item.getChildByName('LevelLabel').getComponent(Label);
        const powerLabel = item.getChildByName('PowerLabel').getComponent(Label);
        const statusLabel = item.getChildByName('StatusLabel').getComponent(Label);
        const avatarSprite = item.getChildByName('Avatar').getComponent(Sprite);
        const onlineIcon = item.getChildByName('OnlineIcon');
        const chatButton = item.getChildByName('ChatButton').getComponent(Button);
        const inviteButton = item.getChildByName('InviteButton').getComponent(Button);

        nameLabel.string = friend.nickname;
        levelLabel.string = `等级 ${friend.level}`;
        powerLabel.string = `战力 ${friend.power}`;
        
        // 设置在线状态
        const isOnline = this.friendManager.getOnlineFriends().includes(friend);
        statusLabel.string = isOnline ? '在线' : '离线';
        statusLabel.color = isOnline ? { r: 0, g: 255, b: 0, a: 255 } : { r: 128, g: 128, b: 128, a: 255 };
        onlineIcon.active = isOnline;

        // 绑定按钮事件
        chatButton.node.on(Button.EventType.CLICK, () => this.onFriendChatClick(friend), this);
        inviteButton.node.on(Button.EventType.CLICK, () => this.onFriendInviteClick(friend), this);
        item.on(Node.EventType.TOUCH_END, () => this.onFriendItemClick(friend), this);

        return item;
    }

    private createRequestItem(request: FriendRequest): Node {
        const item = instantiate(this.requestItemPrefab);
        
        // 设置申请信息
        const nameLabel = item.getChildByName('NameLabel').getComponent(Label);
        const levelLabel = item.getChildByName('LevelLabel').getComponent(Label);
        const messageLabel = item.getChildByName('MessageLabel').getComponent(Label);
        const avatarSprite = item.getChildByName('Avatar').getComponent(Sprite);
        const acceptButton = item.getChildByName('AcceptButton').getComponent(Button);
        const rejectButton = item.getChildByName('RejectButton').getComponent(Button);

        nameLabel.string = request.fromNickname;
        levelLabel.string = `等级 ${request.fromLevel}`;
        messageLabel.string = request.message || '请求添加您为好友';

        // 绑定按钮事件
        acceptButton.node.on(Button.EventType.CLICK, () => this.onAcceptRequest(request), this);
        rejectButton.node.on(Button.EventType.CLICK, () => this.onRejectRequest(request), this);

        return item;
    }

    private createUserItem(user: any): Node {
        const item = instantiate(this.userItemPrefab);
        
        // 设置用户信息
        const nameLabel = item.getChildByName('NameLabel').getComponent(Label);
        const levelLabel = item.getChildByName('LevelLabel').getComponent(Label);
        const addButton = item.getChildByName('AddButton').getComponent(Button);

        nameLabel.string = user.nickname;
        levelLabel.string = `等级 ${user.level}`;

        // 绑定添加好友事件
        addButton.node.on(Button.EventType.CLICK, () => this.onAddUserAsFriend(user), this);

        return item;
    }

    private showSearchPanel() {
        this.searchPanel.active = true;
        this.searchInput.string = '';
    }

    private async onSearchConfirm() {
        const keyword = this.searchInput.string.trim();
        if (!keyword) {
            this.showToast('请输入搜索关键词', 'warning');
            return;
        }

        try {
            const response = await this.networkManager.searchUsers(keyword);
            if (response.success) {
                this.renderSearchResults(response.data);
            } else {
                this.showToast('搜索失败', 'error');
            }
        } catch (error) {
            this.showToast('搜索失败', 'error');
        }
    }

    private renderSearchResults(users: any[]) {
        this.clearContent();
        this.searchPanel.active = false;

        if (users.length === 0) {
            this.showEmptyMessage('未找到相关用户');
            return;
        }

        users.forEach(user => {
            const userItem = this.createUserItem(user);
            this.contentNode.addChild(userItem);
        });
    }

    private showEmptyMessage(message: string) {
        const emptyNode = new Node('EmptyMessage');
        const emptyLabel = emptyNode.addComponent(Label);
        emptyLabel.string = message;
        emptyLabel.fontSize = 20;
        emptyLabel.color = { r: 128, g: 128, b: 128, a: 255 };
        this.contentNode.addChild(emptyNode);
    }

    private clearContent() {
        this.contentNode.removeAllChildren();
    }

    private updateStatistics() {
        const stats = this.friendManager.getStatistics();
        this.statisticsLabel.string = `好友: ${stats.totalFriends} | 在线: ${stats.onlineFriends} | 申请: ${stats.pendingRequests}`;
    }

    private showLoading(show: boolean) {
        // 显示/隐藏加载状态
    }

    // 事件处理
    private onFriendsClick() {
        this.switchTab('friends');
    }

    private onRequestsClick() {
        this.switchTab('requests');
    }

    private onSearchClick() {
        this.switchTab('search');
    }

    private onRecommendClick() {
        this.switchTab('recommend');
    }

    private onAddFriendClick() {
        this.switchTab('search');
    }

    private onSearchCancel() {
        this.searchPanel.active = false;
        this.switchTab('friends');
    }

    private onFriendItemClick(friend: FriendData) {
        this.selectedFriend = friend;
        this.showFriendDetail(friend);
    }

    private showFriendDetail(friend: FriendData) {
        this.friendDetailPanel.active = true;
        this.friendNameLabel.string = friend.nickname;
        this.friendLevelLabel.string = `等级: ${friend.level}`;
        this.friendPowerLabel.string = `战力: ${friend.power}`;
        this.friendStatusLabel.string = this.friendManager.getOnlineFriends().includes(friend) ? '在线' : '离线';
    }

    private onCloseDetailClick() {
        this.friendDetailPanel.active = false;
        this.selectedFriend = null;
    }

    private async onAcceptRequest(request: FriendRequest) {
        try {
            const response = await this.networkManager.acceptFriendRequest(request.id);
            if (response.success) {
                this.friendManager.updateRequestStatus(request.id, FriendStatus.ACCEPTED);
                this.showToast('已接受好友申请', 'success');
                this.renderCurrentTab();
                this.updateStatistics();
            } else {
                this.showToast('接受申请失败', 'error');
            }
        } catch (error) {
            this.showToast('接受申请失败', 'error');
        }
    }

    private async onRejectRequest(request: FriendRequest) {
        try {
            const response = await this.networkManager.rejectFriendRequest(request.id);
            if (response.success) {
                this.friendManager.updateRequestStatus(request.id, FriendStatus.REJECTED);
                this.showToast('已拒绝好友申请', 'info');
                this.renderCurrentTab();
                this.updateStatistics();
            } else {
                this.showToast('拒绝申请失败', 'error');
            }
        } catch (error) {
            this.showToast('拒绝申请失败', 'error');
        }
    }

    private async onAddUserAsFriend(user: any) {
        try {
            const response = await this.networkManager.sendFriendRequest(user.id, '请求添加您为好友');
            if (response.success) {
                this.showToast('好友申请已发送', 'success');
            } else {
                this.showToast('发送申请失败', 'error');
            }
        } catch (error) {
            this.showToast('发送申请失败', 'error');
        }
    }

    private onFriendChatClick(friend: FriendData) {
        // 跳转到聊天界面
        this.showToast('聊天功能开发中', 'info');
    }

    private onFriendInviteClick(friend: FriendData) {
        // 邀请好友游戏
        this.showToast('邀请功能开发中', 'info');
    }

    private onChatClick() {
        if (this.selectedFriend) {
            this.onFriendChatClick(this.selectedFriend);
        }
    }

    private onInviteClick() {
        if (this.selectedFriend) {
            this.onFriendInviteClick(this.selectedFriend);
        }
    }

    private async onRemoveFriendClick() {
        if (!this.selectedFriend) return;

        try {
            const response = await this.networkManager.removeFriend(this.selectedFriend.id);
            if (response.success) {
                this.friendManager.removeFriend(this.selectedFriend.id);
                this.showToast('已删除好友', 'success');
                this.friendDetailPanel.active = false;
                this.renderCurrentTab();
                this.updateStatistics();
            } else {
                this.showToast('删除好友失败', 'error');
            }
        } catch (error) {
            this.showToast('删除好友失败', 'error');
        }
    }

    private onBackClick() {
        this.node.active = false;
    }

    private showToast(message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') {
        if (this.toastUI) {
            this.toastUI.showToast(message, type);
        }
    }
}
