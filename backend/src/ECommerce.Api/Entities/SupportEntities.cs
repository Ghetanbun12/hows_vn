namespace ECommerce.Api.Entities;

public class OrderStatusHistory
{
    public int HistoryId { get; set; }
    public int OrderId { get; set; }
    public string Status { get; set; } = string.Empty;
    public int? ChangedBy { get; set; }
    public string? Note { get; set; }
    public DateTime ChangedAt { get; set; }

    public Order Order { get; set; } = null!;
    public User? ChangedByUser { get; set; }
}

public class InventoryTransaction
{
    public int TransactionId { get; set; }
    public int StoreId { get; set; }
    public int VariantId { get; set; }
    public int Quantity { get; set; }
    public string Type { get; set; } = string.Empty;
    public int? OrderId { get; set; }
    public int? CreatedBy { get; set; }
    public DateTime CreatedAt { get; set; }

    public Inventory Inventory { get; set; } = null!;
    public Order? Order { get; set; }
    public User? CreatedByUser { get; set; }
}

public class Return
{
    public int ReturnId { get; set; }
    public int OrderId { get; set; }
    public string Type { get; set; } = string.Empty;
    public string Reason { get; set; } = string.Empty;
    public string Status { get; set; } = "requested";
    public DateTime CreatedAt { get; set; }

    public Order Order { get; set; } = null!;
    public ICollection<ReturnItem> Items { get; set; } = [];
}

public class ReturnItem
{
    public int ReturnId { get; set; }
    public int OrderItemId { get; set; }
    public int Quantity { get; set; }

    public Return Return { get; set; } = null!;
    public OrderItem OrderItem { get; set; } = null!;
}

public class UserToken
{
    public int TokenId { get; set; }
    public int UserId { get; set; }
    public string Type { get; set; } = string.Empty;
    public string TokenHash { get; set; } = string.Empty;
    public DateTime ExpiresAt { get; set; }
    public DateTime? UsedAt { get; set; }

    public User User { get; set; } = null!;
}
