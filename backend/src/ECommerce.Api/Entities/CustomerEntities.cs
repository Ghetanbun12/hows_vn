namespace ECommerce.Api.Entities;

public class MembershipTier
{
    public int TierId { get; set; }
    public string Name { get; set; } = string.Empty;
    public decimal MinSpent { get; set; }
    public decimal DiscountPercent { get; set; }

    public ICollection<User> Users { get; set; } = [];
}

public class Role
{
    public int RoleId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }

    public ICollection<User> Users { get; set; } = [];
}

public class User
{
    public int UserId { get; set; }
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public int RoleId { get; set; } = 2;
    public int? TierId { get; set; }
    public DateTime CreatedAt { get; set; }

    public Role Role { get; set; } = null!;
    public MembershipTier? Tier { get; set; }
    public ICollection<Address> Addresses { get; set; } = [];
    public ICollection<Cart> Carts { get; set; } = [];
    public ICollection<Order> Orders { get; set; } = [];
    public ICollection<OrderStatusHistory> OrderStatusChanges { get; set; } = [];
    public ICollection<InventoryTransaction> InventoryTransactions { get; set; } = [];
    public ICollection<UserToken> Tokens { get; set; } = [];
}

public class Address
{
    public int AddressId { get; set; }
    public int UserId { get; set; }
    public string ReceiverName { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Line1 { get; set; } = string.Empty;
    public string? Ward { get; set; }
    public string? District { get; set; }
    public string Province { get; set; } = string.Empty;
    public string CountryCode { get; set; } = "VN";
    public bool IsDefault { get; set; }

    public User User { get; set; } = null!;
}
