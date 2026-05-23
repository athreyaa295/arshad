package com.ikrafancy.app.models

data class CartItem(
    val product: Product,
    var quantity: Int = 1
) {
    val totalPrice: Double get() = product.price * quantity
}
