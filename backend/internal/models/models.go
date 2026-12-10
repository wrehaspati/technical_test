package models

import (
	"time"

	"gorm.io/gorm"
)

// User represents a user in the system
type User struct {
	ID        uint           `gorm:"primarykey" json:"id"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
	Name      string         `gorm:"size:255;not null" json:"name"`
	Email     string         `gorm:"size:255;uniqueIndex;not null" json:"email"`
	Password  string         `gorm:"not null;default:''" json:"-"`
}

// Product represents a product in the system
type Product struct {
	ProductID     uint           `gorm:"primaryKey" json:"product_id"`
	CreatedAt     time.Time      `json:"created_at"`
	UpdatedAt     time.Time      `json:"updated_at"`
	DeletedAt     gorm.DeletedAt `gorm:"index" json:"-"`
	Name          string         `gorm:"not null" json:"name"`
	Description   string         `json:"description"`
	Price         float64        `gorm:"not null" json:"price"`
	StockQuantity int            `gorm:"not null" json:"stock_quantity"`
}

const (
	OrderStatusCreated   = "created"
	OrderStatusCancelled = "cancelled"
)

// Order represents an order in the system
type Order struct {
	OrderID    uint           `gorm:"primaryKey" json:"order_id"`
	CreatedAt  time.Time      `json:"created_at"`
	UpdatedAt  time.Time      `json:"updated_at"`
	DeletedAt  gorm.DeletedAt `gorm:"index" json:"-"`
	UserID     uint           `gorm:"not null;index" json:"user_id"`
	User       User           `gorm:"foreignKey:UserID" json:"user,omitempty"`
	Status     string         `gorm:"size:50;not null;default:'created'" json:"status"`
	TotalPrice float64        `gorm:"not null" json:"total_price"`
	Items      []OrderItem    `gorm:"foreignKey:OrderID" json:"items"`
}

// OrderItem represents list of products inside an order
type OrderItem struct {
	ID        uint           `gorm:"primaryKey" json:"id"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
	OrderID   uint           `gorm:"not null;index" json:"order_id"`
	ProductID uint           `gorm:"not null;index" json:"product_id"`
	Product   Product        `gorm:"foreignKey:ProductID" json:"product,omitempty"`
	Quantity  int            `gorm:"not null" json:"quantity"`
	UnitPrice float64        `gorm:"not null" json:"unit_price"`
}

// UserCreate is used for creating a new user
type UserCreate struct {
	Name     string `json:"name" form:"name" binding:"required"`
	Email    string `json:"email" form:"email" binding:"required,email"`
	Password string `json:"password" form:"password" binding:"required,min=6"`
}

// ProductCreate is used for creating a new product
type ProductCreate struct {
	Name          string   `json:"name" form:"name" binding:"required"`
	Description   string   `json:"description" form:"description"`
	Price         *float64 `json:"price" form:"price" binding:"required,gte=0"`
	StockQuantity *int     `json:"stock_quantity" form:"stock_quantity" binding:"required,gte=0"`
}

// ProductUpdate is used for updating an existing product (including stock)
type ProductUpdate struct {
	Name          *string  `json:"name" form:"name"`
	Description   *string  `json:"description" form:"description"`
	Price         *float64 `json:"price" form:"price" binding:"omitempty,gte=0"`
	StockQuantity *int     `json:"stock_quantity" form:"stock_quantity" binding:"omitempty,gte=0"`
}

// OrderItemInput represents a requested product and quantity in an order
type OrderItemInput struct {
	ProductID uint `json:"product_id" binding:"required"`
	Quantity  int  `json:"quantity" binding:"required,gt=0"`
}

// OrderCreate is used for creating a new order with one or more items
type OrderCreate struct {
	UserID uint             `json:"user_id" binding:"required"`
	Items  []OrderItemInput `json:"items" binding:"required,min=1,dive"`
}
