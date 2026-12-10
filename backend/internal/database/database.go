package database

import (
	"os"

	"golang.org/x/crypto/bcrypt"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"

	"backend/internal/models"
)

var DB *gorm.DB

// InitDB initializes the database connection
func InitDB() (*gorm.DB, error) {
	var err error
	dsn := os.Getenv("DATABASE_URL")

	DB, err = gorm.Open(postgres.Open(dsn), &gorm.Config{
		DisableForeignKeyConstraintWhenMigrating: true,
	})

	// Check if the connection is successful
	if err != nil {
		return nil, err
	}

	// Auto-migrate models
	err = DB.AutoMigrate(&models.User{}, &models.Product{}, &models.Order{}, &models.OrderItem{})
	if err != nil {
		return nil, err
	}

	// Seed default users if the table is empty
	if err := seedUsers(DB); err != nil {
		return nil, err
	}

	// Seed default products if the table is empty
	if err := seedProducts(DB); err != nil {
		return nil, err
	}

	return DB, nil
}

func seedUsers(db *gorm.DB) error {
	var count int64
	if err := db.Model(&models.User{}).Count(&count).Error; err != nil {
		return err
	}
	if count > 0 {
		return nil
	}

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte("password"), bcrypt.DefaultCost)
	if err != nil {
		return err
	}

	users := []models.User{
		{Name: "Gede", Email: "gede@example.com", Password: string(hashedPassword)},
		{Name: "Kadek", Email: "kadek@example.com", Password: string(hashedPassword)},
		{Name: "Nyoman", Email: "nyoman@example.com", Password: string(hashedPassword)},
	}
	return db.Create(&users).Error
}

func seedProducts(db *gorm.DB) error {
	var count int64
	if err := db.Model(&models.Product{}).Count(&count).Error; err != nil {
		return err
	}
	if count > 0 {
		return nil
	}

	products := []models.Product{
		{Name: "Mechanical Keyboard", Description: "Compact 75% wireless keyboard", Price: 85.00, StockQuantity: 10},
		{Name: "Wireless Mouse", Description: "Ergonomic silent mouse", Price: 35.00, StockQuantity: 20},
		{Name: "USB-C Hub", Description: "7-in-1 multiport adapter", Price: 45.00, StockQuantity: 15},
		{Name: "Monitor Stand", Description: "Aluminum desk riser", Price: 60.00, StockQuantity: 5},
	}
	return db.Create(&products).Error
}

// GetDB returns the database instance
func GetDB() *gorm.DB {
	return DB
}
