import "reflect-metadata";

import { Test } from "@nestjs/testing";
import { DefaultProductTaxonomyInitializer } from "../src/default-product-taxonomy.initializer";
import { MEDIA_SERVICE } from "../src/media-client.module";
import { PrismaService } from "../src/prisma.service";
import { ProductServiceImpl } from "../src/product/product.service";
import { SETTINGS_SERVICE } from "../src/settings-client.module";
import { TAXONOMY_SERVICE } from "../src/taxonomy-client.module";
import { TaxonomyService } from "../src/taxonomy/taxonomy.service";

describe("Product decorator injection", () => {
  it("resolves interface-typed clients through their explicit tokens", async () => {
    const client = { getService: jest.fn() };
    const moduleRef = await Test.createTestingModule({
      providers: [
        ProductServiceImpl,
        TaxonomyService,
        DefaultProductTaxonomyInitializer,
        { provide: PrismaService, useValue: {} },
        { provide: TAXONOMY_SERVICE, useValue: client },
        { provide: SETTINGS_SERVICE, useValue: client },
        { provide: MEDIA_SERVICE, useValue: client },
      ],
    }).compile();

    try {
      expect(moduleRef.get(ProductServiceImpl)).toBeInstanceOf(
        ProductServiceImpl,
      );
      expect(moduleRef.get(TaxonomyService)).toBeInstanceOf(TaxonomyService);
      expect(moduleRef.get(DefaultProductTaxonomyInitializer)).toBeInstanceOf(
        DefaultProductTaxonomyInitializer,
      );
      expect(client.getService).not.toHaveBeenCalled();
    } finally {
      await moduleRef.close();
    }
  });
});
