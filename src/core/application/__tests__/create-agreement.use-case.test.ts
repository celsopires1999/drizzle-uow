import { AgreementRepository } from "@/core/domain/repositories/agreement.repository"
import { AgreementDrizzleRepository } from "@/core/infra/db/drizzle/agreement-drizzle.repository"
import { UnitOfWorkDrizzle } from "@/core/infra/db/drizzle/unit-of-work-drizzle"
import { DB, db } from "@/db"
import { agreements, services } from "@/db/schema"
import { sql } from "drizzle-orm"
import { CreateAgreementUseCase } from "../create-agreement.use-case"

describe("CreateAgreementUseCase", () => {
    const repositoryFactories = {
        agreement: (db: DB) => new AgreementDrizzleRepository(db),
    }

    const uow = new UnitOfWorkDrizzle(db, repositoryFactories)
    let useCase: CreateAgreementUseCase

    beforeEach(async () => {
        await db.execute(sql`TRUNCATE TABLE ${agreements}, ${services} CASCADE`)
        useCase = new CreateAgreementUseCase(uow)
    })

    it("should create an agreement successfully", async () => {
        const input = {
            year: 2025,
            code: "TEST001",
            name: "Test Agreement",
            description: "Test Description",
        }

        const agreementId = await useCase.execute(input)

        // Verify the agreement was created correctly
        const foundAgreement = await uow.execute(async (uow) => {
            const agreementRepo =
                uow.getRepository<AgreementRepository>("agreement")
            return agreementRepo.findById(agreementId)
        })

        expect(foundAgreement).toMatchObject({
            year: input.year,
            code: input.code,
            name: input.name,
            description: input.description,
        })
        expect(foundAgreement?.agreementId).toBe(agreementId)
    })

    it("should trim strings when creating an agreement", async () => {
        const input = {
            year: 2025,
            code: "  TEST001  ",
            name: "  Test Agreement  ",
            description: "  Test Description  ",
        }

        const agreementId = await useCase.execute(input)

        const foundAgreement = await uow.execute(async (uow) => {
            const agreementRepo =
                uow.getRepository<AgreementRepository>("agreement")
            return agreementRepo.findById(agreementId)
        })

        expect(foundAgreement).toMatchObject({
            year: input.year,
            code: input.code.trim(),
            name: input.name.trim(),
            description: input.description.trim(),
        })
    })

    it("should generate a unique agreementId for each agreement", async () => {
        const input1 = {
            year: 2025,
            code: "TEST001",
            name: "Test Agreement 1",
            description: "Test Description 1",
        }

        const input2 = {
            year: 2025,
            code: "TEST002",
            name: "Test Agreement 2",
            description: "Test Description 2",
        }

        const agreementId1 = await useCase.execute(input1)
        const agreementId2 = await useCase.execute(input2)

        expect(agreementId1).not.toBe(agreementId2)
    })
})
