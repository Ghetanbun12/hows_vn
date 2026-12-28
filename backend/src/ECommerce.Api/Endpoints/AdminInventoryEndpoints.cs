using ECommerce.Api.Contracts;
using ECommerce.Api.Data;
using ECommerce.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Api.Endpoints;

public static class AdminInventoryEndpoints
{
    private static readonly HashSet<string> ValidStoreTypes = ["store", "stockist", "warehouse"];

    public static IEndpointRouteBuilder MapAdminInventoryEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/admin");

        group.MapGet("/stores", async (AppDbContext db, CancellationToken ct) =>
        {
            var stores = await db.Stores
                .AsNoTracking()
                .OrderBy(s => s.StoreId)
                .Select(s => new StoreDto(s.StoreId, s.Name, s.Address, s.CountryCode, s.Type))
                .ToListAsync(ct);

            return Results.Ok(stores);
        });

        group.MapPost("/stores", async (SaveStoreRequest req, AppDbContext db, CancellationToken ct) =>
        {
            if (string.IsNullOrWhiteSpace(req.Name) || string.IsNullOrWhiteSpace(req.Address))
            {
                return Results.BadRequest(new { message = "Store name and address are required." });
            }

            var type = req.Type.Trim().ToLowerInvariant();
            if (!ValidStoreTypes.Contains(type))
            {
                return Results.BadRequest(new { message = "Invalid store type. Allowed: store, stockist, warehouse." });
            }

            var countryCode = string.IsNullOrWhiteSpace(req.CountryCode) ? "VN" : req.CountryCode.Trim().ToUpperInvariant();
            if (countryCode.Length != 2)
            {
                return Results.BadRequest(new { message = "CountryCode must be 2 characters." });
            }

            var store = new Store
            {
                Name = req.Name.Trim(),
                Address = req.Address.Trim(),
                CountryCode = countryCode,
                Type = type
            };

            db.Stores.Add(store);
            await db.SaveChangesAsync(ct);

            return Results.Created($"/api/admin/stores/{store.StoreId}", new StoreDto(
                store.StoreId, store.Name, store.Address, store.CountryCode, store.Type));
        });

        group.MapGet("/inventory", async (
            int? storeId,
            int? productId,
            string? search,
            AppDbContext db,
            CancellationToken ct) =>
        {
            var query = db.Inventories
                .AsNoTracking()
                .Include(i => i.Store)
                .Include(i => i.Variant)
                    .ThenInclude(v => v.Size)
                .Include(i => i.Variant)
                    .ThenInclude(v => v.Product)
                        .ThenInclude(p => p.Translations)
                .AsQueryable();

            if (storeId.HasValue)
            {
                query = query.Where(i => i.StoreId == storeId.Value);
            }

            if (productId.HasValue)
            {
                query = query.Where(i => i.Variant.ProductId == productId.Value);
            }

            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim();
                query = query.Where(i =>
                    i.Variant.Sku.Contains(term) ||
                    i.Variant.Product.StyleCode.Contains(term) ||
                    i.Variant.Product.Translations.Any(t => t.Name.Contains(term)));
            }

            var rows = await query
                .OrderBy(i => i.Store.Name)
                .ThenBy(i => i.Variant.Product.StyleCode)
                .ThenBy(i => i.Variant.Size.SortOrder)
                .ToListAsync(ct);

            var result = rows.Select(i => new InventoryItemDto(
                i.StoreId,
                i.Store.Name,
                i.Store.Type,
                i.VariantId,
                i.Variant.Sku,
                i.Variant.ProductId,
                i.Variant.Product.Translations.FirstOrDefault(t => t.Lang == "vi")?.Name ?? i.Variant.Product.Slug,
                i.Variant.Product.StyleCode,
                i.Variant.Product.ColorName,
                i.Variant.Size.Code,
                i.OnHand,
                i.Reserved,
                i.OnHand - i.Reserved));

            return Results.Ok(result);
        });

        group.MapPut("/inventory", async (UpsertInventoryRequest req, AppDbContext db, CancellationToken ct) =>
        {
            if (req.OnHand < 0)
            {
                return Results.BadRequest(new { message = "OnHand must be >= 0." });
            }

            if (!await db.Stores.AnyAsync(s => s.StoreId == req.StoreId, ct))
            {
                return Results.BadRequest(new { message = "Store does not exist." });
            }

            if (!await db.ProductVariants.AnyAsync(v => v.VariantId == req.VariantId, ct))
            {
                return Results.BadRequest(new { message = "Product variant does not exist." });
            }

            var inventory = await db.Inventories
                .FirstOrDefaultAsync(i => i.StoreId == req.StoreId && i.VariantId == req.VariantId, ct);

            int delta;
            string txType;

            if (inventory is null)
            {
                inventory = new Inventory
                {
                    StoreId = req.StoreId,
                    VariantId = req.VariantId,
                    OnHand = req.OnHand,
                    Reserved = 0
                };
                db.Inventories.Add(inventory);
                delta = req.OnHand;
                txType = "import";
            }
            else
            {
                if (req.OnHand < inventory.Reserved)
                {
                    return Results.BadRequest(new { message = $"OnHand ({req.OnHand}) cannot be less than Reserved ({inventory.Reserved})." });
                }

                delta = req.OnHand - inventory.OnHand;
                txType = delta > 0 ? "import" : "adjust";
                inventory.OnHand = req.OnHand;
            }

            if (delta != 0)
            {
                db.InventoryTransactions.Add(new InventoryTransaction
                {
                    StoreId = req.StoreId,
                    VariantId = req.VariantId,
                    Quantity = delta,
                    Type = txType
                });
            }

            await db.SaveChangesAsync(ct);

            var updated = await db.Inventories
                .AsNoTracking()
                .Include(i => i.Store)
                .Include(i => i.Variant)
                    .ThenInclude(v => v.Size)
                .Include(i => i.Variant)
                    .ThenInclude(v => v.Product)
                        .ThenInclude(p => p.Translations)
                .FirstAsync(i => i.StoreId == req.StoreId && i.VariantId == req.VariantId, ct);

            return Results.Ok(new InventoryItemDto(
                updated.StoreId,
                updated.Store.Name,
                updated.Store.Type,
                updated.VariantId,
                updated.Variant.Sku,
                updated.Variant.ProductId,
                updated.Variant.Product.Translations.FirstOrDefault(t => t.Lang == "vi")?.Name ?? updated.Variant.Product.Slug,
                updated.Variant.Product.StyleCode,
                updated.Variant.Product.ColorName,
                updated.Variant.Size.Code,
                updated.OnHand,
                updated.Reserved,
                updated.OnHand - updated.Reserved));
        });

        return app;
    }
}
