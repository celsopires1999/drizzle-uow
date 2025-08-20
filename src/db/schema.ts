import {
    decimal,
    integer,
    pgTable,
    text,
    timestamp,
    unique,
    uuid,
    varchar,
} from "drizzle-orm/pg-core"

export const agreements = pgTable(
    "agreements",
    {
        agreementId: uuid("agreement_id").defaultRandom().primaryKey(),
        year: integer("year").notNull(),
        code: varchar("code").notNull(),
        name: varchar("name").notNull(),
        description: text("description").notNull(),
        createdAt: timestamp("created_at").notNull().defaultNow(),
        updatedAt: timestamp("updated_at")
            .notNull()
            .defaultNow()
            .$onUpdate(() => new Date()),
    },
    (t) => [unique().on(t.year, t.code, t.createdAt)]
)

export const services = pgTable(
    "services",
    {
        serviceId: uuid("service_id").defaultRandom().primaryKey(),
        agreementId: uuid("agreement_id")
            .notNull()
            .references(() => agreements.agreementId),
        name: varchar("name").notNull(),
        description: text("description").notNull(),
        runAmount: decimal("run_amount", { precision: 12, scale: 2 }).notNull(),
        chgAmount: decimal("chg_amount", { precision: 12, scale: 2 }).notNull(),

        createdAt: timestamp("created_at").notNull().defaultNow(),
        updatedAt: timestamp("updated_at")
            .notNull()
            .defaultNow()
            .$onUpdate(() => new Date()),
    },
    (t) => [unique().on(t.agreementId, t.name)]
)
