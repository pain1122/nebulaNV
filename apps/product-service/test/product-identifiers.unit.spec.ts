import { ConflictException } from "@nestjs/common";
import type { ClientGrpc } from "@nestjs/microservices";
import { of } from "rxjs";
import type { PrismaService } from "../src/prisma.service";
import {
  Prisma,
  ProductStatus,
  ProductSelectionMode,
  type Product,
} from "../src/generated/prisma/client";
import { ProductServiceImpl } from "../src/product/product.service";

const CATEGORY_ID = "11111111-1111-4111-8111-111111111111";
const previousServiceName = process.env.SVC_NAME;
const previousOutboundKeys = process.env.S2S_OUTBOUND_KEYS;

function client(service: object): ClientGrpc {
  return {
    getService: jest.fn().mockReturnValue(service),
  } as unknown as ClientGrpc;
}

function product(overrides: Partial<Product> = {}): Product {
  return {
    id: "product-1",
    slug: "desk-chair",
    title: "Desk Chair",
    description: "",
    excerpt: null,
    sku: "SKU-DESK-CHAIR",
    status: ProductStatus.DRAFT,
    selectionMode: ProductSelectionMode.BASE,
    price: new Prisma.Decimal(100),
    currency: "USD",
    thumbnailUrl: null,
    thumbnailMediaId: null,
    thumbnailTitle: null,
    thumbnailAlt: null,
    categoryId: CATEGORY_ID,
    brandId: null,
    tagIds: [],
    discountType: null,
    discountValue: null,
    discountActive: false,
    discountStart: null,
    discountEnd: null,
    model3dUrl: null,
    model3dFormat: null,
    model3dLiveView: false,
    model3dPosterUrl: null,
    vrPlanImageUrl: null,
    vrEnabled: false,
    metaTitle: null,
    metaDescription: null,
    metaKeywords: null,
    customSchema: null,
    noindex: false,
    isFeatured: false,
    featureSort: 0,
    promoTitle: null,
    promoBadge: null,
    promoActive: false,
    promoStart: null,
    promoEnd: null,
    tags: [],
    complementaryIds: [],
    trackInventory: false,
    stockQuantity: 0,
    version: 1,
    deletedAt: null,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
    ...overrides,
  };
}

function service(create: jest.Mock, update = jest.fn()): ProductServiceImpl {
  return new ProductServiceImpl(
    { product: { create, update } } as unknown as PrismaService,
    client({
      GetTaxonomy: jest.fn().mockReturnValue(
        of({
          data: {
            id: CATEGORY_ID,
            scope: "product",
            kind: "category.default",
          },
        }),
      ),
    }),
    client({
      GetString: jest.fn().mockReturnValue(of({ value: "USD", found: true })),
    }),
    client({}),
  );
}

const uniqueConflict = (field: "slug" | "sku") => ({
  code: "P2002",
  meta: { target: [field] },
});

const adapterUniqueConflict = (
  constraint: { index: string } | { fields: string[] },
) => ({
  code: "P2002",
  meta: {
    driverAdapterError: {
      cause: { kind: "UniqueConstraintViolation", constraint },
    },
  },
});

