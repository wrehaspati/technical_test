package handlers

import (
	"errors"
	"fmt"
	"net/http"
	"sort"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"

	"backend/internal/database"
	"backend/internal/models"
)

// GetUsers returns all users
func GetUsers(c *gin.Context) {
	var users []models.User
	if err := database.GetDB().Find(&users).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, users)
}

// CreateUser creates a new user
func CreateUser(c *gin.Context) {
	var input models.UserCreate
	if err := c.ShouldBind(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to hash password"})
		return
	}

	user := models.User{
		Name:     input.Name,
		Email:    input.Email,
		Password: string(hashedPassword),
	}

	if err := database.GetDB().Create(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, user)
}

// Login authenticates a user by user_id or email and password.
func Login(c *gin.Context) {
	var input struct {
		UserID   uint   `json:"user_id" form:"user_id"`
		Email    string `json:"email" form:"email"`
		Password string `json:"password" form:"password" binding:"required"`
	}
	// Input Validation
	if err := c.ShouldBind(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if input.UserID == 0 && input.Email == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "user_id or email is required"})
		return
	}

	var user models.User
	db := database.GetDB()
	var err error
	if input.UserID != 0 {
		err = db.First(&user, input.UserID).Error
	} else {
		err = db.Where("email = ?", input.Email).First(&user).Error
	}

	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid credentials"})
		return
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(input.Password)); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid credentials"})
		return
	}

	c.JSON(http.StatusOK, user)
}

// ListProducts returns all products ordered by product_id.
func ListProducts(c *gin.Context) {
	var products []models.Product
	if err := database.GetDB().Order("product_id ASC").Find(&products).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, products)
}

// GetProduct returns a single product by product_id.
func GetProduct(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 64)
	if err != nil || id == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid product id"})
		return
	}

	var product models.Product
	if err := database.GetDB().First(&product, id).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "product not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, product)
}

// CreateProduct creates a new product with initial stock.
func CreateProduct(c *gin.Context) {
	var input models.ProductCreate
	if err := c.ShouldBind(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	name := strings.TrimSpace(input.Name)
	if name == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "name cannot be empty"})
		return
	}

	product := models.Product{
		Name:          name,
		Description:   strings.TrimSpace(input.Description),
		Price:         *input.Price,
		StockQuantity: *input.StockQuantity,
	}

	if err := database.GetDB().Create(&product).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, product)
}

// UpdateProduct updates a product's details (including stock_quantity).
func UpdateProduct(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 64)
	if err != nil || id == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid product id"})
		return
	}

	var product models.Product
	db := database.GetDB()
	if err := db.First(&product, id).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "product not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	var input models.ProductUpdate
	if err := c.ShouldBind(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if input.Name != nil {
		trimmed := strings.TrimSpace(*input.Name)
		if trimmed == "" {
			c.JSON(http.StatusBadRequest, gin.H{"error": "name cannot be empty"})
			return
		}
		product.Name = trimmed
	}
	if input.Description != nil {
		product.Description = strings.TrimSpace(*input.Description)
	}
	if input.Price != nil {
		product.Price = *input.Price
	}
	if input.StockQuantity != nil {
		product.StockQuantity = *input.StockQuantity
	}

	if err := db.Save(&product).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, product)
}

type apiError struct {
	status  int
	message string
}

func (e *apiError) Error() string {
	return e.message
}

// ListOrders returns all orders (optionally filtered by ?user_id=), newest first.
func ListOrders(c *gin.Context) {
	query := database.GetDB().Preload("User").Preload("Items.Product").Order("order_id DESC")

	if userID := c.Query("user_id"); userID != "" {
		query = query.Where("user_id = ?", userID)
	}

	var orders []models.Order
	if err := query.Find(&orders).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, orders)
}

// GetOrder returns a single order with its user and items.
func GetOrder(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 64)
	if err != nil || id == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid order id"})
		return
	}

	var order models.Order
	if err := database.GetDB().Preload("User").Preload("Items.Product").First(&order, id).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "order not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, order)
}

