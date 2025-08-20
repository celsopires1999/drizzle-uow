import * as schema from "@/db/schema"
import { config } from "dotenv"
import { drizzle, NodePgDatabase } from "drizzle-orm/node-postgres"

config({ path: ".env.test" })

const db = drizzle(process.env.DATABASE_URL!, { schema })

export { db }
export type DB = NodePgDatabase<typeof schema>
