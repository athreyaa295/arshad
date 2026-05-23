package com.ikrafancy.app.activities

import android.content.Intent
import android.os.Bundle
import android.view.View
import android.widget.*
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.bumptech.glide.Glide
import com.ikrafancy.app.R
import com.ikrafancy.app.models.CartItem
import com.ikrafancy.app.models.Product
import com.ikrafancy.app.network.RetrofitClient
import com.ikrafancy.app.utils.SessionManager
import kotlinx.coroutines.launch
import java.text.NumberFormat
import java.util.Locale

class ProductDetailActivity : AppCompatActivity() {

    private var product: Product? = null
    private val formatter = NumberFormat.getNumberInstance(Locale("en", "IN"))

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_product_detail)

        val productId = intent.getStringExtra("product_id") ?: return finish()

        // Add bottom action bar
        val bottomBar = layoutInflater.inflate(R.layout.bottom_action_bar, null)
        addContentView(bottomBar, FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            FrameLayout.LayoutParams.WRAP_CONTENT
        ).apply { gravity = android.view.Gravity.BOTTOM })

        bottomBar.findViewById<TextView>(R.id.btnAddToCart).setOnClickListener { addToCart() }
        bottomBar.findViewById<TextView>(R.id.btnBuyNow).setOnClickListener { buyNow() }

        fetchProduct(productId)
    }

    private fun fetchProduct(id: String) {
        lifecycleScope.launch {
            try {
                val response = RetrofitClient.apiService.getProduct(id)
                if (response.isSuccessful) {
                    product = response.body()?.product
                    product?.let { displayProduct(it) }
                } else {
                    Toast.makeText(this@ProductDetailActivity, "Product not found", Toast.LENGTH_SHORT).show()
                    finish()
                }
            } catch (e: Exception) {
                Toast.makeText(this@ProductDetailActivity, "Error: ${e.message}", Toast.LENGTH_SHORT).show()
            }
        }
    }

    private fun displayProduct(p: Product) {
        val imageUrl = p.images.firstOrNull()?.url ?: ""
        Glide.with(this)
            .load(imageUrl)
            .placeholder(android.R.color.darker_gray)
            .into(findViewById(R.id.ivProductImage))

        findViewById<TextView>(R.id.tvPrice).text = "₹ ${formatter.format(p.price)}"
        findViewById<TextView>(R.id.tvTitle).text = p.title
        findViewById<TextView>(R.id.tvRating).text = String.format("%.1f", p.rating)
        findViewById<TextView>(R.id.tvReviews).text = "(${p.numReviews} Reviews)"
        findViewById<TextView>(R.id.tvDescription).text = p.description
        findViewById<TextView>(R.id.tvBrand).text = p.brand
        findViewById<TextView>(R.id.tvCategoryDetail).text = p.category

        val tvStock = findViewById<TextView>(R.id.tvStock)
        if (p.stock > 0) {
            tvStock.text = "${p.stock} in stock"
            tvStock.setTextColor(resources.getColor(R.color.green_stock, theme))
        } else {
            tvStock.text = "Out of Stock"
            tvStock.setTextColor(resources.getColor(R.color.red_delete, theme))
        }
    }

    private fun addToCart() {
        product?.let {
            if (it.stock <= 0) {
                Toast.makeText(this, "Out of stock", Toast.LENGTH_SHORT).show()
                return
            }
            SessionManager.addToCart(this, CartItem(it, 1))
            Toast.makeText(this, "Added to cart!", Toast.LENGTH_SHORT).show()
        }
    }

    private fun buyNow() {
        product?.let {
            addToCart()
            startActivity(Intent(this, CartActivity::class.java))
        }
    }
}