// CreateOrder creates an order and deducts stock immediately in a transaction.
// If any item has insufficient stock, the entire transaction rolls back and no stock is deducted.
func CreateOrder(c *gin.Context) {
	var input models.OrderCreate
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Merge duplicate product_ids and sort by product_id to prevent deadlocks.
	mergedQty := make(map[uint]int)
	for _, item := range input.Items {
		mergedQty[item.ProductID] += item.Quantity
	}

	productIDs := make([]uint, 0, len(mergedQty))
	for pid := range mergedQty {
		productIDs = append(productIDs, pid)
	}
	sort.Slice(productIDs, func(i, j int) bool { return productIDs[i] < productIDs[j] })

	db := database.GetDB()
	var createdOrderID uint

	err := db.Transaction(func(tx *gorm.DB) error {
		var user models.User
		if err := tx.First(&user, input.UserID).Error; err != nil {
			if errors.Is(err, gorm.ErrRecordNotFound) {
				return &apiError{status: http.StatusNotFound, message: "user not found"}
			}
			return err
		}

		var totalPrice float64
		orderItems := make([]models.OrderItem, 0, len(productIDs))

		for _, pid := range productIDs {
			qty := mergedQty[pid]

			var product models.Product
			if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).First(&product, pid).Error; err != nil {
				if errors.Is(err, gorm.ErrRecordNotFound) {
					return &apiError{status: http.StatusNotFound, message: fmt.Sprintf("product %d not found", pid)}
				}
				return err
			}

			if product.StockQuantity < qty {
				return &apiError{
					status: http.StatusBadRequest,
					message: fmt.Sprintf(
						"insufficient stock for product %q (id=%d): available %d, requested %d",
						product.Name, product.ProductID, product.StockQuantity, qty,
					),
				}
			}

			product.StockQuantity -= qty
			if err := tx.Save(&product).Error; err != nil {
				return err
			}

			totalPrice += product.Price * float64(qty)
			orderItems = append(orderItems, models.OrderItem{
				ProductID: product.ProductID,
				Quantity:  qty,
				UnitPrice: product.Price,
			})
		}

		order := models.Order{
			UserID:     input.UserID,
			Status:     models.OrderStatusCreated,
			TotalPrice: totalPrice,
			Items:      orderItems,
		}

		if err := tx.Create(&order).Error; err != nil {
			return err
		}

		createdOrderID = order.OrderID
		return nil
	})

	if err != nil {
		var apiErr *apiError
		if errors.As(err, &apiErr) {
			c.JSON(apiErr.status, gin.H{"error": apiErr.message})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	var order models.Order
	if err := db.Preload("User").Preload("Items.Product").First(&order, createdOrderID).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, order)
}

// CancelOrder cancels an order and returns its reserved stock.
// Repeated cancellations of an already-cancelled order are idempotent and do not return stock again.
func CancelOrder(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 64)
	if err != nil || id == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid order id"})
		return
	}

	db := database.GetDB()

	err = db.Transaction(func(tx *gorm.DB) error {
		var order models.Order
		if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).Preload("Items").First(&order, id).Error; err != nil {
			if errors.Is(err, gorm.ErrRecordNotFound) {
				return &apiError{status: http.StatusNotFound, message: "order not found"}
			}
			return err
		}

		// Idempotency guard: if already cancelled, do not return stock again.
		if order.Status == models.OrderStatusCancelled {
			return nil
		}

		items := make([]models.OrderItem, len(order.Items))
		copy(items, order.Items)
		sort.Slice(items, func(i, j int) bool { return items[i].ProductID < items[j].ProductID })

		for _, item := range items {
			var product models.Product
			if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).First(&product, item.ProductID).Error; err != nil {
				return err
			}

			product.StockQuantity += item.Quantity
			if err := tx.Save(&product).Error; err != nil {
				return err
			}
		}

		order.Status = models.OrderStatusCancelled
		return tx.Save(&order).Error
	})

	if err != nil {
		var apiErr *apiError
		if errors.As(err, &apiErr) {
			c.JSON(apiErr.status, gin.H{"error": apiErr.message})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	var order models.Order
	if err := db.Preload("User").Preload("Items.Product").First(&order, id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, order)
}