describe("product identifier conflicts", () => {
  beforeAll(() => {
    process.env.SVC_NAME = "product-service";
    process.env.S2S_OUTBOUND_KEYS = JSON.stringify({
      "taxonomy-service": {
        id: "product-taxonomy-test-v1",
        secret: "test-product-to-taxonomy-key-000000000001",
      },
      "settings-service": {
        id: "product-settings-test-v1",
        secret: "test-product-to-settings-key-000000000001",
      },
    });
  });

  afterAll(() => {
    if (previousServiceName === undefined) delete process.env.SVC_NAME;
    else process.env.SVC_NAME = previousServiceName;

    if (previousOutboundKeys === undefined)
      delete process.env.S2S_OUTBOUND_KEYS;
    else process.env.S2S_OUTBOUND_KEYS = previousOutboundKeys;
  });

  it.each([
    { source: "legacy target", error: uniqueConflict("slug") },
    {
      source: "PostgreSQL index",
      error: adapterUniqueConflict({ index: "Product_slug_key" }),
    },
  ])(
    "retries a generated slug collision with a deterministic suffix ($source)",
    async ({ error }) => {
      const create = jest
        .fn()
        .mockRejectedValueOnce(error)
        .mockResolvedValueOnce(
          product({ slug: "desk-chair-2", sku: "SKU-DESK-CHAIR-2" }),
        );

      await expect(
        service(create).create({
          title: "Desk Chair",
          price: 100,
          categoryId: CATEGORY_ID,
        }),
      ).resolves.toMatchObject({
        data: { slug: "desk-chair-2", sku: "SKU-DESK-CHAIR-2" },
      });

      expect(create.mock.calls.map(([call]) => call.data)).toEqual([
        expect.objectContaining({
          slug: "desk-chair",
          sku: "SKU-DESK-CHAIR",
        }),
        expect.objectContaining({
          slug: "desk-chair-2",
          sku: "SKU-DESK-CHAIR-2",
        }),
      ]);
    },
  );

  it.each([
    { source: "legacy target", error: uniqueConflict("sku") },
    {
      source: "PostgreSQL SKU reservation",
      error: adapterUniqueConflict({ index: "CatalogSku_pkey" }),
    },
  ])(
    "retries a generated SKU collision without changing the slug ($source)",
    async ({ error }) => {
      const create = jest
        .fn()
        .mockRejectedValueOnce(error)
        .mockResolvedValueOnce(product({ sku: "SKU-DESK-CHAIR-2" }));

      await service(create).create({
        title: "Desk Chair",
        price: 100,
        categoryId: CATEGORY_ID,
      });

      expect(create.mock.calls.map(([call]) => call.data)).toEqual([
        expect.objectContaining({
          slug: "desk-chair",
          sku: "SKU-DESK-CHAIR",
        }),
        expect.objectContaining({
          slug: "desk-chair",
          sku: "SKU-DESK-CHAIR-2",
        }),
      ]);
    },
  );

  it.each([
    {
      source: "legacy slug target",
      error: uniqueConflict("slug"),
      input: { slug: "reserved-slug" },
      message: "product_slug_conflict",
    },
    {
      source: "legacy SKU target",
      error: uniqueConflict("sku"),
      input: { sku: "RESERVED-SKU" },
      message: "product_sku_conflict",
    },
    {
      source: "PostgreSQL slug index",
      error: adapterUniqueConflict({ index: "Product_slug_key" }),
      input: { slug: "reserved-slug" },
      message: "product_slug_conflict",
    },
    {
      source: "PostgreSQL SKU index",
      error: adapterUniqueConflict({ index: "Product_sku_key" }),
      input: { sku: "RESERVED-SKU" },
      message: "product_sku_conflict",
    },
    {
      source: "PostgreSQL SKU reservation",
      error: adapterUniqueConflict({ index: "CatalogSku_pkey" }),
      input: { sku: "RESERVED-SKU" },
      message: "product_sku_conflict",
    },
    {
      source: "PostgreSQL slug field",
      error: adapterUniqueConflict({ fields: ["slug"] }),
      input: { slug: "reserved-slug" },
      message: "product_slug_conflict",
    },
  ])(
    "returns a stable conflict for an explicit duplicate ($source)",
    async ({ error, input, message }) => {
      const create = jest.fn().mockRejectedValue(error);

      await expect(
        service(create).create({
          title: "Desk Chair",
          price: 100,
          categoryId: CATEGORY_ID,
          ...input,
        }),
      ).rejects.toEqual(new ConflictException(message));
      expect(create).toHaveBeenCalledTimes(1);
    },
  );

  it("retains the generic conflict for an unknown PostgreSQL index", async () => {
    const create = jest
      .fn()
      .mockRejectedValue(
        adapterUniqueConflict({ index: "Unrelated_Product_slug_key" }),
      );

    await expect(
      service(create).create({
        title: "Desk Chair",
        price: 100,
        categoryId: CATEGORY_ID,
      }),
    ).rejects.toEqual(new ConflictException("product_unique_conflict"));
    expect(create).toHaveBeenCalledTimes(1);
  });

  it("normalizes patched slugs and trims patched SKUs", async () => {
    const update = jest
      .fn()
      .mockResolvedValue(product({ slug: "cafe-table", sku: "CAFE-TABLE-1" }));

    await service(jest.fn(), update).update(
      "product-1",
      {
        slug: "  Café Table  ",
        sku: "  CAFE-TABLE-1  ",
      },
      1,
    );

    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          slug: "cafe-table",
          sku: "CAFE-TABLE-1",
        }),
      }),
    );
  });

  it.each([
    { source: "legacy target", error: uniqueConflict("slug") },
    {
      source: "PostgreSQL index",
      error: adapterUniqueConflict({ index: "Product_slug_key" }),
    },
  ])(
    "maps a duplicate identifier on update to the same conflict contract ($source)",
    async ({ error }) => {
      const update = jest.fn().mockRejectedValue(error);

      await expect(
        service(jest.fn(), update).update(
          "product-1",
          { slug: "reserved-slug" },
          1,
        ),
      ).rejects.toEqual(new ConflictException("product_slug_conflict"));
    },
  );
});
