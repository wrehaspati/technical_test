package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"backend/internal/database"
	"backend/internal/models"
)

// GetUsers returns the seeded users for selection by a cashier.
func GetUsers(c *gin.Context) {
	var users []models.User
	if err := database.GetDB().Order("id ASC").Find(&users).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, users)
}
