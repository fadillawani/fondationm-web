import { useQuery } from '@tanstack/react-query'
import { api, unwrap } from '../../../api/client'
import { FETCH_PAGE_SIZE, fetchAllPages } from '../../../api/paging'
import type { Sector } from '../../../lib/referenceData'
import { readAccount } from '../accounts'

/**
 * Secteur de chaque intervenant validé (F16, décision 151) : `GET /api/foundation/accounts?role=SPEAKER&status=VALIDATED`,
 * toutes les pages. Les réponses des rencontres et des retours ne portent pas le secteur ; l'identifiant du compte est
 * celui de l'intervenant des rencontres. Clé sous `['foundation', 'accounts']` : rechargée après une validation.
 */
export function useSpeakerSectors() {
  return useQuery({
    queryKey: ['foundation', 'accounts', 'secteurs'],
    queryFn: async () => {
      const accounts = await fetchAllPages(
        (page) =>
          unwrap(
            api.GET('/api/foundation/accounts', { params: { query: { role: 'SPEAKER', status: 'VALIDATED', page, size: FETCH_PAGE_SIZE } } }),
          ),
        readAccount,
      )
      const sectors = new Map<string, Sector>()
      for (const account of accounts.items) {
        if (account.details?.kind === 'speaker' && account.details.sector !== null) sectors.set(account.id, account.details.sector)
      }
      return { sectors, truncated: accounts.truncated }
    },
  })
}
