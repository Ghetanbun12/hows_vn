namespace ECommerce.Api.Entities;

public class Cart
{
    public int CartId { get; set; }
    public int? UserId { get; set; }
    public Guid? SessionToken { get; set; }
    public DateTime UpdatedAt { get; set; }

    public User? User { get; set; }
    public ICollection<CartItem> Items { get; set; } = [];
}

public class CartItem
{
    public int CartId { get; set; }
    public int VariantId { get; set; }
    public int Quantity { get; set; }

    public Cart Cart { get; set; } = null!;
    public ProductVariant Variant { get; set; } = null!;
}

public class Voucher
{
    public int VoucherId { get; set; }
    public string Code { get; set; } = string.Empty;
    public string DiscountType { get; set; } = string.Empty;
    public decimal DiscountValue { get; set; }
    public decimal MinOrder { get; set; }
    public int? UsageLimit { get; set; }
    public DateTime StartsAt { get; set; }
    public DateTime EndsAt { get; set; }

    public ICollection<Order> Orders { get; set; } = [];
}
