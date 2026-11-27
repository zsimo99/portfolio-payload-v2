import * as migration_20261127_171944_portfolio_content from './20261127_171944_portfolio_content'

export const migrations = [
  {
    up: migration_20261127_171944_portfolio_content.up,
    down: migration_20261127_171944_portfolio_content.down,
    name: '20261127_171944_portfolio_content',
  },
]
