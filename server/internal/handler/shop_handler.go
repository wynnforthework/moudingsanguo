package handler

import (
	"moudingsanguo-server/internal/service"
	"net/http"

	"github.com/gin-gonic/gin"
)

type ShopHandler struct {
	shopService *service.ShopService
}

func NewShopHandler(shopService *service.ShopService) *ShopHandler {
	return &ShopHandler{
		shopService: shopService,
	}
}

// GetProducts 获取商品列表
func (h *ShopHandler) GetProducts(c *gin.Context) {
	products, err := h.shopService.GetProducts()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":   "获取商品列表失败",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "获取商品列表成功",
		"data":    products,
	})
}

// GetProduct 获取单个商品
func (h *ShopHandler) GetProduct(c *gin.Context) {
	productID := c.Param("id")
	if productID == "" {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "商品ID不能为空",
		})
		return
	}

	product, err := h.shopService.GetProduct(productID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error":   "商品不存在",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "获取商品信息成功",
		"data":    product,
	})
}

// CreateOrder 创建订单
func (h *ShopHandler) CreateOrder(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "用户未认证",
		})
		return
	}

	var request struct {
		ProductID     string `json:"product_id" binding:"required"`
		Quantity      int    `json:"quantity" binding:"required,min=1"`
		PaymentMethod string `json:"payment_method" binding:"required"`
	}

	if err := c.ShouldBindJSON(&request); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error":   "请求参数错误",
			"details": err.Error(),
		})
		return
	}

	order, err := h.shopService.CreateOrder(userID.(uint), request.ProductID, request.Quantity, request.PaymentMethod)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":   "创建订单失败",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "创建订单成功",
		"data":    order,
	})
}

// GetOrder 获取订单
func (h *ShopHandler) GetOrder(c *gin.Context) {
	orderID := c.Param("id")
	if orderID == "" {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "订单ID不能为空",
		})
		return
	}

	order, err := h.shopService.GetOrder(orderID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error":   "订单不存在",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "获取订单信息成功",
		"data":    order,
	})
}

// GetUserOrders 获取用户订单
func (h *ShopHandler) GetUserOrders(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "用户未认证",
		})
		return
	}

	orders, err := h.shopService.GetUserOrders(userID.(uint))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":   "获取用户订单失败",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "获取用户订单成功",
		"data":    orders,
	})
}

// ProcessPayment 处理支付
func (h *ShopHandler) ProcessPayment(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "用户未认证",
		})
		return
	}

	var request service.PaymentRequest
	if err := c.ShouldBindJSON(&request); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error":   "请求参数错误",
			"details": err.Error(),
		})
		return
	}

	// 验证订单所属用户
	order, err := h.shopService.GetOrder(request.OrderID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error":   "订单不存在",
			"details": err.Error(),
		})
		return
	}

	if order.UserID != userID.(uint) {
		c.JSON(http.StatusForbidden, gin.H{
			"error": "无权访问此订单",
		})
		return
	}

	result, err := h.shopService.ProcessPayment(request)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":   "支付处理失败",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "支付处理成功",
		"data":    result,
	})
}

// VerifyPayment 验证支付
func (h *ShopHandler) VerifyPayment(c *gin.Context) {
	transactionID := c.Param("transaction_id")
	if transactionID == "" {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "交易ID不能为空",
		})
		return
	}

	result, err := h.shopService.VerifyPayment(transactionID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error":   "交易不存在",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "支付验证完成",
		"data":    result,
	})
}
