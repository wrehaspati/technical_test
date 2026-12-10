package handlers

import (
	"errors"
	"fmt"
	"net/http"
	"sort"
	"strconv"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"

	"backend/internal/database"
	"backend/internal/models"
)

// ListOrders handles GET /api/orders
func ListOrders(c *gin.Context) {
	query := database.GetDB().Preload("User").Preload("Items.Product").Order("order_id DESC")

	if rawUserID := c.Query("user_id"); rawUserID != "" {
		userID, err := strconv.ParseUint(rawUserID, 10, 64)
		if err != nil || userID == 0 {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid user_id"})
			return
		}
		query = query.Where("user_id = ?", userID)
	}

	var orders []models.Order
	if err := query.Find(&orders).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, orders)
}

// GetOrder handles GET /api/orders/:id
func GetOrder(c *gin.Context) {
	id, ok := parseID(c, "id")
	if !ok {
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

// CreateOrder handles POST /api/orders
func CreateOrder(c *gin.Context) {
	var input models.OrderCreate
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	mergedQty := make(map[uint]int)
	for _, item := range input.Items {
		quantity := mergedQty[item.ProductID]
		if item.Quantity > int(^uint(0)>>1)-quantity {
			c.JSON(http.StatusBadRequest, gin.H{"error": "quantity overflow"})
			return
		}
		mergedQty[item.ProductID] += item.Quantity
	}

	productIDs := make([]uint, 0, len(mergedQty))
	for productID := range mergedQty {
		productIDs = append(productIDs, productID)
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

		for _, productID := range productIDs {
			quantity := mergedQty[productID]

			var product models.Product
			if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).First(&product, productID).Error; err != nil {
				if errors.Is(err, gorm.ErrRecordNotFound) {
					return &apiError{status: http.StatusNotFound, message: fmt.Sprintf("product %d not found", productID)}
				}
				return err
			}

			if product.StockQuantity < quantity {
				return &apiError{
					status: http.StatusBadRequest,
					message: fmt.Sprintf(
						"insufficient stock for product %q (id=%d): available %d, requested %d",
						product.Name, product.ProductID, product.StockQuantity, quantity,
					),
				}
			}

			product.StockQuantity -= quantity
			if err := tx.Save(&product).Error; err != nil {
				return err
			}

			totalPrice += product.Price * float64(quantity)
			orderItems = append(orderItems, models.OrderItem{
				ProductID: product.ProductID,
				Quantity:  quantity,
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
		writeAPIError(c, err)
		return
	}

	var order models.Order
	if err := db.Preload("User").Preload("Items.Product").First(&order, createdOrderID).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, order)
}


// CancelOrder handles POST /api/orders/:id/cancel and DELETE /api/orders/:id
func CancelOrder(c *gin.Context) {
	id, ok := parseID(c, "id")
	if !ok {
		return
	}

	db := database.GetDB()
	err := db.Transaction(func(tx *gorm.DB) error {
		var order models.Order
		if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).Preload("Items").First(&order, id).Error; err != nil {
			if errors.Is(err, gorm.ErrRecordNotFound) {
				return &apiError{status: http.StatusNotFound, message: "order not found"}
			}
			return err
		}

		if order.Status == models.OrderStatusCancelled {
			return nil
		}

		items := append([]models.OrderItem(nil), order.Items...)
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
		writeAPIError(c, err)
		return
	}

	var order models.Order
	if err := db.Preload("User").Preload("Items.Product").First(&order, id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, order)
}
