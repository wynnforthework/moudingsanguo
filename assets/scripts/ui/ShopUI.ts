import { _decorator, Component, Node, Label, Button, ScrollView, Layout, Sprite, Prefab, instantiate } from 'cc';
import { GameManager } from '../core/GameManager';
import { ShopManager, Product, ProductType, PaymentMethod } from '../data/ShopData';
import { ToastUI } from './ToastUI';
const { ccclass, property } = _decorator;

@ccclass('ShopUI')
export class ShopUI extends Component {
    @property(Button)
    backButton: Button = null;

    @property(Label)
    titleLabel: Label = null;

    @property(Button)
    allButton: Button = null;

    @property(Button)
    hotButton: Button = null;

    @property(Button)
    newButton: Button = null;

    @property(Button)
    limitedButton: Button = null;

    @property(ScrollView)
    productScrollView: ScrollView = null;

    @property(Node)
    productContent: Node = null;

    @property(Prefab)
    productItemPrefab: Prefab = null;

    @property(Node)
    productDetailPanel: Node = null;

    @property(Label)
    productNameLabel: Label = null;

    @property(Label)
    productDescriptionLabel: Label = null;

    @property(Label)
    productPriceLabel: Label = null;

    @property(Label)
    productOriginalPriceLabel: Label = null;

    @property(Sprite)
    productImage: Sprite = null;

    @property(Node)
    rewardList: Node = null;

    @property(Prefab)
    rewardItemPrefab: Prefab = null;

    @property(Button)
    buyButton: Button = null;

    @property(Button)
    closeDetailButton: Button = null;

    @property(ToastUI)
    toastUI: ToastUI = null;

    private shopManager: ShopManager = null;
    private gameManager: GameManager = null;
    private currentProducts: Product[] = [];
    private selectedProduct: Product = null;
    private currentFilter: string = 'all';

    onLoad() {
        this.initUI();
        this.bindEvents();
    }

    onEnable() {
        this.loadProducts();
    }

    private initUI() {
        this.shopManager = ShopManager.getInstance();
        this.gameManager = GameManager.instance;

        if (this.titleLabel) {
            this.titleLabel.string = '商城';
        }

        // 默认显示所有商品
        this.showAllProducts();
    }

    private bindEvents() {
        this.backButton?.node.on(Button.EventType.CLICK, this.onBackClick, this);
        this.allButton?.node.on(Button.EventType.CLICK, this.onAllClick, this);
        this.hotButton?.node.on(Button.EventType.CLICK, this.onHotClick, this);
        this.newButton?.node.on(Button.EventType.CLICK, this.onNewClick, this);
        this.limitedButton?.node.on(Button.EventType.CLICK, this.onLimitedClick, this);
        this.buyButton?.node.on(Button.EventType.CLICK, this.onBuyClick, this);
        this.closeDetailButton?.node.on(Button.EventType.CLICK, this.onCloseDetailClick, this);
    }

    // 加载商品列表
    private loadProducts() {
        this.clearProductList();
        
        switch (this.currentFilter) {
            case 'all':
                this.currentProducts = this.shopManager.getAllProducts();
                break;
            case 'hot':
                this.currentProducts = this.shopManager.getHotProducts();
                break;
            case 'new':
                this.currentProducts = this.shopManager.getNewProducts();
                break;
            case 'limited':
                this.currentProducts = this.shopManager.getLimitedProducts();
                break;
            default:
                this.currentProducts = this.shopManager.getAllProducts();
                break;
        }

        this.renderProductList();
    }

    // 渲染商品列表
    private renderProductList() {
        this.currentProducts.forEach(product => {
            this.createProductItem(product);
        });
    }

