import { formatCatalogSummary, syncCatalog } from '../bootstrap/catalog.js';
import { parseCliArgs, runCli } from './run.js';

const USAGE = 'Pemakaian: node dist/cli/sync-catalog.js';

await runCli(USAGE, async (prisma) => {
  parseCliArgs({});
  console.log(formatCatalogSummary(await syncCatalog(prisma)));
});
