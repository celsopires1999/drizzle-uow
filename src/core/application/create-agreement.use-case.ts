import { Agreement } from "../domain/entities/agreement"
import { AgreementRepository } from "../domain/repositories/agreement.repository"
import { UnitOfWork } from "../domain/repositories/unit-of-work"

export class CreateAgreementUseCase {
    private uow: UnitOfWork

    constructor(uow: UnitOfWork) {
        this.uow = uow
    }

    async execute(input: CreateAgreementInput): Promise<CreateAgreementOutput> {
        const newAgreement = Agreement.create({
            year: input.year,
            code: input.code,
            name: input.name,
            description: input.description,
        })

        return await this.uow.execute(async (uow) => {
            const agreementRepo =
                uow.getRepository<AgreementRepository>("agreement")
            return await agreementRepo.insert(newAgreement)
        })
    }
}

export type CreateAgreementInput = {
    year: number
    code: string
    name: string
    description: string
}

export type CreateAgreementOutput = string // agreementId