    // 创建商品项目
    private createProductItem(product: Product) {
        if (!this.productItemPrefab || !this.productContent) return;

        const productNode = instantiate(this.productItemPrefab);
        this.productContent.addChild(productNode);

        // 设置商品信息
        const nameLabel = productNode.getChildByName('NameLabel')?.getComponent(Label);
        const priceLabel = productNode.getChildByName('PriceLabel')?.getComponent(Label);
        const originalPriceLabel = productNode.getChildByName('OriginalPriceLabel')?.getComponent(Label);
        const iconSprite = productNode.getChildByName('IconSprite')?.getComponent(Sprite);
        const hotTag = productNode.getChildByName('HotTag');
        const newTag = productNode.getChildByName('NewTag');
        const limitedTag = productNode.getChildByName('LimitedTag');
        const discountLabel = productNode.getChildByName('DiscountLabel')?.getComponent(Label);

        if (nameLabel) {
            nameLabel.string = product.name;
        }

        if (priceLabel) {
            priceLabel.string = this.shopManager.formatPrice(product.price, product.currency);
        }

        if (originalPriceLabel && product.originalPrice) {
            originalPriceLabel.string = this.shopManager.formatPrice(product.originalPrice, product.currency);
            originalPriceLabel.node.active = true;
        } else if (originalPriceLabel) {
            originalPriceLabel.node.active = false;
        }

        if (hotTag) {
            hotTag.active = product.isHot;
        }

        if (newTag) {
            newTag.active = product.isNew;
        }

        if (limitedTag) {
            limitedTag.active = product.isLimited;
        }

        if (discountLabel && product.discount) {
            discountLabel.string = `${product.discount}%`;
            discountLabel.node.active = true;
        } else if (discountLabel) {
            discountLabel.node.active = false;
        }

        // 设置点击事件
        productNode.on(Node.EventType.TOUCH_END, () => {
            this.showProductDetail(product);
        });
    }

    // 显示商品详情
    private showProductDetail(product: Product) {
        this.selectedProduct = product;

        if (this.productDetailPanel) {
            this.productDetailPanel.active = true;
        }

        // 更新商品详情信息
        if (this.productNameLabel) {
            this.productNameLabel.string = product.name;
        }

        if (this.productDescriptionLabel) {
            this.productDescriptionLabel.string = product.description;
        }

        if (this.productPriceLabel) {
            this.productPriceLabel.string = this.shopManager.formatPrice(product.price, product.currency);
        }

        if (this.productOriginalPriceLabel && product.originalPrice) {
            this.productOriginalPriceLabel.string = this.shopManager.formatPrice(product.originalPrice, product.currency);
            this.productOriginalPriceLabel.node.active = true;
        } else if (this.productOriginalPriceLabel) {
            this.productOriginalPriceLabel.node.active = false;
        }

        // 显示奖励列表
        this.showRewardList(product.rewards);

        // 更新购买按钮状态
        this.updateBuyButtonState();
    }

    // 显示奖励列表
    private showRewardList(rewards: any[]) {
        if (!this.rewardList) return;

        // 清除现有奖励项目
        this.rewardList.removeAllChildren();

        rewards.forEach(reward => {
            this.createRewardItem(reward);
        });
    }

    // 创建奖励项目
    private createRewardItem(reward: any) {
        if (!this.rewardItemPrefab || !this.rewardList) return;

        const rewardNode = instantiate(this.rewardItemPrefab);
        this.rewardList.addChild(rewardNode);

        const nameLabel = rewardNode.getChildByName('NameLabel')?.getComponent(Label);
        const quantityLabel = rewardNode.getChildByName('QuantityLabel')?.getComponent(Label);
        const iconSprite = rewardNode.getChildByName('IconSprite')?.getComponent(Sprite);

        if (nameLabel) {
            nameLabel.string = reward.name;
        }

        if (quantityLabel) {
            quantityLabel.string = `x${reward.quantity}`;
        }
    }

    // 更新购买按钮状态
    private updateBuyButtonState() {
        if (!this.selectedProduct || !this.buyButton) return;

        const canPurchase = this.shopManager.canPurchase(this.selectedProduct.id);
        this.buyButton.interactable = canPurchase;

        if (!canPurchase) {
            this.buyButton.getComponentInChildren(Label).string = '已售罄';
        } else {
            this.buyButton.getComponentInChildren(Label).string = '购买';
        }
    }

    // 清除商品列表
    private clearProductList() {
        if (this.productContent) {
            this.productContent.removeAllChildren();
        }
    }

    // 显示所有商品
    private showAllProducts() {
        this.currentFilter = 'all';
        this.updateFilterButtons();
        this.loadProducts();
    }

    // 显示热销商品
    private showHotProducts() {
        this.currentFilter = 'hot';
        this.updateFilterButtons();
        this.loadProducts();
    }

    // 显示新品
    private showNewProducts() {
        this.currentFilter = 'new';
        this.updateFilterButtons();
        this.loadProducts();
    }

    // 显示限时商品
    private showLimitedProducts() {
        this.currentFilter = 'limited';
        this.updateFilterButtons();
        this.loadProducts();
    }

