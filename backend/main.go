package main

import (
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"os"
	"sort"
	"strings"
)

type Product struct {
	ID          string `json:"id"`
	Title       string `json:"title"`
	Category    string `json:"category"`
	Description string `json:"description"`
	Price       int    `json:"price"`
	OldPrice    int    `json:"oldPrice,omitempty"`
	Badge       string `json:"badge,omitempty"`
	Image       string `json:"image,omitempty"`
	InStock     bool   `json:"inStock"`
}

type CartInputItem struct {
	ID       string `json:"id"`
	Title    string `json:"title"`
	Category string `json:"category"`
	Price    int    `json:"price"`
	Quantity int    `json:"quantity"`
}

type CalculateCartRequest struct {
	Items          []CartInputItem `json:"items"`
	PromoCode      string          `json:"promoCode"`
	BundleDiscount bool            `json:"bundleDiscount"`
}

type CalculateCartResponse struct {
	Subtotal         int    `json:"subtotal"`
	PromoDiscount    int    `json:"promoDiscount"`
	BundleDiscount   int    `json:"bundleDiscount"`
	DeliveryFee      int    `json:"deliveryFee"`
	FreeDelivery     bool   `json:"freeDelivery"`
	FreeDeliveryLeft int    `json:"freeDeliveryLeft"`
	Total            int    `json:"total"`
	AppliedPromo     string `json:"appliedPromo,omitempty"`
}

// CalculateCart — доменная функция подсчёта корзины, скидок и доставки.
func CalculateCart(req CalculateCartRequest) CalculateCartResponse {
	subtotal := 0
	for _, item := range req.Items {
		qty := item.Quantity
		if qty < 0 {
			qty = 0
		}
		price := item.Price
		if price < 0 {
			price = 0
		}
		subtotal += price * qty
	}

	bundleDiscount := 0
	if req.BundleDiscount && subtotal > 0 {
		bundleDiscount = (subtotal * 10) / 100
	}

	promo := strings.ToUpper(strings.TrimSpace(req.PromoCode))
	promoDiscount := 0
	appliedPromo := ""
	if promo == "HOME10" && subtotal > 0 {
		promoDiscount = ((subtotal - bundleDiscount) * 10) / 100
		appliedPromo = "HOME10"
	}

	discountedSubtotal := subtotal - bundleDiscount - promoDiscount
	if discountedSubtotal < 0 {
		discountedSubtotal = 0
	}

	const freeDeliveryThreshold = 3000
	const standardDeliveryFee = 350

	freeDelivery := discountedSubtotal >= freeDeliveryThreshold || discountedSubtotal == 0
	deliveryFee := 0
	freeDeliveryLeft := 0
	if !freeDelivery {
		deliveryFee = standardDeliveryFee
		freeDeliveryLeft = freeDeliveryThreshold - discountedSubtotal
	}

	return CalculateCartResponse{
		Subtotal:         subtotal,
		PromoDiscount:    promoDiscount,
		BundleDiscount:   bundleDiscount,
		DeliveryFee:      deliveryFee,
		FreeDelivery:     freeDelivery,
		FreeDeliveryLeft: freeDeliveryLeft,
		Total:            discountedSubtotal + deliveryFee,
		AppliedPromo:     appliedPromo,
	}
}

type SearchCatalogParams struct {
	Query       string
	Category    string
	OnlyInStock bool
	Sort        string // "price_asc" | "price_desc" | "default"
}

// SearchCatalog — доменная функция поиска и фильтрации товаров каталога.
func SearchCatalog(products []Product, params SearchCatalogParams) []Product {
	q := strings.ToLower(strings.TrimSpace(params.Query))
	cat := strings.TrimSpace(params.Category)

	result := make([]Product, 0, len(products))
	for _, p := range products {
		if cat != "" && !strings.EqualFold(cat, "Все") && !strings.EqualFold(p.Category, cat) {
			continue
		}
		if params.OnlyInStock && !p.InStock {
			continue
		}
		if q != "" {
			haystack := strings.ToLower(p.Title + " " + p.Category + " " + p.Description)
			if !strings.Contains(haystack, q) {
				continue
			}
		}
		result = append(result, p)
	}

	switch params.Sort {
	case "price_asc":
		sort.Slice(result, func(i, j int) bool { return result[i].Price < result[j].Price })
	case "price_desc":
		sort.Slice(result, func(i, j int) bool { return result[i].Price > result[j].Price })
	}

	return result
}

func loadCatalog(path string) ([]Product, error) {
	data, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}
	var items []Product
	if err := json.Unmarshal(data, &items); err != nil {
		return nil, err
	}
	return items, nil
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func withCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func main() {
	catalogPath := os.Getenv("CATALOG_PATH")
	if catalogPath == "" {
		catalogPath = "products.json"
	}

	mux := http.NewServeMux()

	mux.HandleFunc("/api/products", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet {
			writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "method not allowed"})
			return
		}
		products, err := loadCatalog(catalogPath)
		if err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "failed to load catalog"})
			return
		}

		q := r.URL.Query()
		filtered := SearchCatalog(products, SearchCatalogParams{
			Query:       q.Get("search"),
			Category:    q.Get("category"),
			OnlyInStock: q.Get("inStock") == "true",
			Sort:        q.Get("sort"),
		})
		writeJSON(w, http.StatusOK, filtered)
	})

	mux.HandleFunc("/api/cart/calculate", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "method not allowed"})
			return
		}
		var req CalculateCartRequest
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid json"})
			return
		}
		if req.Items == nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": errors.New("items required").Error()})
			return
		}
		res := CalculateCart(req)
		writeJSON(w, http.StatusOK, res)
	})

	addr := os.Getenv("ADDR")
	if addr == "" {
		addr = ":8080"
	}
	log.Printf("Teplo Go API listening on %s", addr)
	log.Fatal(http.ListenAndServe(addr, withCORS(mux)))
}
