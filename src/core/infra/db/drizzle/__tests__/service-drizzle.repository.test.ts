import { Agreement } from "@/core/domain/entities/agreement"
import { Service } from "@/core/domain/entities/service"
import { AgreementRepository } from "@/core/domain/repositories/agreement.repository"
import { ServiceRepository } from "@/core/domain/repositories/service.repository"
import { DB, db } from "@/db"
import { agreements, services } from "@/db/schema"
import { sql } from "drizzle-orm"
import { AgreementDrizzleRepository } from "../agreement-drizzle.repository"
import { ServiceDrizzleRepository } from "../service-drizzle.repository"
import { UnitOfWorkDrizzle } from "../unit-of-work-drizzle"

describe("ServiceDrizzleRepository", () => {
    const repositoryFactories = {
        agreement: (db: DB) => new AgreementDrizzleRepository(db),
        service: (db: DB) => new ServiceDrizzleRepository(db),
    }

    const uow = new UnitOfWorkDrizzle(db, repositoryFactories)
    let testAgreement: Agreement

    beforeEach(async () => {
        await db.execute(sql`TRUNCATE TABLE ${agreements}, ${services} CASCADE`)

        // Create a test agreement for all tests
        testAgreement = Agreement.create({
            year: 2025,
            code: "TEST001",
            name: "Test Agreement",
            description: "Test Description",
        })
    })

    it("should create a service successfully", async () => {
        const newService = Service.create({
            agreementId: testAgreement.agreementId,
            name: "Test Service",
            description: "Test Description",
            runAmount: "100.00",
            chgAmount: "50.00",
        })

        const result = await uow.execute(async (uow) => {
            const agreementRepo =
                uow.getRepository<AgreementRepository>("agreement")
            const serviceRepo = uow.getRepository<ServiceRepository>("service")
            await agreementRepo.insert(testAgreement)
            return serviceRepo.insert(newService)
        })

        expect(result).toEqual(newService.serviceId)
    })

    it("should find a service by id", async () => {
        const newService = Service.create({
            agreementId: testAgreement.agreementId,
            name: "Test Service",
            description: "Test Description",
            runAmount: "100.00",
            chgAmount: "50.00",
        })

        await uow.execute(async (uow) => {
            const agreementRepo =
                uow.getRepository<AgreementRepository>("agreement")
            const serviceRepo = uow.getRepository<ServiceRepository>("service")
            await agreementRepo.insert(testAgreement)
            await serviceRepo.insert(newService)
        })

        const foundService = await uow.execute(async (uow) => {
            const serviceRepo = uow.getRepository<ServiceRepository>("service")
            return serviceRepo.findById(newService.serviceId)
        })

        expect(foundService).toEqual(newService)
    })

    it("should find a service by id without using UnitOfWorkDrizzle", async () => {
        const newService = Service.create({
            agreementId: testAgreement.agreementId,
            name: "Test Service",
            description: "Test Description",
            runAmount: "100.00",
            chgAmount: "50.00",
        })

        await db.transaction(async (tx) => {
            const agreementRepository = new AgreementDrizzleRepository(tx)
            const serviceRepository = new ServiceDrizzleRepository(tx)
            await agreementRepository.insert(testAgreement)
            await serviceRepository.insert(newService)
        })

        const serviceRepository = new ServiceDrizzleRepository(db)
        const foundService = await serviceRepository.findById(
            newService.serviceId
        )
        expect(foundService).toEqual(newService)
    })

    it("should not find a non-existent service", async () => {
        const foundService = await uow.execute(async (uow) => {
            const serviceRepo = uow.getRepository<ServiceRepository>("service")
            return serviceRepo.findById("00000000-0000-0000-0000-000000000000")
        })

        expect(foundService).toBeNull()
    })
})