    // 更新筛选按钮状态
    private updateFilterButtons() {
        const buttons = [this.allButton, this.hotButton, this.newButton, this.limitedButton];
        const filters = ['all', 'hot', 'new', 'limited'];

        buttons.forEach((button, index) => {
            if (button) {
                const isSelected = this.currentFilter === filters[index];
                // TODO: 更新按钮的选中状态样式
                button.interactable = !isSelected;
            }
        });
    }

    // 事件处理
    private onBackClick() {
        console.log('ShopUI: 点击返回按钮');
        this.gameManager.gameState = GameManager.GameState.MAIN_MENU;
        // director.loadScene('MainMenu');
    }

    private onAllClick() {
        console.log('ShopUI: 点击全部按钮');
        this.showAllProducts();
    }

    private onHotClick() {
        console.log('ShopUI: 点击热销按钮');
        this.showHotProducts();
    }

    private onNewClick() {
        console.log('ShopUI: 点击新品按钮');
        this.showNewProducts();
    }

    private onLimitedClick() {
        console.log('ShopUI: 点击限时按钮');
        this.showLimitedProducts();
    }

    private onBuyClick() {
        console.log('ShopUI: 点击购买按钮');
        if (this.selectedProduct) {
            this.showPaymentDialog(this.selectedProduct);
        }
    }

    private onCloseDetailClick() {
        console.log('ShopUI: 点击关闭详情按钮');
        if (this.productDetailPanel) {
            this.productDetailPanel.active = false;
        }
        this.selectedProduct = null;
    }

    // 显示支付对话框
    private showPaymentDialog(product: Product) {
        // TODO: 实现支付对话框
        console.log('ShopUI: 显示支付对话框', product);
        
        // 临时实现：直接调用支付
        this.processPayment(product, PaymentMethod.WECHAT);
    }

    // 处理支付
    private async processPayment(product: Product, paymentMethod: PaymentMethod) {
        try {
            this.showToast('正在处理支付...', 'info');

            // 创建订单
            const userId = this.gameManager?.userData?.id || 'user_001';
            const order = this.shopManager.createOrder(userId, product.id, 1, paymentMethod);

            // 调用支付API
            const paymentResult = await this.callPaymentAPI(order, paymentMethod);

            if (paymentResult.success) {
                this.showToast('支付成功！', 'success');
                
                // 更新订单状态
                this.shopManager.updateOrderStatus(order.id, 'paid', Date.now());
                
                // 应用奖励
                this.applyRewards(product.rewards);
                
                // 关闭详情面板
                this.onCloseDetailClick();
            } else {
                this.showToast(`支付失败: ${paymentResult.message}`, 'error');
            }
        } catch (error) {
            console.error('ShopUI: 支付处理失败', error);
            this.showToast('支付处理失败', 'error');
        }
    }

    // 调用支付API
    private async callPaymentAPI(order: any, paymentMethod: PaymentMethod): Promise<any> {
        // TODO: 实现实际的支付API调用
        // 这里只是模拟支付过程
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    orderId: order.id,
                    transactionId: `tx_${Date.now()}`,
                    message: '支付成功'
                });
            }, 1000);
        });
    }

    // 应用奖励
    private applyRewards(rewards: any[]) {
        if (!this.gameManager?.userData) return;

        rewards.forEach(reward => {
            switch (reward.type) {
                case 'gold':
                    this.gameManager.userData.gold += reward.quantity;
                    break;
                case 'diamond':
                    this.gameManager.userData.diamond += reward.quantity;
                    break;
                case 'energy':
                    this.gameManager.userData.energy += reward.quantity;
                    break;
                default:
                    console.log('ShopUI: 未知奖励类型', reward.type);
                    break;
            }
        });

        // 保存用户数据
        this.gameManager.saveUserData();
        
        this.showToast('奖励已发放到账户', 'success');
    }

    private showToast(message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') {
        if (this.toastUI) {
            switch (type) {
                case 'success':
                    this.toastUI.showSuccess(message);
                    break;
                case 'error':
                    this.toastUI.showError(message);
                    break;
                case 'warning':
                    this.toastUI.showWarning(message);
                    break;
                default:
                    this.toastUI.showInfo(message);
                    break;
            }
        } else if (ToastUI.instance) {
            switch (type) {
                case 'success':
                    ToastUI.instance.showSuccess(message);
                    break;
                case 'error':
                    ToastUI.instance.showError(message);
                    break;
                case 'warning':
                    ToastUI.instance.showWarning(message);
                    break;
                default:
                    ToastUI.instance.showInfo(message);
                    break;
            }
        } else {
            console.log(`ShopUI: ${message}`);
        }
    }
}
