import { supabase } from "./supabase";
import { clearCart } from "./cartService";

/* =========================================
   ORDER TYPE
========================================= */

export type Order = {
  id?: number;
  user_id?: string;

  customer: string;
  email: string;
  phone: string;

  address: string;
  province?: string;
  estimated_delivery?: string;

  items: any[];

  subtotal: number;
  shipping: number;
  total: number;

  payment: string;
  status: string;

  created_at?: string;

  courier?: string;
  tracking_number?: string;
  tracking_url?: string;
  admin_note?: string;

  stock_restored?: boolean;
};

/* =========================================
   CREATE ORDER
========================================= */

export async function createOrder(order: Order) {
  /*
    1. Create order
  */

  const { data: createdOrder, error: orderError } =
    await supabase
      .from("orders")
      .insert([
        {
          user_id: order.user_id,
          customer: order.customer,
          email: order.email,
          phone: order.phone,
          address: order.address,

          province: order.province,
          estimated_delivery:
            order.estimated_delivery,

          subtotal: order.subtotal,
          shipping: order.shipping,
          total: order.total,

          payment: order.payment,
          status: order.status,
        },
      ])
      .select()
      .single();

  if (orderError) {
    throw orderError;
  }

  /*
    2. Save order items
  */

  const orderItems = order.items.map((item) => ({
    order_id: createdOrder.id,

    product_id: item.id,
    product_name: item.name,
    product_image: item.image,

    quantity: item.quantity,
    price: item.price,

    size: item.size ?? null,
    color: item.color ?? null,
  }));

  if (orderItems.length > 0) {
    const { error: itemsError } =
      await supabase
        .from("order_items")
        .insert(orderItems);

    if (itemsError) {
      /*
        If order items fail, try to remove
        the empty order so we don't leave
        an incomplete order behind.
      */

      await supabase
        .from("orders")
        .delete()
        .eq("id", createdOrder.id);

      throw itemsError;
    }
  }

  /*
    3. Reduce product stock
  */

  for (const item of order.items) {
    const { data: product, error: productError } =
      await supabase
        .from("products")
        .select("stock")
        .eq("id", item.id)
        .single();

    if (productError) {
      console.error(
        "Failed to get product stock:",
        productError
      );

      throw productError;
    }

    if (!product) {
      throw new Error(
        `Product ${item.id} not found.`
      );
    }

    /*
      Safety check before reducing stock.
    */

    if (product.stock < item.quantity) {
      throw new Error(
        `Insufficient stock for ${item.name}.`
      );
    }

    const newStock =
      product.stock - item.quantity;

    const { error: stockError } =
      await supabase
        .from("products")
        .update({
          stock: Math.max(0, newStock),
        })
        .eq("id", item.id);

    if (stockError) {
      console.error(
        "Failed to update stock:",
        stockError
      );

      throw stockError;
    }
  }

  /*
    4. Clear user's cart
  */

  if (order.user_id) {
    await clearCart(order.user_id);
  }

  /*
    IMPORTANT:
    Confirmation email is NOT sent here.

    Checkout handles the email so we don't
    send duplicate confirmation emails.
  */

  return createdOrder;
}

/* =========================================
   GET ALL ORDERS
========================================= */

export async function getOrders() {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", {
      ascending: false,
    });

  if (error) {
    console.error(
      "Get Orders Error:",
      error
    );

    return [];
  }

  return data ?? [];
}

/* =========================================
   UPDATE ORDER STATUS
========================================= */

export async function updateOrderStatus(
  id: number,
  status: string
) {
  const { error } = await supabase
    .from("orders")
    .update({
      status,
    })
    .eq("id", id);

  if (error) {
    throw error;
  }
}

/* =========================================
   DELETE ORDER
========================================= */

export async function deleteOrder(
  id: number
) {
  const { error } = await supabase
    .from("orders")
    .delete()
    .eq("id", id);

  if (error) {
    throw error;
  }
}

/* =========================================
   GET USER ORDERS
========================================= */

export async function getMyOrders(
  userId: string
) {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", {
      ascending: false,
    });

  if (error) {
    console.error(
      "Get My Orders Error:",
      error
    );

    return [];
  }

  return data ?? [];
}

/* =========================================
   GET SINGLE USER ORDER
========================================= */

export async function getOrder(
  orderId: number,
  userId: string
) {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .eq("user_id", userId)
    .single();

  if (error) {
    console.error(
      "Get Order Error:",
      error
    );

    return null;
  }

  return data;
}

/* =========================================
   GET ORDER ITEMS
========================================= */

export async function getOrderItems(
  orderId: number
) {
  const { data, error } = await supabase
    .from("order_items")
    .select("*")
    .eq("order_id", orderId);

  if (error) {
    console.error(
      "Get Order Items Error:",
      error
    );

    return [];
  }

  return data ?? [];
}

/* =========================================
   GET ORDER BY ID
   ADMIN
========================================= */

export async function getOrderById(
  id: number
) {
  const { data, error } = await supabase
    .from("orders")
    .select(`
      *,
      order_items (*)
    `)
    .eq("id", id)
    .single();

  if (error) {
    console.error(
      "Get Order By ID Error:",
      error
    );

    return null;
  }

  return data;
}

/* =========================================
   TOP SELLING PRODUCTS
========================================= */

