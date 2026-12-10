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

	DB, err = gorm.Open(postgres.Open(dsn), &gorm.Config{})

	// Check if the connection is successful
	if err != nil {
		return nil, err
	}

	// Auto-migrate models
	err = DB.AutoMigrate(&models.User{}, &models.Product{}, &models.Order{})
	if err != nil {
		return nil, err
	}

	// Seed default users if the table is empty
	if err := seedUsers(DB); err != nil {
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

// GetDB returns the database instance
func GetDB() *gorm.DB {
	return DB
}
