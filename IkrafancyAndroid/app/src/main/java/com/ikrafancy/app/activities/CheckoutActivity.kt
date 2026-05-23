package com.ikrafancy.app.activities

import android.app.AlertDialog
import android.content.Intent
import android.os.Bundle
import android.view.View
import android.widget.*
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.ikrafancy.app.R
import com.ikrafancy.app.network.RetrofitClient
import com.ikrafancy.app.utils.SessionManager
import kotlinx.coroutines.launch
import java.text.NumberFormat
import java.util.Locale

class CheckoutActivity : AppCompatActivity() {

    private val formatter = NumberFormat.getNumberInstance(Locale("en", "IN"))

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_checkout)

        val cart = SessionManager.getCart(this)
        val total = SessionManager.getCartTotal(this)
        val user = SessionManager.getUser(this)

        if (cart.isEmpty()) { finish(); return }

        // Fill summary
        val tvSubtotalLabel = findViewById<TextView>(R.id.tvSubtotalLabel)
        val tvSubtotal = findViewById<TextView>(R.id.tvSubtotal)
        val tvTotal = findViewById<TextView>(R.id.tvTotal)
        val btnPay = findViewById<TextView>(R.id.btnPay)
        val progressBar = findViewById<ProgressBar>(R.id.progressBar)

        tvSubtotalLabel.text = "Subtotal (${cart.size} items)"
        tvSubtotal.text = "₹ ${formatter.format(total)}"
        tvTotal.text = "₹ ${formatter.format(total)}"
        btnPay.text = "Pay ₹ ${formatter.format(total)}"

        // Pre-fill name
        val etFullName = findViewById<EditText>(R.id.etFullName)
        etFullName.setText(user?.name ?: "")

        btnPay.setOnClickListener {
            val fullName = etFullName.text.toString().trim()
            val phone = findViewById<EditText>(R.id.etPhone).text.toString().trim()
            val street = findViewById<EditText>(R.id.etStreet).text.toString().trim()
            val city = findViewById<EditText>(R.id.etCity).text.toString().trim()
            val state = findViewById<EditText>(R.id.etState).text.toString().trim()
            val pincode = findViewById<EditText>(R.id.etPincode).text.toString().trim()

            if (fullName.isEmpty() || phone.isEmpty() || street.isEmpty() || city.isEmpty()) {
                Toast.makeText(this, "Please fill all fields", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }

            progressBar.visibility = View.VISIBLE
            btnPay.isEnabled = false

            val orderItems = cart.map { mapOf(
                "name" to it.product.title,
                "qty" to it.quantity,
                "image" to (it.product.images.firstOrNull()?.url ?: ""),
                "price" to it.product.price,
                "product" to it.product._id
            )}

            val body = mapOf(
                "orderItems" to orderItems,
                "shippingAddress" to mapOf(
                    "fullName" to fullName,
                    "phone" to phone,
                    "street" to street,
                    "city" to city,
                    "state" to state,
                    "zipCode" to pincode,
                    "country" to "India"
                ),
                "paymentMethod" to "AndroidDummyPay",
                "itemsPrice" to total,
                "taxPrice" to 0,
                "shippingPrice" to 0,
                "totalPrice" to total
            )

            lifecycleScope.launch {
                try {
                    val token = SessionManager.getBearerToken(this@CheckoutActivity)
                    val response = RetrofitClient.apiService.createOrder(token, body)
                    if (response.isSuccessful) {
                        SessionManager.clearCart(this@CheckoutActivity)
                        showSuccessDialog()
                    } else {
                        Toast.makeText(this@CheckoutActivity, "Order failed", Toast.LENGTH_SHORT).show()
                    }
                } catch (e: Exception) {
                    Toast.makeText(this@CheckoutActivity, "Error: ${e.message}", Toast.LENGTH_SHORT).show()
                } finally {
                    progressBar.visibility = View.GONE
                    btnPay.isEnabled = true
                }
            }
        }
    }

    private fun showSuccessDialog() {
        AlertDialog.Builder(this)
            .setTitle("Order Placed Successfully! 🎉")
            .setMessage("Thank you for shopping at IkraFancy. Your order is being processed.")
            .setPositiveButton("Continue Shopping") { _, _ ->
                startActivity(Intent(this, MainActivity::class.java).apply {
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
                })
            }
            .setCancelable(false)
            .show()
    }
}
