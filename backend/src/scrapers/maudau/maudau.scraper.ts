import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import * as cheerio from 'cheerio';
import { ICategoryScraper } from 'src/scrapers/category-scraper.interface';
import { Product } from 'src/products/types/product/product';

const MAUDAU_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
  'Accept-Language': 'uk-UA,uk;q=0.9',
};

type RscOffer = {
  price: number;
  old_price: number;
  discount_percentage: number;
};

function parseMaudauPrice(raw: string): number | null {
  const cleaned = raw
    .replace(/₴/g, '')
    .replace(/\s|&nbsp;/g, '')
    .replace(',', '.')
    .trim();
  const value = parseFloat(cleaned);
  return Number.isFinite(value) ? value : null;
}

function slugFromProductHref(href: string | undefined): string | null {
  if (!href) return null;
  const match = href.match(/\/product\/([^/?#]+)/);
  return match?.[1] ?? null;
}

function parseMaudauRscOffers(html: string): Map<string, RscOffer> {
  const map = new Map<string, RscOffer>();
  const marker = '\\"product\\":{';
  let idx = 0;

  while ((idx = html.indexOf(marker, idx)) !== -1) {
    const chunk = html.slice(idx, idx + 5000);
    const slug = chunk.match(/\\"slug\\":\\"([^\\]+)\\"/)?.[1];
    const offerRaw = chunk.match(/\\"offer\\":\{([^}]+)\}/)?.[1];
    idx += marker.length;

    if (!slug || !offerRaw) continue;

    try {
      const offer = JSON.parse(
        `{${offerRaw.replace(/\\"/g, '"')}}`,
      ) as RscOffer;

      if (offer.discount_percentage > 0 && offer.old_price > offer.price) {
        map.set(slug, offer);
      }
    } catch {
      /* skip malformed chunk */
    }
  }

  return map;
}

function resolveDiscount(
  badgeText: string,
  oldPrice: number | null,
  price: number | null,
): string | null {
  const fromBadge = badgeText.replace('%', '').trim();
  if (fromBadge) {
    const digits = fromBadge.match(/-?\d+/)?.[0];
    if (digits) return digits.replace('-', '');
  }

  if (oldPrice && price && oldPrice > price) {
    return String(Math.round((1 - price / oldPrice) * 100));
  }

  return null;
}

@Injectable()
export class MaudauScraper implements ICategoryScraper {
  private readonly logger = new Logger(MaudauScraper.name);

  constructor(private configService: ConfigService) {}

  async scrapeCategoryPage(input: string): Promise<Product[]> {
    try {
      const baseUrl = this.configService.get<string>('MAUDAU_URL');
      const query = new URLSearchParams({ text: input }).toString();
      const url = `${baseUrl}/search?${query}`;

      const { data: html } = await axios.get(url, { headers: MAUDAU_HEADERS });
      const $ = cheerio.load(html);
      const rscOffers = parseMaudauRscOffers(html);
      const inputLower = input.toLowerCase();

      const products = $('ul[data-testid="products"] > li')
        .toArray()
        .reduce<Product[]>((acc, element) => {
          if (acc.length >= 10) return acc;

          const productName = $(element)
            .find('[data-testid="productName"]')
            .text()
            .trim();

          if (!productName.toLowerCase().includes(inputLower)) {
            return acc;
          }

          const href = $(element)
            .find('[data-testid="productName"]')
            .attr('href');
          const fullLink = href
            ? href.startsWith('http')
              ? href
              : `${baseUrl}${href}`
            : '';

          const badgeText = $(element)
            .find('[data-slot="badge"]:not([data-testid])')
            .text();

          let oldPrice = parseMaudauPrice(
            $(element).find('[data-testid="productFullPrice"]').text(),
          );
          let price = parseMaudauPrice(
            $(element).find('[data-testid="finalPrice"]').text(),
          );

          let discount = resolveDiscount(badgeText, oldPrice, price);

          if (!discount) {
            const slug = slugFromProductHref(href);
            const offer = slug ? rscOffers.get(slug) : undefined;
            if (offer) {
              price = offer.price / 100;
              oldPrice = offer.old_price / 100;
              discount = String(offer.discount_percentage);
            }
          }

          if (!discount || price === null || oldPrice === null) return acc;

          acc.push({
            name: productName,
            link: fullLink,
            oldPrice,
            price,
            discount,
          });

          return acc;
        }, []);

      return products;
    } catch (err) {
      this.logger.warn(
        `scrape failed for "${input}": ${err instanceof Error ? err.message : err}`,
      );
      return [];
    }
  }
}
