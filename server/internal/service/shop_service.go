package service

import (
	"encoding/json"
	"errors"
	"fmt"
	"moudingsanguo-server/internal/model"
	"time"

	"github.com/go-redis/redis/v8"
	"gorm.io/gorm"
)

type ShopService struct {
	db    *gorm.DB
	redis *redis.Client
}

func NewShopService(db *gorm.DB, redis *redis.Client) *ShopService {
	return &ShopService{
		db:    db,
		redis: redis,
	}
}

// Product 商品模型
type Product struct {
	ID           string          `json:"id"`
	Name         string          `json:"name"`
	Description  string          `json:"description"`
	Type         string          `json:"type"`
	Price        float64         `json:"price"`
	OriginalPrice *float64       `json:"original_price,omitempty"`
	Currency     string          `json:"currency"`
	Icon         string          `json:"icon"`
	Image        string          `json:"image"`
	Quantity     int             `json:"quantity"`
	MaxQuantity  *int            `json:"max_quantity,omitempty"`
	IsHot        bool            `json:"is_hot"`
	IsNew        bool            `json:"is_new"`
	IsLimited    bool            `json:"is_limited"`
	Discount     *float64        `json:"discount,omitempty"`
	StartTime    *time.Time      `json:"start_time,omitempty"`
	EndTime      *time.Time      `json:"end_time,omitempty"`
	Tags         []string        `json:"tags"`
	Rewards      []ProductReward `json:"rewards"`
	CreatedAt    time.Time       `json:"created_at"`
	UpdatedAt    time.Time       `json:"updated_at"`
}

// ProductReward 商品奖励
type ProductReward struct {
	Type     string `json:"type"`
	ID       string `json:"id"`
	Name     string `json:"name"`
	Quantity int    `json:"quantity"`
	Icon     string `json:"icon"`
}

// Order 订单模型
type Order struct {
	ID            string    `json:"id"`
	UserID        uint      `json:"user_id"`
	ProductID     string    `json:"product_id"`
	Quantity      int       `json:"quantity"`
	TotalPrice    float64   `json:"total_price"`
	Currency      string    `json:"currency"`
	Status        string    `json:"status"`
	PaymentMethod string    `json:"payment_method"`
	PaymentTime   *time.Time `json:"payment_time,omitempty"`
	TransactionID *string   `json:"transaction_id,omitempty"`
	CreatedAt     time.Time `json:"created_at"`
	UpdatedAt     time.Time `json:"updated_at"`
}

// PaymentRequest 支付请求
type PaymentRequest struct {
	OrderID       string `json:"order_id" binding:"required"`
	PaymentMethod string `json:"payment_method" binding:"required"`
	Amount        float64 `json:"amount" binding:"required"`
	Currency      string  `json:"currency" binding:"required"`
}

// PaymentResult 支付结果
type PaymentResult struct {
	Success       bool   `json:"success"`
	OrderID       string `json:"order_id"`
	TransactionID string `json:"transaction_id,omitempty"`
	Message       string `json:"message"`
	Data          any    `json:"data,omitempty"`
}

// GetProducts 获取商品列表
func (s *ShopService) GetProducts() ([]Product, error) {
	var products []Product

	// 从缓存获取商品列表
	cacheKey := "shop:products"
	cached, err := s.redis.Get(ctx, cacheKey).Result()
	if err == nil {
		// 缓存命中，解析JSON
		if err := json.Unmarshal([]byte(cached), &products); err == nil {
			return products, nil
		}
	}

	// 缓存未命中，从数据库获取
	// 这里应该从数据库表获取，暂时使用模拟数据
	products = s.getMockProducts()

	// 缓存商品列表（5分钟）
	if data, err := json.Marshal(products); err == nil {
		s.redis.Set(ctx, cacheKey, data, 5*time.Minute)
	}

	return products, nil
}

// GetProduct 获取单个商品
func (s *ShopService) GetProduct(productID string) (*Product, error) {
	products, err := s.GetProducts()
	if err != nil {
		return nil, err
	}

	for _, product := range products {
		if product.ID == productID {
			return &product, nil
		}
	}

	return nil, errors.New("商品不存在")
}

// CreateOrder 创建订单
func (s *ShopService) CreateOrder(userID uint, productID string, quantity int, paymentMethod string) (*Order, error) {
	// 获取商品信息
	product, err := s.GetProduct(productID)
	if err != nil {
		return nil, err
	}

	// 检查商品是否可购买
	if !s.canPurchase(product, quantity) {
		return nil, errors.New("商品不可购买")
	}

	// 创建订单
	order := &Order{
		ID:            generateOrderID(),
		UserID:        userID,
		ProductID:     productID,
		Quantity:      quantity,
		TotalPrice:    product.Price * float64(quantity),
		Currency:      product.Currency,
		Status:        "pending",
		PaymentMethod: paymentMethod,
		CreatedAt:     time.Now(),
		UpdatedAt:     time.Now(),
	}

	// 保存到数据库
	orderModel := model.Order{
		ID:            order.ID,
		UserID:        order.UserID,
		ProductID:     order.ProductID,
		Quantity:      order.Quantity,
		TotalPrice:    order.TotalPrice,
		Currency:      order.Currency,
		Status:        order.Status,
		PaymentMethod: order.PaymentMethod,
		CreatedAt:     order.CreatedAt,
		UpdatedAt:     order.UpdatedAt,
	}

	if err := s.db.Create(&orderModel).Error; err != nil {
		return nil, err
	}

	return order, nil
}

