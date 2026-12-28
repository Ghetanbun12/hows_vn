namespace ECommerce.Api.Entities;

public class Store
{
    public int StoreId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public string CountryCode { get; set; } = "VN";
    public string Type { get; set; } = string.Empty;

    public ICollection<Inventory> Inventories { get; set; } = [];
    public ICollection<OrderItem> OrderItems { get; set; } = [];
    public ICollection<Shipment> Shipments { get; set; } = [];
}

public class Inventory
{
    public int StoreId { get; set; }
    public int VariantId { get; set; }
    public int OnHand { get; set; }
    public int Reserved { get; set; }

    public Store Store { get; set; } = null!;
    public ProductVariant Variant { get; set; } = null!;
    public ICollection<InventoryTransaction> Transactions { get; set; } = [];
}
