package database

import (
	"os"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"

	"backend/internal/models"
)

var DB *gorm.DB

// InitDB initializes the database connection
func InitDB() (*gorm.DB, error) {
	var err error
	dsn := os.Getenv("DATABASE_URL")

	DB, err = gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		return nil, err
	}

	// AutoMigrate the models and seeds
	err = DB.AutoMigrate(&models.User{}, &models.Product{})
	if err != nil {
		return nil, err
	}
	err = DB.AutoMigrate(&models.Order{})
	if err != nil {
		return nil, err
	}
	err = DB.AutoMigrate(&models.OrderItem{})
	if err != nil {
		return nil, err
	}
	if err := seedUsers(DB); err != nil {
		return nil, err
	}
	if err := seedProducts(DB); err != nil {
		return nil, err
	}

	return DB, nil
}

// seedUsers seeds the database with default users if the users table is empty
func seedUsers(db *gorm.DB) error {
	var count int64
	if err := db.Model(&models.User{}).Count(&count).Error; err != nil {
		return err
	}
	if count > 0 {
		return nil
	}

	users := []models.User{
		{Name: "Gede", Email: "gede@example.com"},
		{Name: "Kadek", Email: "kadek@example.com"},
		{Name: "Nyoman", Email: "nyoman@example.com"},
	}
	return db.Create(&users).Error
}

// seedProducts seeds the database with default products if the products table is empty
func seedProducts(db *gorm.DB) error {
	var count int64
	if err := db.Model(&models.Product{}).Count(&count).Error; err != nil {
		return err
	}
	if count > 0 {
		return nil
	}

	products := []models.Product{
		{Name: "Mechanical Keyboard", Description: "Compact 75% wireless keyboard", Price: 850000, StockQuantity: 10},
		{Name: "Wireless Mouse", Description: "Ergonomic silent mouse", Price: 350000, StockQuantity: 20},
		{Name: "USB-C Hub", Description: "7-in-1 multiport adapter", Price: 450000, StockQuantity: 15},
		{Name: "Monitor Stand", Description: "Aluminum desk riser", Price: 600000, StockQuantity: 0},
	}
	return db.Create(&products).Error
}

// GetDB returns the database instance
func GetDB() *gorm.DB {
	return DB
}
