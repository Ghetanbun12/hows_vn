namespace ECommerce.Api.Entities;

public class Collection
{
    public int CollectionId { get; set; }
    public string Slug { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? CoverUrl { get; set; }
    public DateOnly? ReleasedAt { get; set; }

    public ICollection<CollectionProduct> CollectionProducts { get; set; } = [];
    public ICollection<Look> Looks { get; set; } = [];
}

public class CollectionProduct
{
    public int CollectionId { get; set; }
    public int ProductId { get; set; }
    public int SortOrder { get; set; }

    public Collection Collection { get; set; } = null!;
    public Product Product { get; set; } = null!;
}

public class Look
{
    public int LookId { get; set; }
    public int CollectionId { get; set; }
    public string MediaUrl { get; set; } = string.Empty;
    public int SortOrder { get; set; }

    public Collection Collection { get; set; } = null!;
    public ICollection<LookProduct> LookProducts { get; set; } = [];
}

public class LookProduct
{
    public int LookId { get; set; }
    public int ProductId { get; set; }

    public Look Look { get; set; } = null!;
    public Product Product { get; set; } = null!;
}

public class Page
{
    public int PageId { get; set; }
    public string Slug { get; set; } = string.Empty;
    public string Lang { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
}

public class Banner
{
    public int BannerId { get; set; }
    public string MediaUrl { get; set; } = string.Empty;
    public string MediaType { get; set; } = string.Empty;
    public string? LinkUrl { get; set; }
    public int SortOrder { get; set; }
    public bool IsActive { get; set; } = true;
}

public class NewsletterSubscriber
{
    public string Email { get; set; } = string.Empty;
    public DateTime SubscribedAt { get; set; }
}
