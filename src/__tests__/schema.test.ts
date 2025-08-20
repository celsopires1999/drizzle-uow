import { db } from "@/db"
import { agreements, services } from "@/db/schema"
import { sql } from "drizzle-orm"

describe("Database Schema Tests", () => {
    beforeEach(async () => {
        await db.execute(sql`TRUNCATE TABLE ${agreements}, ${services} CASCADE`)
    })

    describe("Agreements Table", () => {
        it("should create an agreement successfully", async () => {
            const newAgreement = {
                year: 2025,
                code: "TEST001",
                name: "Test Agreement",
                description: "Test Description",
            }

            const result = await db
                .insert(agreements)
                .values(newAgreement)
                .returning()

            expect(result[0]).toMatchObject({
                ...newAgreement,
                agreementId: expect.any(String),
                createdAt: expect.any(Date),
                updatedAt: expect.any(Date),
            })
        })
    })

    describe("Services Table", () => {
        let agreementId: string

        beforeEach(async () => {
            // Create a test agreement for services
            const [agreement] = await db
                .insert(agreements)
                .values({
                    year: 2025,
                    code: "TEST001",
                    name: "Test Agreement",
                    description: "Test Description",
                })
                .returning()

            agreementId = agreement.agreementId
        })

        it("should create a service successfully", async () => {
            const newService = {
                agreementId,
                name: "Test Service",
                description: "Test Service Description",
                runAmount: "100.50",
                chgAmount: "50.25",
            }

            const result = await db
                .insert(services)
                .values(newService)
                .returning()

            expect(result[0]).toMatchObject({
                ...newService,
                serviceId: expect.any(String),
                createdAt: expect.any(Date),
                updatedAt: expect.any(Date),
            })
        })

        it("should enforce unique constraint on agreementId and name", async () => {
            const service = {
                agreementId,
                name: "Test Service",
                description: "Test Service Description",
                runAmount: "100.50",
                chgAmount: "50.25",
            }

            await db.insert(services).values(service)

            // Attempting to insert the same service name for the same agreement should fail
            await expect(db.insert(services).values(service)).rejects.toThrow()
        })

        it("should enforce foreign key constraint", async () => {
            const invalidService = {
                agreementId: "00000000-0000-0000-0000-000000000000",
                name: "Test Service",
                description: "Test Service Description",
                runAmount: "100.50",
                chgAmount: "50.25",
            }

            // Attempting to insert a service with non-existent agreementId should fail
            await expect(
                db.insert(services).values(invalidService)
            ).rejects.toThrow()
        })
    })
})
