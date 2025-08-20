import { Agreement } from "@/core/domain/entities/agreement"
import { AgreementRepository } from "@/core/domain/repositories/agreement.repository"
import { DB } from "@/db"
import { agreements } from "@/db/schema"
import { eq } from "drizzle-orm"

export class AgreementDrizzleRepository implements AgreementRepository {
    constructor(private readonly db: DB) {}

    async findById(agreementId: string): Promise<Agreement | null> {
        const model = await this.db.query.agreements.findFirst({
            where: eq(agreements.agreementId, agreementId),
        })

        return model ? new Agreement(model) : null
    }

    async insert(agreement: Agreement): Promise<string> {
        const [newAgreement] = await this.db
            .insert(agreements)
            .values(agreement)
            .returning({ insertedId: agreements.agreementId })
        return newAgreement.insertedId
    }
}