export async function getTopSellingProducts() {
  const { data, error } = await supabase
    .from("order_items")
    .select(`
      product_id,
      product_name,
      product_image,
      quantity
    `);

  if (error) {
    console.error(
      "Top Selling Products Error:",
      error
    );

    return [];
  }

  const map = new Map();

  data?.forEach((item: any) => {
    if (!map.has(item.product_id)) {
      map.set(item.product_id, {
        id: item.product_id,
        name: item.product_name,
        image: item.product_image,
        sold: 0,
      });
    }

    map.get(item.product_id).sold +=
      item.quantity;
  });

  return [...map.values()]
    .sort((a, b) => b.sold - a.sold)
    .slice(0, 5);
}

/* =========================================
   UPDATE ORDER DETAILS
   ADMIN
========================================= */

export async function updateOrderDetails(
  id: number,
  values: {
    status?: string;
    courier?: string;
    tracking_number?: string;
    tracking_url?: string;
    admin_note?: string;
  }
) {
  /*
    Get current order information
  */

  const {
    data: order,
    error: orderError,
  } = await supabase
    .from("orders")
    .select(
      "status, stock_restored"
    )
    .eq("id", id)
    .single();

  if (orderError) {
    throw orderError;
  }

  /*
    Restore stock only once when
    an order is cancelled.
  */

  if (
    values.status === "Cancelled" &&
    !order.stock_restored
  ) {
    console.log(
      "Restoring stock for order:",
      id
    );

    const {
      data: items,
      error: itemsError,
    } = await supabase
      .from("order_items")
      .select(
        "product_id, quantity"
      )
      .eq("order_id", id);

    if (itemsError) {
      throw itemsError;
    }

    for (const item of items ?? []) {
      const {
        data: product,
        error: productError,
      } = await supabase
        .from("products")
        .select("stock")
        .eq("id", item.product_id)
        .single();

      if (productError) {
        throw productError;
      }

      if (product) {
        const restoredStock =
          product.stock +
          item.quantity;

        const {
          error: stockError,
        } = await supabase
          .from("products")
          .update({
            stock: restoredStock,
          })
          .eq(
            "id",
            item.product_id
          );

        if (stockError) {
          throw stockError;
        }
      }
    }

    values = {
      ...values,
      stock_restored: true,
    } as any;
  }

  /*
    Update order
  */

  const { error } = await supabase
    .from("orders")
    .update(values)
    .eq("id", id);

  if (error) {
    throw error;
  }
}

/* =========================================
   GET CUSTOMERS
========================================= */

export async function getCustomers() {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", {
      ascending: false,
    });

  if (error) {
    console.error(
      "Get Customers Error:",
      error
    );

    return [];
  }

  const map = new Map();

  data?.forEach((order: any) => {
    if (!map.has(order.email)) {
      map.set(order.email, {
        customer: order.customer,
        email: order.email,
        phone: order.phone,
        orders: 0,
        totalSpent: 0,
        lastOrder:
          order.created_at,
      });
    }

    const customer =
      map.get(order.email);

    customer.orders += 1;
    customer.totalSpent +=
      Number(order.total);

    if (
      new Date(order.created_at) >
      new Date(customer.lastOrder)
    ) {
      customer.lastOrder =
        order.created_at;
    }
  });

  return [...map.values()];
}

/* =========================================
   GET CUSTOMER ORDERS
========================================= */

export async function getCustomerOrders(
  email: string
) {
  const { data, error } = await supabase
    .from("orders")
    .select(`
      *,
      order_items(*)
    `)
    .eq(
      "email",
      decodeURIComponent(email)
    )
    .order("created_at", {
      ascending: false,
    });

  if (error) {
    console.error(
      "Get Customer Orders Error:",
      error
    );

    return [];
  }

  return data ?? [];
}

/* =========================================
   ANALYTICS
========================================= */

export async function getAnalytics() {
  const { data, error } = await supabase
    .from("orders")
    .select("*");

  if (error) {
    console.error(
      "Analytics Error:",
      error
    );

    return null;
  }

  const orders = data ?? [];

  const now = new Date();

  /*
    Monthly revenue
  */

  const monthlyRevenue =
    Array(12).fill(0);

  orders.forEach((order: any) => {
    if (!order.created_at) return;

    const month = new Date(
      order.created_at
    ).getMonth();

    monthlyRevenue[month] +=
      Number(order.total) || 0;
  });

  /*
    Today's orders
  */

  const today = orders.filter(
    (order: any) => {
      if (!order.created_at) {
        return false;
      }

      const date = new Date(
        order.created_at
      );

      return (
        date.getDate() ===
          now.getDate() &&
        date.getMonth() ===
          now.getMonth() &&
        date.getFullYear() ===
          now.getFullYear()
      );
    }
  );

  /*
    This month's orders
  */

  const thisMonth = orders.filter(
    (order: any) => {
      if (!order.created_at) {
        return false;
      }

      const date = new Date(
        order.created_at
      );

      return (
        date.getMonth() ===
          now.getMonth() &&
        date.getFullYear() ===
          now.getFullYear()
      );
    }
  );

  /*
    Revenue calculations
  */

  const totalRevenue =
    orders.reduce(
      (sum: number, order: any) =>
        sum +
        (Number(order.total) || 0),
      0
    );

  const todayRevenue =
    today.reduce(
      (sum: number, order: any) =>
        sum +
        (Number(order.total) || 0),
      0
    );

  const monthlyRevenueTotal =
    thisMonth.reduce(
      (sum: number, order: any) =>
        sum +
        (Number(order.total) || 0),
      0
    );

  return {
    totalRevenue,

    todayRevenue,

    monthlyRevenue:
      monthlyRevenueTotal,

    totalOrders:
      orders.length,

    monthlyOrders:
      thisMonth.length,

    averageOrder:
      orders.length > 0
        ? totalRevenue /
          orders.length
        : 0,

    monthlyRevenueChart:
      monthlyRevenue,
  };
}