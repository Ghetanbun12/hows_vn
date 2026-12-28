namespace ECommerce.Api.Entities;

public class Order
{
    public int OrderId { get; set; }
    public string OrderCode { get; set; } = string.Empty;
    public int? UserId { get; set; }
    public int? VoucherId { get; set; }
    public string Status { get; set; } = "pending";
    public string ReceiverName { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string? Email { get; set; }
    public string ShipAddress { get; set; } = string.Empty;
    public string CountryCode { get; set; } = "VN";
    public decimal Subtotal { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal ShippingFee { get; set; }
    public decimal Total { get; private set; }
    public DateTime CreatedAt { get; set; }

    public User? User { get; set; }
    public Voucher? Voucher { get; set; }
    public ICollection<OrderItem> Items { get; set; } = [];
    public ICollection<Payment> Payments { get; set; } = [];
    public ICollection<Shipment> Shipments { get; set; } = [];
    public ICollection<OrderStatusHistory> StatusHistory { get; set; } = [];
    public ICollection<InventoryTransaction> InventoryTransactions { get; set; } = [];
    public ICollection<Return> Returns { get; set; } = [];
}

public class OrderItem
{
    public int OrderItemId { get; set; }
    public int OrderId { get; set; }
    public int VariantId { get; set; }
    public int StoreId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public string SizeCode { get; set; } = string.Empty;
    public decimal UnitPrice { get; set; }
    public int Quantity { get; set; }
    public decimal LineTotal { get; private set; }

    public Order Order { get; set; } = null!;
    public ProductVariant Variant { get; set; } = null!;
    public Store Store { get; set; } = null!;
    public ICollection<ReturnItem> ReturnItems { get; set; } = [];
}

public class Payment
{
    public int PaymentId { get; set; }
    public int OrderId { get; set; }
    public string Method { get; set; } = string.Empty;
    public string Status { get; set; } = "pending";
    public decimal Amount { get; set; }
    public string? TransactionRef { get; set; }
    public DateTime? PaidAt { get; set; }

    public Order Order { get; set; } = null!;
}

public class Shipment
{
    public int ShipmentId { get; set; }
    public int OrderId { get; set; }
    public int StoreId { get; set; }
    public string? Carrier { get; set; }
    public string? TrackingCode { get; set; }
    public DateTime? ShippedAt { get; set; }
    public DateTime? DeliveredAt { get; set; }

    public Order Order { get; set; } = null!;
    public Store Store { get; set; } = null!;
}
