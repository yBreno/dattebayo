const AppError = require('../errors/appError');
const { cleanText, toNinjaData } = require('./externalCharacter');
const { isExternalId, indexRelations, characterLink, clanVillage } = require('./externalRelations');

const maxReportedErrors = 30;

function collectionStats() {
  return { received: 0, imported: 0, skipped: 0, failed: 0, paginationComplete: false };
}

function optionalText(record, fields) {
  return Object.fromEntries(fields.map(field => [field, cleanText(record[field])])
    .filter(([, value]) => value));
}

function createBulkImportService({ dattebayoClient, villageService, clanService, ninjaService,
  villageRepository, clanRepository, ninjaRepository }) {
  let importing = false;

  async function importAll() {
    if (importing) throw new AppError('IMPORT_IN_PROGRESS', 'Já existe uma importação em massa em andamento.');
    importing = true;

    const result = {
      villages: collectionStats(), clans: collectionStats(), ninjas: collectionStats(),
      linksEstablished: 0, linksUnresolved: 0, errorCount: 0, errors: [],
    };

    function reportError(details) {
      result.errorCount++;
      if (result.errors.length < maxReportedErrors) result.errors.push(details);
    }

    async function importCollection({ source, target, repository, service, map, linkFields = [], catalog = false }) {
      const stats = result[target];
      const records = [];
      const localIds = new Map();
      let validCatalog = true;
      let page = 1;

      try {
        for await (const entries of dattebayoClient.listPages(source)) {
          for (const entry of entries) {
            stats.received++;
            const externalId = entry?.id;
            const validId = isExternalId(externalId);
            if (!validId || !cleanText(entry.name)) {
              validCatalog = false;
              stats.failed++;
              reportError({ collection: target, scope: 'record', ...(validId ? { externalId } : {}),
                code: 'INVALID_EXTERNAL_RECORD', message: 'Registro externo sem ID ou nome válido.' });
              continue;
            }
            if (catalog) records.push(entry);

            try {
              let local = await repository.findByExternalId(externalId);
              if (local) {
                stats.skipped++;
              } else {
                const data = map(entry);
                try {
                  local = await service.create(data);
                  stats.imported++;
                  for (const field of linkFields) {
                    if (data[field] === undefined) result.linksUnresolved++;
                    else result.linksEstablished++;
                  }
                } catch (error) {
                  if (error.code !== 'DUPLICATE_EXTERNAL_ID') throw error;
                  // Outra operação pode gravar o registro entre a consulta e a criação.
                  local = catalog ? await repository.findByExternalId(externalId) : null;
                  stats.skipped++;
                }
              }
              if (catalog && local) localIds.set(externalId, String(local._id));
            } catch (error) {
              stats.failed++;
              reportError({ collection: target, scope: 'record', externalId, code: 'PERSISTENCE_FAILURE',
                message: error instanceof AppError ? error.message : 'Não foi possível gravar o registro local.' });
            }
          }
          page++;
        }
        stats.paginationComplete = true;
      } catch (error) {
        if (!(error instanceof AppError) || !['EXTERNAL_FAILURE', 'EXTERNAL_TIMEOUT'].includes(error.code)) throw error;
        reportError({ collection: target, scope: 'page', page, code: error.code, message: error.message });
      }

      return { records, localIds, complete: stats.paginationComplete && validCatalog };
    }

    try {
      const villages = indexRelations(await importCollection({
        source: 'villages', target: 'villages', repository: villageRepository, service: villageService,
        catalog: true, map: entry => ({
          externalId: entry.id, name: cleanText(entry.name), ...optionalText(entry, ['country', 'leader']),
        }),
      }));
      const clans = indexRelations(await importCollection({
        source: 'clans', target: 'clans', repository: clanRepository, service: clanService,
        catalog: true, linkFields: ['villageId'], map: entry => {
          const villageId = clanVillage(villages, entry);
          return { externalId: entry.id, name: cleanText(entry.name), ...optionalText(entry, ['ability']),
            ...(villageId === undefined ? {} : { villageId }) };
        },
      }));
      await importCollection({
        source: 'characters', target: 'ninjas', repository: ninjaRepository, service: ninjaService,
        linkFields: ['villageId', 'clanId'], map: entry => {
          const villageId = characterLink(villages, entry.id, entry.personal?.affiliation);
          const clanId = characterLink(clans, entry.id, entry.personal?.clan);
          return { ...toNinjaData(entry), ...(villageId === undefined ? {} : { villageId }),
            ...(clanId === undefined ? {} : { clanId }) };
        },
      });

      const collections = [result.villages, result.clans, result.ninjas];
      result.totalImported = collections.reduce((sum, stats) => sum + stats.imported, 0);
      result.totalSkipped = collections.reduce((sum, stats) => sum + stats.skipped, 0);
      result.totalFailed = collections.reduce((sum, stats) => sum + stats.failed, 0);
      result.status = 'completed';
      if (result.errorCount > 0) {
        result.status = result.totalImported + result.totalSkipped > 0 ? 'partial' : 'failed';
      }
      return result;
    } finally {
      importing = false;
    }
  }

  return { importAll };
}

module.exports = createBulkImportService;
