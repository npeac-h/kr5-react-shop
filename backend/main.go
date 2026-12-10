package main

import (
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"
)

type Product struct {
	ID          int     `json:"id"`
	Title       string  `json:"title"`
	Category    string  `json:"category"`
	Price       int     `json:"price"`
	OldPrice    *int    `json:"oldPrice"`
	Badge       *string `json:"badge"`
	Rating      float64 `json:"rating"`
	Spec        string  `json:"spec"`
	InStock     bool    `json:"inStock"`
	Image       string  `json:"image"`
	Description string  `json:"description"`
}

type OrderItem struct {
	ProductID int    `json:"productId"`
	Title     string `json:"title"`
	Price     int    `json:"price"`
	Quantity  int    `json:"quantity"`
}

type OrderRequest struct {
	CustomerName string      `json:"customerName"`
	Phone        string      `json:"phone"`
	Email        string      `json:"email"`
	Comment      string      `json:"comment"`
	Agreed       bool        `json:"agreed"`
	Items        []OrderItem `json:"items"`
}

type OrderRecord struct {
	ID           int         `json:"id"`
	CustomerName string      `json:"customerName"`
	Phone        string      `json:"phone"`
	Email        string      `json:"email"`
	Comment      string      `json:"comment"`
	Items        []OrderItem `json:"items"`
	TotalAmount  int         `json:"totalAmount"`
	CreatedAt    string      `json:"createdAt"`
}

var (
	mu       sync.RWMutex
	products []Product
	orders   []OrderRecord
)

func loadProducts() ([]Product, error) {
	candidates := []string{
		filepath.Join("..", "public", "products.json"),
		filepath.Join("public", "products.json"),
	}
	for _, p := range candidates {
		data, err := os.ReadFile(p)
		if err == nil {
			var list []Product
			if err := json.Unmarshal(data, &list); err == nil {
				return list, nil
			}
		}
	}
	return nil, errors.New("products.json not found")
}

func saveOrdersToFile() {
	data, err := json.MarshalIndent(orders, "", "  ")
	if err != nil {
		log.Println("Ошибка сериализации заказов:", err)
		return
	}
	if err := os.WriteFile("orders.json", data, 0644); err != nil {
		log.Println("Ошибка сохранения orders.json:", err)
	}
}

func withCORS(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next(w, r)
	}
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func handleProducts(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "Метод не поддерживается"})
		return
	}

	query := r.URL.Query()
	search := strings.TrimSpace(strings.ToLower(query.Get("search")))
	category := strings.TrimSpace(query.Get("category"))
	sortBy := strings.TrimSpace(query.Get("sort"))

	mu.RLock()
	filtered := make([]Product, 0, len(products))
	for _, p := range products {
		if category != "" && category != "Все" && !strings.EqualFold(p.Category, category) {
			continue
		}
		if search != "" && !strings.Contains(strings.ToLower(p.Title), search) {
			continue
		}
		filtered = append(filtered, p)
	}
	mu.RUnlock()

	switch sortBy {
	case "price-asc":
		sort.Slice(filtered, func(i, j int) bool { return filtered[i].Price < filtered[j].Price })
	case "price-desc":
		sort.Slice(filtered, func(i, j int) bool { return filtered[i].Price > filtered[j].Price })
	case "title-asc":
		sort.Slice(filtered, func(i, j int) bool { return filtered[i].Title < filtered[j].Title })
	}

	writeJSON(w, http.StatusOK, filtered)
}

func handleProductByID(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "Метод не поддерживается"})
		return
	}

	idStr := strings.TrimPrefix(r.URL.Path, "/api/products/")
	id, err := strconv.Atoi(idStr)
	if err != nil || id <= 0 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Некорректный ID товара"})
		return
	}

	mu.RLock()
	defer mu.RUnlock()
	for _, p := range products {
		if p.ID == id {
			writeJSON(w, http.StatusOK, p)
			return
		}
	}

	writeJSON(w, http.StatusNotFound, map[string]string{"error": "Товар не найден"})
}

func validateOrder(req OrderRequest) map[string]string {
	errs := make(map[string]string)
	if strings.TrimSpace(req.CustomerName) == "" {
		errs["customerName"] = "Укажите имя"
	}
	if strings.TrimSpace(req.Phone) == "" {
		errs["phone"] = "Укажите телефон"
	}
	if strings.TrimSpace(req.Email) == "" || !strings.Contains(req.Email, "@") {
		errs["email"] = "Укажите корректный email"
	}
	if !req.Agreed {
		errs["agreed"] = "Необходимо согласие на обработку данных"
	}
	return errs
}

func handleOrders(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		mu.RLock()
		defer mu.RUnlock()
		writeJSON(w, http.StatusOK, orders)
	case http.MethodPost:
		var req OrderRequest
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Некорректный JSON"})
			return
		}

		if fieldErrors := validateOrder(req); len(fieldErrors) > 0 {
			writeJSON(w, http.StatusUnprocessableEntity, map[string]any{
				"error":  "Ошибка валидации данных",
				"fields": fieldErrors,
			})
			return
		}

		total := 0
		for _, item := range req.Items {
			qty := item.Quantity
			if qty < 1 {
				qty = 1
			}
			total += item.Price * qty
		}

		mu.Lock()
		record := OrderRecord{
			ID:           len(orders) + 1,
			CustomerName: strings.TrimSpace(req.CustomerName),
			Phone:        strings.TrimSpace(req.Phone),
			Email:        strings.TrimSpace(req.Email),
			Comment:      strings.TrimSpace(req.Comment),
			Items:        req.Items,
			TotalAmount:  total,
			CreatedAt:    time.Now().Format(time.RFC3339),
		}
		orders = append(orders, record)
		saveOrdersToFile()
		mu.Unlock()

		writeJSON(w, http.StatusCreated, record)
	default:
		writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "Метод не поддерживается"})
	}
}

func main() {
	loaded, err := loadProducts()
	if err != nil {
		log.Fatal("Не удалось загрузить товары:", err)
	}
	products = loaded

	http.HandleFunc("/api/products", withCORS(handleProducts))
	http.HandleFunc("/api/products/", withCORS(handleProductByID))
	http.HandleFunc("/api/orders", withCORS(handleOrders))

	port := ":8080"
	fmt.Printf("Go backend запущен на http://localhost%s\n", port)
	if err := http.ListenAndServe(port, nil); err != nil {
		log.Fatal(err)
	}
}
