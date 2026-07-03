declare module 'sql.js' {
  export interface SqlJsStatic {
    Database: new (data?: ArrayBuffer | ArrayLike<number>) => Database;
  }

  export interface Database {
    run(sql: string, params?: any[]): void;
    exec(sql: string): QueryExecResult[];
    prepare(sql: string): Statement;
    getRowsModified(): number;
    export(): Uint8Array;
  }

  export interface Statement {
    bind(params: any[]): Statement;
    step(): boolean;
    get(): any[];
    getColumnNames(): string[];
    free(): void;
  }

  export interface QueryExecResult {
    columns: string[];
    values: any[][];
  }

  const initSqlJs: () => Promise<SqlJsStatic>;
  export default initSqlJs;
}
