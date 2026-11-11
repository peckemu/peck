import { S3Client, type S3File } from 'bun'

import { inject, injectable } from '@needle-di/core'

import { type Config } from '../../../config/index.ts'
import { ConfigToken } from '../../../tokens/index.ts'

/**
 * Keeps badge icons in the bucket
 * @class
 */
@injectable()
export class BadgeIcons {
  /**
   * The bucket, or null
   */
  private readonly client: S3Client | null

  /**
   * Connects to the bucket
   */
  public constructor() {
    const { bucket } = inject<Config>(ConfigToken)

    this.client = bucket.name
      ? new S3Client({
          bucket: bucket.name,
          region: bucket.region,
          accessKeyId: bucket.accessKeyId,
          secretAccessKey: bucket.secretAccessKey,
          ...(bucket.endpoint ? { endpoint: bucket.endpoint } : {}),
        })
      : null
  }

  /**
   * Whether a bucket is set up
   */
  public get ready(): boolean {
    return this.client !== null
  }

  /**
   * Uploads an icon
   * @param name file name it is kept under
   * @param bytes the picture
   * @param type its content type
   */
  public async put(
    name: string,
    bytes: Uint8Array,
    type: string,
  ): Promise<void> {
    if (!this.client) throw new Error('No bucket is set up')

    await this.client.write(BadgeIcons.key(name), bytes, { type })
  }

  /**
   * Finds an icon, or null
   * @param name file name it is kept under
   */
  public file(name: string): S3File | null {
    return this.client?.file(BadgeIcons.key(name)) ?? null
  }

  /**
   * Deletes an icon
   * @param name file name it is kept under
   */
  public async remove(name: string): Promise<void> {
    await this.client?.delete(BadgeIcons.key(name))
  }

  /**
   * Path in the bucket
   * @param name file name it is kept under
   */
  private static key(name: string): string {
    return `badges/${name}`
  }
}
