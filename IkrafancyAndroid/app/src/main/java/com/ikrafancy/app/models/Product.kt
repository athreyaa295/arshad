package com.ikrafancy.app.models

data class Product(
    val _id: String = "",
    val title: String = "",
    val slug: String = "",
    val description: String = "",
    val price: Double = 0.0,
    val originalPrice: Double = 0.0,
    val images: List<ProductImage> = emptyList(),
    val category: String = "",
    val brand: String = "",
    val stock: Int = 0,
    val rating: Double = 0.0,
    val numReviews: Int = 0,
    val isFeatured: Boolean = false,
    val isActive: Boolean = true,
    val tags: List<String> = emptyList()
)

data class ProductImage(
    val public_id: String = "",
    val url: String = ""
)

data class ProductResponse(
    val success: Boolean = true,
    val products: List<Product> = emptyList(),
    val total: Int = 0,
    val page: Int = 1,
    val pages: Int = 1
)

data class SingleProductResponse(
    val success: Boolean = true,
    val product: Product = Product()
)