// GetOrder 获取订单
func (s *ShopService) GetOrder(orderID string) (*Order, error) {
	var orderModel model.Order
	if err := s.db.Where("id = ?", orderID).First(&orderModel).Error; err != nil {
		return nil, errors.New("订单不存在")
	}

	order := &Order{
		ID:            orderModel.ID,
		UserID:        orderModel.UserID,
		ProductID:     orderModel.ProductID,
		Quantity:      orderModel.Quantity,
		TotalPrice:    orderModel.TotalPrice,
		Currency:      orderModel.Currency,
		Status:        orderModel.Status,
		PaymentMethod: orderModel.PaymentMethod,
		PaymentTime:   orderModel.PaymentTime,
		TransactionID: orderModel.TransactionID,
		CreatedAt:     orderModel.CreatedAt,
		UpdatedAt:     orderModel.UpdatedAt,
	}

	return order, nil
}

// GetUserOrders 获取用户订单
func (s *ShopService) GetUserOrders(userID uint) ([]Order, error) {
	var orderModels []model.Order
	if err := s.db.Where("user_id = ?", userID).Order("created_at DESC").Find(&orderModels).Error; err != nil {
		return nil, err
	}

	var orders []Order
	for _, orderModel := range orderModels {
		order := Order{
			ID:            orderModel.ID,
			UserID:        orderModel.UserID,
			ProductID:     orderModel.ProductID,
			Quantity:      orderModel.Quantity,
			TotalPrice:    orderModel.TotalPrice,
			Currency:      orderModel.Currency,
			Status:        orderModel.Status,
			PaymentMethod: orderModel.PaymentMethod,
			PaymentTime:   orderModel.PaymentTime,
			TransactionID: orderModel.TransactionID,
			CreatedAt:     orderModel.CreatedAt,
			UpdatedAt:     orderModel.UpdatedAt,
		}
		orders = append(orders, order)
	}

	return orders, nil
}

// ProcessPayment 处理支付
func (s *ShopService) ProcessPayment(paymentReq PaymentRequest) (*PaymentResult, error) {
	// 获取订单
	order, err := s.GetOrder(paymentReq.OrderID)
	if err != nil {
		return nil, err
	}

	// 检查订单状态
	if order.Status != "pending" {
		return nil, errors.New("订单状态不正确")
	}

	// 检查支付金额
	if paymentReq.Amount != order.TotalPrice {
		return nil, errors.New("支付金额不匹配")
	}

	// 模拟支付处理
	transactionID := fmt.Sprintf("tx_%d", time.Now().UnixNano())
	
	// 更新订单状态
	now := time.Now()
	order.Status = "paid"
	order.PaymentTime = &now
	order.TransactionID = &transactionID
	order.UpdatedAt = now

	// 更新数据库
	orderModel := model.Order{
		ID:            order.ID,
		UserID:        order.UserID,
		ProductID:     order.ProductID,
		Quantity:      order.Quantity,
		TotalPrice:    order.TotalPrice,
		Currency:      order.Currency,
		Status:        order.Status,
		PaymentMethod: order.PaymentMethod,
		PaymentTime:   order.PaymentTime,
		TransactionID: order.TransactionID,
		UpdatedAt:     order.UpdatedAt,
	}

	if err := s.db.Model(&model.Order{}).Where("id = ?", order.ID).Updates(orderModel).Error; err != nil {
		return nil, err
	}

	// 应用奖励
	if err := s.applyRewards(order); err != nil {
		return nil, err
	}

	return &PaymentResult{
		Success:       true,
		OrderID:       order.ID,
		TransactionID: transactionID,
		Message:       "支付成功",
	}, nil
}

// VerifyPayment 验证支付
func (s *ShopService) VerifyPayment(transactionID string) (*PaymentResult, error) {
	var orderModel model.Order
	if err := s.db.Where("transaction_id = ?", transactionID).First(&orderModel).Error; err != nil {
		return nil, errors.New("交易不存在")
	}

	return &PaymentResult{
		Success:       orderModel.Status == "paid",
		OrderID:       orderModel.ID,
		TransactionID: transactionID,
		Message:       "验证完成",
	}, nil
}

// 检查商品是否可购买
func (s *ShopService) canPurchase(product *Product, quantity int) bool {
	// 检查限时商品是否过期
	if product.IsLimited && product.EndTime != nil && time.Now().After(*product.EndTime) {
		return false
	}

	// 检查库存
	if product.MaxQuantity != nil && quantity > *product.MaxQuantity {
		return false
	}

	return true
}

