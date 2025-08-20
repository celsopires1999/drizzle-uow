import { Agreement } from "@/core/domain/entities/agreement"
import { Service } from "@/core/domain/entities/service"
import { AgreementRepository } from "@/core/domain/repositories/agreement.repository"
import { ServiceRepository } from "@/core/domain/repositories/service.repository"
import { UnitOfWork } from "@/core/domain/repositories/unit-of-work"

export class CopyAgreementUseCase {
    private uow: UnitOfWork

    constructor(uow: UnitOfWork) {
        this.uow = uow
    }

    async execute(input: CopyAgreementInput): Promise<CopyAgreementOutput> {
        const agreementRepo =
            this.uow.getRepository<AgreementRepository>("agreement")
        const serviceRepo = this.uow.getRepository<ServiceRepository>("service")

        const existingAgreement = await agreementRepo.findById(
            input.agreementId
        )

        if (!existingAgreement) {
            throw new Error("Agreement not found")
        }

        const existingServices = await serviceRepo.findManyByAgreementId(
            existingAgreement.agreementId
        )

        return await this.uow.execute(async (uow) => {
            return await this.copyAgreement(
                uow,
                existingAgreement,
                existingServices
            )
        })
    }

    private async copyAgreement(
        uow: UnitOfWork,
        existingAgreement: Agreement,
        existingServices: Service[]
    ): Promise<string> {
        const agreementRepo =
            uow.getRepository<AgreementRepository>("agreement")
        const serviceRepo = this.uow.getRepository<ServiceRepository>("service")

        const newAgreement = Agreement.create({
            year: existingAgreement.year,
            code: existingAgreement.code,
            name: existingAgreement.name,
            description: existingAgreement.description,
        })

        const newAgreementId = await agreementRepo.insert(newAgreement)

        for (const service of existingServices) {
            const newService = Service.create({
                agreementId: newAgreementId,
                name: service.name,
                description: service.description,
                runAmount: service.runAmount,
                chgAmount: service.chgAmount,
            })

            await serviceRepo.insert(newService)
        }

        return newAgreementId
    }
}

export type CopyAgreementInput = {
    agreementId: string
}

export type CopyAgreementOutput = string // new agreementId
