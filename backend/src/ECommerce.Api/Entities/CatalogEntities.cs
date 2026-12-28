namespace ECommerce.Api.Entities;

public class Category
{
    public int CategoryId { get; set; }
    public string Slug { get; set; } = string.Empty;
    public int SortOrder { get; set; }

    public ICollection<CategoryTranslation> Translations { get; set; } = [];
    public ICollection<SubCategory> SubCategories { get; set; } = [];
}

public class CategoryTranslation
{
    public int CategoryId { get; set; }
    public string Lang { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;

    public Category Category { get; set; } = null!;
}

public class SubCategory
{
    public int SubCategoryId { get; set; }
    public int CategoryId { get; set; }
    public string Slug { get; set; } = string.Empty;
    public string NameVi { get; set; } = string.Empty;
    public string NameEn { get; set; } = string.Empty;
    public int SortOrder { get; set; }

    public Category Category { get; set; } = null!;
    public ICollection<Product> Products { get; set; } = [];
}

public class Product
{
    public int ProductId { get; set; }
    public int SubCategoryId { get; set; }
    public string StyleCode { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? ColorName { get; set; }
    public decimal Price { get; set; }
    public decimal? SalePrice { get; set; }
    public string Status { get; set; } = "draft";
    public DateTime? PublishedAt { get; set; }

    public SubCategory SubCategory { get; set; } = null!;
    public ICollection<ProductTranslation> Translations { get; set; } = [];
    public ICollection<ProductVariant> Variants { get; set; } = [];
    public ICollection<ProductImage> Images { get; set; } = [];
    public ICollection<CollectionProduct> CollectionProducts { get; set; } = [];
    public ICollection<LookProduct> LookProducts { get; set; } = [];
}

public class ProductTranslation
{
    public int ProductId { get; set; }
    public string Lang { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }

    public Product Product { get; set; } = null!;
}

public class Size
{
    public int SizeId { get; set; }
    public string Code { get; set; } = string.Empty;
    public int SortOrder { get; set; }

    public ICollection<ProductVariant> Variants { get; set; } = [];
}

public class ProductVariant
{
    public int VariantId { get; set; }
    public int ProductId { get; set; }
    public int SizeId { get; set; }
    public string Sku { get; set; } = string.Empty;

    public Product Product { get; set; } = null!;
    public Size Size { get; set; } = null!;
    public ICollection<Inventory> Inventories { get; set; } = [];
    public ICollection<CartItem> CartItems { get; set; } = [];
    public ICollection<OrderItem> OrderItems { get; set; } = [];
}

public class ProductImage
{
    public int ImageId { get; set; }
    public int ProductId { get; set; }
    public string Url { get; set; } = string.Empty;
    public int SortOrder { get; set; }

    public Product Product { get; set; } = null!;
}
