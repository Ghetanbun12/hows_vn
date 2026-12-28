using ECommerce.Api.Contracts;
using ECommerce.Api.Data;
using ECommerce.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Api.Endpoints;

public static class AdminCatalogEndpoints
{
    private static readonly HashSet<string> ValidProductStatuses = ["draft", "coming_soon", "active", "archived"];

    public static IEndpointRouteBuilder MapAdminCatalogEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/admin");

        MapCategoryEndpoints(group);
        MapSizeEndpoints(group);
        MapProductEndpoints(group);
        MapUploadEndpoint(group);

        return app;
    }

    private static void MapCategoryEndpoints(RouteGroupBuilder group)
    {
        group.MapGet("/categories", async (AppDbContext db, CancellationToken ct) =>
        {
            var categories = await db.Categories
                .AsNoTracking()
                .Include(c => c.Translations)
                .Include(c => c.SubCategories)
                .OrderBy(c => c.SortOrder)
                .ThenBy(c => c.CategoryId)
                .ToListAsync(ct);

            var result = categories.Select(c => new CategoryDto(
                c.CategoryId,
                c.Slug,
                c.SortOrder,
                c.Translations.FirstOrDefault(t => t.Lang == "vi")?.Name ?? string.Empty,
                c.Translations.FirstOrDefault(t => t.Lang == "en")?.Name ?? string.Empty,
                c.SubCategories
                    .OrderBy(sc => sc.SortOrder)
                    .ThenBy(sc => sc.SubCategoryId)
                    .Select(sc => new SubCategoryDto(
                        sc.SubCategoryId,
                        sc.CategoryId,
                        sc.Slug,
                        sc.NameVi,
                        sc.NameEn,
                        sc.SortOrder))
                    .ToList()));

            return Results.Ok(result);
        });

        group.MapPost("/categories", async (SaveCategoryRequest req, AppDbContext db, CancellationToken ct) =>
        {
            var slug = req.Slug.Trim().ToLowerInvariant();
            if (string.IsNullOrWhiteSpace(slug) || string.IsNullOrWhiteSpace(req.NameVi) || string.IsNullOrWhiteSpace(req.NameEn))
            {
                return Results.BadRequest(new { message = "Slug, NameVi, and NameEn are required." });
            }

            if (await db.Categories.AnyAsync(c => c.Slug == slug, ct))
            {
                return Results.Conflict(new { message = $"Category slug '{slug}' already exists." });
            }

            var category = new Category
            {
                Slug = slug,
                SortOrder = req.SortOrder,
                Translations =
                [
                    new CategoryTranslation { Lang = "vi", Name = req.NameVi.Trim() },
                    new CategoryTranslation { Lang = "en", Name = req.NameEn.Trim() }
                ]
            };

            db.Categories.Add(category);
            await db.SaveChangesAsync(ct);

            return Results.Created($"/api/admin/categories/{category.CategoryId}", new CategoryDto(
                category.CategoryId,
                category.Slug,
                category.SortOrder,
                req.NameVi.Trim(),
                req.NameEn.Trim(),
                []));
        });

        group.MapPut("/categories/{categoryId:int}", async (int categoryId, SaveCategoryRequest req, AppDbContext db, CancellationToken ct) =>
        {
            var category = await db.Categories
                .Include(c => c.Translations)
                .Include(c => c.SubCategories)
                .FirstOrDefaultAsync(c => c.CategoryId == categoryId, ct);

            if (category is null)
            {
                return Results.NotFound();
            }

            var slug = req.Slug.Trim().ToLowerInvariant();
            if (string.IsNullOrWhiteSpace(slug) || string.IsNullOrWhiteSpace(req.NameVi) || string.IsNullOrWhiteSpace(req.NameEn))
            {
                return Results.BadRequest(new { message = "Slug, NameVi, and NameEn are required." });
            }

            if (await db.Categories.AnyAsync(c => c.Slug == slug && c.CategoryId != categoryId, ct))
            {
                return Results.Conflict(new { message = $"Category slug '{slug}' already exists." });
            }

            category.Slug = slug;
            category.SortOrder = req.SortOrder;

            UpsertCategoryTranslation(category, "vi", req.NameVi.Trim());
            UpsertCategoryTranslation(category, "en", req.NameEn.Trim());

            await db.SaveChangesAsync(ct);

            return Results.Ok(new CategoryDto(
                category.CategoryId,
                category.Slug,
                category.SortOrder,
                req.NameVi.Trim(),
                req.NameEn.Trim(),
                category.SubCategories
                    .OrderBy(sc => sc.SortOrder)
                    .Select(sc => new SubCategoryDto(sc.SubCategoryId, sc.CategoryId, sc.Slug, sc.NameVi, sc.NameEn, sc.SortOrder))
                    .ToList()));
        });

        group.MapPost("/subcategories", async (SaveSubCategoryRequest req, AppDbContext db, CancellationToken ct) =>
        {
            var slug = req.Slug.Trim().ToLowerInvariant();
            if (string.IsNullOrWhiteSpace(slug) || string.IsNullOrWhiteSpace(req.NameVi) || string.IsNullOrWhiteSpace(req.NameEn))
            {
                return Results.BadRequest(new { message = "Slug, NameVi, and NameEn are required." });
            }

            if (!await db.Categories.AnyAsync(c => c.CategoryId == req.CategoryId, ct))
            {
                return Results.BadRequest(new { message = "Parent category does not exist." });
            }

            if (await db.SubCategories.AnyAsync(sc => sc.Slug == slug, ct))
            {
                return Results.Conflict(new { message = $"SubCategory slug '{slug}' already exists." });
            }

            var subCategory = new SubCategory
            {
                CategoryId = req.CategoryId,
                Slug = slug,
                NameVi = req.NameVi.Trim(),
                NameEn = req.NameEn.Trim(),
                SortOrder = req.SortOrder
            };

            db.SubCategories.Add(subCategory);
            await db.SaveChangesAsync(ct);

            return Results.Created($"/api/admin/subcategories/{subCategory.SubCategoryId}", new SubCategoryDto(
                subCategory.SubCategoryId,
                subCategory.CategoryId,
                subCategory.Slug,
                subCategory.NameVi,
                subCategory.NameEn,
                subCategory.SortOrder));
        });

        group.MapPut("/subcategories/{subCategoryId:int}", async (int subCategoryId, SaveSubCategoryRequest req, AppDbContext db, CancellationToken ct) =>
        {
            var subCategory = await db.SubCategories.FirstOrDefaultAsync(sc => sc.SubCategoryId == subCategoryId, ct);
            if (subCategory is null)
            {
                return Results.NotFound();
            }

            var slug = req.Slug.Trim().ToLowerInvariant();
            if (string.IsNullOrWhiteSpace(slug) || string.IsNullOrWhiteSpace(req.NameVi) || string.IsNullOrWhiteSpace(req.NameEn))
            {
                return Results.BadRequest(new { message = "Slug, NameVi, and NameEn are required." });
            }

            if (!await db.Categories.AnyAsync(c => c.CategoryId == req.CategoryId, ct))
            {
                return Results.BadRequest(new { message = "Parent category does not exist." });
            }

            if (await db.SubCategories.AnyAsync(sc => sc.Slug == slug && sc.SubCategoryId != subCategoryId, ct))
            {
                return Results.Conflict(new { message = $"SubCategory slug '{slug}' already exists." });
            }

            subCategory.CategoryId = req.CategoryId;
            subCategory.Slug = slug;
            subCategory.NameVi = req.NameVi.Trim();
            subCategory.NameEn = req.NameEn.Trim();
            subCategory.SortOrder = req.SortOrder;

            await db.SaveChangesAsync(ct);

            return Results.Ok(new SubCategoryDto(
                subCategory.SubCategoryId,
                subCategory.CategoryId,
                subCategory.Slug,
                subCategory.NameVi,
                subCategory.NameEn,
                subCategory.SortOrder));
        });
    }

    private static void MapSizeEndpoints(RouteGroupBuilder group)
    {
        group.MapGet("/sizes", async (AppDbContext db, CancellationToken ct) =>
        {
            var sizes = await db.Sizes
                .AsNoTracking()
                .OrderBy(s => s.SortOrder)
                .ThenBy(s => s.SizeId)
                .Select(s => new SizeDto(s.SizeId, s.Code, s.SortOrder))
                .ToListAsync(ct);

            return Results.Ok(sizes);
        });

        group.MapPost("/sizes", async (SaveSizeRequest req, AppDbContext db, CancellationToken ct) =>
        {
            var code = req.Code.Trim().ToUpperInvariant();
            if (string.IsNullOrWhiteSpace(code) || code.Length > 10)
            {
                return Results.BadRequest(new { message = "Size code is required (max 10 chars)." });
            }

            if (await db.Sizes.AnyAsync(s => s.Code == code, ct))
            {
                return Results.Conflict(new { message = $"Size '{code}' already exists." });
            }

            var size = new Size { Code = code, SortOrder = req.SortOrder };
            db.Sizes.Add(size);
            await db.SaveChangesAsync(ct);

            return Results.Created($"/api/admin/sizes/{size.SizeId}", new SizeDto(size.SizeId, size.Code, size.SortOrder));
        });

        group.MapPut("/sizes/{sizeId:int}", async (int sizeId, SaveSizeRequest req, AppDbContext db, CancellationToken ct) =>
        {
            var size = await db.Sizes.FirstOrDefaultAsync(s => s.SizeId == sizeId, ct);
            if (size is null)
            {
                return Results.NotFound();
            }

            var code = req.Code.Trim().ToUpperInvariant();
            if (string.IsNullOrWhiteSpace(code) || code.Length > 10)
            {
                return Results.BadRequest(new { message = "Size code is required (max 10 chars)." });
            }

            if (await db.Sizes.AnyAsync(s => s.Code == code && s.SizeId != sizeId, ct))
            {
                return Results.Conflict(new { message = $"Size '{code}' already exists." });
            }

            size.Code = code;
            size.SortOrder = req.SortOrder;
            await db.SaveChangesAsync(ct);

            return Results.Ok(new SizeDto(size.SizeId, size.Code, size.SortOrder));
        });
    }

    private static void MapProductEndpoints(RouteGroupBuilder group)
    {
        group.MapGet("/products", async (
            string? search,
            int? subCategoryId,
            string? status,
            string? styleCode,
            AppDbContext db,
            CancellationToken ct) =>
        {
            var query = db.Products
                .AsNoTracking()
                .Include(p => p.SubCategory)
                .Include(p => p.Translations)
                .Include(p => p.Images)
                .Include(p => p.Variants)
                    .ThenInclude(v => v.Inventories)
                .AsQueryable();

            if (subCategoryId.HasValue)
            {
                query = query.Where(p => p.SubCategoryId == subCategoryId.Value);
            }

            if (!string.IsNullOrWhiteSpace(status))
            {
                query = query.Where(p => p.Status == status.Trim());
            }

            if (!string.IsNullOrWhiteSpace(styleCode))
            {
                query = query.Where(p => p.StyleCode == styleCode.Trim());
            }

            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim();
                query = query.Where(p =>
                    p.StyleCode.Contains(term) ||
                    p.Slug.Contains(term) ||
                    (p.ColorName != null && p.ColorName.Contains(term)) ||
                    p.Translations.Any(t => t.Name.Contains(term)));
            }

            var products = await query
                .OrderByDescending(p => p.ProductId)
                .ToListAsync(ct);

            var result = products.Select(p => new ProductListItemDto(
                p.ProductId,
                p.SubCategoryId,
                p.SubCategory.NameVi,
                p.StyleCode,
                p.Slug,
                p.ColorName,
                p.Price,
                p.SalePrice,
                p.Status,
                p.PublishedAt,
                p.Translations.FirstOrDefault(t => t.Lang == "vi")?.Name ?? string.Empty,
                p.Translations.FirstOrDefault(t => t.Lang == "en")?.Name ?? string.Empty,
                p.Images.OrderBy(i => i.SortOrder).Select(i => i.Url).FirstOrDefault(),
                p.Variants.Count,
                p.Variants.SelectMany(v => v.Inventories).Sum(i => i.OnHand)));

            return Results.Ok(result);
        });

        group.MapGet("/products/{productId:int}", async (int productId, AppDbContext db, CancellationToken ct) =>
        {
            var product = await LoadProductDetailAsync(db, productId, ct);
            return product is null ? Results.NotFound() : Results.Ok(product);
        });

        group.MapPost("/products", async (SaveProductRequest req, AppDbContext db, CancellationToken ct) =>
        {
            var validationError = await ValidateProductRequestAsync(req, null, db, ct);
            if (validationError is not null)
            {
                return validationError;
            }

            var product = new Product
            {
                SubCategoryId = req.SubCategoryId,
                StyleCode = req.StyleCode.Trim(),
                Slug = req.Slug.Trim().ToLowerInvariant(),
                ColorName = string.IsNullOrWhiteSpace(req.ColorName) ? null : req.ColorName.Trim(),
                Price = req.Price,
                SalePrice = req.SalePrice,
                Status = req.Status.Trim(),
                PublishedAt = req.PublishedAt,
                Translations =
                [
                    new ProductTranslation
                    {
                        Lang = "vi",
                        Name = req.NameVi.Trim(),
                        Description = string.IsNullOrWhiteSpace(req.DescriptionVi) ? null : req.DescriptionVi.Trim()
                    },
                    new ProductTranslation
                    {
                        Lang = "en",
                        Name = req.NameEn.Trim(),
                        Description = string.IsNullOrWhiteSpace(req.DescriptionEn) ? null : req.DescriptionEn.Trim()
                    }
                ]
            };

            db.Products.Add(product);
            await db.SaveChangesAsync(ct);

            var detail = await LoadProductDetailAsync(db, product.ProductId, ct);
            return Results.Created($"/api/admin/products/{product.ProductId}", detail);
        });

        group.MapPut("/products/{productId:int}", async (int productId, SaveProductRequest req, AppDbContext db, CancellationToken ct) =>
        {
            var product = await db.Products
                .Include(p => p.Translations)
                .FirstOrDefaultAsync(p => p.ProductId == productId, ct);

            if (product is null)
            {
                return Results.NotFound();
            }

            var validationError = await ValidateProductRequestAsync(req, productId, db, ct);
            if (validationError is not null)
            {
                return validationError;
            }

            product.SubCategoryId = req.SubCategoryId;
            product.StyleCode = req.StyleCode.Trim();
            product.Slug = req.Slug.Trim().ToLowerInvariant();
            product.ColorName = string.IsNullOrWhiteSpace(req.ColorName) ? null : req.ColorName.Trim();
            product.Price = req.Price;
            product.SalePrice = req.SalePrice;
            product.Status = req.Status.Trim();
            product.PublishedAt = req.PublishedAt;

            UpsertProductTranslation(product, "vi", req.NameVi.Trim(), req.DescriptionVi);
            UpsertProductTranslation(product, "en", req.NameEn.Trim(), req.DescriptionEn);

            await db.SaveChangesAsync(ct);

            var detail = await LoadProductDetailAsync(db, product.ProductId, ct);
            return Results.Ok(detail);
        });

        group.MapPost("/products/{productId:int}/variants", async (int productId, SaveProductVariantRequest req, AppDbContext db, CancellationToken ct) =>
        {
            if (!await db.Products.AnyAsync(p => p.ProductId == productId, ct))
            {
                return Results.NotFound(new { message = "Product not found." });
            }

            var size = await db.Sizes.FirstOrDefaultAsync(s => s.SizeId == req.SizeId, ct);
            if (size is null)
            {
                return Results.BadRequest(new { message = "Size does not exist." });
            }

            var sku = req.Sku.Trim().ToUpperInvariant();
            if (string.IsNullOrWhiteSpace(sku))
            {
                return Results.BadRequest(new { message = "SKU is required." });
            }

            if (await db.ProductVariants.AnyAsync(v => v.ProductId == productId && v.SizeId == req.SizeId, ct))
            {
                return Results.Conflict(new { message = $"Size '{size.Code}' already exists on this product." });
            }

            if (await db.ProductVariants.AnyAsync(v => v.Sku == sku, ct))
            {
                return Results.Conflict(new { message = $"SKU '{sku}' already exists." });
            }

            var variant = new ProductVariant
            {
                ProductId = productId,
                SizeId = req.SizeId,
                Sku = sku
            };

            db.ProductVariants.Add(variant);
            await db.SaveChangesAsync(ct);

            return Results.Created($"/api/admin/variants/{variant.VariantId}", new ProductVariantDto(
                variant.VariantId,
                variant.ProductId,
                variant.SizeId,
                size.Code,
                variant.Sku,
                0,
                0,
                []));
        });

        group.MapPut("/variants/{variantId:int}", async (int variantId, SaveProductVariantRequest req, AppDbContext db, CancellationToken ct) =>
        {
            var variant = await db.ProductVariants
                .Include(v => v.Inventories)
                    .ThenInclude(i => i.Store)
                .FirstOrDefaultAsync(v => v.VariantId == variantId, ct);

            if (variant is null)
            {
                return Results.NotFound();
            }

            var size = await db.Sizes.FirstOrDefaultAsync(s => s.SizeId == req.SizeId, ct);
            if (size is null)
            {
                return Results.BadRequest(new { message = "Size does not exist." });
            }

            var sku = req.Sku.Trim().ToUpperInvariant();
            if (string.IsNullOrWhiteSpace(sku))
            {
                return Results.BadRequest(new { message = "SKU is required." });
            }

            if (await db.ProductVariants.AnyAsync(v => v.ProductId == variant.ProductId && v.SizeId == req.SizeId && v.VariantId != variantId, ct))
            {
                return Results.Conflict(new { message = $"Size '{size.Code}' already exists on this product." });
            }

            if (await db.ProductVariants.AnyAsync(v => v.Sku == sku && v.VariantId != variantId, ct))
            {
                return Results.Conflict(new { message = $"SKU '{sku}' already exists." });
            }

            variant.SizeId = req.SizeId;
            variant.Sku = sku;
            await db.SaveChangesAsync(ct);

            return Results.Ok(new ProductVariantDto(
                variant.VariantId,
                variant.ProductId,
                variant.SizeId,
                size.Code,
                variant.Sku,
                variant.Inventories.Sum(i => i.OnHand),
                variant.Inventories.Sum(i => i.Reserved),
                variant.Inventories.Select(i => new ProductVariantInventoryDto(i.StoreId, i.Store.Name, i.OnHand, i.Reserved)).ToList()));
        });

        group.MapDelete("/variants/{variantId:int}", async (int variantId, AppDbContext db, CancellationToken ct) =>
        {
            var variant = await db.ProductVariants.FirstOrDefaultAsync(v => v.VariantId == variantId, ct);
            if (variant is null)
            {
                return Results.NotFound();
            }

            var inUse = await db.Inventories.AnyAsync(i => i.VariantId == variantId, ct)
                || await db.CartItems.AnyAsync(ci => ci.VariantId == variantId, ct)
                || await db.OrderItems.AnyAsync(oi => oi.VariantId == variantId, ct);

            if (inUse)
            {
                return Results.Conflict(new { message = "Cannot delete variant that has inventory, cart, or order records." });
            }

            db.ProductVariants.Remove(variant);
            await db.SaveChangesAsync(ct);
            return Results.NoContent();
        });

        group.MapPost("/products/{productId:int}/images", async (int productId, SaveProductImageRequest req, AppDbContext db, CancellationToken ct) =>
        {
            if (!await db.Products.AnyAsync(p => p.ProductId == productId, ct))
            {
                return Results.NotFound(new { message = "Product not found." });
            }

            if (string.IsNullOrWhiteSpace(req.Url))
            {
                return Results.BadRequest(new { message = "Image URL is required." });
            }

            var image = new ProductImage
            {
                ProductId = productId,
                Url = req.Url.Trim(),
                SortOrder = req.SortOrder
            };

            db.ProductImages.Add(image);
            await db.SaveChangesAsync(ct);

            return Results.Created($"/api/admin/images/{image.ImageId}", new ProductImageDto(image.ImageId, image.ProductId, image.Url, image.SortOrder));
        });

        group.MapPut("/images/{imageId:int}", async (int imageId, SaveProductImageRequest req, AppDbContext db, CancellationToken ct) =>
        {
            var image = await db.ProductImages.FirstOrDefaultAsync(i => i.ImageId == imageId, ct);
            if (image is null)
            {
                return Results.NotFound();
            }

            if (string.IsNullOrWhiteSpace(req.Url))
            {
                return Results.BadRequest(new { message = "Image URL is required." });
            }

            image.Url = req.Url.Trim();
            image.SortOrder = req.SortOrder;
            await db.SaveChangesAsync(ct);

            return Results.Ok(new ProductImageDto(image.ImageId, image.ProductId, image.Url, image.SortOrder));
        });

        group.MapDelete("/images/{imageId:int}", async (int imageId, AppDbContext db, CancellationToken ct) =>
        {
            var image = await db.ProductImages.FirstOrDefaultAsync(i => i.ImageId == imageId, ct);
            if (image is null)
            {
                return Results.NotFound();
            }

            db.ProductImages.Remove(image);
            await db.SaveChangesAsync(ct);
            return Results.NoContent();
        });
    }

    private static void MapUploadEndpoint(RouteGroupBuilder group)
    {
        group.MapPost("/uploads", async (IFormFile file, UploadStorageOptions uploadOptions, CancellationToken ct) =>
        {
            if (file.Length == 0)
            {
                return Results.BadRequest(new { message = "Empty file." });
            }

            var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
            string[] allowed = [".jpg", ".jpeg", ".png", ".webp", ".gif"];
            if (!allowed.Contains(ext))
            {
                return Results.BadRequest(new { message = "Only .jpg, .jpeg, .png, .webp, .gif files are allowed." });
            }

            var uploadDir = Path.Combine(uploadOptions.RootPath, "products");
            Directory.CreateDirectory(uploadDir);

            var fileName = $"{Guid.NewGuid():N}{ext}";
            var filePath = Path.Combine(uploadDir, fileName);

            await using var stream = File.Create(filePath);
            await file.CopyToAsync(stream, ct);

            var relativeUrl = $"/uploads/products/{fileName}";
            var publicUrl = string.IsNullOrWhiteSpace(uploadOptions.PublicBaseUrl)
                ? relativeUrl
                : $"{uploadOptions.PublicBaseUrl.TrimEnd('/')}{relativeUrl}";

            return Results.Ok(new { url = publicUrl });
        }).DisableAntiforgery();
    }

    private static async Task<IResult?> ValidateProductRequestAsync(
        SaveProductRequest req,
        int? existingProductId,
        AppDbContext db,
        CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(req.StyleCode) || string.IsNullOrWhiteSpace(req.Slug) ||
            string.IsNullOrWhiteSpace(req.NameVi) || string.IsNullOrWhiteSpace(req.NameEn))
        {
            return Results.BadRequest(new { message = "StyleCode, Slug, NameVi, and NameEn are required." });
        }

        if (req.Price < 0 || (req.SalePrice.HasValue && (req.SalePrice.Value < 0 || req.SalePrice.Value > req.Price)))
        {
            return Results.BadRequest(new { message = "Price must be >= 0 and SalePrice must be between 0 and Price." });
        }

        var status = req.Status.Trim();
        if (!ValidProductStatuses.Contains(status))
        {
            return Results.BadRequest(new { message = "Invalid status. Allowed: draft, coming_soon, active, archived." });
        }

        if (!await db.SubCategories.AnyAsync(sc => sc.SubCategoryId == req.SubCategoryId, ct))
        {
            return Results.BadRequest(new { message = "SubCategory does not exist." });
        }

        var slug = req.Slug.Trim().ToLowerInvariant();
        var duplicateSlug = await db.Products.AnyAsync(
            p => p.Slug == slug && (!existingProductId.HasValue || p.ProductId != existingProductId.Value),
            ct);

        if (duplicateSlug)
        {
            return Results.Conflict(new { message = $"Product slug '{slug}' already exists." });
        }

        return null;
    }

    private static async Task<ProductDetailDto?> LoadProductDetailAsync(AppDbContext db, int productId, CancellationToken ct)
    {
        var p = await db.Products
            .AsNoTracking()
            .Include(x => x.Translations)
            .Include(x => x.Images)
            .Include(x => x.Variants)
                .ThenInclude(v => v.Size)
            .Include(x => x.Variants)
                .ThenInclude(v => v.Inventories)
                    .ThenInclude(i => i.Store)
            .FirstOrDefaultAsync(x => x.ProductId == productId, ct);

        if (p is null)
        {
            return null;
        }

        var vi = p.Translations.FirstOrDefault(t => t.Lang == "vi");
        var en = p.Translations.FirstOrDefault(t => t.Lang == "en");

        return new ProductDetailDto(
            p.ProductId,
            p.SubCategoryId,
            p.StyleCode,
            p.Slug,
            p.ColorName,
            p.Price,
            p.SalePrice,
            p.Status,
            p.PublishedAt,
            vi?.Name ?? string.Empty,
            vi?.Description,
            en?.Name ?? string.Empty,
            en?.Description,
            p.Variants
                .OrderBy(v => v.Size.SortOrder)
                .ThenBy(v => v.VariantId)
                .Select(v => new ProductVariantDto(
                    v.VariantId,
                    v.ProductId,
                    v.SizeId,
                    v.Size.Code,
                    v.Sku,
                    v.Inventories.Sum(i => i.OnHand),
                    v.Inventories.Sum(i => i.Reserved),
                    v.Inventories
                        .OrderBy(i => i.Store.Name)
                        .Select(i => new ProductVariantInventoryDto(i.StoreId, i.Store.Name, i.OnHand, i.Reserved))
                        .ToList()))
                .ToList(),
            p.Images
                .OrderBy(i => i.SortOrder)
                .ThenBy(i => i.ImageId)
                .Select(i => new ProductImageDto(i.ImageId, i.ProductId, i.Url, i.SortOrder))
                .ToList());
    }

    private static void UpsertCategoryTranslation(Category category, string lang, string name)
    {
        var translation = category.Translations.FirstOrDefault(t => t.Lang == lang);
        if (translation is null)
        {
            category.Translations.Add(new CategoryTranslation { Lang = lang, Name = name });
        }
        else
        {
            translation.Name = name;
        }
    }

    private static void UpsertProductTranslation(Product product, string lang, string name, string? description)
    {
        var normalizedDesc = string.IsNullOrWhiteSpace(description) ? null : description.Trim();
        var translation = product.Translations.FirstOrDefault(t => t.Lang == lang);
        if (translation is null)
        {
            product.Translations.Add(new ProductTranslation
            {
                Lang = lang,
                Name = name,
                Description = normalizedDesc
            });
        }
        else
        {
            translation.Name = name;
            translation.Description = normalizedDesc;
        }
    }
}
