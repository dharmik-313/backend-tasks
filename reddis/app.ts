import Redis from "ioredis";

const redis = new Redis();

function fetchData(url: string, timeMs: number) {
  return new Promise((resolve, reject) => {
    setTimeout(async () => {
      try {
        const res = await fetch(url);
        const json = await res.json();

        resolve(json);
      } catch (err) {
        reject(err);
      }
    }, timeMs);
  });
}

async function getData(url: string) {
  try {
    const cachedData = await redis.get(url);

    if (cachedData) {
      await redis.incr(url);
      return { data: JSON.parse(cachedData), cache: true };
    }

    const data = await fetchData(url, 1000);

    await redis.setex(url, 5, JSON.stringify(data));

    return { data, cache: false };
  } catch (err) {
    throw err;
  }
}

getData("https://jsonplaceholder.typicode.com/users/1")
  .then((data) => console.log(data.cache))
  .catch((err) => console.log(err));
getData("https://jsonplaceholder.typicode.com/posts/1")
  .then((data) => console.log(data.cache))
  .catch((err) => console.log(err));

setTimeout(() => {
  getData("https://jsonplaceholder.typicode.com/users/1")
    .then((data) => console.log(data.cache))
    .catch((err) => console.log(err));
}, 1000);
