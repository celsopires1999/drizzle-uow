import { Agreement } from "@/core/domain/entities/agreement"
import { AgreementRepository } from "@/core/domain/repositories/agreement.repository"
import { DB, db } from "@/db"
import { agreements, services } from "@/db/schema"
import { sql } from "drizzle-orm"
import { AgreementDrizzleRepository } from "../agreement-drizzle.repository"
import { UnitOfWorkDrizzle } from "../unit-of-work-drizzle"

describe("AgreementDrizzleRepository", () => {
    const repositoryFactories = {
        agreement: (db: DB) => new AgreementDrizzleRepository(db),
    }

    const uow = new UnitOfWorkDrizzle(db, repositoryFactories)

    beforeEach(async () => {
        await db.execute(sql`TRUNCATE TABLE ${agreements}, ${services} CASCADE`)
    })

    it("should create an agreement successfully", async () => {
        const newAgreement = Agreement.create({
            year: 2025,
            code: "TEST001",
            name: "Test Agreement",
            description: "Test Description",
        })

        const result = await uow.execute(async (uow) => {
            const agreementRepo =
                uow.getRepository<AgreementRepository>("agreement")
            return agreementRepo.insert(newAgreement)
        })

        expect(result).toEqual(newAgreement.agreementId)
    })

    it("should find an agreement by id", async () => {
        const newAgreement = Agreement.create({
            year: 2025,
            code: "TEST001",
            name: "Test Agreement",
            description: "Test Description",
        })

        await uow.execute(async (uow) => {
            const agreementRepo =
                uow.getRepository<AgreementRepository>("agreement")
            await agreementRepo.insert(newAgreement)
        })
        const foundAgreement = await uow.execute(async (uow) => {
            const agreementRepo =
                uow.getRepository<AgreementRepository>("agreement")
            return agreementRepo.findById(newAgreement.agreementId)
        })

        expect(foundAgreement).toEqual(newAgreement)
    })

    it("should find an agreement by id without using UnitOfWorkDrizzle", async () => {
        const newAgreement = Agreement.create({
            year: 2025,
            code: "TEST001",
            name: "Test Agreement",
            description: "Test Description",
        })

        await db.transaction(async (tx) => {
            const agreementRepository = new AgreementDrizzleRepository(tx)

            await agreementRepository.insert(newAgreement)
        })

        const agreementRepository = new AgreementDrizzleRepository(db)
        const foundAgreement = await agreementRepository.findById(
            newAgreement.agreementId
        )
        expect(foundAgreement).toEqual(newAgreement)
    })

    it("should not find a non-existent agreement", async () => {
        const foundAgreement = await uow.execute(async (uow) => {
            const agreementRepo =
                uow.getRepository<AgreementRepository>("agreement")

            return agreementRepo.findById(
                "00000000-0000-0000-0000-000000000000"
            )
        })

        expect(foundAgreement).toBeNull()
    })
})
