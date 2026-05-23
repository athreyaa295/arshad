package com.ikrafancy.app.adapters

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.ImageView
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView
import com.bumptech.glide.Glide
import com.ikrafancy.app.R
import com.ikrafancy.app.models.CartItem
import java.text.NumberFormat
import java.util.Locale

class CartAdapter(
    private var items: List<CartItem> = emptyList(),
    private val onRemove: (String) -> Unit
) : RecyclerView.Adapter<CartAdapter.ViewHolder>() {

    private val formatter = NumberFormat.getNumberInstance(Locale("en", "IN"))

    class ViewHolder(view: View) : RecyclerView.ViewHolder(view) {
        val ivCartItem: ImageView = view.findViewById(R.id.ivCartItem)
        val tvCartItemName: TextView = view.findViewById(R.id.tvCartItemName)
        val tvCartItemPrice: TextView = view.findViewById(R.id.tvCartItemPrice)
        val tvCartItemQty: TextView = view.findViewById(R.id.tvCartItemQty)
        val btnRemove: ImageView = view.findViewById(R.id.btnRemove)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
        val view = LayoutInflater.from(parent.context).inflate(R.layout.item_cart, parent, false)
        return ViewHolder(view)
    }

    override fun onBindViewHolder(holder: ViewHolder, position: Int) {
        val item = items[position]
        holder.tvCartItemName.text = item.product.title
        holder.tvCartItemPrice.text = "₹ ${formatter.format(item.product.price)}"
        holder.tvCartItemQty.text = "Qty: ${item.quantity}"

        Glide.with(holder.itemView.context)
            .load(item.product.images.firstOrNull()?.url ?: "")
            .placeholder(android.R.color.darker_gray)
            .into(holder.ivCartItem)

        holder.btnRemove.setOnClickListener { onRemove(item.product._id) }
    }

    override fun getItemCount() = items.size

    fun updateItems(newItems: List<CartItem>) {
        items = newItems
        notifyDataSetChanged()
    }
}
