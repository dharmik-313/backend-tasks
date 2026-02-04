import Redis from "ioredis";
import config from "../config/config";

const redis = new Redis();

export function composeKey(
  resource: string,
  limit: number = 10,
  offset: number = 0,
) {
  return `${resource}:${limit}:${offset}`;
}

export async function incrPopularity(
  key: string,
  ttl: number = config.caching.popularity_ttl,
) {
  try {
    const popularityKey = `popularity:${key}`;

    const count = await redis.incr(popularityKey);

    if (count == 1) await redis.expire(popularityKey, ttl);

    return count;
  } catch (error) {
    throw error;
  }
}

export async function isPopular(key: string) {
  try {
    const popularityKey = `popularity:${key}`;

    const count = Number(await redis.get(popularityKey));

    return count >= config.caching.popularity_threshold;
  } catch (error) {
    throw error;
  }
}

export async function inValidateCache(...keys: string[]) {
  try {
    await redis.del(keys);
  } catch (error) {
    throw error;
  }
}

export async function getCache(key: string) {
  try {
    const value = await redis.hgetall(key);

    if (!value.data) return false;

    // const value = await redis.get(key);
    const parse = JSON.parse(value.data);

    if (Number(value.trackPopularity)) {
      const popularity = await incrPopularity(key);

      if (popularity < config.caching.popularity_threshold) return parse;

      await redis.expire(key, config.caching.popular_ttl);
    }

    return parse;
  } catch (error) {
    throw error;
  }
}

export async function setCache(
  key: string,
  data: object,
  {
    ttl = config.caching.default_ttl,
    trackPopularity = 0,
  }: { ttl?: number; trackPopularity?: 1 | 0 } = {},
) {
  try {
    // await redis.setex(key, ttl, JSON.stringify(data));
    await redis.hset(key, {
      data: JSON.stringify(data),
    });

    await redis.hsetnx(key, "trackPopularity", trackPopularity);

    await redis.expire(key, ttl);

    return true;
  } catch (error) {
    throw error;
  }
}

// export async function setHashCache(
//   key: string,
//   data: object,
//   ttl: number = config.caching.default_ttl,
//   trackPopularity: boolean = false,
// ) {
//   try {
//     await redis.hset(key, { data: JSON.stringify(data), trackPopularity });
//     await redis.expire(key, ttl);

//     return true;
//   } catch (error) {
//     throw error;
//   }
// }
