import { _decorator, Component } from 'cc';

// 商品类型枚举
export enum ProductType {
    GOLD = 'gold',           // 金币
    DIAMOND = 'diamond',     // 钻石
    ENERGY = 'energy',       // 体力
    ITEM = 'item',           // 道具
    SKIN = 'skin',           // 皮肤
    PACKAGE = 'package'      // 礼包
}

// 支付方式枚举
export enum PaymentMethod {
    WECHAT = 'wechat',       // 微信支付
    ALIPAY = 'alipay',       // 支付宝
    APPLE_PAY = 'apple_pay', // 苹果支付
    GOOGLE_PAY = 'google_pay' // 谷歌支付
}

// 商品接口
export interface Product {
    id: string;
    name: string;
    description: string;
    type: ProductType;
    price: number;
    originalPrice?: number;
    currency: 'CNY' | 'USD' | 'GOLD' | 'DIAMOND';
    icon: string;
    image: string;
    quantity: number;
    maxQuantity?: number;
    isHot: boolean;
    isNew: boolean;
    isLimited: boolean;
    discount?: number;
    startTime?: number;
    endTime?: number;
    tags: string[];
    rewards: Reward[];
}

// 奖励接口
export interface Reward {
    type: string;
    id: string;
    name: string;
    quantity: number;
    icon: string;
}

// 订单接口
export interface Order {
    id: string;
    userId: string;
    productId: string;
    quantity: number;
    totalPrice: number;
    currency: string;
    status: 'pending' | 'paid' | 'completed' | 'failed' | 'refunded';
    paymentMethod: PaymentMethod;
    paymentTime?: number;
    createTime: number;
    updateTime: number;
}

// 支付结果接口
export interface PaymentResult {
    success: boolean;
    orderId: string;
    transactionId?: string;
    message: string;
    data?: any;
}

@ccclass('ShopManager')
export class ShopManager extends Component {
    private static instance: ShopManager = null;

    // 商品列表
    private products: Map<string, Product> = new Map();
    
    // 订单列表
    private orders: Map<string, Order> = new Map();

    // 单例模式
    public static getInstance(): ShopManager {
        return ShopManager.instance;
    }

    onLoad() {
        if (ShopManager.instance === null) {
            ShopManager.instance = this;
        }
        
        this.initShopData();
    }

    // 初始化商城数据
    private initShopData() {
        console.log('ShopManager: 初始化商城数据');
        
        // 添加示例商品
        this.addProduct({
            id: 'gold_100',
            name: '100金币',
            description: '购买100个金币',
            type: ProductType.GOLD,
            price: 1,
            currency: 'CNY',
            icon: 'gold_icon',
            image: 'gold_image',
            quantity: 100,
            isHot: false,
            isNew: false,
            isLimited: false,
            tags: ['金币'],
            rewards: [{
                type: 'gold',
                id: 'gold',
                name: '金币',
                quantity: 100,
                icon: 'gold_icon'
            }]
        });

        this.addProduct({
            id: 'gold_500',
            name: '500金币',
            description: '购买500个金币，额外赠送50金币',
            type: ProductType.GOLD,
            price: 5,
            originalPrice: 6,
            currency: 'CNY',
            icon: 'gold_icon',
            image: 'gold_image',
            quantity: 550,
            isHot: true,
            isNew: false,
            isLimited: false,
            discount: 0.17,
            tags: ['金币', '热销'],
            rewards: [{
                type: 'gold',
                id: 'gold',
                name: '金币',
                quantity: 550,
                icon: 'gold_icon'
            }]
        });

        this.addProduct({
            id: 'diamond_50',
            name: '50钻石',
            description: '购买50个钻石',
            type: ProductType.DIAMOND,
            price: 10,
            currency: 'CNY',
            icon: 'diamond_icon',
            image: 'diamond_image',
            quantity: 50,
            isHot: false,
            isNew: true,
            isLimited: false,
            tags: ['钻石', '新品'],
            rewards: [{
                type: 'diamond',
                id: 'diamond',
                name: '钻石',
                quantity: 50,
                icon: 'diamond_icon'
            }]
        });

        this.addProduct({
            id: 'energy_100',
            name: '100体力',
            description: '购买100点体力',
            type: ProductType.ENERGY,
            price: 2,
            currency: 'CNY',
            icon: 'energy_icon',
            image: 'energy_image',
            quantity: 100,
            isHot: false,
            isNew: false,
            isLimited: false,
            tags: ['体力'],
            rewards: [{
                type: 'energy',
                id: 'energy',
                name: '体力',
                quantity: 100,
                icon: 'energy_icon'
            }]
        });

        this.addProduct({
            id: 'package_starter',
            name: '新手礼包',
            description: '新手专属礼包，包含金币、钻石、体力等',
            type: ProductType.PACKAGE,
            price: 18,
            originalPrice: 30,
            currency: 'CNY',
            icon: 'package_icon',
            image: 'package_image',
            quantity: 1,
            isHot: true,
            isNew: false,
            isLimited: true,
            discount: 0.4,
            tags: ['礼包', '热销', '限时'],
            rewards: [
                {
                    type: 'gold',
                    id: 'gold',
                    name: '金币',
                    quantity: 1000,
                    icon: 'gold_icon'
                },
                {
                    type: 'diamond',
                    id: 'diamond',
                    name: '钻石',
                    quantity: 100,
                    icon: 'diamond_icon'
                },
                {
                    type: 'energy',
                    id: 'energy',
                    name: '体力',
                    quantity: 200,
                    icon: 'energy_icon'
                }
            ]
        });
    }

