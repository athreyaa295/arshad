package com.ikrafancy.app.activities

import android.content.Intent
import android.os.Bundle
import android.view.View
import android.view.inputmethod.EditorInfo
import android.widget.*
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.GridLayoutManager
import androidx.recyclerview.widget.RecyclerView
import com.google.android.material.bottomnavigation.BottomNavigationView
import com.ikrafancy.app.R
import com.ikrafancy.app.adapters.ProductAdapter
import com.ikrafancy.app.models.Product
import com.ikrafancy.app.network.RetrofitClient
import com.ikrafancy.app.utils.SessionManager
import kotlinx.coroutines.launch

class MainActivity : AppCompatActivity() {

    private lateinit var rvProducts: RecyclerView
    private lateinit var progressBar: ProgressBar
    private lateinit var tvEmpty: TextView
    private lateinit var adapter: ProductAdapter
    private lateinit var categoryChips: LinearLayout
    private var selectedCategory: String? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        rvProducts = findViewById(R.id.rvProducts)
        progressBar = findViewById(R.id.progressBar)
        tvEmpty = findViewById(R.id.tvEmpty)
        categoryChips = findViewById(R.id.categoryChips)

        // Setup product grid (2 columns like Alibaba)
        adapter = ProductAdapter { product ->
            val intent = Intent(this, ProductDetailActivity::class.java)
            intent.putExtra("product_id", product._id)
            startActivity(intent)
        }
        rvProducts.layoutManager = GridLayoutManager(this, 2)
        rvProducts.adapter = adapter

        // Search
        val etSearch = findViewById<EditText>(R.id.etSearch)
        etSearch.setOnEditorActionListener { _, actionId, _ ->
            if (actionId == EditorInfo.IME_ACTION_SEARCH) {
                fetchProducts(search = etSearch.text.toString())
                true
            } else false
        }

        // Cart button
        findViewById<ImageView>(R.id.btnCart).setOnClickListener {
            startActivity(Intent(this, CartActivity::class.java))
        }

        // Bottom navigation
        val bottomNav = findViewById<BottomNavigationView>(R.id.bottomNav)
        bottomNav.setOnItemSelectedListener { item ->
            when (item.itemId) {
                R.id.nav_home -> { selectedCategory = null; fetchProducts(); true }
                R.id.nav_categories -> { showCategories(); true }
                R.id.nav_cart -> { startActivity(Intent(this, CartActivity::class.java)); true }
                R.id.nav_profile -> {
                    if (SessionManager.isLoggedIn(this)) {
                        Toast.makeText(this, "Profile: ${SessionManager.getUser(this)?.name}", Toast.LENGTH_SHORT).show()
                    } else {
                        startActivity(Intent(this, LoginActivity::class.java))
                    }
                    true
                }
                else -> false
            }
        }

        setupCategoryChips()
        fetchProducts()
    }

    override fun onResume() {
        super.onResume()
        // Refresh cart badge count, etc.
    }

    private fun setupCategoryChips() {
        val categories = listOf("All", "Electronics", "Clothing", "Jewelry", "Sports", "Toys", "Books", "Beauty", "Stationery")
        categoryChips.removeAllViews()

        categories.forEach { cat ->
            val chip = TextView(this).apply {
                text = cat
                setPadding(32, 16, 32, 16)
                setBackgroundResource(R.drawable.chip_bg)
                setTextColor(resources.getColor(R.color.orange_primary, theme))
                textSize = 13f
                val params = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.WRAP_CONTENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                )
                params.marginEnd = 8
                layoutParams = params

                setOnClickListener {
                    selectedCategory = if (cat == "All") null else cat
                    fetchProducts(category = selectedCategory)
                }
            }
            categoryChips.addView(chip)
        }
    }

    private fun showCategories() {
        Toast.makeText(this, "Tap a category chip above to filter", Toast.LENGTH_SHORT).show()
    }

    private fun fetchProducts(category: String? = selectedCategory, search: String? = null) {
        progressBar.visibility = View.VISIBLE
        tvEmpty.visibility = View.GONE

        lifecycleScope.launch {
            try {
                val response = RetrofitClient.apiService.getProducts(
                    page = 1,
                    limit = 20,
                    category = category,
                    search = search
                )

                if (response.isSuccessful) {
                    val body = response.body()
                    val products = body?.products ?: emptyList()

                    if (products.isEmpty()) {
                        tvEmpty.visibility = View.VISIBLE
                    }
                    adapter.updateProducts(products)
                } else {
                    Toast.makeText(this@MainActivity, "Failed to load products", Toast.LENGTH_SHORT).show()
                }
            } catch (e: Exception) {
                Toast.makeText(this@MainActivity, "Network error: ${e.message}", Toast.LENGTH_SHORT).show()
            } finally {
                progressBar.visibility = View.GONE
            }
        }
    }
}
