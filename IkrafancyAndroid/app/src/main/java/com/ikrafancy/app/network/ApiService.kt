package com.ikrafancy.app.network

import com.ikrafancy.app.models.*
import retrofit2.Response
import retrofit2.http.*

interface ApiService {

    // AUTH
    @POST("auth/login")
    suspend fun login(@Body request: LoginRequest): Response<AuthResponse>

    @POST("auth/register")
    suspend fun register(@Body request: RegisterRequest): Response<AuthResponse>

    @GET("auth/profile")
    suspend fun getProfile(@Header("Authorization") token: String): Response<User>

    // PRODUCTS
    @GET("products")
    suspend fun getProducts(
        @Query("page") page: Int = 1,
        @Query("limit") limit: Int = 10,
        @Query("category") category: String? = null,
        @Query("search") search: String? = null,
        @Query("sort") sort: String? = null
    ): Response<ProductResponse>

    @GET("products/categories")
    suspend fun getCategories(): Response<List<String>>

    @GET("products/{id}")
    suspend fun getProduct(@Path("id") id: String): Response<SingleProductResponse>

    // CART
    @GET("cart")
    suspend fun getCart(@Header("Authorization") token: String): Response<Any>

    @POST("cart/add")
    suspend fun addToCart(
        @Header("Authorization") token: String,
        @Body body: Map<String, Any>
    ): Response<Any>

    // ORDERS
    @POST("orders")
    suspend fun createOrder(
        @Header("Authorization") token: String,
        @Body body: Map<String, Any>
    ): Response<Any>

    @GET("orders")
    suspend fun getOrders(@Header("Authorization") token: String): Response<Any>
}
