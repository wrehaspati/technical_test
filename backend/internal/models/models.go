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
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
	Name          string         `gorm:"not null" json:"name"`
	Description   string         `json:"description"`
	Price         float64        `gorm:"not null" json:"price"`
	StockQuantity int            `gorm:"not null" json:"stock_quantity"`
}

// Order represents an order in the system
type Order struct {
	OrderID    uint           `gorm:"primaryKey" json:"order_id"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
	UserID     uint           `gorm:"not null" json:"user_id"`
	ProductID  uint           `gorm:"not null" json:"product_id"`
	Quantity   int            `gorm:"not null" json:"quantity"`
	TotalPrice float64        `gorm:"not null" json:"total_price"`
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