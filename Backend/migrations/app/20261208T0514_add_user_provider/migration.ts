#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/017597cd47c55d27160985a686150ff8026e75198b6488470d4958b7bc004bd9/contract';
import endContract from '../../snapshots/017597cd47c55d27160985a686150ff8026e75198b6488470d4958b7bc004bd9/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/7d497ed24928a517588496cabf7c87efbd868df18d97fca8cfa30aad63c443ca/contract';
import startContract from '../../snapshots/7d497ed24928a517588496cabf7c87efbd868df18d97fca8cfa30aad63c443ca/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('provider', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
