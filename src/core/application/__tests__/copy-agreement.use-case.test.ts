import { Agreement } from "@/core/domain/entities/agreement"
import { Service } from "@/core/domain/entities/service"
import { AgreementRepository } from "@/core/domain/repositories/agreement.repository"
import { ServiceRepository } from "@/core/domain/repositories/service.repository"
import { AgreementDrizzleRepository } from "@/core/infra/db/drizzle/agreement-drizzle.repository"
import { ServiceDrizzleRepository } from "@/core/infra/db/drizzle/service-drizzle.repository"
import { UnitOfWorkDrizzle } from "@/core/infra/db/drizzle/unit-of-work-drizzle"
import { DB, db } from "@/db"
import { agreements, services } from "@/db/schema"
import { sql } from "drizzle-orm"
import { CopyAgreementUseCase } from "../copy-agreement.use-case"

describe("CopyAgreementUseCase", () => {
    const repositoryFactories = {
        agreement: (db: DB) => new AgreementDrizzleRepository(db),
        service: (db: DB) => new ServiceDrizzleRepository(db),
    }

    const uow = new UnitOfWorkDrizzle(db, repositoryFactories)
    let useCase: CopyAgreementUseCase
    let originalAgreementId: string

    beforeEach(async () => {
        await db.execute(sql`TRUNCATE TABLE ${agreements}, ${services} CASCADE`)
        useCase = new CopyAgreementUseCase(uow)

        const agreementRepo =
            uow.getRepository<AgreementRepository>("agreement")
        const serviceRepo = uow.getRepository<ServiceRepository>("service")

        // Create the original agreement
        const agreement = Agreement.create({
            year: 2025,
            code: "ORIG001",
            name: "Original Agreement",
            description: "Original Description",
        })
        originalAgreementId = await agreementRepo.insert(agreement)

        // Add some services to the original agreement
        await serviceRepo.insert(
            Service.create({
                agreementId: originalAgreementId,
                name: "Service 1",
                description: "Service 1 Description",
                runAmount: "100",
                chgAmount: "50",
            })
        )

        await serviceRepo.insert(
            Service.create({
                agreementId: originalAgreementId,
                name: "Service 2",
                description: "Service 2 Description",
                runAmount: "200",
                chgAmount: "75",
            })
        )

        await serviceRepo.insert(
            Service.create({
                agreementId: originalAgreementId,
                name: "Service 3",
                description: "Service 3 Description",
                runAmount: "300",
                chgAmount: "100",
            })
        )
    })

    it("should copy an agreement and its services successfully", async () => {
        const result = await useCase.execute({
            agreementId: originalAgreementId,
        })

        // Verify the new agreement was created
        const foundAgreement = await uow.execute(async (uow) => {
            const agreementRepo =
                uow.getRepository<AgreementRepository>("agreement")
            return agreementRepo.findById(result)
        })

        expect(foundAgreement).toBeTruthy()
        expect(foundAgreement).toMatchObject({
            year: 2025,
            code: "ORIG001",
            name: "Original Agreement",
            description: "Original Description",
        })
        expect(foundAgreement?.agreementId).not.toBe(originalAgreementId)

        // Verify the services were copied
        const services = await uow.execute(async (uow) => {
            const serviceRepo = uow.getRepository<ServiceRepository>("service")
            return serviceRepo.findManyByAgreementId(result)
        })

        expect(services).toHaveLength(3)
        expect(services).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    name: "Service 1",
                    description: "Service 1 Description",
                    runAmount: "100.00",
                    chgAmount: "50.00",
                }),
                expect.objectContaining({
                    name: "Service 2",
                    description: "Service 2 Description",
                    runAmount: "200.00",
                    chgAmount: "75.00",
                }),
                expect.objectContaining({
                    name: "Service 3",
                    description: "Service 3 Description",
                    runAmount: "300.00",
                    chgAmount: "100.00",
                }),
            ])
        )

        // Verify the services have the new agreement ID
        for (const service of services) {
            expect(service.agreementId).toBe(result)
        }
    })

    it("should throw an error when trying to copy a non-existent agreement", async () => {
        await expect(
            useCase.execute({
                agreementId: "00000000-0000-0000-0000-000000000000",
            })
        ).rejects.toThrow("Agreement not found")
    })

    it("should copy an agreement with no services", async () => {
        // Create a new agreement without services
        let emptyAgreementId: string
        await uow.execute(async (uow) => {
            const agreementRepo =
                uow.getRepository<AgreementRepository>("agreement")
            const agreement = Agreement.create({
                year: 2025,
                code: "EMPTY001",
                name: "Empty Agreement",
                description: "Empty Description",
            })
            emptyAgreementId = await agreementRepo.insert(agreement)
        })

        const result = await useCase.execute({
            agreementId: emptyAgreementId!,
        })

        // Verify the new agreement was created
        const foundAgreement = await uow.execute(async (uow) => {
            const agreementRepo =
                uow.getRepository<AgreementRepository>("agreement")
            return agreementRepo.findById(result)
        })

        expect(foundAgreement).toBeTruthy()
        expect(foundAgreement).toMatchObject({
            year: 2025,
            code: "EMPTY001",
            name: "Empty Agreement",
            description: "Empty Description",
        })

        // Verify no services were created
        const services = await uow.execute(async (uow) => {
            const serviceRepo = uow.getRepository<ServiceRepository>("service")
            return serviceRepo.findManyByAgreementId(result)
        })

        expect(services).toHaveLength(0)
    })
})
