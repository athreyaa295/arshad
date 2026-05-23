package com.ikrafancy.app.activities

import android.content.Intent
import android.os.Bundle
import android.view.View
import android.widget.LinearLayout
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import com.ikrafancy.app.R
import com.ikrafancy.app.adapters.CartAdapter
import com.ikrafancy.app.utils.SessionManager
import java.text.NumberFormat
import java.util.Locale

class CartActivity : AppCompatActivity() {

    private lateinit var rvCart: RecyclerView
    private lateinit var cartAdapter: CartAdapter
    private lateinit var tvTotal: TextView
    private lateinit var emptyState: LinearLayout
    private lateinit var bottomCheckout: LinearLayout
    private val formatter = NumberFormat.getNumberInstance(Locale("en", "IN"))

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_cart)

        rvCart = findViewById(R.id.rvCart)
        tvTotal = findViewById(R.id.tvTotal)
        emptyState = findViewById(R.id.emptyState)
        bottomCheckout = findViewById(R.id.bottomCheckout)

        findViewById<View>(R.id.btnBack).setOnClickListener { finish() }
        findViewById<View>(R.id.btnStartShopping).setOnClickListener { finish() }

        cartAdapter = CartAdapter { productId ->
            SessionManager.removeFromCart(this, productId)
            refreshCart()
        }

        rvCart.layoutManager = LinearLayoutManager(this)
        rvCart.adapter = cartAdapter

        findViewById<TextView>(R.id.btnCheckout).setOnClickListener {
            if (!SessionManager.isLoggedIn(this)) {
                startActivity(Intent(this, LoginActivity::class.java))
                return@setOnClickListener
            }
            startActivity(Intent(this, CheckoutActivity::class.java))
        }

        refreshCart()
    }

    override fun onResume() {
        super.onResume()
        refreshCart()
    }

    private fun refreshCart() {
        val cart = SessionManager.getCart(this)

        if (cart.isEmpty()) {
            emptyState.visibility = View.VISIBLE
            rvCart.visibility = View.GONE
            bottomCheckout.visibility = View.GONE
        } else {
            emptyState.visibility = View.GONE
            rvCart.visibility = View.VISIBLE
            bottomCheckout.visibility = View.VISIBLE
            cartAdapter.updateItems(cart)
            tvTotal.text = "₹ ${formatter.format(SessionManager.getCartTotal(this))}"
            findViewById<TextView>(R.id.tvHeader).text = "Shopping Cart (${cart.size})"
        }
    }
}
