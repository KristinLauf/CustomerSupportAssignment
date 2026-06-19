import { chunk } from '../utils/helpers.js'

export async function processBatches(ticketIds, apiFn, options = {}) {
  const { batchSize = 20, onProgress } = options

  const uniqueIds = [...new Set(ticketIds)]
  const batches = chunk(uniqueIds, batchSize)
  const totalBatches = batches.length
  const allResults = []
  let succeeded = 0
  let failed = 0

  for (let i = 0; i < batches.length; i++) {
    const batch = batches[i]
    const response = await apiFn(batch)

    if (response.results) {
      allResults.push(...response.results)
      succeeded += response.summary?.succeeded || 0
      failed += response.summary?.failed || 0
    }

    onProgress?.({
      completedBatches: i + 1,
      totalBatches,
      processedCount: allResults.length,
      totalCount: uniqueIds.length,
      results: [...allResults],
    })
  }

  const processedSet = new Set(allResults.map(r => r.ticketId))
  if (processedSet.size !== uniqueIds.length) {
    console.warn(
      `Batch integrity warning: expected ${uniqueIds.length} results, got ${processedSet.size}`
    )
  }

  return {
    operationId: `batch-${Date.now().toString(36)}`,
    results: allResults,
    summary: {
      total: allResults.length,
      succeeded,
      failed,
    },
  }
}
