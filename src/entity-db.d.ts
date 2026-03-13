declare module "@babycommando/entity-db" {
  interface EntityDBConfig {
    vectorPath: string;
    model?: string;
  }

  export class EntityDB {
    dbPromise: Promise<any>;
    constructor(config: EntityDBConfig);
    insert(data: { text: string }): Promise<number>;
    insertBinary(data: { text: string }): Promise<number>;
    insertManualVectors(data: {
      embedding: number[];
      [key: string]: any;
    }): Promise<number>;
    update(key: string | number, data: Record<string, any>): Promise<void>;
    delete(key: number): Promise<void>;
    query(
      queryText: string,
      options?: { limit?: number }
    ): Promise<Array<Record<string, any>>>;
    queryBinary(
      queryText: string,
      options?: { limit?: number }
    ): Promise<Array<Record<string, any>>>;
    queryBinarySIMD(
      queryText: string,
      options?: { limit?: number }
    ): Promise<Array<Record<string, any>>>;
    queryManualVectors(
      queryVector: number[],
      options?: { limit?: number }
    ): Promise<Array<Record<string, any>>>;
  }
}
