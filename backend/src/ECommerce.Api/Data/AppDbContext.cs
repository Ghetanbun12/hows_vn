using ECommerce.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Api.Data;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<MembershipTier> MembershipTiers => Set<MembershipTier>();
    public DbSet<Role> Roles => Set<Role>();
    public DbSet<User> Users => Set<User>();
    public DbSet<Address> Addresses => Set<Address>();

    public DbSet<Category> Categories => Set<Category>();
    public DbSet<CategoryTranslation> CategoryTranslations => Set<CategoryTranslation>();
    public DbSet<SubCategory> SubCategories => Set<SubCategory>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<ProductTranslation> ProductTranslations => Set<ProductTranslation>();
    public DbSet<Size> Sizes => Set<Size>();
    public DbSet<ProductVariant> ProductVariants => Set<ProductVariant>();
    public DbSet<ProductImage> ProductImages => Set<ProductImage>();

    public DbSet<Store> Stores => Set<Store>();
    public DbSet<Inventory> Inventories => Set<Inventory>();

    public DbSet<Cart> Carts => Set<Cart>();
    public DbSet<CartItem> CartItems => Set<CartItem>();
    public DbSet<Voucher> Vouchers => Set<Voucher>();

    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<Payment> Payments => Set<Payment>();
    public DbSet<Shipment> Shipments => Set<Shipment>();

    public DbSet<Collection> Collections => Set<Collection>();
    public DbSet<CollectionProduct> CollectionProducts => Set<CollectionProduct>();
    public DbSet<Look> Looks => Set<Look>();
    public DbSet<LookProduct> LookProducts => Set<LookProduct>();
    public DbSet<Page> Pages => Set<Page>();
    public DbSet<Banner> Banners => Set<Banner>();
    public DbSet<NewsletterSubscriber> NewsletterSubscribers => Set<NewsletterSubscriber>();

    public DbSet<OrderStatusHistory> OrderStatusHistories => Set<OrderStatusHistory>();
    public DbSet<InventoryTransaction> InventoryTransactions => Set<InventoryTransaction>();
    public DbSet<Return> Returns => Set<Return>();
    public DbSet<ReturnItem> ReturnItems => Set<ReturnItem>();
    public DbSet<UserToken> UserTokens => Set<UserToken>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        ConfigureCustomerEntities(modelBuilder);
        ConfigureCatalogEntities(modelBuilder);
        ConfigureInventoryEntities(modelBuilder);
        ConfigureCartAndVoucherEntities(modelBuilder);
        ConfigureOrderEntities(modelBuilder);
        ConfigureContentEntities(modelBuilder);
        ConfigureSupportEntities(modelBuilder);
    }

    private static void ConfigureCustomerEntities(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<MembershipTier>(e =>
        {
            e.ToTable("MembershipTiers");
            e.HasKey(x => x.TierId);
            e.Property(x => x.Name).HasMaxLength(50).IsRequired();
            e.HasIndex(x => x.Name).IsUnique();
            e.Property(x => x.MinSpent).HasColumnType("decimal(18,0)").HasDefaultValue(0m);
            e.Property(x => x.DiscountPercent).HasColumnType("decimal(5,2)").HasDefaultValue(0m);
        });

        modelBuilder.Entity<Role>(e =>
        {
            e.ToTable("Roles");
            e.HasKey(x => x.RoleId);
            e.Property(x => x.RoleId).ValueGeneratedNever();
            e.Property(x => x.Name).HasMaxLength(20).IsUnicode(false).IsRequired();
            e.HasIndex(x => x.Name).IsUnique();
            e.Property(x => x.Description).HasMaxLength(200);
        });

        modelBuilder.Entity<User>(e =>
        {
            e.ToTable("Users");
            e.HasKey(x => x.UserId);
            e.Property(x => x.Email).HasMaxLength(255).IsRequired();
            e.HasIndex(x => x.Email).IsUnique();
            e.Property(x => x.PasswordHash).HasMaxLength(255).IsUnicode(false).IsRequired();
            e.Property(x => x.FullName).HasMaxLength(150).IsRequired();
            e.Property(x => x.Phone).HasMaxLength(20).IsUnicode(false);
            e.Property(x => x.RoleId).HasDefaultValue(2);
            e.Property(x => x.CreatedAt).HasPrecision(0).HasDefaultValueSql("SYSUTCDATETIME()");

            e.HasOne(x => x.Role)
                .WithMany(r => r.Users)
                .HasForeignKey(x => x.RoleId)
                .OnDelete(DeleteBehavior.NoAction);

            e.HasOne(x => x.Tier)
                .WithMany(t => t.Users)
                .HasForeignKey(x => x.TierId)
                .OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<Address>(e =>
        {
            e.ToTable("Addresses");
            e.HasKey(x => x.AddressId);
            e.Property(x => x.ReceiverName).HasMaxLength(150).IsRequired();
            e.Property(x => x.Phone).HasMaxLength(20).IsUnicode(false).IsRequired();
            e.Property(x => x.Line1).HasMaxLength(255).IsRequired();
            e.Property(x => x.Ward).HasMaxLength(100);
            e.Property(x => x.District).HasMaxLength(100);
            e.Property(x => x.Province).HasMaxLength(100).IsRequired();
            e.Property(x => x.CountryCode).HasColumnType("char(2)").HasDefaultValue("VN").IsRequired();
            e.Property(x => x.IsDefault).HasDefaultValue(false);

            e.HasIndex(x => x.UserId, "UX_Addresses_Default")
                .IsUnique()
                .HasFilter("[IsDefault] = 1");

            e.HasOne(x => x.User)
                .WithMany(u => u.Addresses)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.NoAction);
        });
    }

    private static void ConfigureCatalogEntities(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Category>(e =>
        {
            e.ToTable("Categories");
            e.HasKey(x => x.CategoryId);
            e.Property(x => x.Slug).HasMaxLength(150).IsUnicode(false).IsRequired();
            e.HasIndex(x => x.Slug).IsUnique();
            e.Property(x => x.SortOrder).HasDefaultValue(0);
        });

        modelBuilder.Entity<CategoryTranslation>(e =>
        {
            e.ToTable("CategoryTranslations");
            e.HasKey(x => new { x.CategoryId, x.Lang });
            e.Property(x => x.Lang).HasColumnType("char(2)").IsRequired();
            e.Property(x => x.Name).HasMaxLength(150).IsRequired();

            e.HasOne(x => x.Category)
                .WithMany(c => c.Translations)
                .HasForeignKey(x => x.CategoryId)
                .OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<SubCategory>(e =>
        {
            e.ToTable("SubCategories");
            e.HasKey(x => x.SubCategoryId);
            e.Property(x => x.Slug).HasMaxLength(150).IsUnicode(false).IsRequired();
            e.HasIndex(x => x.Slug).IsUnique();
            e.Property(x => x.NameVi).HasMaxLength(150).IsRequired();
            e.Property(x => x.NameEn).HasMaxLength(150).IsRequired();
            e.Property(x => x.SortOrder).HasDefaultValue(0);

            e.HasOne(x => x.Category)
                .WithMany(c => c.SubCategories)
                .HasForeignKey(x => x.CategoryId)
                .OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<Product>(e =>
        {
            e.ToTable("Products");
            e.HasKey(x => x.ProductId);
            e.Property(x => x.StyleCode).HasMaxLength(50).IsUnicode(false).IsRequired();
            e.Property(x => x.Slug).HasMaxLength(200).IsUnicode(false).IsRequired();
            e.HasIndex(x => x.Slug).IsUnique();
            e.Property(x => x.ColorName).HasMaxLength(50);
            e.Property(x => x.Price).HasColumnType("decimal(18,0)");
            e.Property(x => x.SalePrice).HasColumnType("decimal(18,0)");
            e.Property(x => x.Status).HasMaxLength(15).IsUnicode(false).HasDefaultValue("draft").IsRequired();
            e.Property(x => x.PublishedAt).HasPrecision(0);

            e.HasIndex(x => new { x.SubCategoryId, x.Status }, "IX_Products_Category");
            e.HasIndex(x => x.StyleCode, "IX_Products_Style");

            e.HasOne(x => x.SubCategory)
                .WithMany(sc => sc.Products)
                .HasForeignKey(x => x.SubCategoryId)
                .OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<ProductTranslation>(e =>
        {
            e.ToTable("ProductTranslations");
            e.HasKey(x => new { x.ProductId, x.Lang });
            e.Property(x => x.Lang).HasColumnType("char(2)").IsRequired();
            e.Property(x => x.Name).HasMaxLength(200).IsRequired();

            e.HasOne(x => x.Product)
                .WithMany(p => p.Translations)
                .HasForeignKey(x => x.ProductId)
                .OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<Size>(e =>
        {
            e.ToTable("Sizes");
            e.HasKey(x => x.SizeId);
            e.Property(x => x.Code).HasMaxLength(10).IsUnicode(false).IsRequired();
            e.HasIndex(x => x.Code).IsUnique();
            e.Property(x => x.SortOrder).HasDefaultValue(0);
        });

        modelBuilder.Entity<ProductVariant>(e =>
        {
            e.ToTable("ProductVariants");
            e.HasKey(x => x.VariantId);
            e.Property(x => x.Sku).HasMaxLength(50).IsUnicode(false).IsRequired();
            e.HasIndex(x => x.Sku).IsUnique();
            e.HasIndex(x => new { x.ProductId, x.SizeId }).IsUnique();

            e.HasOne(x => x.Product)
                .WithMany(p => p.Variants)
                .HasForeignKey(x => x.ProductId)
                .OnDelete(DeleteBehavior.NoAction);

            e.HasOne(x => x.Size)
                .WithMany(s => s.Variants)
                .HasForeignKey(x => x.SizeId)
                .OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<ProductImage>(e =>
        {
            e.ToTable("ProductImages");
            e.HasKey(x => x.ImageId);
            e.Property(x => x.Url).HasMaxLength(500).IsRequired();
            e.Property(x => x.SortOrder).HasDefaultValue(0);

            e.HasOne(x => x.Product)
                .WithMany(p => p.Images)
                .HasForeignKey(x => x.ProductId)
                .OnDelete(DeleteBehavior.NoAction);
        });
    }

    private static void ConfigureInventoryEntities(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Store>(e =>
        {
            e.ToTable("Stores");
            e.HasKey(x => x.StoreId);
            e.Property(x => x.Name).HasMaxLength(150).IsRequired();
            e.Property(x => x.Address).HasMaxLength(300).IsRequired();
            e.Property(x => x.CountryCode).HasColumnType("char(2)").HasDefaultValue("VN").IsRequired();
            e.Property(x => x.Type).HasMaxLength(10).IsUnicode(false).IsRequired();
        });

        modelBuilder.Entity<Inventory>(e =>
        {
            e.ToTable("Inventory");
            e.HasKey(x => new { x.StoreId, x.VariantId });
            e.Property(x => x.OnHand).HasDefaultValue(0);
            e.Property(x => x.Reserved).HasDefaultValue(0);

            e.HasOne(x => x.Store)
                .WithMany(s => s.Inventories)
                .HasForeignKey(x => x.StoreId)
                .OnDelete(DeleteBehavior.NoAction);

            e.HasOne(x => x.Variant)
                .WithMany(v => v.Inventories)
                .HasForeignKey(x => x.VariantId)
                .OnDelete(DeleteBehavior.NoAction);
        });
    }

    private static void ConfigureCartAndVoucherEntities(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Cart>(e =>
        {
            e.ToTable("Carts");
            e.HasKey(x => x.CartId);
            e.Property(x => x.UpdatedAt).HasPrecision(0).HasDefaultValueSql("SYSUTCDATETIME()");

            e.HasOne(x => x.User)
                .WithMany(u => u.Carts)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<CartItem>(e =>
        {
            e.ToTable("CartItems");
            e.HasKey(x => new { x.CartId, x.VariantId });

            e.HasOne(x => x.Cart)
                .WithMany(c => c.Items)
                .HasForeignKey(x => x.CartId)
                .OnDelete(DeleteBehavior.NoAction);

            e.HasOne(x => x.Variant)
                .WithMany(v => v.CartItems)
                .HasForeignKey(x => x.VariantId)
                .OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<Voucher>(e =>
        {
            e.ToTable("Vouchers");
            e.HasKey(x => x.VoucherId);
            e.Property(x => x.Code).HasMaxLength(30).IsUnicode(false).IsRequired();
            e.HasIndex(x => x.Code).IsUnique();
            e.Property(x => x.DiscountType).HasMaxLength(10).IsUnicode(false).IsRequired();
            e.Property(x => x.DiscountValue).HasColumnType("decimal(18,2)");
            e.Property(x => x.MinOrder).HasColumnType("decimal(18,0)").HasDefaultValue(0m);
            e.Property(x => x.StartsAt).HasPrecision(0);
            e.Property(x => x.EndsAt).HasPrecision(0);
        });
    }

    private static void ConfigureOrderEntities(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Order>(e =>
        {
            e.ToTable("Orders");
            e.HasKey(x => x.OrderId);
            e.Property(x => x.OrderCode).HasMaxLength(20).IsUnicode(false).IsRequired();
            e.HasIndex(x => x.OrderCode).IsUnique();
            e.Property(x => x.Status).HasMaxLength(15).IsUnicode(false).HasDefaultValue("pending").IsRequired();
            e.Property(x => x.ReceiverName).HasMaxLength(150).IsRequired();
            e.Property(x => x.Phone).HasMaxLength(20).IsUnicode(false).IsRequired();
            e.Property(x => x.Email).HasMaxLength(255);
            e.Property(x => x.ShipAddress).HasMaxLength(500).IsRequired();
            e.Property(x => x.CountryCode).HasColumnType("char(2)").HasDefaultValue("VN").IsRequired();
            e.Property(x => x.Subtotal).HasColumnType("decimal(18,0)");
            e.Property(x => x.DiscountAmount).HasColumnType("decimal(18,0)").HasDefaultValue(0m);
            e.Property(x => x.ShippingFee).HasColumnType("decimal(18,0)").HasDefaultValue(0m);
            e.Property(x => x.Total)
                .HasColumnType("decimal(18,0)")
                .HasComputedColumnSql("[Subtotal] - [DiscountAmount] + [ShippingFee]", stored: true);
            e.Property(x => x.CreatedAt).HasPrecision(0).HasDefaultValueSql("SYSUTCDATETIME()");

            e.HasIndex(x => new { x.UserId, x.CreatedAt }, "IX_Orders_User")
                .IsDescending(false, true);

            e.HasOne(x => x.User)
                .WithMany(u => u.Orders)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.NoAction);

            e.HasOne(x => x.Voucher)
                .WithMany(v => v.Orders)
                .HasForeignKey(x => x.VoucherId)
                .OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<OrderItem>(e =>
        {
            e.ToTable("OrderItems");
            e.HasKey(x => x.OrderItemId);
            e.Property(x => x.ProductName).HasMaxLength(200).IsRequired();
            e.Property(x => x.SizeCode).HasMaxLength(10).IsUnicode(false).IsRequired();
            e.Property(x => x.UnitPrice).HasColumnType("decimal(18,0)");
            e.Property(x => x.LineTotal)
                .HasColumnType("decimal(18,0)")
                .HasComputedColumnSql("[UnitPrice] * [Quantity]", stored: true);

            e.HasIndex(x => x.OrderId, "IX_OrderItems_Order");

            e.HasOne(x => x.Order)
                .WithMany(o => o.Items)
                .HasForeignKey(x => x.OrderId)
                .OnDelete(DeleteBehavior.NoAction);

            e.HasOne(x => x.Variant)
                .WithMany(v => v.OrderItems)
                .HasForeignKey(x => x.VariantId)
                .OnDelete(DeleteBehavior.NoAction);

            e.HasOne(x => x.Store)
                .WithMany(s => s.OrderItems)
                .HasForeignKey(x => x.StoreId)
                .OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<Payment>(e =>
        {
            e.ToTable("Payments");
            e.HasKey(x => x.PaymentId);
            e.Property(x => x.Method).HasMaxLength(20).IsUnicode(false).IsRequired();
            e.Property(x => x.Status).HasMaxLength(10).IsUnicode(false).HasDefaultValue("pending").IsRequired();
            e.Property(x => x.Amount).HasColumnType("decimal(18,0)");
            e.Property(x => x.TransactionRef).HasMaxLength(100).IsUnicode(false);
            e.Property(x => x.PaidAt).HasPrecision(0);

            e.HasOne(x => x.Order)
                .WithMany(o => o.Payments)
                .HasForeignKey(x => x.OrderId)
                .OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<Shipment>(e =>
        {
            e.ToTable("Shipments");
            e.HasKey(x => x.ShipmentId);
            e.Property(x => x.Carrier).HasMaxLength(100);
            e.Property(x => x.TrackingCode).HasMaxLength(100).IsUnicode(false);
            e.Property(x => x.ShippedAt).HasPrecision(0);
            e.Property(x => x.DeliveredAt).HasPrecision(0);

            e.HasOne(x => x.Order)
                .WithMany(o => o.Shipments)
                .HasForeignKey(x => x.OrderId)
                .OnDelete(DeleteBehavior.NoAction);

            e.HasOne(x => x.Store)
                .WithMany(s => s.Shipments)
                .HasForeignKey(x => x.StoreId)
                .OnDelete(DeleteBehavior.NoAction);
        });
    }

    private static void ConfigureContentEntities(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Collection>(e =>
        {
            e.ToTable("Collections");
            e.HasKey(x => x.CollectionId);
            e.Property(x => x.Slug).HasMaxLength(200).IsUnicode(false).IsRequired();
            e.HasIndex(x => x.Slug).IsUnique();
            e.Property(x => x.Name).HasMaxLength(200).IsRequired();
            e.Property(x => x.CoverUrl).HasMaxLength(500);
            e.Property(x => x.ReleasedAt).HasColumnType("date");
        });

        modelBuilder.Entity<CollectionProduct>(e =>
        {
            e.ToTable("CollectionProducts");
            e.HasKey(x => new { x.CollectionId, x.ProductId });
            e.Property(x => x.SortOrder).HasDefaultValue(0);

            e.HasOne(x => x.Collection)
                .WithMany(c => c.CollectionProducts)
                .HasForeignKey(x => x.CollectionId)
                .OnDelete(DeleteBehavior.NoAction);

            e.HasOne(x => x.Product)
                .WithMany(p => p.CollectionProducts)
                .HasForeignKey(x => x.ProductId)
                .OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<Look>(e =>
        {
            e.ToTable("Looks");
            e.HasKey(x => x.LookId);
            e.Property(x => x.MediaUrl).HasMaxLength(500).IsRequired();
            e.Property(x => x.SortOrder).HasDefaultValue(0);

            e.HasOne(x => x.Collection)
                .WithMany(c => c.Looks)
                .HasForeignKey(x => x.CollectionId)
                .OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<LookProduct>(e =>
        {
            e.ToTable("LookProducts");
            e.HasKey(x => new { x.LookId, x.ProductId });

            e.HasOne(x => x.Look)
                .WithMany(l => l.LookProducts)
                .HasForeignKey(x => x.LookId)
                .OnDelete(DeleteBehavior.NoAction);

            e.HasOne(x => x.Product)
                .WithMany(p => p.LookProducts)
                .HasForeignKey(x => x.ProductId)
                .OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<Page>(e =>
        {
            e.ToTable("Pages");
            e.HasKey(x => x.PageId);
            e.Property(x => x.Slug).HasMaxLength(200).IsUnicode(false).IsRequired();
            e.Property(x => x.Lang).HasColumnType("char(2)").IsRequired();
            e.Property(x => x.Title).HasMaxLength(200).IsRequired();
            e.Property(x => x.Content).IsRequired();
            e.HasIndex(x => new { x.Slug, x.Lang }).IsUnique();
        });

        modelBuilder.Entity<Banner>(e =>
        {
            e.ToTable("Banners");
            e.HasKey(x => x.BannerId);
            e.Property(x => x.MediaUrl).HasMaxLength(500).IsRequired();
            e.Property(x => x.MediaType).HasMaxLength(10).IsUnicode(false).IsRequired();
            e.Property(x => x.LinkUrl).HasMaxLength(500);
            e.Property(x => x.SortOrder).HasDefaultValue(0);
            e.Property(x => x.IsActive).HasDefaultValue(true);
        });

        modelBuilder.Entity<NewsletterSubscriber>(e =>
        {
            e.ToTable("NewsletterSubscribers");
            e.HasKey(x => x.Email);
            e.Property(x => x.Email).HasMaxLength(255).IsRequired();
            e.Property(x => x.SubscribedAt).HasPrecision(0).HasDefaultValueSql("SYSUTCDATETIME()");
        });
    }

    private static void ConfigureSupportEntities(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<OrderStatusHistory>(e =>
        {
            e.ToTable("OrderStatusHistory");
            e.HasKey(x => x.HistoryId);
            e.Property(x => x.Status).HasMaxLength(15).IsUnicode(false).IsRequired();
            e.Property(x => x.Note).HasMaxLength(300);
            e.Property(x => x.ChangedAt).HasPrecision(0).HasDefaultValueSql("SYSUTCDATETIME()");

            e.HasOne(x => x.Order)
                .WithMany(o => o.StatusHistory)
                .HasForeignKey(x => x.OrderId)
                .OnDelete(DeleteBehavior.NoAction);

            e.HasOne(x => x.ChangedByUser)
                .WithMany(u => u.OrderStatusChanges)
                .HasForeignKey(x => x.ChangedBy)
                .OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<InventoryTransaction>(e =>
        {
            e.ToTable("InventoryTransactions");
            e.HasKey(x => x.TransactionId);
            e.Property(x => x.Type).HasMaxLength(10).IsUnicode(false).IsRequired();
            e.Property(x => x.CreatedAt).HasPrecision(0).HasDefaultValueSql("SYSUTCDATETIME()");

            e.HasOne(x => x.Inventory)
                .WithMany(i => i.Transactions)
                .HasForeignKey(x => new { x.StoreId, x.VariantId })
                .OnDelete(DeleteBehavior.NoAction);

            e.HasOne(x => x.Order)
                .WithMany(o => o.InventoryTransactions)
                .HasForeignKey(x => x.OrderId)
                .OnDelete(DeleteBehavior.NoAction);

            e.HasOne(x => x.CreatedByUser)
                .WithMany(u => u.InventoryTransactions)
                .HasForeignKey(x => x.CreatedBy)
                .OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<Return>(e =>
        {
            e.ToTable("Returns");
            e.HasKey(x => x.ReturnId);
            e.Property(x => x.Type).HasMaxLength(10).IsUnicode(false).IsRequired();
            e.Property(x => x.Reason).HasMaxLength(500).IsRequired();
            e.Property(x => x.Status).HasMaxLength(10).IsUnicode(false).HasDefaultValue("requested").IsRequired();
            e.Property(x => x.CreatedAt).HasPrecision(0).HasDefaultValueSql("SYSUTCDATETIME()");

            e.HasOne(x => x.Order)
                .WithMany(o => o.Returns)
                .HasForeignKey(x => x.OrderId)
                .OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<ReturnItem>(e =>
        {
            e.ToTable("ReturnItems");
            e.HasKey(x => new { x.ReturnId, x.OrderItemId });

            e.HasOne(x => x.Return)
                .WithMany(r => r.Items)
                .HasForeignKey(x => x.ReturnId)
                .OnDelete(DeleteBehavior.NoAction);

            e.HasOne(x => x.OrderItem)
                .WithMany(oi => oi.ReturnItems)
                .HasForeignKey(x => x.OrderItemId)
                .OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<UserToken>(e =>
        {
            e.ToTable("UserTokens");
            e.HasKey(x => x.TokenId);
            e.Property(x => x.Type).HasMaxLength(15).IsUnicode(false).IsRequired();
            e.Property(x => x.TokenHash).HasMaxLength(255).IsUnicode(false).IsRequired();
            e.HasIndex(x => x.TokenHash).IsUnique();
            e.Property(x => x.ExpiresAt).HasPrecision(0);
            e.Property(x => x.UsedAt).HasPrecision(0);

            e.HasOne(x => x.User)
                .WithMany(u => u.Tokens)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.NoAction);
        });
    }
}