    // 添加商品
    public addProduct(product: Product) {
        this.products.set(product.id, product);
    }

    // 获取商品
    public getProduct(productId: string): Product | null {
        return this.products.get(productId) || null;
    }

    // 获取所有商品
    public getAllProducts(): Product[] {
        return Array.from(this.products.values());
    }

    // 根据类型获取商品
    public getProductsByType(type: ProductType): Product[] {
        return Array.from(this.products.values()).filter(product => product.type === type);
    }

    // 获取热销商品
    public getHotProducts(): Product[] {
        return Array.from(this.products.values()).filter(product => product.isHot);
    }

    // 获取新品
    public getNewProducts(): Product[] {
        return Array.from(this.products.values()).filter(product => product.isNew);
    }

    // 获取限时商品
    public getLimitedProducts(): Product[] {
        return Array.from(this.products.values()).filter(product => product.isLimited);
    }

    // 创建订单
    public createOrder(userId: string, productId: string, quantity: number, paymentMethod: PaymentMethod): Order {
        const product = this.getProduct(productId);
        if (!product) {
            throw new Error('商品不存在');
        }

        const orderId = this.generateOrderId();
        const totalPrice = product.price * quantity;
        
        const order: Order = {
            id: orderId,
            userId: userId,
            productId: productId,
            quantity: quantity,
            totalPrice: totalPrice,
            currency: product.currency,
            status: 'pending',
            paymentMethod: paymentMethod,
            createTime: Date.now(),
            updateTime: Date.now()
        };

        this.orders.set(orderId, order);
        return order;
    }

    // 获取订单
    public getOrder(orderId: string): Order | null {
        return this.orders.get(orderId) || null;
    }

    // 获取用户订单
    public getUserOrders(userId: string): Order[] {
        return Array.from(this.orders.values()).filter(order => order.userId === userId);
    }

    // 更新订单状态
    public updateOrderStatus(orderId: string, status: Order['status'], paymentTime?: number) {
        const order = this.getOrder(orderId);
        if (order) {
            order.status = status;
            order.updateTime = Date.now();
            if (paymentTime) {
                order.paymentTime = paymentTime;
            }
        }
    }

    // 生成订单ID
    private generateOrderId(): string {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 10000);
        return `order_${timestamp}_${random}`;
    }

    // 检查商品是否可购买
    public canPurchase(productId: string, quantity: number = 1): boolean {
        const product = this.getProduct(productId);
        if (!product) return false;

        // 检查限时商品是否过期
        if (product.isLimited && product.endTime && Date.now() > product.endTime) {
            return false;
        }

        // 检查库存
        if (product.maxQuantity && quantity > product.maxQuantity) {
            return false;
        }

        return true;
    }

    // 计算商品折扣
    public getProductDiscount(product: Product): number {
        if (!product.originalPrice || product.originalPrice <= product.price) {
            return 0;
        }
        return Math.round((1 - product.price / product.originalPrice) * 100);
    }

    // 格式化价格
    public formatPrice(price: number, currency: string): string {
        switch (currency) {
            case 'CNY':
                return `¥${price.toFixed(2)}`;
            case 'USD':
                return `$${price.toFixed(2)}`;
            case 'GOLD':
                return `${price} 金币`;
            case 'DIAMOND':
                return `${price} 钻石`;
            default:
                return `${price}`;
        }
    }

    // 获取商品标签
    public getProductTags(product: Product): string[] {
        const tags = [...product.tags];
        
        if (product.isHot) tags.push('热销');
        if (product.isNew) tags.push('新品');
        if (product.isLimited) tags.push('限时');
        if (product.discount && product.discount > 0) tags.push(`${product.discount}%折扣`);
        
        return tags;
    }
}
