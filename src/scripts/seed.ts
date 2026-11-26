import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'
import { seedPortfolio } from '../lib/portfolio/seedPortfolio'

async function main() {
  const payload = await getPayload({ config })
  await seedPortfolio({ payload })
  process.exit(0)
}

main().catch((err) => {
  console.error('Failed to seed portfolio:', err)
  process.exit(1)
})

