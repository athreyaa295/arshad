package com.ikrafancy.app.models

data class User(
    val _id: String = "",
    val name: String = "",
    val email: String = "",
    val isAdmin: Boolean = false,
    val token: String = ""
)

data class LoginRequest(val email: String, val password: String)
data class RegisterRequest(val name: String, val email: String, val password: String)

data class AuthResponse(
    val success: Boolean = true,
    val token: String = "",
    val user: User = User()
)
