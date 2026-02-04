import { Client } from "minio";
import config from "../config/config";

const client = new Client({
  endPoint: config.minio.endpoint,
  port: config.minio.port,
  accessKey: config.minio.accesskey,
  secretKey: config.minio.secretkey,
  useSSL: false,
});

const bucket = config.minio.buckets.blog_photos;

const publicPolicy = {
  Version: "2012-10-17",
  Statement: [
    {
      Effect: "Allow",
      Principal: "*",
      Action: ["s3:GetObject"],
      Resource: [`arn:aws:s3:::${bucket}/*`],
    },
  ],
};

async function init() {
  const exists = await client.bucketExists(bucket);

  if (!exists) await client.makeBucket(bucket);
  await client.setBucketPolicy(bucket, JSON.stringify(publicPolicy));
}

init();

export default client;
