package com.ikrafancy.app.utils

import android.content.Context
import android.content.SharedPreferences
import com.google.gson.Gson
import com.google.gson.reflect.TypeToken
import com.ikrafancy.app.models.CartItem
import com.ikrafancy.app.models.User

object SessionManager {
    private const val PREF_NAME = "IkraFancyPrefs"
    private const val KEY_TOKEN = "auth_token"
    private const val KEY_USER = "user_data"
    private const val KEY_CART = "cart_items"

    private fun getPrefs(context: Context): SharedPreferences {
        return context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)
    }

    fun saveToken(context: Context, token: String) {
        getPrefs(context).edit().putString(KEY_TOKEN, token).apply()
    }

    fun getToken(context: Context): String? {
        return getPrefs(context).getString(KEY_TOKEN, null)
    }

    fun getBearerToken(context: Context): String {
        return "Bearer ${getToken(context) ?: ""}"
    }

    fun isLoggedIn(context: Context): Boolean {
        return getToken(context) != null
    }

    fun saveUser(context: Context, user: User) {
        val json = Gson().toJson(user)
        getPrefs(context).edit().putString(KEY_USER, json).apply()
    }

    fun getUser(context: Context): User? {
        val json = getPrefs(context).getString(KEY_USER, null) ?: return null
        return Gson().fromJson(json, User::class.java)
    }

    fun logout(context: Context) {
        getPrefs(context).edit().clear().apply()
    }

    // ── Cart persistence ──
    fun getCart(context: Context): MutableList<CartItem> {
        val json = getPrefs(context).getString(KEY_CART, null) ?: return mutableListOf()
        val type = object : TypeToken<MutableList<CartItem>>() {}.type
        return Gson().fromJson(json, type)
    }

    fun saveCart(context: Context, cart: List<CartItem>) {
        getPrefs(context).edit().putString(KEY_CART, Gson().toJson(cart)).apply()
    }

    fun addToCart(context: Context, item: CartItem) {
        val cart = getCart(context)
        val existing = cart.find { it.product._id == item.product._id }
        if (existing != null) {
            existing.quantity += item.quantity
        } else {
            cart.add(item)
        }
        saveCart(context, cart)
    }

    fun removeFromCart(context: Context, productId: String) {
        val cart = getCart(context)
        cart.removeAll { it.product._id == productId }
        saveCart(context, cart)
    }

    fun clearCart(context: Context) {
        saveCart(context, emptyList())
    }

    fun getCartCount(context: Context): Int {
        return getCart(context).sumOf { it.quantity }
    }

    fun getCartTotal(context: Context): Double {
        return getCart(context).sumOf { it.totalPrice }
    }
}