// 应用奖励
func (s *ShopService) applyRewards(order *Order) error {
	// 获取商品信息
	product, err := s.GetProduct(order.ProductID)
	if err != nil {
		return err
	}

	// 获取用户信息
	var user model.User
	if err := s.db.First(&user, order.UserID).Error; err != nil {
		return err
	}

	// 应用奖励
	for _, reward := range product.Rewards {
		quantity := reward.Quantity * order.Quantity
		
		switch reward.Type {
		case "gold":
			user.Gold += quantity
		case "diamond":
			user.Diamond += quantity
		case "energy":
			user.Energy += quantity
		default:
			// 处理其他类型的奖励
			fmt.Printf("未知奖励类型: %s\n", reward.Type)
		}
	}

	// 保存用户数据
	return s.db.Save(&user).Error
}

// 生成订单ID
func generateOrderID() string {
	return fmt.Sprintf("order_%d", time.Now().UnixNano())
}

// 获取模拟商品数据
func (s *ShopService) getMockProducts() []Product {
	now := time.Now()
	endTime := now.Add(24 * time.Hour) // 24小时后过期

	return []Product{
		{
			ID:          "gold_100",
			Name:        "100金币",
			Description: "购买100个金币",
			Type:        "gold",
			Price:       1.0,
			Currency:    "CNY",
			Icon:        "gold_icon",
			Image:       "gold_image",
			Quantity:    100,
			IsHot:       false,
			IsNew:       false,
			IsLimited:   false,
			Tags:        []string{"金币"},
			Rewards: []ProductReward{
				{
					Type:     "gold",
					ID:       "gold",
					Name:     "金币",
					Quantity: 100,
					Icon:     "gold_icon",
				},
			},
			CreatedAt: now,
			UpdatedAt: now,
		},
		{
			ID:           "gold_500",
			Name:         "500金币",
			Description:  "购买500个金币，额外赠送50金币",
			Type:         "gold",
			Price:        5.0,
			OriginalPrice: &[]float64{6.0}[0],
			Currency:     "CNY",
			Icon:         "gold_icon",
			Image:        "gold_image",
			Quantity:     550,
			IsHot:        true,
			IsNew:        false,
			IsLimited:    false,
			Discount:     &[]float64{0.17}[0],
			Tags:         []string{"金币", "热销"},
			Rewards: []ProductReward{
				{
					Type:     "gold",
					ID:       "gold",
					Name:     "金币",
					Quantity: 550,
					Icon:     "gold_icon",
				},
			},
			CreatedAt: now,
			UpdatedAt: now,
		},
		{
			ID:          "diamond_50",
			Name:        "50钻石",
			Description: "购买50个钻石",
			Type:        "diamond",
			Price:       10.0,
			Currency:    "CNY",
			Icon:        "diamond_icon",
			Image:       "diamond_image",
			Quantity:    50,
			IsHot:       false,
			IsNew:       true,
			IsLimited:   false,
			Tags:        []string{"钻石", "新品"},
			Rewards: []ProductReward{
				{
					Type:     "diamond",
					ID:       "diamond",
					Name:     "钻石",
					Quantity: 50,
					Icon:     "diamond_icon",
				},
			},
			CreatedAt: now,
			UpdatedAt: now,
		},
		{
			ID:          "energy_100",
			Name:        "100体力",
			Description: "购买100点体力",
			Type:        "energy",
			Price:       2.0,
			Currency:    "CNY",
			Icon:        "energy_icon",
			Image:       "energy_image",
			Quantity:    100,
			IsHot:       false,
			IsNew:       false,
			IsLimited:   false,
			Tags:        []string{"体力"},
			Rewards: []ProductReward{
				{
					Type:     "energy",
					ID:       "energy",
					Name:     "体力",
					Quantity: 100,
					Icon:     "energy_icon",
				},
			},
			CreatedAt: now,
			UpdatedAt: now,
		},
		{
			ID:           "package_starter",
			Name:         "新手礼包",
			Description:  "新手专属礼包，包含金币、钻石、体力等",
			Type:         "package",
			Price:        18.0,
			OriginalPrice: &[]float64{30.0}[0],
			Currency:     "CNY",
			Icon:         "package_icon",
			Image:        "package_image",
			Quantity:     1,
			IsHot:        true,
			IsNew:        false,
			IsLimited:    true,
			EndTime:      &endTime,
			Discount:     &[]float64{0.4}[0],
			Tags:         []string{"礼包", "热销", "限时"},
			Rewards: []ProductReward{
				{
					Type:     "gold",
					ID:       "gold",
					Name:     "金币",
					Quantity: 1000,
					Icon:     "gold_icon",
				},
				{
					Type:     "diamond",
					ID:       "diamond",
					Name:     "钻石",
					Quantity: 100,
					Icon:     "diamond_icon",
				},
				{
					Type:     "energy",
					ID:       "energy",
					Name:     "体力",
					Quantity: 200,
					Icon:     "energy_icon",
				},
			},
			CreatedAt: now,
			UpdatedAt: now,
		},
	}
}
